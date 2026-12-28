import type { Job, JobFilter, SiteOverview, Skill } from "@scout/shared";
import type { Listing } from "../../domain/posting";

export type NewJob = Listing & { skills: Skill[]; postedAt: number };
/** `closed` has the ids of the site. */
export type JobChanges = { added: NewJob[]; changed: Listing[]; closed: string[] };

export interface JobRepository {
  ofBoard(boardId: number): Promise<(Listing & { closedAt: Date | null })[]>;
  save(boardId: number, changes: JobChanges, now: Date): Promise<void>;
  page(filter: JobFilter, size: number, now: number, after?: number): Promise<Job[]>;
  count(filter: JobFilter, now: number): Promise<number>;
  find(id: number): Promise<Job | undefined>;
  countBySite(since: Date): Promise<Pick<SiteOverview, "site" | "openJobs" | "newJobs">[]>;
}
