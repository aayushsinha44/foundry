import { saysRemote } from "../../domain/software-job";
import { nameFrom, type SiteApi, textOf } from "./site-api";

type Job = { id: number; title: string; absolute_url: string; company_name?: string; location?: { name: string | null }; first_published?: string };

const api = "https://boards-api.greenhouse.io/v1/boards";

/** Its list can have descriptions too, but then a large company's is too big for a Worker's memory. */
export const greenhouse: SiteApi = {
  boardUrl: (slug) => `${api}/${encodeURIComponent(slug)}/jobs`,
  postingsIn: ({ jobs }: { jobs: Job[] }, slug) =>
    jobs.map((job) => {
      const location = job.location?.name ?? "";
      return {
        externalId: String(job.id),
        title: job.title.trim(),
        company: job.company_name?.trim() || nameFrom(slug),
        location,
        url: job.absolute_url,
        remote: saysRemote(`${job.title} ${location}`),
        postedAt: job.first_published ? Date.parse(job.first_published) : undefined,
      };
    }),
  jobUrl: (slug, id) => `${api}/${encodeURIComponent(slug)}/jobs/${id}`,
  descriptionIn: ({ content }: { content?: string }) => textOf(content ?? ""),
};
