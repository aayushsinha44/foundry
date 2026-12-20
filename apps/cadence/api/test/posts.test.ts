import { afterAll, beforeAll, expect, test } from "vitest";
import { createDb } from "../src/adapters/db/db";
import { DrizzlePostRepository } from "../src/adapters/db/drizzle-post-repository";
import { ListPosts } from "../src/application/list-posts";
import { createClient } from "./client";
import { linkBoth } from "./link";
import { upload } from "./upload";

let client: Awaited<ReturnType<typeof createClient>>;
beforeAll(async () => void (client = await createClient()));
afterAll(() => client.dispose());

const youtube = { privacy: "public", categoryId: "22", madeForKids: false, notifySubscribers: true, short: true };
const instagram = { caption: "", shareToFeed: true };
const details = { title: "Morning routine", description: "In 30 seconds", tags: ["morning", "daily vlog"], madeWithAi: false, when: { type: "draft" } };

const targetsOf = (channels: { youtube: string; instagram: string }) => [
  { channelId: channels.youtube, platform: "youtube", settings: youtube },
  { channelId: channels.instagram, platform: "instagram", settings: instagram },
];

test("a post goes to the channels chosen, each with its platform's settings", async () => {
  const asha = await client.signUp("Asha");
  const targets = targetsOf(await linkBoth(asha));
  const post = { ...details, videoId: await upload(asha, "video"), thumbnailId: await upload(asha, "image"), targets };

  const created = await asha("/api/posts", { body: post });
  expect(created.status).toBe(201);
  const { id } = await created.json<{ id: string }>();

  const { when, ...saved } = post;
  expect(await (await asha(`/api/posts/${id}`)).json()).toMatchObject({ id, ...saved, publishAt: null, targets: expect.arrayContaining(targets.map((target) => expect.objectContaining(target))) });
  expect(await (await asha("/api/posts")).json()).toMatchObject({ posts: [{ id, title: "Morning routine" }], next: null });
});

test("a post that is ready needs a video, a channel, and answers about AI and, for YouTube, kids", async () => {
  const ravi = await client.signUp("Ravi");
  const [yt] = targetsOf(await linkBoth(ravi));
  const post = { ...details, when: { type: "ready" }, videoId: await upload(ravi, "video"), thumbnailId: null, targets: [yt] };
  const messageFor = async (changes: object) => (await (await ravi("/api/posts", { body: { ...post, ...changes } })).json<{ message: string }>()).message;

  expect(await messageFor({ targets: [] })).toBe("It still needs a channel.");
  expect(await messageFor({ madeWithAi: null })).toBe("It still needs an answer about AI.");
  expect(await messageFor({ targets: [{ ...yt, settings: { ...youtube, madeForKids: null } }] })).toBe("It still needs an answer about kids.");
  expect(await messageFor({ videoId: null, madeWithAi: null, targets: [] })).toBe("It still needs a video that has finished uploading, an answer about AI, and a channel.");
  // Going out needs the same.
  expect(await messageFor({ videoId: null, when: { type: "now" } })).toBe("It still needs a video that has finished uploading.");
});

test("a draft needs only a title, is finished later, and can be set aside and brought back", async () => {
  const tara = await client.signUp("Tara");
  const targets = targetsOf(await linkBoth(tara));
  const listed = async (stages = "") => (await (await tara(`/api/posts${stages && `?stages=${stages}`}`)).json<{ posts: { id: string }[] }>()).posts.map(({ id }) => id);

  expect((await tara("/api/posts", { body: { title: "", when: { type: "draft" } } })).status).toBe(400);
  const { id } = await (await tara("/api/posts", { body: { title: "An idea", when: { type: "draft" } } })).json<{ id: string }>();
  const idea = { title: "An idea", description: "", tags: [], videoId: null, madeWithAi: null, targets: [], state: "draft", publishAt: null, video: null };
  expect(await (await tara(`/api/posts/${id}`)).json()).toMatchObject(idea);

  const put = (body: object) => tara(`/api/posts/${id}`, { method: "PUT", body });
  expect((await put({ title: "An idea", when: { type: "aside" } })).status).toBe(200);
  expect(await listed()).toEqual([]);
  expect(await listed("aside")).toEqual([id]);

  expect((await put({ title: "An idea", when: { type: "ready" } })).status).toBe(400);
  expect((await put({ ...details, when: { type: "ready" }, videoId: await upload(tara, "video"), targets })).status).toBe(200);
  expect(await listed("ready")).toEqual([id]);
  expect(await listed("draft")).toEqual([]);
  expect(await listed()).toEqual([id]);
});

test("a caption over Instagram's limits is refused, even when it comes from the tags", async () => {
  const meera = await client.signUp("Meera");
  const [, ig] = targetsOf(await linkBoth(meera));
  const tags = Array.from({ length: 31 }, (_, i) => `tag${i}`);
  const post = { ...details, when: { type: "ready" }, tags, videoId: await upload(meera, "video"), thumbnailId: null, targets: [ig] };

  const response = await meera("/api/posts", { body: post });
  expect(await response.json()).toEqual({ message: "Instagram captions can have 30 hashtags at most." });
});

test("someone else's video or channel cannot be used, and their posts cannot be seen", async () => {
  const kiran = await client.signUp("Kiran");
  const dev = await client.signUp("Dev");
  const kiranTargets = targetsOf(await linkBoth(kiran));
  const devTargets = targetsOf(await linkBoth(dev));
  const post = { ...details, videoId: await upload(kiran, "video"), thumbnailId: null, targets: kiranTargets };

  expect((await dev("/api/posts", { body: { ...post, targets: devTargets } })).status).toBe(400);
  const othersChannel = await kiran("/api/posts", { body: { ...post, targets: devTargets } });
  expect(await othersChannel.json()).toEqual({ message: "A channel you chose is no longer linked. Choose the channels again." });

  const { id } = await (await kiran("/api/posts", { body: post })).json<{ id: string }>();
  expect((await dev(`/api/posts/${id}`)).status).toBe(404);
  expect((await dev(`/api/posts/${id}`, { method: "DELETE" })).status).toBe(404);
});

test("a channel must be on the platform its settings are for", async () => {
  const nia = await client.signUp("Nia");
  const channels = await linkBoth(nia);
  const post = {
    ...details, videoId: await upload(nia, "video"), thumbnailId: null,
    targets: [{ channelId: channels.instagram, platform: "youtube", settings: youtube }],
  };

  expect((await nia("/api/posts", { body: post })).status).toBe(400);
});

test("changing the video throws the old one away, and deleting the post removes its files", async () => {
  const lena = await client.signUp("Lena");
  const [yt, ig] = targetsOf(await linkBoth(lena));
  const first = await upload(lena, "video");
  const post = { ...details, videoId: first, thumbnailId: null, targets: [yt] };
  const { id } = await (await lena("/api/posts", { body: post })).json<{ id: string }>();

  expect((await lena(`/api/media/${first}`, { method: "DELETE" })).status).toBe(409);

  const second = await upload(lena, "video");
  expect((await lena(`/api/posts/${id}`, { method: "PUT", body: { ...post, videoId: second, targets: [yt, ig] } })).status).toBe(200);
  expect((await lena(`/api/media/${first}/file`)).status).toBe(404);
  expect(await (await lena(`/api/posts/${id}`)).json()).toMatchObject({ videoId: second, targets: expect.arrayContaining([yt, ig].map((target) => expect.objectContaining(target))) });

  expect((await lena(`/api/posts/${id}`, { method: "DELETE" })).status).toBe(204);
  expect((await lena(`/api/media/${second}/file`)).status).toBe(404);
  expect((await lena(`/api/posts/${id}`)).status).toBe(404);
});

test("a Short must be upright or square and up to 3 minutes", async () => {
  const yan = await client.signUp("Yan");
  const [yt] = targetsOf(await linkBoth(yan));
  const started = await yan("/api/media", { body: { kind: "video", contentType: "video/mp4", size: 4 } });
  const { id: videoId } = await started.json<{ id: string }>();
  const part = await (await yan(`/api/media/${videoId}/parts/1`, { method: "PUT", body: new Uint8Array([1, 2, 3, 4]) })).json();
  await yan(`/api/media/${videoId}/finish`, { body: { parts: [part], video: { durationMs: 240_000, width: 1920, height: 1080 } } });

  const short = await yan("/api/posts", { body: { ...details, when: { type: "ready" }, videoId, thumbnailId: null, targets: [yt] } });
  expect(await short.json()).toEqual({
    message: "YouTube only makes upright or square videos of up to 3 minutes into Shorts. This one is 1920×1080, 4:00 long.",
  });
  const regular = await yan("/api/posts", { body: { ...details, videoId, thumbnailId: null, targets: [{ ...yt, settings: { ...youtube, short: false } }] } });
  expect(regular.status).toBe(201);
});

test("posts come a page at a time, newest first, and a month at a time for the calendar", async () => {
  const zoe = await client.signUp("Zoe");
  const [yt] = targetsOf(await linkBoth(zoe));
  const videoId = await upload(zoe, "video");
  const ids: string[] = [];
  for (const title of ["One", "Two", "Three", "Four", "Five"]) {
    const response = await zoe("/api/posts", { body: { ...details, title, videoId, thumbnailId: null, targets: [yt] } });
    ids.push((await response.json<{ id: string }>()).id);
  }
  const me = await (await zoe("/api/me")).json<{ id: string }>();
  const pages = new ListPosts(new DrizzlePostRepository(createDb(client.db)), 2);

  const first = await pages.execute(me.id, {});
  const second = await pages.execute(me.id, { after: first.next! });
  const last = await pages.execute(me.id, { after: second.next! });
  // Each post once, in pages of 2. Posts made in the same millisecond may come in either order.
  const shown = [first, second, last].map(({ posts }) => posts.map(({ id }) => id));
  expect(shown.map((page) => page.length)).toEqual([2, 2, 1]);
  expect(shown.flat().sort()).toEqual([...ids].sort());
  expect(last.next).toBeNull();

  // Only drafts so far, which have no date, so no month has them.
  const month = { from: new Date(Date.now() - 86_400_000).toISOString(), to: new Date(Date.now() + 86_400_000).toISOString() };
  expect((await pages.execute(me.id, month)).posts).toEqual([]);
  await zoe(`/api/posts/${ids[0]}`, { method: "PUT", body: { ...details, title: "One", when: { type: "now" }, videoId, thumbnailId: null, targets: [yt] } });
  expect((await pages.execute(me.id, month)).posts.map(({ title }) => title)).toEqual(["One"]);
});

test("a post has notes, which saving the post leaves alone, and only its owner can read or change", async () => {
  const zoya = await client.signUp("Zoya");
  const { id } = await (await zoya("/api/posts", { body: { title: "An idea", when: { type: "draft" } } })).json<{ id: string }>();
  const notesOf = async () => (await zoya(`/api/posts/${id}/notes`)).json();
  expect(await notesOf()).toEqual({ notes: "" });

  const notes = "# Script\n\n- [ ] Film the dal";
  expect((await zoya(`/api/posts/${id}/notes`, { method: "PUT", body: { notes } })).status).toBe(204);
  expect((await zoya(`/api/posts/${id}`, { method: "PUT", body: { title: "A better title", when: { type: "draft" } } })).status).toBe(200);
  expect(await notesOf()).toEqual({ notes });
  expect(await (await zoya(`/api/posts/${id}`)).json()).not.toHaveProperty("notes");

  // Also once it is out.
  await client.db.prepare("UPDATE posts SET publish_at = 1 WHERE id = ?").bind(id).run();
  expect((await zoya(`/api/posts/${id}/notes`, { method: "PUT", body: { notes: "It went well" } })).status).toBe(204);

  const other = await client.signUp("Noor");
  expect((await other(`/api/posts/${id}/notes`)).status).toBe(404);
  expect((await other(`/api/posts/${id}/notes`, { method: "PUT", body: { notes: "mine" } })).status).toBe(404);
  expect(await notesOf()).toEqual({ notes: "It went well" });
  expect((await zoya(`/api/posts/${id}/notes`, { method: "PUT", body: { notes: "a".repeat(100_001) } })).status).toBe(400);
});
