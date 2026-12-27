import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";

/** D1 refuses a query with more, so tests must too. */
const MAX_PARAMETERS = 100;

type Row = Record<string, unknown>;

class Statement {
  constructor(
    private readonly db: DatabaseSync,
    private readonly sql: string,
    private readonly values: SQLInputValue[] = [],
  ) {}

  bind(...values: unknown[]) {
    if (values.length > MAX_PARAMETERS) throw new Error(`D1_ERROR: too many SQL variables: ${values.length}`);
    if (values.includes(undefined)) throw new Error("D1_TYPE_ERROR: Type 'undefined' not supported");
    return new Statement(this.db, this.sql, values.map((value) => (typeof value === "boolean" ? Number(value) : value)) as SQLInputValue[]);
  }

  /** At once, so that nothing comes between the statements of a batch. */
  execute() {
    const rows = this.db.prepare(this.sql).all(...this.values);
    return { success: true, results: rows.map((row): Row => ({ ...row })) };
  }

  async all() {
    return this.execute();
  }

  async run() {
    return this.execute();
  }

  async first(column?: string) {
    const [row] = this.execute().results;
    return row ? (column ? row[column] : row) : null;
  }

  async raw() {
    const statement = this.db.prepare(this.sql);
    statement.setReturnArrays(true);
    return statement.all(...this.values);
  }
}

/**
 * An empty, migrated database with the parts of D1's API that our apps use, in this process. D1 is SQLite, and
 * so is this. Miniflare's own D1 blocks the test at each `prepare` and `bind` to ask another process, which made
 * the tests too slow for CI.
 */
export function createTestDatabase(migrations: string) {
  const db = new DatabaseSync(":memory:");
  for (const file of readdirSync(migrations).filter((name) => name.endsWith(".sql")).sort()) {
    db.exec(readFileSync(`${migrations}/${file}`, "utf8"));
  }

  return {
    prepare: (sql: string) => new Statement(db, sql),
    /** All of them happen, or none. */
    batch: async (statements: Statement[]) => {
      db.exec("BEGIN");
      try {
        const results = statements.map((statement) => statement.execute());
        db.exec("COMMIT");
        return results;
      } catch (failure) {
        db.exec("ROLLBACK");
        throw failure;
      }
    },
  };
}
