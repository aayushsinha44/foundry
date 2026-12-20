import type { ChannelMetrics, Post } from "@cadence/shared";
import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { createContainer } from "../src/container";
import { connectAgent } from "./agent";
import { createClient } from "./client";
import { fakePlatform, linkBoth } from "./link";
import { upload } from "./upload";

const VIDEOS = "https://www.googleapis.com/youtube/v3/videos";
const REPORTS = "https://youtubeanalytics.googleapis.com/v2/reports";
const INSIGHTS = "https://graph.facebook.com/v27.0/ig-1/insights";

let client: Awaited<ReturnType<typeof createClient>>;
let app: Awaited<ReturnType<typeof createContainer>>;
let as: Awaited<ReturnType<typeof client.signUp>>;
let channels: Awaited<ReturnType<typeof linkBoth>>;
beforeAll(async () => {
  client = await createClient();
  app = await createContainer(client.env, "http://localhost");
  as = await client.signUp("Asha");
  channels = await linkBoth(as);
});
beforeEach(async () => {
  await client.db.batch(["posts", "post_targets", "post_metrics"].map((table) => client.db.prepare(`DELETE FROM ${table}`)));
});
afterEach(() => vi.unstubAllGlobals());
afterAll(() => client.dispose());

/** A post that is out on both channels, as publishing leaves it. */
async function published() {
  const targets = [
    { channelId: channels.youtube, platform: "youtube", settings: { privacy: "public", categoryId: "22", madeForKids: false, notifySubscribers: false, short: true } },
    { channelId: channels.instagram, platform: "instagram", settings: { caption: "", shareToFeed: true } },
  ];
  const body = { title: "Dal", description: "", tags: [], madeWithAi: false, when: { type: "draft" }, videoId: await upload(as, "video"), thumbnailId: null, targets };
  const { id } = await (await as("/api/posts", { body })).json<{ id: string }>();
  await client.db.prepare("UPDATE post_targets SET status = 'published', external_id = iif(platform = 'youtube', 'yt-1', 'ig-1') WHERE post_id = ?").bind(id).run();
  return id;
}

const statistics = (viewCount: string) => ({ items: [{ statistics: { viewCount, likeCount: "9", commentCount: "2" } }] });
const insight = (name: string, value: number) => ({ name, values: [{ value }] });

/** Both platforms, giving everything. */
function platformsAnswer(views = "120") {
  const asked: string[] = [];
  fakePlatform({
    [VIDEOS]: statistics(views),
    [REPORTS]: (url) => (asked.push(url), Response.json({ columnHeaders: [{ name: "estimatedMinutesWatched" }, { name: "averageViewPercentage" }, { name: "shares" }], rows: [[30, 71.5, 4]] })),
    [INSIGHTS]: (url) => (asked.push(url), Response.json({ data: [insight("views", 300), insight("saved", 5), insight("ig_reels_avg_watch_time", 8200), { name: "reposts", total_value: { value: 1 } }] })),
  });
  return asked;
}

const metricsOf = async (id: string) => (await as(`/api/posts/${id}/metrics`)).json<ChannelMetrics[]>();
const refresh = (id: string) => as(`/api/posts/${id}/metrics`, { method: "POST" });

test("refreshing reads every channel's metrics, and a second time that day replaces them", async () => {
  const id = await published();
  expect(await metricsOf(id)).toMatchObject([{ platform: "youtube", days: [] }, { platform: "instagram", days: [] }]);

  const asked = platformsAnswer();
  expect((await refresh(id)).status).toBe(204);
  expect(new URL(asked.find((url) => url.startsWith(REPORTS))!).searchParams.get("filters")).toBe("video==yt-1");
  expect(asked.join()).not.toContain("system-user-token");
  platformsAnswer("150");
  await refresh(id);

  const [youtube, instagram] = await metricsOf(id);
  expect(youtube!.days).toEqual([
    { day: new Date().toISOString().slice(0, 10), readAt: expect.any(String), note: null, metrics: { views: 150, likes: 9, comments: 2, watchTime: 1800, averageWatched: 71.5, shares: 4 } },
  ]);
  expect(instagram!.days).toMatchObject([{ metrics: { views: 300, saves: 5, averageWatchTime: 8.2, reposts: 1 }, note: null }]);
});

test("each day is kept, and posts show the latest views", async () => {
  const id = await published();
  const userId = (await client.db.prepare("SELECT user_id FROM posts").first<string>("user_id"))!;
  platformsAnswer("100");
  await app.refreshMetrics.execute(userId, id, new Date("2026-12-01T03:30:00Z"));
  platformsAnswer("180");
  await app.refreshMetrics.execute(userId, id, new Date("2026-12-02T03:30:00Z"));

  expect((await metricsOf(id))[0]!.days.map(({ day, metrics }) => [day, metrics.views])).toEqual([["2026-12-01", 100], ["2026-12-02", 180]]);
  const { posts } = await (await as("/api/posts")).json<{ posts: Post[] }>();
  expect(posts[0]!.targets.map(({ views }) => views)).toEqual([180, 300]);
});

test("without the analytics permission, YouTube's views are kept, with what to do, and the channel stays linked", async () => {
  const id = await published();
  platformsAnswer();
  fakePlatform({ [REPORTS]: () => Response.json({ error: { message: "Insufficient Permission", code: 403 } }, { status: 403 }) });

  expect((await refresh(id)).status).toBe(204);
  const [youtube] = await metricsOf(id);
  expect(youtube!.days).toMatchObject([{ metrics: { views: 120 }, note: expect.stringContaining("Link the channel again") }]);
  expect(await (await as("/api/channels")).json()).toMatchObject([{ status: "linked" }, { status: "linked" }]);
});

test("a Reel without some metrics gives the basic ones", async () => {
  const id = await published();
  platformsAnswer();
  fakePlatform({
    [INSIGHTS]: (url) =>
      url.includes("reposts") ? Response.json({ error: { message: "Unsupported metric", code: 100 } }, { status: 400 }) : Response.json({ data: [insight("views", 7)] }),
  });

  await refresh(id);
  expect((await metricsOf(id))[1]!.days).toMatchObject([{ metrics: { views: 7 }, note: expect.any(String) }]);
});

test("one platform refusing does not lose the other's, and says why", async () => {
  const id = await published();
  platformsAnswer();
  fakePlatform({ [INSIGHTS]: () => Response.json({ error: { message: "No permission", code: 10 } }, { status: 403 }) });

  const response = await refresh(id);
  expect(response.status).toBe(503);
  expect((await response.json<{ message: string }>()).message).toContain("Instagram refused the metrics: No permission");
  expect((await metricsOf(id)).map(({ days }) => days.length)).toEqual([1, 0]);
});

test("Meta's rate limit is asked about once, and says to try later", async () => {
  const id = await published();
  platformsAnswer();
  let asked = 0;
  fakePlatform({ [INSIGHTS]: () => (asked++, Response.json({ error: { message: "Application request limit reached", code: 4 } }, { status: 403 })) });

  expect(await (await refresh(id)).json()).toEqual({ message: "Instagram had too many requests this hour. Try again later." });
  expect(asked).toBe(1);
});

test("a video deleted on YouTube says so", async () => {
  const id = await published();
  platformsAnswer();
  fakePlatform({ [VIDEOS]: { items: [] } });
  expect(await (await refresh(id)).json()).toEqual({ message: "YouTube no longer has this video." });
});

test("metrics are the owner's only, and go with the post", async () => {
  const id = await published();
  platformsAnswer();
  await refresh(id);
  const ravi = await client.signUp("Ravi");
  expect((await ravi(`/api/posts/${id}/metrics`)).status).toBe(404);
  expect((await ravi(`/api/posts/${id}/metrics`, { method: "POST" })).status).toBe(404);

  await as(`/api/posts/${id}`, { method: "DELETE" });
  expect(await client.db.prepare("SELECT count(*) AS n FROM post_metrics").first("n")).toBe(0);
});

test("an agent refreshes and reads a post's metrics", async () => {
  const id = await published();
  const agent = await connectAgent(client, as);
  platformsAnswer();
  const refreshed = await agent<ChannelMetrics[]>("refresh_metrics", { id });
  expect(refreshed.body[0]!.days[0]!.metrics.views).toBe(120);
  expect((await agent("get_metrics", { id })).body).toEqual(refreshed.body);
});
