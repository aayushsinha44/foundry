import { beforeEach, expect, test, vi } from "vitest";

const KEY = "lipi.progress.v1";
const saved = () => JSON.parse(storage.get(KEY) ?? "{}");
let storage: Map<string, string>;

/** The module as a page just opened has it, on a device that holds `stored`. */
async function open(stored?: string) {
  storage = new Map(stored ? [[KEY, stored]] : []);
  vi.stubGlobal("localStorage", { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, value) });
  vi.resetModules();
  return import("../app/lib/progress");
}

beforeEach(() => vi.unstubAllGlobals());

test("70% passes a lesson", async () => {
  const { isPass } = await open();
  expect([isPass({ correct: 7, total: 10 }), isPass({ correct: 3, total: 5 })]).toEqual([true, false]);
});

test("the best result is kept, and a lesson once passed stays passed", async () => {
  const { saveResult } = await open();
  saveResult("kn/a", { correct: 2, total: 5 });
  expect(saved()["kn/a"]).toEqual({ correct: 2, total: 5 });
  saveResult("kn/a", { correct: 5, total: 5 });
  const passed = saved()["kn/a"];
  expect(passed).toEqual({ correct: 5, total: 5, passedAt: expect.any(String) });
  saveResult("kn/a", { correct: 1, total: 5 });
  expect(saved()["kn/a"]).toEqual(passed);
});

test("other lessons are kept, and unreadable progress starts again", async () => {
  const other = { "kn/b": { correct: 4, total: 5 } };
  (await open(JSON.stringify(other))).saveResult("kn/a", { correct: 1, total: 5 });
  expect(saved()).toEqual({ ...other, "kn/a": { correct: 1, total: 5 } });
  (await open("not json")).saveResult("kn/a", { correct: 1, total: 5 });
  expect(saved()).toEqual({ "kn/a": { correct: 1, total: 5 } });
});
