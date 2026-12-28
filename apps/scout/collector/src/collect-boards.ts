/** Collects the job boards of every company, into data/boards.json. Fixed crawls give the same boards each time. */
import { boardOf, type Site, uniqueBoards } from "@scout/shared/board";
import { pagesUnder } from "./common-crawl.ts";
import type { Company } from "./company.ts";
import { read, write } from "./data.ts";
import { pool } from "@scout/shared/pool";

const RECENT = ["CC-MAIN-2026-51", "CC-MAIN-2026-47", "CC-MAIN-2026-43"];
/** Lever has turned Common Crawl away since late 2025. */
const BEFORE_LEVER_LEFT = ["CC-MAIN-2025-30", "CC-MAIN-2025-05"];

const PLACES: [prefix: string, crawls: string[]][] = [
  ["io,greenhouse,boards)/", RECENT],
  ["io,greenhouse,job-boards)/", RECENT],
  ["com,ashbyhq,jobs)/", RECENT],
  ["co,lever,jobs)/", BEFORE_LEVER_LEFT],
];

const lookups = PLACES.flatMap(([prefix, crawls]) => crawls.map((crawl) => ({ prefix, crawl })));
const pages = await pool(lookups, 4, ({ crawl, prefix }) => pagesUnder(crawl, prefix));
const known = (await read<Company[]>("companies")).flatMap(({ board }) => board ?? []);
const boards = uniqueBoards([...known, ...pages.flat().flatMap((url) => boardOf(url) ?? [])]);

await write("boards", boards);
const count = (site: Site) => boards.filter((board) => board.site === site).length;
console.log(`${boards.length} boards: greenhouse ${count("greenhouse")}, ashby ${count("ashby")}, lever ${count("lever")}`);
