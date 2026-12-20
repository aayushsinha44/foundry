import type { Folder, PostPage } from "@cadence/shared";
import { afterAll, beforeAll, expect, test } from "vitest";
import { connectAgent } from "./agent";
import { createClient } from "./client";

let client: Awaited<ReturnType<typeof createClient>>;
beforeAll(async () => void (client = await createClient()));
afterAll(() => client.dispose());

type As = Awaited<ReturnType<typeof client.signUp>>;
const at = (as: As, path = "") => `/api/spaces/${as.space}/folders${path}`;
const foldersOf = async (as: As) => (await as(at(as))).json<Folder[]>();
const create = async (as: As, name: string) => (await (await as(at(as), { body: { name } })).json<{ id: string }>()).id;
const idea = async (as: As, title: string) => (await (await as("/api/posts", { body: { title, when: { type: "draft" } } })).json<{ id: string }>()).id;
const place = (as: As, post: string, folderId: string | null) => as(`/api/posts/${post}/folder`, { method: "PUT", body: { folderId } });
const titles = async (as: As, query: string) => (await (await as(`/api/posts?${query}`)).json<PostPage>()).posts.map(({ title }) => title).sort();

test("posts are grouped in folders, and those in none are unsorted", async () => {
  const asha = await client.signUp("Asha");
  const [dal, rajma, papad] = [await idea(asha, "Dal"), await idea(asha, "Rajma"), await idea(asha, "Papad")];
  const [mummy, papa] = [await create(asha, "Mummy"), await create(asha, "Papa")];
  expect((await place(asha, dal, mummy)).status).toBe(204);
  expect((await place(asha, rajma, mummy)).status).toBe(204);

  expect(await foldersOf(asha)).toEqual([{ id: mummy, name: "Mummy", posts: 2 }, { id: papa, name: "Papa", posts: 0 }]);
  expect(await titles(asha, `folder=${mummy}`)).toEqual(["Dal", "Rajma"]);
  expect(await titles(asha, "folder=unsorted")).toEqual(["Papad"]);
  expect(await titles(asha, "")).toEqual(["Dal", "Papad", "Rajma"]);
  expect(await titles(asha, `folder=${mummy}&stages=ready`)).toEqual([]);

  // Saving a post leaves its folder, and one that went out can still be sorted.
  await asha(`/api/posts/${dal}`, { method: "PUT", body: { title: "Dal again", when: { type: "draft" } } });
  expect(await (await asha(`/api/posts/${dal}`)).json()).toMatchObject({ title: "Dal again", folderId: mummy });
  await client.db.prepare("UPDATE posts SET publish_at = 1 WHERE id = ?").bind(papad).run();
  expect((await place(asha, papad, papa)).status).toBe(204);
  expect((await place(asha, dal, null)).status).toBe(204);
  expect(await titles(asha, "folder=unsorted")).toEqual(["Dal again"]);
});

test("a folder is renamed, has a name of its own, and deleting it keeps its posts", async () => {
  const ravi = await client.signUp("Ravi");
  const [series, other] = [await create(ravi, "Series"), await create(ravi, "Other")];
  const post = await idea(ravi, "Kept");
  await place(ravi, post, series);

  expect(await (await ravi(at(ravi), { body: { name: "series" } })).json()).toEqual({ message: "There is already a folder called series." });
  expect((await ravi(at(ravi, `/${other}`), { method: "PUT", body: { name: "Series" } })).status).toBe(409);
  expect((await ravi(at(ravi, `/${series}`), { method: "PUT", body: { name: "SERIES" } })).status).toBe(204);
  expect((await ravi(at(ravi), { body: { name: " " } })).status).toBe(400);

  expect((await ravi(at(ravi, `/${series}`), { method: "DELETE" })).status).toBe(204);
  expect((await foldersOf(ravi)).map(({ name }) => name)).toEqual(["Other"]);
  expect(await (await ravi(`/api/posts/${post}`)).json()).toMatchObject({ title: "Kept", folderId: null });
});

test("folders stay in their space, and a viewer cannot change them", async () => {
  const [lena, omar] = [await client.signUp("Lena"), await client.signUp("Omar")];
  const [hers, his] = [await create(lena, "Hers"), await create(omar, "His")];
  const post = await idea(lena, "Post");
  expect((await place(lena, post, his)).status).toBe(404);
  expect((await lena(at(lena, `/${his}`), { method: "DELETE" })).status).toBe(404);
  expect((await omar(at(lena))).status).toBe(404);
  expect((await foldersOf(omar)).map(({ name }) => name)).toEqual(["His"]);

  await client.db.prepare("INSERT INTO space_members (space_id, user_id, role, created_at, updated_at) VALUES (?, ?, 'viewer', 0, 0)").bind(lena.space, omar.space).run();
  expect((await omar(at(lena))).status).toBe(200);
  const refused = await Promise.all([
    omar(at(lena), { body: { name: "Mine" } }),
    omar(at(lena, `/${hers}`), { method: "DELETE" }),
    omar(`/api/spaces/${lena.space}/posts/${post}/folder`, { method: "PUT", body: { folderId: hers } }),
  ]);
  expect(refused.map(({ status }) => status)).toEqual([403, 403, 403]);

  // Deleting the space takes its folders too.
  expect((await lena(`/api/spaces/${lena.space}`, { method: "DELETE" })).status).toBe(204);
  expect(await client.db.prepare("SELECT count(*) AS n FROM folders WHERE space_id = ?").bind(lena.space).first("n")).toBe(0);
});

test("an agent can do all of it: make, fill, list, rename and delete a folder, and leave posts in none", async () => {
  const mira = await client.signUp("Mira");
  const loose = await idea(mira, "Poha");
  const agent = await connectAgent(client, mira);
  type Made = { id: string; folderId: string | null };
  const draft = { when: { type: "draft" } };

  const { id } = (await agent<{ id: string }>("create_folder", { name: "Breakfast" })).body;
  expect((await agent<Made>("create_post", { title: "Upma", folderId: id, ...draft })).body.folderId).toBe(id);
  expect((await agent<Made>("create_post", { title: "No folder", ...draft })).body.folderId).toBeNull();
  // A folder that is not there makes no post.
  expect((await agent("create_post", { title: "Lost", folderId: "gone", ...draft })).body).toBe("This folder no longer exists.");
  expect(await titles(mira, "")).toEqual(["No folder", "Poha", "Upma"]);

  expect((await agent("move_to_folder", { id: loose, folderId: id })).body).toMatchObject({ title: "Poha", folderId: id });
  expect((await agent<PostPage>("list_posts", { folder: id })).body.posts.map(({ title }) => title)).toEqual(["Upma", "Poha"]);
  expect((await agent<PostPage>("list_posts", { folder: "unsorted" })).body.posts.map(({ title }) => title)).toEqual(["No folder"]);
  expect((await agent<Made>("move_to_folder", { id: loose, folderId: null })).body.folderId).toBeNull();

  expect((await agent("rename_folder", { folderId: id, name: "Mornings" })).body).toEqual([{ id, name: "Mornings", posts: 1 }]);
  expect((await agent("delete_folder", { folderId: id })).body).toEqual([]);
  expect(await titles(mira, "folder=unsorted")).toEqual(["No folder", "Poha", "Upma"]);
});
