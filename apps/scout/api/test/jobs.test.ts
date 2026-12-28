import type { JobPage } from "@scout/shared";
import { afterAll, expect, test, vi } from "vitest";
import { createChecks } from "../src/container";
import { connectAgent } from "./agent";
import { createClient } from "./client";
import { ashbyJob, fakeSites } from "./sites";

const client = await createClient();
afterAll(() => client.dispose());

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY).toISOString();
const checks = createChecks(client.env);
await checks.boards.add([{ site: "ashby", slug: "acme" }, { site: "ashby", slug: "many" }], new Date(0));
fakeSites({
  "job-board/acme": {
    body: {
      jobs: [
        ashbyJob("1", "Senior Backend Engineer", { publishedAt: daysAgo(0.5) }),
        ashbyJob("2", "C++ Developer", { location: "Remote - US", publishedAt: daysAgo(2), descriptionPlain: "" }),
        ashbyJob("3", "Staff Data Engineer", { location: "Europe", publishedAt: daysAgo(5), descriptionPlain: "" }),
        ashbyJob("4", "iOS Engineer", { location: "Remote", publishedAt: daysAgo(20), descriptionPlain: "" }),
        ashbyJob("5", "Security Engineer", { location: "Remote, Global", publishedAt: daysAgo(40), descriptionPlain: "" }),
      ],
    },
  },
  // All at the same moment, so that only the id puts them in order.
  "job-board/many": { body: { jobs: Array.from({ length: 60 }, (_, i) => ashbyJob(`m${i}`, `QA Engineer, Software ${i}`, { location: "Japan", publishedAt: daysAgo(60) })) } },
});
await checks.runChecks.all();
await checks.runChecks.all(new Date(Date.now() + 2 * 60 * 60 * 1000));
vi.unstubAllGlobals();

const asha = await client.signUp("Asha");
const search = async (query: Record<string, string>) => {
  const response = await asha(`/api/jobs?${new URLSearchParams(query)}`);
  expect(response.status).toBe(200);
  return response.json<JobPage>();
};
const titles = async (query: Record<string, string>) => (await search({ company: "Acme", ...query })).jobs.map(({ title }) => title);

test("jobs need a signed-in person", async () => {
  expect((await client.request("/api/jobs")).status).toBe(401);
});

test("the newest come first, and every filter narrows them down", async () => {
  expect(await titles({})).toEqual(["Senior Backend Engineer", "C++ Developer", "Staff Data Engineer", "iOS Engineer", "Security Engineer"]);
  expect(await titles({ place: "IN" })).toEqual(["Senior Backend Engineer", "Security Engineer"]);
  expect(await titles({ place: "IN", unstated: "yes" })).toEqual(["Senior Backend Engineer", "iOS Engineer", "Security Engineer"]);
  expect(await titles({ place: "DE" })).toEqual(["Staff Data Engineer", "Security Engineer"]);
  expect(await titles({ place: "worldwide" })).toEqual(["Security Engineer"]);
  expect(await titles({ field: "mobile" })).toEqual(["iOS Engineer"]);
  expect(await titles({ level: "staff" })).toEqual(["Staff Data Engineer"]);
  expect(await titles({ skill: "react" })).toEqual(["Senior Backend Engineer"]);
  expect(await titles({ posted: "3" })).toEqual(["Senior Backend Engineer", "C++ Developer"]);
  expect(await titles({ site: "lever" })).toEqual([]);
  expect(await titles({ place: "IN", level: "senior", skill: "go" })).toEqual(["Senior Backend Engineer"]);
  expect((await asha("/api/jobs?place=nowhere")).status).toBe(400);
});

test("search takes parts of words and signs, and never breaks", async () => {
  expect(await titles({ search: "back eng" })).toEqual(["Senior Backend Engineer"]);
  expect(await titles({ search: "c++" })).toEqual(["C++ Developer"]);
  expect(await titles({ search: "postgres" })).toEqual(["Senior Backend Engineer"]);
  for (const text of ['"', "AND OR NOT", "a*b(", "'; DROP TABLE jobs", "constructor", "***"]) await search({ search: text });
});

test("pages by the last id go through every job once", async () => {
  const seen: number[] = [];
  let after: number | null = null;
  do {
    const page: JobPage = await search(after ? { after: String(after) } : {});
    expect(page.count).toBe(65);
    seen.push(...page.jobs.map(({ id }) => id));
    after = page.next;
  } while (after);
  expect(seen.length).toBe(65);
  expect(new Set(seen).size).toBe(65);
});

test("an agent finds jobs with the same filters, and reads one", async () => {
  const agent = await connectAgent(client, asha);
  const found = await agent<{ count: number; jobs: { id: number; title: string; places: string[] }[] }>("search_jobs", { place: "IN", skill: "go" });
  expect(found.body.jobs[0]).toMatchObject({ title: "Senior Backend Engineer", places: ["India"], skills: expect.arrayContaining(["Go"]) });
  expect((await agent("get_job", { id: found.body.jobs[0]!.id })).body).toMatchObject({ company: "Acme" });
  expect(await agent("get_job", { id: 99999 })).toEqual({ error: true, body: "This job is closed, or does not exist." });
  expect((await agent<{ place: object }>("list_filters")).body.place).toMatchObject({ IN: "India", worldwide: "Worldwide" });
});

test("an agent without a token is told where to sign in", async () => {
  const response = await client.request("/mcp", { body: { jsonrpc: "2.0", id: 1, method: "tools/list" } });
  expect(response.status).toBe(401);
});

test("a new person is welcomed", () => {
  expect(client.sent).toEqual([expect.objectContaining({ to: "asha@example.com", subject: "Welcome to Scout, please confirm your email" })]);
});
