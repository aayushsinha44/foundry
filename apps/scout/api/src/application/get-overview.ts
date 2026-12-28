import type { SiteOverview } from "@scout/shared";
import type { BoardRepository } from "./ports/board-repository";
import type { JobRepository } from "./ports/job-repository";
import type { RunRepository } from "./ports/run-repository";
import type { SiteRepository } from "./ports/site-repository";

const DAY = 24 * 60 * 60 * 1000;

/** How each site is doing: its boards, its jobs, those of the last day, and its last run. */
export class GetOverview {
  constructor(
    private sites: SiteRepository,
    private boards: BoardRepository,
    private jobs: JobRepository,
    private runs: RunRepository,
  ) {}

  async execute(now = new Date()): Promise<SiteOverview[]> {
    const [sites, boards, jobs, runs] = await Promise.all([
      this.sites.list(),
      this.boards.countBySite(now),
      this.jobs.countBySite(new Date(now.getTime() - DAY)),
      this.runs.latest(),
    ]);
    return sites.map((settings) => {
      const isIts = ({ site }: { site: string }) => site === settings.site;
      return {
        ...settings,
        ...(boards.find(isIts) ?? { boards: 0, live: 0, missing: 0, failing: 0, due: 0 }),
        ...(jobs.find(isIts) ?? { openJobs: 0, newJobs: 0 }),
        lastRun: runs.find(isIts) ?? null,
      };
    });
  }
}
