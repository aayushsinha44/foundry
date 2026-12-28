import type { BoardPage, SiteOverview } from "@scout/shared";
import { afterAll, expect, test } from "vitest";
import { cookiesFrom, createClient } from "./client";
import { signInWithGoogle } from "./google";

const client = await createClient();
afterAll(() => client.dispose());

const allow = (email: string) => client.db.prepare("INSERT INTO allowed_emails (email) VALUES (?)").bind(email).run();
const google = async (email: string) => cookiesFrom(await signInWithGoogle(client.request, { name: "Someone", email }));
const isAdmin = async (cookie: string) => (await (await client.request("/api/me", { cookie })).json<{ isAdmin: boolean }>()).isAdmin;
const status = async (cookie: string, path = "/api/admin/sites") => (await client.request(path, { cookie })).status;

await allow(" Owner@Example.com ");
const owner = await google("owner@example.com");

test("someone allowed who signs in with Google is an admin", async () => {
  expect(await isAdmin(owner)).toBe(true);
  expect(await status(owner)).toBe(200);
});

test("anyone else has no admin pages, and nobody signed out does", async () => {
  const stranger = await google("stranger@example.com");
  expect(await isAdmin(stranger)).toBe(false);
  for (const path of ["/api/admin/sites", "/api/admin/runs", "/api/admin/boards"]) expect(await status(stranger, path)).toBe(404);
  expect((await client.request("/api/admin/runs", { cookie: stranger, body: { site: "lever" } })).status).toBe(404);
  expect(await status("")).toBe(401);
});

test("an allowed address with a password is never an admin, even confirmed and then linked to Google", async () => {
  await allow("taken@example.com");
  const credentials = { email: "taken@example.com", password: "correct-horse" };
  const impostor = cookiesFrom(await client.request("/api/auth/sign-up/email", { body: { name: "Impostor", ...credentials } }));
  expect(await isAdmin(impostor)).toBe(false);

  await client.db.prepare("UPDATE users SET email_verified = 1 WHERE email = 'taken@example.com'").run();
  expect(await isAdmin(impostor)).toBe(false);

  // The real person comes with Google, which joins the same account.
  expect(await isAdmin(await google("taken@example.com"))).toBe(false);
  const again = cookiesFrom(await client.request("/api/auth/sign-in/email", { body: credentials }));
  expect((await client.request("/api/auth/unlink-account", { cookie: again, body: { providerId: "credential" } })).status).toBe(404);
  expect(await status(again)).toBe(404);
});

test("taking the address away locks the person out at once", async () => {
  await allow("other@example.com");
  const other = await google("other@example.com");
  expect(await status(other)).toBe(200);
  await client.db.prepare("DELETE FROM allowed_emails WHERE email = 'other@example.com'").run();
  expect(await status(other)).toBe(404);
});

test("an admin adds boards once each, finds them, and changes a site's settings", async () => {
  const boards = [{ site: "ashby", slug: "Acme" }, { site: "ashby", slug: "acme" }, { site: "lever", slug: "Beta" }];
  const add = async () => (await client.request("/api/admin/boards", { cookie: owner, body: { boards } })).json();
  expect(await add()).toEqual({ added: 2 });
  expect(await add()).toEqual({ added: 0 });

  const page = await (await client.request("/api/admin/boards?search=BET", { cookie: owner })).json<BoardPage>();
  expect(page.boards).toMatchObject([{ site: "lever", slug: "Beta", state: "new" }]);

  const settings = { enabled: false, boardsPerRun: 10, hiringHours: 12, quietHours: 24, missingHours: 100 };
  const save = (body: object) => client.request("/api/admin/sites/lever", { method: "PUT", cookie: owner, body });
  expect((await save(settings)).status).toBe(204);
  const sites = await (await client.request("/api/admin/sites", { cookie: owner })).json<SiteOverview[]>();
  expect(sites.find(({ site }) => site === "lever")).toMatchObject({ ...settings, boards: 1, due: 1, openJobs: 0, lastRun: null });
  expect((await save({ ...settings, boardsPerRun: 0 })).status).toBe(400);
});
