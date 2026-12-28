/** Collects the companies to look for jobs at, into data/companies.json. */
import { write } from "./data.ts";
import { merge } from "./merge.ts";
import { hackerNews } from "./sources/hacker-news.ts";
import { remoteJobs } from "./sources/remote-jobs.ts";
import { yc } from "./sources/yc.ts";

const found = await Promise.all([remoteJobs(), yc(), hackerNews()]);
const companies = merge(found.flat());

await write("companies", companies);

console.log(`remote-jobs ${found[0].length}, yc ${found[1].length}, hacker-news ${found[2].length}`);
console.log(`${companies.length} companies, ${companies.filter(({ board }) => board).length} with a known job board`);
