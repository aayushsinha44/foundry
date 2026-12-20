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

/** YouTube Analytics' answers, by dimension, or the totals under "". */
const reports: Record<string, { metrics: string[]; rows: (string | number)[][] }> = {
  "": { metrics: ["views", "estimatedMinutesWatched", "averageViewPercentage", "shares", "cardImpressions", "cardClicks"], rows: [[90, 30, 71.5, 4, 50, 2]] },
  day: { metrics: ["views", "estimatedMinutesWatched"], rows: [["2026-12-01", 40, 10], ["2026-12-02", 50, 20]] },
  elapsedVideoTimeRatio: { metrics: ["audienceWatchRatio", "relativeRetentionPerformance", "startedWatching", "stoppedWatching", "totalSegmentImpressions"], rows: [[0.02, 0.8, 0.6, 1, 9, 80], [0.01, 1.2, 0.7, 90, 3, 110]] },
  country: { metrics: ["views", "estimatedMinutesWatched"], rows: [["NP", 5, 1], ["IN", 85, 29], ["US", 0, 0]] },
  "ageGroup,gender": { metrics: ["viewerPercentage"], rows: [["age25-34", "male", 25], ["age18-24", "female", 50], ["age18-24", "male", 20]] },
};

function reportOf(url: string) {
  const { searchParams } = new URL(url);
  const dimension = searchParams.get("dimensions") ?? "";
  const known = searchParams.get("metrics") === "uniques" ? undefined : reports[dimension];
  const { metrics, rows } = known ?? { metrics: [], rows: [] };
  return Response.json({ columnHeaders: [...(dimension ? dimension.split(",") : []), ...metrics].map((name) => ({ name })), rows });
}

const insights: Record<string, number> = {
  views: 300, saved: 5, ig_reels_avg_watch_time: 8200, reposts: 1, viewers: 250, total_views: 310, facebook_views: 12,
};

/** Meta's answer to the metrics asked for. */
const insightsFor = (url: string) =>
  Response.json({ data: new URL(url).searchParams.get("metric")!.split(",").flatMap((name) => (name in insights ? [insight(name, insights[name]!)] : [])) });

const refusedFor = (metric: string) => (url: string) =>
  new URL(url).searchParams.get("metric")!.split(",").includes(metric)
    ? Response.json({ error: { message: "Not available", code: 100 } }, { status: 400 })
    : insightsFor(url);

/** Both platforms, giving everything. */
function platformsAnswer(views = "120") {
  const asked: string[] = [];
  fakePlatform({
    [VIDEOS]: statistics(views),
    [REPORTS]: (url) => (asked.push(url), reportOf(url)),
    [INSIGHTS]: (url) => (asked.push(url), insightsFor(url)),
  });
  return asked;
}

const metricsOf = async (id: string) => (await as(`/api/posts/${id}/metrics`)).json<ChannelMetrics[]>();
const refresh = (id: string) => as(`/api/posts/${id}/metrics`, { method: "POST" });

test("refreshing reads every channel's metrics, and a second time that day replaces them", async () => {
  const id = await published();
  expect(await metricsOf(id)).toMatchObject([{ platform: "youtube", days: [], details: null }, { platform: "instagram", days: [], details: null }]);

  const asked = platformsAnswer();
  expect((await refresh(id)).status).toBe(204);
  expect(new URL(asked.find((url) => url.startsWith(REPORTS))!).searchParams.get("filters")).toBe("video==yt-1");
  expect(asked.join()).not.toContain("system-user-token");
  platformsAnswer("150");
  await refresh(id);

  const [youtube, instagram] = await metricsOf(id);
  expect(youtube!.days).toEqual([
    { day: new Date().toISOString().slice(0, 10), readAt: expect.any(String), note: null, metrics: { views: 150, likes: 9, comments: 2, watchTime: 1800, averageWatched: 71.5, shares: 4, cardImpressions: 50, cardClicks: 2, cardClickRate: 4 } },
  ]);
  expect(instagram!.days).toMatchObject([{ metrics: { views: 300, saves: 5, averageWatchTime: 8.2, reposts: 1, viewers: 250, totalViews: 310, facebookViews: 12 }, note: null }]);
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

test("YouTube says who watched, how, and where they stopped, and one report it refuses does not lose the others", async () => {
  const id = await published();
  platformsAnswer();
  fakePlatform({
    [REPORTS]: (url) => (url.includes("operatingSystem") ? Response.json({ error: { message: "The query is not supported", code: 400 } }, { status: 400 }) : reportOf(url)),
  });

  expect((await refresh(id)).status).toBe(204);
  const [youtube, instagram] = await metricsOf(id);
  expect(youtube!.details).toEqual({
    daily: [{ day: "2026-12-01", metrics: { views: 40, watchTime: 600 } }, { day: "2026-12-02", metrics: { views: 50, watchTime: 1200 } }],
    retention: [
      { at: 0.01, watched: 1.2, compared: 0.7, started: 90, stopped: 3, seen: 110 },
      { at: 0.02, watched: 0.8, compared: 0.6, started: 1, stopped: 9, seen: 80 },
    ],
    breakdowns: {
      countries: [{ key: "IN", value: 85, watchTime: 1740 }, { key: "NP", value: 5, watchTime: 60 }],
      ages: [
        { key: "age18-24", value: 70, parts: [{ key: "female", value: 50 }, { key: "male", value: 20 }] },
        { key: "age25-34", value: 25, parts: [{ key: "male", value: 25 }] },
      ],
      genders: [{ key: "female", value: 50 }, { key: "male", value: 45 }],
    },
  });
  expect(instagram!.details).toBeNull();
});

test("suggested videos are named by their titles, and daily viewers join the day", async () => {
  const id = await published();
  platformsAnswer();
  fakePlatform({
    [VIDEOS]: (url) =>
      Response.json(url.includes("snippet") ? { items: [{ id: "yt-other", snippet: { title: "Rajma" } }] } : statistics("120")),
    [REPORTS]: (url) => {
      const { searchParams } = new URL(url);
      const answer = (name: string, metric: string, rows: (string | number)[][]) => Response.json({ columnHeaders: [{ name }, { name: metric }], rows });
      if (searchParams.get("filters")!.includes("RELATED_VIDEO")) return answer("insightTrafficSourceDetail", "views", [["yt-other", 8], ["yt-gone", 2]]);
      if (searchParams.get("metrics") === "uniques") return answer("day", "uniques", [["2026-12-02", 33]]);
      return reportOf(url);
    },
  });

  await refresh(id);
  const { details } = (await metricsOf(id))[0]!;
  expect(details!.breakdowns.related).toEqual([{ key: "Rajma", value: 8 }, { key: "yt-gone", value: 2 }]);
  expect(details!.daily.map(({ metrics }) => metrics.viewers)).toEqual([undefined, 33]);
});

test("YouTube's zeros before it has worked through a new video are left out, and no breakdowns are asked for", async () => {
  const id = await published();
  const asked: string[] = [];
  platformsAnswer();
  fakePlatform({ [REPORTS]: (url) => (asked.push(url), Response.json({ columnHeaders: [{ name: "views" }, { name: "shares" }], rows: [[0, 0]] })) });

  await refresh(id);
  expect((await metricsOf(id))[0]!.days).toMatchObject([{ metrics: { views: 120, likes: 9, comments: 2 }, note: expect.stringContaining("2 to 3 days") }]);
  expect((await metricsOf(id))[0]!.days[0]!.metrics).not.toHaveProperty("shares");
  expect(asked).toHaveLength(1);
});

test("a Reel that is not on Facebook gives everything else, without a note", async () => {
  const id = await published();
  platformsAnswer();
  fakePlatform({ [INSIGHTS]: refusedFor("facebook_views") });

  await refresh(id);
  const [day] = (await metricsOf(id))[1]!.days;
  expect(day).toMatchObject({ metrics: { views: 300, viewers: 250, totalViews: 310 }, note: null });
  expect(day!.metrics).not.toHaveProperty("facebookViews");
});

test("newer Instagram metrics that are refused are named, and the rest are kept", async () => {
  const id = await published();
  platformsAnswer();
  fakePlatform({ [INSIGHTS]: refusedFor("reposts") });

  await refresh(id);
  expect((await metricsOf(id))[1]!.days).toMatchObject([
    { metrics: { views: 300, facebookViews: 12 }, note: "Instagram did not give this Reel's viewers, skipped in 3 seconds, reposts." },
  ]);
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
