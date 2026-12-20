import { type Post, type Stage, stageOf } from "@cadence/shared";
import { formatTime } from "./when";

/** Every stage, as the filter on Posts shows them. */
export const stageLabels: Record<Stage, string> = { draft: "Draft", ready: "Ready", scheduled: "Scheduled", posted: "Posted", aside: "Set aside" };

/** The board's columns, in order. Drafts are ideas, and stay on Posts. */
export const boardColumns = [
  { id: "ready", label: stageLabels.ready, empty: "No post is ready and without a time." },
  { id: "scheduled", label: stageLabels.scheduled, empty: "Nothing is waiting to go out." },
  { id: "posted", label: stageLabels.posted, empty: "Nothing was posted in the last 7 days." },
] as const satisfies { id: Stage; label: string; empty: string }[];

export type BoardStage = (typeof boardColumns)[number]["id"];

export const hasFailed = (post: Post) => post.targets.some(({ status }) => status === "failed");

/** When a post went or goes out, or how far it is without a time, in a few words. */
export function whenOf(post: Post) {
  if (!post.publishAt) return stageLabels[post.state];
  const time = formatTime(post.publishAt);
  if (hasFailed(post)) return `Failed ${time}`;
  if (stageOf(post) === "posted") return `Posted ${time}`;
  return post.targets.some(({ status }) => status === "posting" || status === "processing") ? "Going out now" : `Goes out ${time}`;
}

const byTime = (a: Post, b: Post) => (a.publishAt ?? "").localeCompare(b.publishAt ?? "");

/** The board's posts by column: ready ones newest first as they come, failed ones then the next to go out, and the last posted first. */
export function postsByStage(posts: Post[]): Record<BoardStage, Post[]> {
  const on = (stage: Stage) => posts.filter((post) => stageOf(post) === stage);
  return {
    ready: on("ready"),
    scheduled: on("scheduled").sort((a, b) => Number(hasFailed(b)) - Number(hasFailed(a)) || byTime(a, b)),
    posted: on("posted").sort((a, b) => byTime(b, a)),
  };
}
