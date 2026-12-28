import type { Board, Site } from "@scout/shared";
import { type BoardReader, TooManyRequests } from "../../application/ports/board-reader";
import type { Posting } from "../../domain/posting";
import { ashby } from "./ashby";
import { greenhouse } from "./greenhouse";
import { lever } from "./lever";
import type { SiteApi } from "./site-api";

const apis: Record<Site, SiteApi> = { greenhouse, ashby, lever };
const TIMEOUT = 20_000;

/** The answer, or nothing if there is no such page. */
async function get(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT) });
  if (response.ok) return response.json();
  await response.body?.cancel();
  if (response.status === 404) return undefined;
  if (response.status === 429) throw new TooManyRequests();
  throw new Error(`The site answered ${response.status}`);
}

/** Reads boards from the sites' public APIs. */
export class SiteBoardReader implements BoardReader {
  async read({ site, slug }: Board) {
    const body = await get(apis[site].boardUrl(slug));
    return body === undefined ? undefined : apis[site].postingsIn(body, slug);
  }

  async describe({ site, slug }: Board, posting: Posting) {
    const { jobUrl, descriptionIn } = apis[site];
    if (posting.description !== undefined || !jobUrl || !descriptionIn) return posting;
    const body = await get(jobUrl(slug, posting.externalId));
    return body === undefined ? posting : { ...posting, description: descriptionIn(body) };
  }
}
