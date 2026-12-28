import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { expect, test } from "vitest";

const sql = readFileSync("boards.sql", "utf8");

test("boards.sql adds only the boards that are missing, in statements that D1 takes", () => {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync("migrations/0000_init.sql", "utf8"));
  const count = () => (db.prepare("SELECT count(*) AS n FROM boards").get() as { n: number }).n;
  db.exec(sql);
  const all = count();
  expect(all).toBeGreaterThan(10_000);

  db.exec("UPDATE boards SET state = 'live', next_check_at = 5 WHERE id = 1; DELETE FROM boards WHERE id = 2");
  db.exec(sql);
  expect(count()).toBe(all);
  expect(db.prepare("SELECT state, next_check_at FROM boards WHERE id = 1").get()).toEqual({ state: "live", next_check_at: 5 });
  for (const statement of sql.split(";\n")) expect(Buffer.byteLength(statement)).toBeLessThan(100_000);
});
