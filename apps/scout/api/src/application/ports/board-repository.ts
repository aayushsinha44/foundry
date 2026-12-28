import type { Board, BoardDetails, BoardQuery, BoardState, Site, SiteOverview } from "@scout/shared";

export type ClaimedBoard = Board & { id: number; misses: number };

/** What reading a board changes about it. */
export type BoardResult = {
  state: BoardState;
  jobs?: number;
  remoteJobs?: number;
  misses?: number;
  lastError: string | null;
  checkedAt: Date;
  nextCheckAt: Date;
};

export interface BoardRepository {
  claimDue(site: Site, limit: number, now: Date, until: Date): Promise<ClaimedBoard[]>;
  find(id: number): Promise<ClaimedBoard | undefined>;
  save(id: number, result: BoardResult): Promise<void>;
  add(boards: Board[], now: Date): Promise<number>;
  page(query: BoardQuery, size: number): Promise<BoardDetails[]>;
  countBySite(now: Date): Promise<Pick<SiteOverview, "site" | "boards" | "live" | "missing" | "failing" | "due">[]>;
}
