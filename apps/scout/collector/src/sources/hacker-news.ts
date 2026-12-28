import { boardOf } from "@scout/shared/board";
import { type Company, nameKey } from "../company.ts";
import { getJson } from "../get.ts";

const API = "https://hn.algolia.com/api/v1";
const MONTHS = 6;

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#x27": "'", "#x2F": "/" };
const decode = (html: string) => html.replace(/&(amp|lt|gt|quot|#x27|#x2F);/g, (_, entity: string) => ENTITIES[entity]!);
const linksIn = (html: string) => [...html.matchAll(/href="([^"]+)"/g)].map(([, url]) => decode(url!));

/** Posts that lead with the role, or hide the company. */
const NOT_A_COMPANY = /\b(engineer|developer|confidential|stealth|looking for|head of)\b/i;

function websiteIn(header: string, post: string, name: string) {
  const sites = (html: string) => linksIn(html).filter((url) => URL.canParse(url) && !boardOf(url));
  return sites(header)[0] ?? sites(post).find((url) => nameKey(new URL(url).hostname).includes(nameKey(name)));
}

/** Posts start with a line such as "Company (https://company.com) | Role | Remote". Others are skipped. */
export function parsePost(html: string): Company | undefined {
  const header = html.split("<p>")[0]!;
  if (!header.includes("|")) return;
  const name = decode(header.replace(/<a .*?<\/a>|<[^>]+>/g, ""))
    .split("|")[0]!
    .replace(/\(.*?\)|\[.*?\]|https?:\/\/\S+/g, "")
    .replace(/[\s\-–—:,(]+$/, "")
    .trim();
  if (!name || name.length > 50 || NOT_A_COMPANY.test(name)) return;

  return {
    name,
    website: websiteIn(header, html, name),
    board: linksIn(html).map(boardOf).find((board) => board !== undefined),
    sources: ["hacker-news"],
  };
}

export async function hackerNews() {
  const { hits } = await getJson<{ hits: { objectID: string; title: string }[] }>(
    `${API}/search_by_date?tags=story,author_whoishiring&hitsPerPage=${MONTHS * 4}`,
  );
  const threads = hits.filter(({ title }) => title.startsWith("Ask HN: Who is hiring?")).slice(0, MONTHS);
  const posts = await Promise.all(
    threads.map(({ objectID }) => getJson<{ children: { text: string | null }[] }>(`${API}/items/${objectID}`)),
  );
  return posts.flatMap(({ children }) => children.flatMap(({ text }) => parsePost(text ?? "") ?? []));
}
