import type { StageId } from "./types";

export type Stage = { id: StageId; name: string; level: string; text: string };

/** The way from the first letter to fluent, the same for every language. */
export const stages: Stage[] = [
  { id: "seedling", name: "Seedling", level: "Beginner", text: "Letters and their sounds, numbers, first words, short sentences and basic grammar." },
  { id: "sapling", name: "Sapling", level: "Intermediate", text: "Harder spellings and sounds, tenses and everyday conversations." },
  { id: "banyan", name: "Banyan", level: "Advanced", text: "Stories, idioms, and formal and spoken language." },
];
