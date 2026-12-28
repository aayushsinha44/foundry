/** The sites whose public APIs Scout reads. */
export const sites = ["greenhouse", "ashby", "lever"] as const;
export type Site = (typeof sites)[number];
export const siteNames: Record<Site, string> = { greenhouse: "Greenhouse", ashby: "Ashby", lever: "Lever" };

/** Where a company lists its jobs. The slug is its name in the site's API. */
export type Board = { site: Site; slug: string };

const patterns: [Site, RegExp][] = [
  ["greenhouse", /\/\/(?:job-)?boards\.greenhouse\.io\/(?:embed\/job_(?:board|app)\?(?:.*&)?for=)?([\w-]+)/],
  ["lever", /\/\/jobs\.lever\.co\/([\w.-]+)/],
  ["ashby", /\/\/jobs\.ashbyhq\.com\/([\w.%-]+)/],
];

/** The board a link belongs to, if it is one of ours. */
export function boardOf(url: string): Board | undefined {
  for (const [site, pattern] of patterns) {
    const slug = pattern.exec(url)?.[1];
    if (slug && slug !== "embed" && !/%(?![\da-f]{2})/i.test(slug)) return { site, slug: decodeURIComponent(slug) };
  }
}

/** Sorted, without repeats. Only Lever tells upper and lower case apart. */
export function uniqueBoards(boards: Board[]) {
  const byKey = new Map(
    boards.map(({ site, slug }) => {
      const board = { site, slug: site === "lever" ? slug : slug.toLowerCase() };
      return [`${board.site}/${board.slug}`, board];
    }),
  );
  return [...byKey].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, board]) => board);
}
