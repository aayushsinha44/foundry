import { AppError } from "@foundry/api";
import { pool, type Run, type Site, sites } from "@scout/shared";
import type { CheckBoard } from "./check-board";
import { TooManyRequests } from "./ports/board-reader";
import type { BoardRepository } from "./ports/board-repository";
import type { RunRepository } from "./ports/run-repository";
import type { SiteRepository } from "./ports/site-repository";

const MINUTE = 60 * 1000;
/** Longer than a Worker's cron can last, so a run that has not finished by then was cut off. */
const LONGEST_RUN = 15 * MINUTE;
const KEEP_RUNS = 14 * 24 * 60 * MINUTE;
/** A run started by hand is waited for in the browser, so it is short. */
const MANUAL_BOARDS = 20;

/** How each site is asked. Lever's robots.txt wants a second between requests. */
const pace: Record<Site, { atOnce: number; waitMs: number }> = {
  greenhouse: { atOnce: 3, waitMs: 0 },
  ashby: { atOnce: 2, waitMs: 0 },
  lever: { atOnce: 1, waitMs: 1000 },
};

/** Reads the boards that are due, the most overdue first, up to each site's limit. The next run goes on from there. */
export class RunChecks {
  constructor(
    private sites: SiteRepository,
    private boards: BoardRepository,
    private runs: RunRepository,
    private checkBoard: CheckBoard,
    private wait = (ms: number) => new Promise((done) => setTimeout(done, ms)),
  ) {}

  /** Every site that is on, at the same time. One that fails does not stop the others. */
  async all(now = new Date()) {
    await this.runs.removeBefore(new Date(now.getTime() - KEEP_RUNS));
    const settings = await this.sites.list();
    await Promise.all(
      sites.filter((site) => settings.some((one) => one.site === site && one.enabled)).map((site) => this.one(site, "cron", now).catch(console.error)),
    );
  }

  async manual(site: Site) {
    const isDone = await this.one(site, "manual", new Date());
    if (!isDone) throw new AppError("conflict", "A run of this site is going on. Wait for it to finish.");
  }

  /** Whether it ran: not while another run of the site is going, which would ask it too often. */
  private async one(site: Site, trigger: Run["trigger"], now: Date) {
    const id = await this.runs.start(site, trigger, now, new Date(now.getTime() - LONGEST_RUN));
    if (id === undefined) return false;

    const result = { boards: 0, failed: 0, added: 0, closed: 0, error: null as string | null };
    try {
      const settings = await this.sites.find(site);
      const limit = trigger === "manual" ? Math.min(MANUAL_BOARDS, settings.boardsPerRun) : settings.boardsPerRun;
      const due = await this.boards.claimDue(site, limit, now, new Date(now.getTime() + LONGEST_RUN));
      const { atOnce, waitMs } = pace[site];
      await pool(due, atOnce, async (board) => {
        // The rest stay due, and a later run takes them.
        if (result.error) return;
        try {
          const { failed, added, closed } = await this.checkBoard.execute(board, settings, now);
          result.boards++;
          result.failed += Number(failed);
          result.added += added;
          result.closed += closed;
        } catch (error) {
          if (!(error instanceof TooManyRequests)) throw error;
          result.error = error.message;
        }
        if (waitMs) await this.wait(waitMs);
      });
    } catch (error) {
      console.error(error);
      result.error = error instanceof Error ? error.message : String(error);
    }
    await this.runs.finish(id, result, new Date());
    return true;
  }
}
