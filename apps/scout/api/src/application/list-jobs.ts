import type { JobPage, JobQuery } from "@scout/shared";
import type { JobRepository } from "./ports/job-repository";

export const PAGE_SIZE = 50;

/** One page of the open jobs that match, newest first, and how many there are in all. */
export class ListJobs {
  constructor(private jobs: JobRepository) {}

  async execute({ after, ...filter }: JobQuery): Promise<JobPage> {
    const now = Date.now();
    const [found, count] = await Promise.all([
      // One more than fits, to know whether there is a next page.
      this.jobs.page(filter, PAGE_SIZE + 1, now, after),
      this.jobs.count(filter, now),
    ]);
    const jobs = found.slice(0, PAGE_SIZE);
    return { jobs, next: found.length > PAGE_SIZE ? jobs.at(-1)!.id : null, count };
  }
}
