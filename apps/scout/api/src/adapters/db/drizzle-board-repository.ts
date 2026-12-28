import type { Board, BoardDetails, BoardQuery, Site } from "@scout/shared";
import { and, asc, eq, getTableColumns, gt, sql } from "drizzle-orm";
import type { BoardRepository, BoardResult, ClaimedBoard } from "../../application/ports/board-repository";
import type { Db } from "./db";
import { boards } from "./schema";

const { misses, ...details } = getTableColumns(boards);
const claimed = { id: boards.id, site: boards.site, slug: boards.slug, misses: boards.misses };

export class DrizzleBoardRepository implements BoardRepository {
  constructor(private db: Db) {}

  /** The most overdue boards. They count as taken until `until`, so that no other run reads them too. */
  claimDue(site: Site, limit: number, now: Date, until: Date): Promise<ClaimedBoard[]> {
    return this.db
      .update(boards)
      .set({ nextCheckAt: until })
      .where(
        sql`${boards.id} IN (SELECT id FROM boards WHERE site = ${site} AND next_check_at <= ${now.getTime()} ORDER BY next_check_at LIMIT ${limit})`,
      )
      .returning(claimed);
  }

  async find(id: number): Promise<ClaimedBoard | undefined> {
    const [board] = await this.db.select(claimed).from(boards).where(eq(boards.id, id));
    return board;
  }

  async save(id: number, result: BoardResult) {
    await this.db.update(boards).set(result).where(eq(boards.id, id));
  }

  /** Adds the ones that are new, due at once, and gives how many. As one value, since D1 takes only 100. */
  async add(found: Board[], now: Date) {
    const added = await this.db.all(sql`
      INSERT INTO boards (site, slug, next_check_at)
      SELECT value ->> 'site', value ->> 'slug', ${now.getTime()} FROM json_each(${JSON.stringify(found)}) WHERE true
      ON CONFLICT DO NOTHING
      RETURNING id`);
    return added.length;
  }

  async page({ search, site, state, after }: BoardQuery, size: number): Promise<BoardDetails[]> {
    const rows = await this.db
      .select(details)
      .from(boards)
      .where(
        and(
          search ? sql`instr(lower(${boards.slug}), ${search.toLowerCase()}) > 0` : undefined,
          site ? eq(boards.site, site) : undefined,
          state ? eq(boards.state, state) : undefined,
          after ? gt(boards.id, after) : undefined,
        ),
      )
      .orderBy(asc(boards.id))
      .limit(size);
    return rows.map(({ checkedAt, nextCheckAt, ...board }) => ({
      ...board,
      checkedAt: checkedAt?.getTime() ?? null,
      nextCheckAt: nextCheckAt.getTime(),
    }));
  }

  countBySite(now: Date) {
    const countIf = (condition: ReturnType<typeof sql>) => sql<number>`count(*) FILTER (WHERE ${condition})`;
    return this.db
      .select({
        site: boards.site,
        boards: sql<number>`count(*)`,
        live: countIf(sql`${boards.state} = 'live'`),
        missing: countIf(sql`${boards.state} = 'missing'`),
        failing: countIf(sql`${boards.state} = 'failing'`),
        due: countIf(sql`${boards.nextCheckAt} <= ${now.getTime()}`),
      })
      .from(boards)
      .groupBy(boards.site);
  }
}
