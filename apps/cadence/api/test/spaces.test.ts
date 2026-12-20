import type { Space } from "@cadence/shared";
import { afterAll, beforeAll, expect, test } from "vitest";
import { createClient } from "./client";
import { link, linkBoth, youtubeAnswers } from "./link";
import { upload } from "./upload";

let client: Awaited<ReturnType<typeof createClient>>;
beforeAll(async () => void (client = await createClient()));
afterAll(() => client.dispose());

type As = Awaited<ReturnType<typeof client.signUp>>;
const spacesOf = async (as: As) => (await as("/api/spaces")).json<Space[]>();
const create = async (as: As, name: string) => (await (await as("/api/spaces", { body: { name } })).json<{ id: string }>()).id;

test("everyone starts with a space of their own, once, and can make and rename others", async () => {
  const asha = await client.signUp("Asha");
  expect(await Promise.all([spacesOf(asha), spacesOf(asha)])).toEqual(Array(2).fill([{ id: asha.space, name: "Asha's space", role: "owner" }]));

  const brand = await create(asha, "Asha Cooks");
  expect((await asha(`/api/spaces/${brand}`, { method: "PUT", body: { name: "Asha's kitchen" } })).status).toBe(204);
  expect((await asha(`/api/spaces/${brand}`, { method: "PUT", body: { name: " " } })).status).toBe(400);
  expect((await spacesOf(asha)).map(({ name }) => name)).toEqual(["Asha's space", "Asha's kitchen"]);
});

test("a space's posts and channels are its own, even for the same person", async () => {
  const ravi = await client.signUp("Ravi");
  await linkBoth(ravi);
  const { id } = await (await ravi("/api/posts", { body: { title: "Here", when: { type: "draft" } } })).json<{ id: string }>();
  const other = await create(ravi, "Other");

  expect(await (await ravi(`/api/spaces/${other}/posts`)).json()).toMatchObject({ posts: [] });
  expect(await (await ravi(`/api/spaces/${other}/channels`)).json()).toEqual([]);
  expect((await ravi(`/api/spaces/${other}/posts/${id}`)).status).toBe(404);
  // The same account can be linked in both.
  const linked = await link(Object.assign((...args: Parameters<As>) => ravi(...args), { space: other }), "youtube", youtubeAnswers());
  expect(linked.headers.get("location")).toBe(`/s/${other}/channels`);
  expect(await (await ravi(`/api/spaces/${other}/channels`)).json()).toHaveLength(1);
});

test("someone who is not in a space cannot see it, change it, or link a channel to it", async () => {
  const [tara, omar] = [await client.signUp("Tara"), await client.signUp("Omar")];
  const space = `/api/spaces/${tara.space}`;
  for (const path of [`${space}/posts`, `${space}/channels`]) expect((await omar(path)).status).toBe(404);
  expect((await omar(space, { method: "PUT", body: { name: "Mine" } })).status).toBe(404);
  expect((await omar(space, { method: "DELETE" })).status).toBe(404);
  expect((await omar(`/api/channels/youtube/connect?space=${tara.space}`)).status).toBe(403);
});

test("deleting a space deletes everything in it, and nothing else", async () => {
  const [lena, noor] = [await client.signUp("Lena"), await client.signUp("Noor")];
  for (const as of [lena, noor]) {
    const { youtube } = await linkBoth(as);
    const targets = [{ channelId: youtube, platform: "youtube", settings: { privacy: "public", categoryId: "22", madeForKids: false, notifySubscribers: true, short: true } }];
    const body = { title: "Dal", madeWithAi: false, when: { type: "ready" }, videoId: await upload(as, "video"), targets };
    const { id } = await (await as("/api/posts", { body })).json<{ id: string }>();
    await client.db.prepare("INSERT INTO post_metrics (target_id, day, metrics, read_at) SELECT id, '2026-12-01', '{}', 0 FROM post_targets WHERE post_id = ?").bind(id).run();
  }
  // Still being sent.
  await lena("/api/media", { body: { kind: "video", contentType: "video/mp4", size: 4 } });
  const keys = (await client.db.prepare("SELECT key FROM media WHERE space_id = ? AND status = 'ready'").bind(lena.space).all<{ key: string }>()).results;
  expect(await client.env.MEDIA.head(keys[0]!.key)).not.toBeNull();

  // One going out right now is waited for.
  await client.db.prepare("UPDATE post_targets SET status = 'posting' WHERE post_id IN (SELECT id FROM posts WHERE space_id = ?)").bind(lena.space).run();
  expect((await lena(`/api/spaces/${lena.space}`, { method: "DELETE" })).status).toBe(409);
  await client.db.prepare("UPDATE post_targets SET status = 'draft' WHERE status = 'posting'").run();

  expect((await lena(`/api/spaces/${lena.space}`, { method: "DELETE" })).status).toBe(204);
  for (const table of ["posts", "channels", "media", "space_members"]) {
    expect(await client.db.prepare(`SELECT count(*) AS n FROM ${table} WHERE space_id = ?`).bind(lena.space).first("n")).toBe(0);
  }
  expect(await client.env.MEDIA.head(keys[0]!.key)).toBeNull();
  for (const table of ["posts", "post_targets", "post_metrics", "media"]) {
    expect(await client.db.prepare(`SELECT count(*) AS n FROM ${table} WHERE ${table === "post_metrics" ? "target_id IN (SELECT id FROM post_targets)" : "1"}`).first("n")).toBeGreaterThan(0);
  }
  expect(await (await noor("/api/posts")).json()).toMatchObject({ posts: [{ title: "Dal" }] });
  expect(await client.db.prepare("SELECT count(*) AS n FROM post_metrics WHERE target_id NOT IN (SELECT id FROM post_targets)").first("n")).toBe(0);

  // Someone without a space gets a new one.
  expect(await spacesOf(lena)).toMatchObject([{ name: "Lena's space", role: "owner" }]);
});
