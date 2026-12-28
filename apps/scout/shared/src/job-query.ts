import { z } from "zod";
import { sites } from "./board";
import { fields, keysOf, levels, skills } from "./labels";
import { placeIds } from "./places";

/** How far back "posted within" can go, in days. */
export const postedWithin = { "1": "Last 24 hours", "3": "Last 3 days", "7": "Last week", "30": "Last month" } as const;

/** What narrows the jobs down. All of them can be combined. */
export const jobFilterSchema = z.object({
  search: z.string().trim().max(100).optional().describe("Words in the title, company, location or skills. All must match."),
  place: z.enum(placeIds).optional().describe("Where the person would work from: a country's ISO code such as IN, or a region. Includes jobs open to the country's region or worldwide."),
  unstated: z.enum(["yes"]).optional().describe("With place, also gives jobs that only say Remote. Many of those turn out to be for one country."),
  field: z.enum(keysOf(fields)).optional(),
  level: z.enum(keysOf(levels)).optional(),
  skill: z.enum(keysOf(skills)).optional(),
  company: z.string().trim().max(200).optional().describe("The company's name, exactly as in a job."),
  site: z.enum(sites).optional().describe("The site the job is listed on."),
  posted: z.enum(keysOf(postedWithin)).optional().describe("Posted within this many days."),
});
export type JobFilter = z.infer<typeof jobFilterSchema>;
export const filterNames = jobFilterSchema.keyof().options;

/** `after` is the id of the last job seen. */
export const jobQuerySchema = jobFilterSchema.extend({
  after: z.coerce.number().int().positive().optional().describe("For the next page: `next` from the page before."),
});
export type JobQuery = z.infer<typeof jobQuerySchema>;
