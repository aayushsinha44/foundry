import type { Site } from "@scout/shared";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createTestDatabase } from "@foundry/testing";
import { SiteBoardReader } from "../src/adapters/ats/site-board-reader";
import { createDb } from "../src/adapters/db/db";
import { DrizzleBoardRepository } from "../src/adapters/db/drizzle-board-repository";
import { DrizzleJobRepository } from "../src/adapters/db/drizzle-job-repository";
import { DrizzleRunRepository } from "../src/adapters/db/drizzle-run-repository";
import { DrizzleSiteRepository } from "../src/adapters/db/drizzle-site-repository";
import { CheckBoard } from "../src/application/check-board";
import { RunChecks } from "../src/application/run-checks";
import { ashbyJob, fakeSites } from "./sites";

const HOUR = 60 * 60 * 1000;
const start = Date.parse("2026-12-28T00:00:00Z");

let db: ReturnType<typeof createDb>;
let checks: ReturnType<typeof build>;
const waits: number[] = [];

function build() {
  const boards = new DrizzleBoardRepository(db);
  const runs = new DrizzleRunRepository(db);
  const checkBoard = new CheckBoard(new SiteBoardReader(), boards, new DrizzleJobRepository(db));
  const run = new RunChecks(new DrizzleSiteRepository(db), boards, runs, checkBoard, async (ms) => waits.push(ms));
  return {
    boards,
    runs,
    run,
    add: (site: Site, ...slugs: string[]) => boards.add(slugs.map((slug) => ({ site, slug })), new Date(start)),
    /** The cron, this many hours after the start. */
    after: (hours: number) => run.all(new Date(start + hours * HOUR)),
    openJobs: async () => (await new DrizzleJobRepository(db).page({}, 1000, Date.now())).map(({ title }) => title).sort(),
    board: async () => (await boards.page({}, 1))[0]!,
  };
}

beforeEach(() => {
  db = createDb(createTestDatabase("migrations") as unknown as D1Database);
  checks = build();
  waits.length = 0;
});
afterEach(() => vi.unstubAllGlobals());

const hoursUntilNext = async () => Math.round(((await checks.board()).nextCheckAt - start) / HOUR);

test("keeps remote software jobs only, and reads what they are about", async () => {
  await checks.add("ashby", "acme-labs");
  fakeSites({
    "job-board/acme-labs": {
      body: {
        jobs: [
          ashbyJob("1", "Senior Backend Engineer"),
          ashbyJob("2", "Account Executive"),
          ashbyJob("3", "Frontend Engineer", { workplaceType: "Hybrid" }),
          ashbyJob("4", "Data Engineer", { isListed: false }),
        ],
      },
    },
  });
  await checks.after(0);

  const [job, ...others] = await new DrizzleJobRepository(db).page({}, 10, Date.now());
  expect(others).toEqual([]);
  expect(job).toMatchObject({ title: "Senior Backend Engineer", company: "Acme Labs", places: ["IN"], field: "backend", level: "senior", site: "ashby" });
  expect(job!.skills).toEqual(["go", "react", "postgres"]);
  expect(await checks.board()).toMatchObject({ state: "live", jobs: 3, remoteJobs: 1 });
  expect(await hoursUntilNext()).toBe(6);
});

test("the same job is saved once, changes in place, closes when gone, and opens again with the same id", async () => {
  await checks.add("ashby", "acme");
  const read = async (hours: number, ...jobs: object[]) => {
    fakeSites({ "job-board/acme": { body: { jobs } } });
    await checks.after(hours);
    return (await checks.runs.page("ashby", 1))[0]!;
  };
  const other = ashbyJob("2", "Rust Engineer");

  expect(await read(0, ashbyJob("1", "Backend Engineer"), other)).toMatchObject({ added: 2, closed: 0 });
  const id = (await db.all<{ id: number }>("SELECT id FROM jobs WHERE external_id = '1'"))[0]!.id;
  expect(await read(6, ashbyJob("1", "Backend Engineer"), other)).toMatchObject({ added: 0, closed: 0 });
  await read(12, ashbyJob("1", "Staff Backend Engineer"), other);
  expect(await checks.openJobs()).toEqual(["Rust Engineer", "Staff Backend Engineer"]);
  expect(await read(18, other)).toMatchObject({ added: 0, closed: 1 });
  expect(await checks.openJobs()).toEqual(["Rust Engineer"]);
  expect(await read(24, ashbyJob("1", "Staff Backend Engineer"), other)).toMatchObject({ added: 0 });
  expect(await db.all("SELECT id, closed_at FROM jobs WHERE external_id = '1'")).toEqual([{ id, closed_at: null }]);
});

test("a failure closes nothing, and the board is read again in an hour", async () => {
  await checks.add("ashby", "acme");
  fakeSites({ "job-board/acme": { body: { jobs: [ashbyJob("1", "Backend Engineer")] } } });
  await checks.after(0);
  fakeSites({ "job-board/acme": { status: 500 } });
  await checks.after(6);
  expect(await checks.openJobs()).toEqual(["Backend Engineer"]);
  expect(await checks.board()).toMatchObject({ state: "failing", lastError: "The site answered 500" });
  expect(await hoursUntilNext()).toBe(7);
  expect((await checks.runs.page("ashby", 1))[0]).toMatchObject({ boards: 1, failed: 1 });
});

test.each([["gone", { status: 404 }], ["empty", { body: { jobs: [] } }]])("a board that is suddenly %s closes its jobs only the second time", async (_, answer) => {
  await checks.add("ashby", "acme");
  fakeSites({ "job-board/acme": { body: { jobs: [ashbyJob("1", "Backend Engineer")] } } });
  await checks.after(0);
  fakeSites({ "job-board/acme": answer });
  await checks.after(6);
  expect(await checks.openJobs()).toEqual(["Backend Engineer"]);
  await checks.after(7);
  expect(await checks.openJobs()).toEqual([]);
});

test("a site that asks us to slow down stops the run, and the rest are read later", async () => {
  await checks.add("greenhouse", "a", "b", "c", "d", "e", "f");
  let calls = 0;
  const asked = fakeSites({ "boards-api": () => (++calls > 2 ? { status: 429 } : { body: { jobs: [] } }) });
  await checks.after(0);
  expect(asked.length).toBeLessThan(6);
  expect((await checks.runs.page("greenhouse", 1))[0]).toMatchObject({ boards: 2, failed: 0, error: expect.stringContaining("slow down") });
  fakeSites({ "boards-api": { body: { jobs: [] } } });
  await checks.after(1);
  expect((await checks.boards.page({ state: "live" }, 10)).length).toBe(6);
});

test("a run takes the site's limit, and the next goes on from there", async () => {
  await checks.add("lever", "a", "b", "c");
  const sites = new DrizzleSiteRepository(db);
  await sites.update({ ...(await sites.find("lever")), boardsPerRun: 2 });
  const asked = fakeSites({ "api.lever.co": { body: [] } });
  await checks.after(0);
  expect(asked.length).toBe(2);
  expect(waits).toEqual([1000, 1000]);
  await checks.after(0.1);
  expect(new Set(asked).size).toBe(3);
});

test("two runs of a site never go at once, unless the first was cut off, and one turned off does not run", async () => {
  const now = new Date(start);
  const cutOff = (minutes: number) => new Date(start + minutes * 60_000 - 15 * 60_000);
  expect(await checks.runs.start("lever", "cron", now, cutOff(0))).toBeDefined();
  expect(await checks.runs.start("lever", "manual", now, cutOff(5))).toBeUndefined();
  expect(await checks.runs.start("lever", "cron", now, cutOff(16))).toBeDefined();
  await expect(new RunChecks(new DrizzleSiteRepository(db), checks.boards, { ...checks.runs, start: async () => undefined } as never, {} as never).manual("lever")).rejects.toThrow("going on");

  const sites = new DrizzleSiteRepository(db);
  await sites.update({ ...(await sites.find("ashby")), enabled: false });
  await checks.after(0);
  expect(await checks.runs.page("ashby", 5)).toEqual([]);
});

test("Greenhouse descriptions are asked for new jobs only, 40 at a time", async () => {
  await checks.add("greenhouse", "acme");
  const jobs = Array.from({ length: 45 }, (_, i) => ({ id: i + 1, title: `Backend Engineer ${i}`, absolute_url: `u${i}`, location: { name: "Remote, US" }, company_name: "Acme" }));
  const answers = { "acme/jobs": { body: { jobs } }, "acme/jobs/": { body: { content: "&lt;p&gt;Kubernetes&lt;/p&gt;" } } };
  expect(await (async () => (fakeSites(answers), checks.after(0)))()).toBeUndefined();
  expect((await checks.openJobs()).length).toBe(40);
  expect(await hoursUntilNext()).toBe(1);
  const asked = fakeSites(answers);
  await checks.after(1);
  expect((await checks.openJobs()).length).toBe(45);
  expect(asked.length).toBe(1 + 5);
  const [job] = await new DrizzleJobRepository(db).page({ skill: "kubernetes" }, 1, Date.now());
  expect(job).toMatchObject({ company: "Acme", places: ["US"] });
});
