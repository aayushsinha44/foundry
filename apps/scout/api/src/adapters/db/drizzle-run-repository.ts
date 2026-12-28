import type { Run, Site } from "@scout/shared";
import { and, desc, eq, getTableColumns, inArray, lt, max, sql } from "drizzle-orm";
import type { RunRepository, RunResult } from "../../application/ports/run-repository";
import type { Db } from "./db";
import { runs } from "./schema";

const toRun = ({ startedAt, finishedAt, ...run }: typeof runs.$inferSelect): Run => ({
  ...run,
  startedAt: startedAt.getTime(),
  finishedAt: finishedAt?.getTime() ?? null,
});

export class DrizzleRunRepository implements RunRepository {
  constructor(private db: Db) {}

  /** In one statement, so that two at the same moment cannot both start. */
  async start(site: Site, trigger: Run["trigger"], now: Date, cutOffBefore: Date) {
    const [run] = await this.db.all<{ id: number }>(sql`
      INSERT INTO runs (site, "trigger", started_at)
      SELECT ${site}, ${trigger}, ${now.getTime()}
      WHERE NOT EXISTS (SELECT 1 FROM runs WHERE site = ${site} AND finished_at IS NULL AND started_at > ${cutOffBefore.getTime()})
      RETURNING id`);
    return run?.id;
  }

  async finish(id: number, result: RunResult, now: Date) {
    await this.db.update(runs).set({ ...result, finishedAt: now }).where(eq(runs.id, id));
  }

  async page(site: Site | undefined, size: number, after?: number) {
    const where = and(site ? eq(runs.site, site) : undefined, after ? lt(runs.id, after) : undefined);
    return (await this.db.select(getTableColumns(runs)).from(runs).where(where).orderBy(desc(runs.id)).limit(size)).map(toRun);
  }

  /** The last run of each site. */
  async latest() {
    const ids = this.db.select({ id: max(runs.id) }).from(runs).groupBy(runs.site);
    return (await this.db.select().from(runs).where(inArray(runs.id, ids))).map(toRun);
  }

  async removeBefore(time: Date) {
    await this.db.delete(runs).where(lt(runs.startedAt, time));
  }
}
