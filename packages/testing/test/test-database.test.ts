import { expect, test } from "vitest";
import { createTestDatabase } from "../src";

const create = () => createTestDatabase(new URL("migrations", import.meta.url).pathname);
const count = (db: ReturnType<typeof create>) => db.prepare("SELECT count(*) AS n FROM notes").first("n");

test("migrations run in order, and rows come back as D1 gives them", async () => {
  const db = create();
  await db.prepare("INSERT INTO notes (id, done) VALUES (?, ?)").bind("a", true).run();
  expect((await db.prepare("SELECT * FROM notes").all()).results).toEqual([{ id: "a", done: 1, book_id: null }]);
  expect(await db.prepare("SELECT id, done FROM notes").raw()).toEqual([["a", 1]]);
  expect(await db.prepare("SELECT id FROM notes WHERE id = ?").bind("b").first()).toBeNull();
});

test("a batch happens whole or not at all", async () => {
  const db = create();
  const add = (id: string) => db.prepare("INSERT INTO notes (id, done) VALUES (?, 0)").bind(id);
  await expect(db.batch([add("a"), add("a")])).rejects.toThrow("UNIQUE constraint failed");
  expect(await count(db)).toBe(0);
  await db.batch([add("a"), add("b")]);
  expect(await count(db)).toBe(2);
});

test("what D1 refuses is refused", async () => {
  const db = create();
  await expect(db.prepare("INSERT INTO notes (id, done, book_id) VALUES ('a', 0, 'none')").run()).rejects.toThrow("FOREIGN KEY constraint failed");
  expect(() => db.prepare("SELECT 1").bind(...Array(101).fill(1))).toThrow("too many SQL variables");
  expect(() => db.prepare("SELECT ?").bind(undefined)).toThrow("not supported");
});
