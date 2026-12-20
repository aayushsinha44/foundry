import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { connectAgent } from "./agent";
import { createClient } from "./client";
import { fakePlatform, link, linkBoth, youtubeAnswers } from "./link";
import { upload } from "./upload";

const client = await createClient();
afterAll(() => client.dispose());

const asha = await client.signUp("Asha");
let channels: Awaited<ReturnType<typeof linkBoth>>;
let agent: Awaited<ReturnType<typeof connectAgent>>;
beforeAll(async () => {
  channels = await linkBoth(asha);
  agent = await connectAgent(client, asha);
});

const nextWeek = () => {
  const at = new Date(Date.now() + 7 * 86_400_000);
  at.setUTCMinutes(0, 0, 0);
  return at.toISOString();
};

const youtube = { privacy: "public", categoryId: "22", madeForKids: false, notifySubscribers: true, short: true };
const details = { title: "Dal in ten minutes", description: "Weeknight dal.", tags: ["dal"], madeWithAi: false, when: { type: "draft" } };
const video = { durationSeconds: 30, width: 1080, height: 1920 };

type Post = { id: string; title: string; publishAt: string | null; targets: { channelId: string }[] };

test("an agent without a token is told where to sign in", async () => {
  const response = await client.request("/mcp", { body: { jsonrpc: "2.0", id: 1, method: "tools/list" } });
  expect(response.status).toBe(401);
  expect(response.headers.get("WWW-Authenticate")).toContain("resource_metadata=");

  const metadata = await (await client.request("/.well-known/oauth-protected-resource/mcp")).json<{ resource: string }>();
  expect(metadata.resource).toBe("http://localhost/mcp");
  const server = await (await client.request("/.well-known/oauth-authorization-server")).json<{ authorization_endpoint: string }>();
  expect(server.authorization_endpoint).toBe("http://localhost/authorize");
});

test("the consent page needs the person signed in", async () => {
  expect((await client.request("/api/oauth/authorize?client_id=x")).status).toBe(401);
});

test("an agent creates a post from a video's address, then moves and changes it", async () => {
  const bytes = new Uint8Array(1000).fill(7);
  fakePlatform({
    "https://videos.example/clip.mp4": () => new Response(bytes, { headers: { "Content-Type": "video/mp4", "Content-Length": "1000" } }),
  });
  const created = await agent<Post>("create_post", {
    videoUrl: "https://videos.example/clip.mp4",
    video,
    ...details,
    targets: [{ channelId: channels.youtube, platform: "youtube", settings: youtube }],
  });
  vi.unstubAllGlobals();
  expect(created.error).toBe(false);
  const { id } = created.body;

  const at = nextWeek();
  expect((await agent<Post>("reschedule_post", { id, when: { type: "schedule", at } })).body.publishAt).toBe(at);
  const changed = await agent<Post>("update_post", { id, title: "Dal in eight minutes" });
  expect(changed.body).toMatchObject({ title: "Dal in eight minutes", publishAt: at });

  const week = await agent<{ posts: Post[] }>("list_posts", { from: new Date().toISOString(), to: new Date(Date.now() + 8 * 86_400_000).toISOString() });
  expect(week.body.posts.map((post) => post.id)).toContain(id);
  expect((await agent<{ video: object | null }>("get_post", { id })).body.video).not.toBeNull();

  expect((await agent("delete_post", { id })).error).toBe(false);
  expect((await agent("get_post", { id })).body).toBe("This post no longer exists.");
});

test("an agent writes down an idea, finishes it later, and is told what is missing until then", async () => {
  const idea = await agent<Post & { state: string }>("create_post", { title: "Rajma", when: { type: "draft" } });
  expect(idea.body).toMatchObject({ title: "Rajma", state: "draft", targets: [] });
  const { id } = idea.body;
  expect((await agent("write_notes", { id, notes: "## Shots" })).body).toEqual({ notes: "## Shots" });
  expect((await agent("get_notes", { id })).body).toEqual({ notes: "## Shots" });

  const early = await agent("reschedule_post", { id, when: { type: "ready" } });
  expect(early.error).toBe(true);
  expect(early.body).toContain("It still needs a video");

  fakePlatform({
    "https://videos.example/rajma.mp4": () => new Response(new Uint8Array(1000), { headers: { "Content-Type": "video/mp4", "Content-Length": "1000" } }),
  });
  const targets = [{ channelId: channels.youtube, platform: "youtube", settings: youtube }];
  const filled = await agent<Post & { state: string }>("update_post", { id, videoUrl: "https://videos.example/rajma.mp4", video, madeWithAi: false, targets });
  vi.unstubAllGlobals();
  expect(filled.body).toMatchObject({ title: "Rajma", state: "draft" });
  expect((await agent<{ state: string }>("reschedule_post", { id, when: { type: "ready" } })).body.state).toBe("ready");
  // A change to what it says keeps its files.
  expect((await agent<{ state: string; video: object | null }>("update_post", { id, description: "Slow cooked" })).body).toMatchObject({ state: "ready", video: expect.any(Object) });
});

test("an agent sees only its own person's channels and posts", async () => {
  const ravi = await client.signUp("Ravi");
  await link(ravi, "youtube", youtubeAnswers({ id: "UC-ravi", title: "Ravi Rides" }));
  const [channel] = await (await ravi("/api/channels")).json<{ id: string }[]>();
  const targets = [{ channelId: channel!.id, platform: "youtube", settings: youtube }];
  const saved = await ravi("/api/posts", { body: { ...details, videoId: await upload(ravi, "video"), thumbnailId: null, targets } });
  const { id } = await saved.json<{ id: string }>();

  expect((await agent<{ id: string }[]>("list_channels")).body.map((channel) => channel.id).sort()).toEqual(
    [channels.youtube, channels.instagram].sort(),
  );
  expect((await agent("get_post", { id })).error).toBe(true);
  expect((await agent("delete_post", { id })).error).toBe(true);
  expect((await ravi(`/api/posts/${id}`)).status).toBe(200);
});

const pathOf = (url: string) => {
  const { pathname, search } = new URL(url);
  return `${pathname}${search}`;
};

test("an agent sends a video in signed parts, which need no sign-in, and posts it", async () => {
  const bytes = new Uint8Array([9, 8, 7, 6]);
  const started = await agent<{ id: string; parts: { partNumber: number; url: string }[] }>("start_upload", {
    kind: "video",
    contentType: "video/mp4",
    size: bytes.length,
  });
  expect(started.error).toBe(false);
  const { id, parts: [first] } = started.body;

  // Part 2's address does not take part 1's bytes, and a download link is no upload link.
  const other = pathOf(first!.url).replace("/parts/1?", "/parts/2?");
  expect((await client.request(other, { method: "PUT", body: bytes, headers: { "Content-Type": "application/octet-stream" } })).status).toBe(404);

  const sent = await client.request(pathOf(first!.url), { method: "PUT", body: bytes, headers: { "Content-Type": "application/octet-stream" } });
  expect(sent.status).toBe(200);
  const part = await sent.json<{ partNumber: number; etag: string }>();
  expect(part).toMatchObject({ partNumber: 1 });

  expect((await agent("finish_upload", { id, parts: [part], video: { durationSeconds: 30, width: 1080, height: 1920 } })).error).toBe(false);
  const created = await agent<Post>("create_post", {
    videoId: id,
    ...details,
    targets: [{ channelId: channels.youtube, platform: "youtube", settings: youtube }],
  });
  expect(created.error).toBe(false);
  expect(created.body.title).toBe(details.title);
});

test("an address that does not say its size is refused", async () => {
  fakePlatform({ "https://videos.example/live": () => new Response(new ReadableStream({ start: (c) => c.close() })) });
  const answer = await agent("create_post", {
    videoUrl: "https://videos.example/live",
    video,
    ...details,
    targets: [{ channelId: channels.youtube, platform: "youtube", settings: youtube }],
  });
  vi.unstubAllGlobals();
  expect(answer).toEqual({ error: true, body: "The file's address must say its size (Content-Length)." });
});

test("the person sees their connected agents, and disconnecting one ends its access at once", async () => {
  const meera = await client.signUp("Meera");
  const meerasAgent = await connectAgent(client, meera);
  expect((await meerasAgent("list_channels")).error).toBe(false);

  const agents = await (await meera("/api/agents")).json<{ id: string; name: string }[]>();
  expect(agents).toEqual([expect.objectContaining({ name: "Test agent" })]);

  // Someone else cannot disconnect it.
  expect((await asha(`/api/agents/${agents[0]!.id}`, { method: "DELETE" })).status).toBe(204);
  expect((await meerasAgent("list_channels")).error).toBe(false);

  expect((await meera(`/api/agents/${agents[0]!.id}`, { method: "DELETE" })).status).toBe(204);
  expect(await (await meera("/api/agents")).json()).toEqual([]);
  await expect(meerasAgent("list_channels")).rejects.toThrow();
});
