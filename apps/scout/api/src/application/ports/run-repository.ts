import type { Run, Site } from "@scout/shared";

export type RunResult = Pick<Run, "boards" | "failed" | "added" | "closed" | "error">;

export interface RunRepository {
  /** The new run's id, or nothing while another of the same site is going, which started after `cutOffBefore`. */
  start(site: Site, trigger: Run["trigger"], now: Date, cutOffBefore: Date): Promise<number | undefined>;
  finish(id: number, result: RunResult, now: Date): Promise<void>;
  page(site: Site | undefined, size: number, after?: number): Promise<Run[]>;
  latest(): Promise<Run[]>;
  removeBefore(time: Date): Promise<void>;
}
