import { nameFrom, type SiteApi } from "./site-api";

type Job = {
  id: string;
  title: string;
  jobUrl: string;
  location?: string;
  secondaryLocations?: { location: string }[];
  isListed: boolean;
  isRemote: boolean | null;
  workplaceType: string | null;
  publishedAt?: string;
  descriptionPlain?: string;
};

export const ashby: SiteApi = {
  boardUrl: (slug) => `https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(slug)}`,
  postingsIn: ({ jobs }: { jobs: Job[] }, slug) =>
    jobs
      .filter((job) => job.isListed)
      .map((job) => ({
        externalId: job.id,
        title: job.title.trim(),
        company: nameFrom(slug),
        location: [job.location, ...(job.secondaryLocations ?? []).map(({ location }) => location)].filter(Boolean).join("; "),
        url: job.jobUrl,
        // A hybrid job can say it is remote too.
        remote: job.workplaceType ? job.workplaceType === "Remote" : job.isRemote === true,
        postedAt: job.publishedAt ? Date.parse(job.publishedAt) : undefined,
        description: job.descriptionPlain ?? "",
      })),
};
