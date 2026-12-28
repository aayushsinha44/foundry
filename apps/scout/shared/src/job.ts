import type { Site } from "./board";
import type { Field, Level, Skill } from "./labels";
import type { Place } from "./places";

/** An open remote software job. Times are milliseconds. */
export type Job = {
  id: number;
  title: string;
  company: string;
  /** As the company wrote it. */
  location: string;
  /** What the location means. Empty when it does not say. */
  places: Place[];
  field: Field;
  level: Level;
  skills: Skill[];
  site: Site;
  url: string;
  postedAt: number;
};

/** `next` is the id to go on after, or null on the last page. `count` is every job that matches. */
export type JobPage = { jobs: Job[]; next: number | null; count: number };
