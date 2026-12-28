import type { SiteSettings } from "@scout/shared";
import { isWanted, type Listing, listingOf, type Posting, skillsOf } from "../domain/posting";
import { type BoardReader, TooManyRequests } from "./ports/board-reader";
import type { BoardRepository, ClaimedBoard } from "./ports/board-repository";
import type { JobRepository, NewJob } from "./ports/job-repository";

const HOUR = 60 * 60 * 1000;
/** A board that failed, or looks gone for the first time, is read again after this long. */
const RECHECK_HOURS = 1;
/** New jobs taken at a time, as each can take a request for its description. The rest are taken at the next check. */
const MOST_NEW = 40;

export type Checked = { failed: boolean; added: number; closed: number };

const isSame = (a: Listing, b: Listing) => (Object.keys(b) as (keyof Listing)[]).every((key) => JSON.stringify(a[key]) === JSON.stringify(b[key]));

/** Reads a board, and saves which of its jobs are new, changed or gone. */
export class CheckBoard {
  constructor(
    private reader: BoardReader,
    private boards: BoardRepository,
    private jobs: JobRepository,
  ) {}

  async execute(board: ClaimedBoard, settings: SiteSettings, now = new Date()): Promise<Checked> {
    const inHours = (hours: number) => new Date(now.getTime() + hours * HOUR);
    try {
      const postings = await this.reader.read(board);
      const known = await this.jobs.ofBoard(board.id);
      const open = known.filter((job) => !job.closedAt);

      // Gone, or suddenly empty: the site may be at fault, so nothing closes until the next time says the same.
      const isGone = !postings;
      if (isGone || (postings.length === 0 && open.length > 0)) {
        const isSure = board.misses > 0 || open.length === 0;
        const closed = isSure ? open.map((job) => job.externalId) : [];
        await this.jobs.save(board.id, { added: [], changed: [], closed }, now);
        await this.boards.save(board.id, {
          state: isGone ? "missing" : "live",
          misses: board.misses + 1,
          ...(isSure && { jobs: 0, remoteJobs: 0 }),
          lastError: null,
          checkedAt: now,
          nextCheckAt: inHours(!isSure ? RECHECK_HOURS : isGone ? settings.missingHours : settings.quietHours),
        });
        return { failed: false, added: 0, closed: closed.length };
      }

      const wanted = new Map(postings.filter(isWanted).map((posting) => [posting.externalId, posting]));
      const knownById = new Map(known.map((job) => [job.externalId, job]));
      const isNew = ({ externalId }: Posting) => !knownById.has(externalId);
      const fresh = [...wanted.values()].filter(isNew);
      const added: NewJob[] = [];
      for (const posting of fresh.slice(0, MOST_NEW)) added.push(await this.newJob(board, posting, now));
      const changed: Listing[] = [];
      for (const posting of wanted.values()) {
        const listing = listingOf(posting);
        const before = knownById.get(posting.externalId);
        if (before && (before.closedAt || !isSame(before, listing))) changed.push(listing);
      }
      const closed = open.filter((job) => !wanted.has(job.externalId)).map((job) => job.externalId);

      await this.jobs.save(board.id, { added, changed, closed }, now);
      await this.boards.save(board.id, {
        state: "live",
        jobs: postings.length,
        remoteJobs: wanted.size,
        misses: 0,
        lastError: null,
        checkedAt: now,
        nextCheckAt: inHours(fresh.length > MOST_NEW ? RECHECK_HOURS : wanted.size > 0 ? settings.hiringHours : settings.quietHours),
      });
      return { failed: false, added: added.length, closed: closed.length };
    } catch (error) {
      if (error instanceof TooManyRequests) throw error;
      const lastError = (error instanceof Error ? error.message : String(error)).slice(0, 300);
      await this.boards.save(board.id, { state: "failing", lastError, checkedAt: now, nextCheckAt: inHours(RECHECK_HOURS) });
      return { failed: true, added: 0, closed: 0 };
    }
  }

  private async newJob(board: ClaimedBoard, posting: Posting, now: Date): Promise<NewJob> {
    const described = await this.reader.describe(board, posting);
    // Some companies set a date to come, which would keep the job on top.
    return { ...listingOf(posting), skills: skillsOf(described), postedAt: Math.min(posting.postedAt ?? now.getTime(), now.getTime()) };
  }
}
