import type { Job, JobFilter } from "@scout/shared";
import { and, count, desc, eq, gte, isNull, type SQL, sql } from "drizzle-orm";
import type { JobChanges, JobRepository } from "../../application/ports/job-repository";
import type { Db } from "./db";
import { jobMatches } from "./job-matches";
import { boards, jobs } from "./schema";

const listing = {
  externalId: jobs.externalId,
  title: jobs.title,
  company: jobs.company,
  location: jobs.location,
  url: jobs.url,
  field: jobs.field,
  level: jobs.level,
  places: jobs.places,
};

export class DrizzleJobRepository implements JobRepository {
  constructor(private db: Db) {}

  /** Everything a board ever had, so that a job that comes back is known. */
  ofBoard(boardId: number) {
    return this.db.select({ ...listing, closedAt: jobs.closedAt }).from(jobs).where(eq(jobs.boardId, boardId));
  }

  async save(boardId: number, { added, changed, closed }: JobChanges, now: Date) {
    const at = now.getTime();
    // Lists go as one JSON value, since D1 takes only 100 in a statement.
    if (added.length > 0) {
      await this.db.run(sql`
        INSERT INTO jobs (board_id, external_id, title, company, location, url, field, level, places, skills, posted_at, first_seen_at)
        SELECT ${boardId}, value ->> 'externalId', value ->> 'title', value ->> 'company', value ->> 'location', value ->> 'url',
          value ->> 'field', value ->> 'level', value -> 'places', value -> 'skills', value ->> 'postedAt', ${at}
        FROM json_each(${JSON.stringify(added)})`);
    }
    for (const { externalId, ...values } of changed) {
      await this.db.update(jobs).set({ ...values, closedAt: null }).where(and(eq(jobs.boardId, boardId), eq(jobs.externalId, externalId)));
    }
    if (closed.length > 0) {
      await this.db
        .update(jobs)
        .set({ closedAt: now })
        .where(and(eq(jobs.boardId, boardId), sql`${jobs.externalId} IN (SELECT value FROM json_each(${JSON.stringify(closed)}))`));
    }
  }

  /** Newest first. The id makes the order certain, which paging relies on. */
  page(filter: JobFilter, size: number, now: number, after?: number) {
    const position = sql`(${jobs.postedAt}, ${jobs.id}) < (SELECT posted_at, id FROM jobs WHERE id = ${after})`;
    return this.select(and(jobMatches(filter, now), after ? position : undefined), size);
  }

  async count(filter: JobFilter, now: number) {
    const [row] = await this.db.select({ count: count() }).from(jobs).innerJoin(boards, eq(boards.id, jobs.boardId)).where(jobMatches(filter, now));
    return row!.count;
  }

  async find(id: number) {
    const [job] = await this.select(and(eq(jobs.id, id), isNull(jobs.closedAt)), 1);
    return job;
  }

  countBySite(since: Date) {
    return this.db
      .select({ site: boards.site, openJobs: count(), newJobs: sql<number>`count(*) FILTER (WHERE ${gte(jobs.firstSeenAt, since)})` })
      .from(jobs)
      .innerJoin(boards, eq(boards.id, jobs.boardId))
      .where(isNull(jobs.closedAt))
      .groupBy(boards.site);
  }

  private async select(where: SQL | undefined, size: number): Promise<Job[]> {
    const { externalId, ...shown } = listing;
    const rows = await this.db
      .select({ id: jobs.id, ...shown, skills: jobs.skills, site: boards.site, postedAt: jobs.postedAt })
      .from(jobs)
      .innerJoin(boards, eq(boards.id, jobs.boardId))
      .where(where)
      .orderBy(desc(jobs.postedAt), desc(jobs.id))
      .limit(size);
    return rows.map((row) => ({ ...row, postedAt: row.postedAt.getTime() }));
  }
}
