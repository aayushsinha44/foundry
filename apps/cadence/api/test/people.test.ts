import type { People, Role, Space } from "@cadence/shared";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { connectAgent } from "./agent";
import { createClient } from "./client";
import { linkBoth } from "./link";
import { upload } from "./upload";

let client: Awaited<ReturnType<typeof createClient>>;
beforeAll(async () => void (client = await createClient()));
afterAll(() => client.dispose());

type As = Awaited<ReturnType<typeof client.signUp>>;
const peopleOf = async (as: As, space: string) => (await as(`/api/spaces/${space}/people`)).json<People>();
const invite = (as: As, body: object) => as(`/api/spaces/${as.space}/people/invites`, { body: { name: "Ravi", role: "editor", ...body } });
const tokenOf = async (response: Response) => (await response.json<{ token: string }>()).token;
const verify = (name: string) => client.db.prepare("UPDATE users SET email_verified = 1 WHERE email = ?").bind(`${name.toLowerCase()}@example.com`).run();

/** Someone new, in the owner's space with this role. */
async function joined(owner: As, name: string, role: Role) {
  const as = await client.signUp(name);
  const token = await tokenOf(await invite(owner, { role }));
  expect((await as(`/api/invites/${token}/join`, { method: "POST" })).status).toBe(200);
  return Object.assign((path: string, options?: Parameters<As>[1]) => as(path.replace("/space", `/spaces/${owner.space}`), options), { own: as });
}

test("an invite lets one person in, once, with its role", async () => {
  const [asha, ravi, omar] = [await client.signUp("Asha"), await client.signUp("Ravi"), await client.signUp("Omar")];
  const token = await tokenOf(await invite(asha, { role: "editor" }));
  expect(await (await ravi(`/api/invites/${token}`)).json()).toEqual({ spaceName: "Asha's space", inviter: "Asha", role: "editor" });
  expect((await client.request(`/api/invites/${token}`)).status).toBe(401);
  expect((await asha(`/api/invites/${token}/join`, { method: "POST" })).status).toBe(409);

  const [one, two] = await Promise.all([ravi, omar].map((as) => as(`/api/invites/${token}/join`, { method: "POST" })));
  expect([one!.status, two!.status].sort()).toEqual([200, 404]);
  const inside = one!.status === 200 ? ravi : omar;
  expect(await (await inside("/api/spaces")).json<Space[]>()).toContainEqual({ id: asha.space, name: "Asha's space", role: "editor" });
  expect((await omar(`/api/invites/${token}`)).status).toBe(404);
});

test("an invite can be emailed by someone with a confirmed address, turned off, and expires", async () => {
  const tara = await client.signUp("Tara");
  expect((await invite(tara, { email: "new@example.com" })).status).toBe(403);
  await verify("Tara");
  client.sent.length = 0;
  const token = await tokenOf(await invite(tara, { email: "new@example.com" }));
  expect(client.sent).toMatchObject([{ to: "new@example.com", subject: "Tara invited you to Tara's space" }]);
  expect(client.sent[0]!.html).toContain(`/join/${token}`);
  expect(JSON.stringify((await client.db.prepare("SELECT * FROM space_invites").all()).results)).not.toContain("new@example.com");

  expect((await invite(tara, { role: "owner" })).status).toBe(400);
  expect((await invite(tara, { email: "not an address" })).status).toBe(400);

  const off = await tokenOf(await invite(tara, {}));
  expect((await tara(`/api/spaces/${tara.space}/people/invites/${off}`, { method: "DELETE" })).status).toBe(204);
  expect((await tara(`/api/invites/${off}`)).status).toBe(404);

  await client.db.prepare("UPDATE space_invites SET expires_at = 1 WHERE token = ?").bind(token).run();
  expect((await tara(`/api/invites/${token}`)).status).toBe(404);
  expect((await peopleOf(tara, tara.space)).invites).toEqual([]);
});

/** A space with someone of each role, a draft and a scheduled post. Shared, as signing up is slow on CI. */
describe("each role can do what it should, and no more:", () => {
  type Guest = Awaited<ReturnType<typeof joined>>;
  type Call = [method: string, path: string, body?: object];
  let owner: As, viewer: Guest, editor: Guest, publisher: Guest;
  let youtube: string, idea: string, scheduled: string;
  const draft = { title: "Idea", when: { type: "draft" } };
  const inAWeek = new Date(Math.ceil(Date.now() / 3_600_000) * 3_600_000 + 7 * 86_400_000).toISOString();
  const later = { type: "schedule", at: inAWeek };

  /** Everything a post needs, with a video of its own. */
  const complete = async (when: object) => ({
    title: "Dal", madeWithAi: false, when, videoId: await upload(owner, "video"),
    targets: [{ channelId: youtube, platform: "youtube", settings: { privacy: "public", categoryId: "22", madeForKids: false, notifySubscribers: true, short: true } }],
  });
  const make = async (body: object) => (await (await owner("/api/posts", { body })).json<{ id: string }>()).id;
  const status = async (as: Guest, method: string, path: string, body?: object) => (await as(`/api/space${path}`, { method, body })).status;
  /** Every call is refused. They do not depend on each other, so they go together. */
  const refused = async (as: Guest, calls: Call[]) =>
    expect(await Promise.all(calls.map(async ([method, path, body]) => [method, path, await status(as, method, path, body)]))).toEqual(calls.map(([method, path]) => [method, path, 403]));

  beforeAll(async () => {
    owner = await client.signUp("Lena");
    youtube = (await linkBoth(owner)).youtube;
    [viewer, editor, publisher] = await Promise.all([joined(owner, "Vik", "viewer"), joined(owner, "Edi", "editor"), joined(owner, "Pia", "publisher")]);
    [idea, scheduled] = await Promise.all([make(draft), complete(later).then(make)]);
  }, 30_000);

  test("a viewer looks, and changes nothing", async () => {
    const pages = ["/posts", `/posts/${idea}`, `/posts/${idea}/notes`, `/posts/${idea}/metrics`, "/channels", "/people"];
    expect(await Promise.all(pages.map((path) => status(viewer, "GET", path)))).toEqual(pages.map(() => 200));
    await refused(viewer, [
      ["POST", "/posts", draft],
      ["PUT", `/posts/${idea}`, draft],
      ["DELETE", `/posts/${idea}`],
      ["PUT", `/posts/${idea}/notes`, { notes: "x" }],
      ["POST", `/posts/${idea}/metrics`],
      ["POST", `/posts/${idea}/retry`],
      ["POST", "/media", { kind: "image", contentType: "image/jpeg", size: 4 }],
    ]);
  });

  test("an editor writes, up to ready, and leaves what has a time alone", async () => {
    const ready = await complete({ type: "ready" });
    const mine = await make(draft);
    expect(await status(editor, "POST", "/posts", draft)).toBe(201);
    expect(await status(editor, "PUT", `/posts/${mine}/notes`, { notes: "x" })).toBe(204);
    expect(await status(editor, "PUT", `/posts/${mine}`, ready)).toBe(200);
    await refused(editor, [
      ["PUT", `/posts/${mine}`, { ...ready, when: { type: "now" } }],
      ["PUT", `/posts/${mine}`, { ...ready, when: later }],
      ["PUT", `/posts/${scheduled}`, draft],
      ["DELETE", `/posts/${scheduled}`],
      ["POST", `/posts/${scheduled}/retry`],
    ]);
    expect(await status(editor, "DELETE", `/posts/${mine}`)).toBe(204);
  });

  test("a publisher schedules, and manages nothing", async () => {
    const post = await complete({ type: "ready" });
    const id = await make(post);
    expect(await status(publisher, "PUT", `/posts/${id}`, { ...post, when: later })).toBe(200);
    expect(await status(publisher, "DELETE", `/posts/${id}`)).toBe(204);
    await refused(publisher, [
      ["PUT", "", { name: "Mine" }],
      ["DELETE", ""],
      ["DELETE", `/channels/${youtube}`],
      ["POST", "/people/invites", { name: "X", role: "viewer" }],
      ["DELETE", `/people/${owner.space}`],
    ]);
    expect((await publisher.own(`/api/channels/youtube/connect?space=${owner.space}`)).status).toBe(403);
  });
});

test("an agent has its person's role", async () => {
  const owner = await client.signUp("Mira");
  const editor = await joined(owner, "Ed", "editor");
  const agent = await connectAgent(client, editor.own);
  const space = owner.space;
  const idea = await agent<{ id: string }>("create_post", { space, title: "Rajma", when: { type: "draft" } });
  expect(idea.error).toBe(false);
  expect((await agent("reschedule_post", { space, id: idea.body.id, when: { type: "now" } })).error).toBe(true);
  expect((await agent("retry_post", { space, id: idea.body.id })).body).toBe("Only a publisher or above can do that in this space.");
  expect((await agent("list_posts", { space: "someone-elses" })).body).toBe("This space does not exist.");
});

test("an owner changes roles and removes people, others leave, and a space always has an owner", async () => {
  const owner = await client.signUp("Nina");
  const guest = await joined(owner, "Gus", "viewer");
  const people = `/api/spaces/${owner.space}/people`;
  expect((await peopleOf(owner, owner.space)).members.map(({ name, role, email }) => [name, role, email])).toEqual([["Nina", "owner", "nina@example.com"], ["Gus", "viewer", "gus@example.com"]]);
  expect((await peopleOf(guest.own, owner.space)).members.map(({ email }) => email)).toEqual([null, null]);

  // The only owner can neither leave nor step down.
  expect((await owner(`${people}/me`, { method: "DELETE" })).status).toBe(409);
  expect((await owner(`${people}/${owner.space}`, { method: "PUT", body: { role: "viewer" } })).status).toBe(409);

  expect((await owner(`${people}/${guest.own.space}`, { method: "PUT", body: { role: "owner" } })).status).toBe(204);
  // Both leaving at once leaves one.
  const left = await Promise.all([owner, guest.own].map((as) => as(`${people}/me`, { method: "DELETE" })));
  expect(left.map(({ status }) => status).sort()).toEqual([204, 409]);
  expect(await client.db.prepare("SELECT count(*) AS n FROM space_members WHERE space_id = ? AND role = 'owner'").bind(owner.space).first("n")).toBe(1);

  const stays = left[0]!.status === 409 ? owner : guest.own;
  const gone = stays === owner ? guest.own : owner;
  expect((await gone(`/api/spaces/${owner.space}/posts`)).status).toBe(404);
});
