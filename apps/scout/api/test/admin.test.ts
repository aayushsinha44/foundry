import type { BoardPage, SiteOverview } from "@scout/shared";
import { afterAll, expect, test } from "vitest";
import { cookiesFrom, createClient } from "./client";
import { signInWithGoogle } from "./google";

const client = await createClient();
afterAll(() => client.dispose());
await client.db.prepare("INSERT INTO allowed_emails (email) VALUES (' Owner@Example.com ')").run();

const signIn = async () => cookiesFrom(await signInWithGoogle(client.admin, { name: "Owner", email: "owner@example.com" }));

test("someone allowed signs in with Google", async () => {
  const back = await signInWithGoogle(client.admin, { name: "Owner", email: "owner@example.com" });
  expect(back.headers.get("location")).toBe("/home");
  const me = await client.admin("/api/me", { cookie: cookiesFrom(back) });
  expect(await me.json()).toMatchObject({ email: "owner@example.com" });
});

test("anyone else is refused, and gets no session", async () => {
  for (const person of [
    { name: "Stranger", email: "stranger@example.com" },
    { name: "Owner", email: "owner@example.com", email_verified: false },
  ]) {
    const back = await signInWithGoogle(client.admin, person);
    expect(back.headers.get("location")).toContain("error=");
    expect((await client.admin("/api/me", { cookie: cookiesFrom(back) })).status).toBe(401);
  }
});

test("there is no password sign-up, even with an allowed address", async () => {
  const body = { name: "Owner", email: "owner@example.com", password: "correct-horse" };
  expect((await client.admin("/api/auth/sign-up/email", { body })).ok).toBe(false);
  expect((await client.admin("/api/auth/sign-in/email", { body })).ok).toBe(false);
});

test("a Scout session of the same address is nothing to the admin site, nor the other way", async () => {
  const scout = await client.request("/api/auth/sign-up/email", { body: { name: "Owner", email: "owner@example.com", password: "correct-horse" } });
  expect((await client.admin("/api/sites", { cookie: cookiesFrom(scout) })).status).toBe(401);
  expect((await client.request("/api/me", { cookie: await signIn() })).status).toBe(401);
});

test("Scout's own site has none of the admin routes", async () => {
  const asha = await client.signUp("Asha");
  for (const path of ["/api/sites", "/api/runs", "/api/boards"]) expect((await asha(path)).status).toBe(404);
});

test("taking the address away locks the person out at once", async () => {
  const cookie = await signIn();
  await client.db.prepare("INSERT INTO allowed_emails (email) VALUES ('other@example.com')").run();
  const other = cookiesFrom(await signInWithGoogle(client.admin, { name: "Other", email: "other@example.com" }));
  expect((await client.admin("/api/sites", { cookie: other })).status).toBe(200);
  await client.db.prepare("DELETE FROM allowed_emails WHERE email = 'other@example.com'").run();
  expect((await client.admin("/api/sites", { cookie: other })).status).toBe(401);
  expect((await client.admin("/api/sites", { cookie })).status).toBe(200);
});

test("the owner adds boards once each, finds them, and changes a site's settings", async () => {
  const cookie = await signIn();
  const boards = [{ site: "ashby", slug: "Acme" }, { site: "ashby", slug: "acme" }, { site: "lever", slug: "Beta" }];
  expect(await (await client.admin("/api/boards", { cookie, body: { boards } })).json()).toEqual({ added: 2 });
  expect(await (await client.admin("/api/boards", { cookie, body: { boards } })).json()).toEqual({ added: 0 });

  const page = await (await client.admin("/api/boards?search=BET", { cookie })).json<BoardPage>();
  expect(page.boards).toMatchObject([{ site: "lever", slug: "Beta", state: "new" }]);

  const settings = { enabled: false, boardsPerRun: 10, hiringHours: 12, quietHours: 24, missingHours: 100 };
  expect((await client.admin("/api/sites/lever", { method: "PUT", cookie, body: settings })).status).toBe(204);
  const sites = await (await client.admin("/api/sites", { cookie })).json<SiteOverview[]>();
  expect(sites.find(({ site }) => site === "lever")).toMatchObject({ ...settings, boards: 1, due: 1, openJobs: 0, lastRun: null });
  expect((await client.admin("/api/sites/lever", { method: "PUT", cookie, body: { ...settings, boardsPerRun: 0 } })).status).toBe(400);
});
