import { nameFrom, type SiteApi, textOf } from "./site-api";

type Job = {
  id: string;
  text: string;
  hostedUrl: string;
  workplaceType?: string;
  categories?: { location?: string; allLocations?: string[] };
  createdAt?: number;
  descriptionPlain?: string;
  lists?: { content: string }[];
};

export const lever: SiteApi = {
  boardUrl: (slug) => `https://api.lever.co/v0/postings/${encodeURIComponent(slug)}?mode=json`,
  postingsIn: (jobs: Job[], slug) =>
    jobs.map((job) => ({
      externalId: job.id,
      title: job.text.trim(),
      company: nameFrom(slug),
      location: (job.categories?.allLocations ?? [job.categories?.location]).filter(Boolean).join("; "),
      url: job.hostedUrl,
      remote: job.workplaceType === "remote",
      postedAt: job.createdAt,
      description: [job.descriptionPlain ?? "", ...(job.lists ?? []).map(({ content }) => textOf(content))].join("\n"),
    })),
};
