/**
 * Finds the pages Common Crawl saw under an address, from its index files:
 * `cdx-*.gz` hold a sorted line per page, in blocks, and `cluster.idx` the first line of each block.
 */
import { gunzipSync } from "node:zlib";
import { get } from "./get.ts";
import { pool } from "@scout/shared/pool";

const STEP = 256 * 1024;
const LINE = 8 * 1024;

export async function pagesUnder(crawl: string, prefix: string) {
  const base = `https://data.commoncrawl.org/cc-index/collections/${crawl}/indexes`;

  async function bytes(file: string, start: number, length: number) {
    const response = await get(`${base}/${file}`, { Range: `bytes=${start}-${start + length - 1}` });
    if (response.status !== 206) throw new Error(`${crawl}/${file} answered ${response.status}`);
    const size = Number(response.headers.get("content-range")!.split("/")[1]);
    return { data: Buffer.from(await response.arrayBuffer()), size };
  }

  /** The complete lines from a place in cluster.idx. The first is dropped, as it is likely cut. */
  const linesAt = async (start: number, length: number) =>
    (await bytes("cluster.idx", start, length)).data.toString().split("\n").slice(1, -1);

  let low = 0;
  let high = (await bytes("cluster.idx", 0, 1)).size;
  while (high - low > STEP) {
    const middle = Math.floor((low + high) / 2);
    if ((await linesAt(middle, LINE))[0]! < prefix) low = middle;
    else high = middle;
  }

  // The block before the first match can end with matches of its own.
  const blocks: string[] = [];
  for (let start = low; ; start += STEP - LINE) {
    const lines = await linesAt(start, STEP);
    for (const line of lines) {
      if (line < prefix) blocks[0] = line;
      else if (line.startsWith(prefix) && !blocks.includes(line)) blocks.push(line);
    }
    if (!lines.length || (lines.at(-1)! > prefix && !lines.at(-1)!.startsWith(prefix))) break;
  }

  const pages = await pool(blocks, 4, async (block) => {
    const [, file, start, length] = block.split("\t");
    const { data } = await bytes(file!, Number(start), Number(length));
    const lines = gunzipSync(data).toString().split("\n");
    return lines.filter((line) => line.startsWith(prefix)).flatMap((line) => / \{"url": "([^"]+)"/.exec(line)?.[1] ?? []);
  });
  return pages.flat();
}
