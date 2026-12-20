import type { Post } from "./post";

/** How far a post got as a whole, in order. The API's query for each is in `drizzle-post-repository.ts`. */
export const stages = ["draft", "ready", "scheduled", "posted", "aside"] as const;
export type Stage = (typeof stages)[number];

/** Scheduled until it is out on every channel, so one that failed or is going out still shows as work to do. */
export function stageOf({ publishAt, state, targets }: Pick<Post, "publishAt" | "state" | "targets">): Stage {
  if (!publishAt) return state;
  const isOut = targets.every(({ status }) => status === "published") && new Date(publishAt) <= new Date();
  return isOut ? "posted" : "scheduled";
}
