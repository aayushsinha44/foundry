import type { Field, Level, Place, Skill } from "@scout/shared";
import { fieldOf, levelOf, skillsIn } from "./labels";
import { placesIn } from "./places";
import { isSoftware } from "./software-job";

/** A job as a site gives it. */
export type Posting = {
  externalId: string;
  title: string;
  company: string;
  location: string;
  url: string;
  remote: boolean;
  postedAt?: number;
  /** Plain text. Some sites give it only when asked for one job. */
  description?: string;
};

/** What is kept of a posting, and compared to see whether it changed. */
export type Listing = { externalId: string; title: string; company: string; location: string; url: string; field: Field; level: Level; places: Place[] };

export const isWanted = ({ remote, title }: Posting) => remote && isSoftware(title);

export const listingOf = ({ externalId, title, company, location, url }: Posting): Listing => ({
  externalId, title, company, location, url,
  field: fieldOf(title),
  level: levelOf(title),
  places: placesIn(`${title} | ${location}`),
});

export const skillsOf = ({ title, description = "" }: Posting): Skill[] => skillsIn(`${title}\n${description}`);
