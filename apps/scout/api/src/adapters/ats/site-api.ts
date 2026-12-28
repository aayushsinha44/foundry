import type { Posting } from "../../domain/posting";

/** One site's public API. */
export type SiteApi = {
  boardUrl: (slug: string) => string;
  postingsIn: (body: any, slug: string) => Posting[];
  /** Where to get one job's description, for a site whose list leaves it out. */
  jobUrl?: (slug: string, externalId: string) => string;
  descriptionIn?: (body: any) => string;
};

/** A company's name from its address on the site, for one that does not give it: "duck-duck-go" is Duck Duck Go. */
export const nameFrom = (slug: string) =>
  slug.split(/[-_ ]+/).filter(Boolean).map((word) => word[0]!.toUpperCase() + word.slice(1)).join(" ");

const entities: Record<string, string> = { lt: "<", gt: ">", quot: '"', amp: "&", nbsp: " ", "#39": "'" };

/** The words of some HTML, which may have been escaped once more, for looking up skills. */
export const textOf = (html: string) =>
  html.replace(/&(lt|gt|quot|amp|nbsp|#39);/g, (_, name: string) => entities[name]!).replace(/<[^>]*>/g, " ");
