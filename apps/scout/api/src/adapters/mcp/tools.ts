import { AppError } from "@foundry/api";
import { answer } from "@foundry/mcp";
import type { McpServer } from "@modelcontextprotocol/server";
import { countries, fields, type Job, jobQuerySchema, levels, placeName, regions, siteNames, skills } from "@scout/shared";
import { z } from "zod";
import { createJobs } from "../../container";

/** A job as an agent reads it, with names and dates in place of our codes. */
const shown = ({ postedAt, places, field, level, site, skills: asked, ...job }: Job) => ({
  ...job,
  places: places.map(placeName),
  field: fields[field],
  level: levels[level],
  skills: asked.map((skill) => skills[skill]),
  site: siteNames[site],
  posted: new Date(postedAt).toISOString().slice(0, 10),
});

/** Read-only tools say so, so that clients can run them without asking. */
const read = { readOnlyHint: true };

/** Scout's tools for agents. They only read, and give what the app shows. */
export function scoutTools(server: McpServer, env: Env) {
  server.registerTool(
    "search_jobs",
    {
      description:
        "Finds open remote software engineer jobs, newest first, 50 at a time. All filters can be combined, and list_filters gives their values. An empty `places` means the company only says it is remote. `url` is where to apply. `count` is how many match in all, and `next` goes in `after` for the next page.",
      inputSchema: jobQuerySchema,
      annotations: read,
    },
    (query) =>
      answer(async () => {
        const page = await createJobs(env).listJobs.execute(query);
        return { ...page, jobs: page.jobs.map(shown) };
      }),
  );

  server.registerTool(
    "get_job",
    {
      description: "One open job, by its id from search_jobs. Use it to see whether a job is still open.",
      inputSchema: z.object({ id: z.number().int().describe("The job's id, from search_jobs.") }),
      annotations: read,
    },
    ({ id }) =>
      answer(async () => {
        const job = await createJobs(env).jobs.find(id);
        if (!job) throw new AppError("not_found", "This job is closed, or does not exist.");
        return shown(job);
      }),
  );

  server.registerTool(
    "list_filters",
    { description: "The values search_jobs takes for place, field, level and skill, with what each means.", inputSchema: z.object({}), annotations: read },
    () =>
      answer(async () => ({
        place: { ...regions, ...Object.fromEntries(Object.entries(countries).map(([code, [name]]) => [code, name])) },
        field: fields,
        level: levels,
        skill: skills,
      })),
  );
}
