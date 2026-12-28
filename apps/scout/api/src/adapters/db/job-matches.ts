import { type JobFilter, placesOpenTo, type Skill, skills } from "@scout/shared";
import { and, eq, gte, isNull, or, sql } from "drizzle-orm";
import { boards, jobs } from "./schema";

const DAY = 24 * 60 * 60 * 1000;

const holds = (list: typeof jobs.skills | typeof jobs.places, values: string[]) =>
  sql`EXISTS (SELECT 1 FROM json_each(${list}) WHERE value IN (SELECT value FROM json_each(${JSON.stringify(values)})))`;

/**
 * What a person typed, as conditions: every word must start a word of the job. Full-text search drops signs,
 * so a skill written with them, such as C++, is looked up as a skill.
 */
function matchesSearch(search: string) {
  const words = search.toLowerCase().split(/\s+/);
  const isSigned = (word: string): word is Skill => word in skills && /[^a-z]/.test(word);
  const plain = words.filter((word) => !isSigned(word)).flatMap((word) => word.match(/[\p{L}\p{N}]+/gu) ?? []);
  const query = plain.map((word) => `"${word}"${word.length > 1 ? "*" : ""}`).join(" ");
  return [
    ...words.filter(isSigned).map((word) => holds(jobs.skills, [word])),
    query ? sql`${jobs.id} IN (SELECT rowid FROM jobs_search WHERE jobs_search MATCH ${query})` : undefined,
  ];
}

/** The open jobs a filter picks. Needs `boards` joined. */
export const jobMatches = ({ search, place, unstated, field, level, skill, company, site, posted }: JobFilter, now: number) =>
  and(
    isNull(jobs.closedAt),
    ...(search ? matchesSearch(search) : []),
    place ? or(holds(jobs.places, placesOpenTo(place)), unstated ? eq(sql`json_array_length(${jobs.places})`, 0) : undefined) : undefined,
    field ? eq(jobs.field, field) : undefined,
    level ? eq(jobs.level, level) : undefined,
    skill ? holds(jobs.skills, [skill]) : undefined,
    company ? eq(jobs.company, company) : undefined,
    site ? eq(boards.site, site) : undefined,
    posted ? gte(jobs.postedAt, new Date(now - Number(posted) * DAY)) : undefined,
  );
