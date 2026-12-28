import { z } from "zod";
import { type Board, type Site, sites } from "./board";

const hours = z.coerce.number().int().min(1).max(24 * 30);

/** How one site is read. */
export const siteSettingsSchema = z.object({
  enabled: z.boolean(),
  /** The most boards in one run, which keeps us within what the site allows. */
  boardsPerRun: z.coerce.number().int().min(1).max(200),
  /** How long until a board is read again: with remote software jobs, without any, and gone. */
  hiringHours: hours,
  quietHours: hours,
  missingHours: hours,
});
export type SiteSettings = z.infer<typeof siteSettingsSchema> & { site: Site };

export const boardStates = { new: "Not read yet", live: "Live", missing: "Gone", failing: "Failing" } as const;
export type BoardState = keyof typeof boardStates;

export type BoardDetails = Board & {
  id: number;
  state: BoardState;
  /** Every job on it, and the remote software ones, when last read. */
  jobs: number;
  remoteJobs: number;
  lastError: string | null;
  checkedAt: number | null;
  nextCheckAt: number;
};

export const boardQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  site: z.enum(sites).optional(),
  state: z.enum(Object.keys(boardStates) as [BoardState, ...BoardState[]]).optional(),
  after: z.coerce.number().int().positive().optional(),
});
export type BoardQuery = z.infer<typeof boardQuerySchema>;
export type BoardPage = { boards: BoardDetails[]; next: number | null };

/** Boards to add, at most this many in one request. */
export const IMPORT_SIZE = 5000;
export const importSchema = z.object({
  boards: z.array(z.object({ site: z.enum(sites), slug: z.string().min(1).max(200) })).min(1).max(IMPORT_SIZE),
});

/** One go at the boards of one site that are due. */
export type Run = {
  id: number;
  site: Site;
  trigger: "cron" | "manual";
  startedAt: number;
  /** Null while it runs, or if it was cut off. */
  finishedAt: number | null;
  boards: number;
  failed: number;
  added: number;
  closed: number;
  error: string | null;
};
export type RunPage = { runs: Run[]; next: number | null };
export const runQuerySchema = z.object({ site: z.enum(sites).optional(), after: z.coerce.number().int().positive().optional() });
export const startRunSchema = z.object({ site: z.enum(sites) });

/** How a site is doing now. */
export type SiteOverview = SiteSettings & {
  boards: number;
  live: number;
  missing: number;
  failing: number;
  /** Boards whose time has come, which the next runs will read. */
  due: number;
  openJobs: number;
  newJobs: number;
  lastRun: Run | null;
};
