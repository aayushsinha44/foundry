import type { Board } from "@scout/shared/board";

export type Source = "remote-jobs" | "yc" | "hacker-news";

export type Company = {
  name: string;
  website?: string;
  careersUrl?: string;
  board?: Board;
  sources: Source[];
};

/** A name without its case, spaces and punctuation, to compare it. */
export const nameKey = (name: string) => name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
