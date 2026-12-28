import { execFile } from "node:child_process";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { text } from "node:stream/consumers";
import { boardOf } from "@scout/shared/board";
import type { Company } from "../company.ts";
import { get } from "../get.ts";

const ARCHIVE = "https://codeload.github.com/remoteintech/remote-jobs/tar.gz/refs/heads/main";
const COMPANIES = "remote-jobs-main/src/companies";

/** Reads the front matter of every company file. */
export function parseCompanies(files: string): Company[] {
  return [...files.matchAll(/^---\n(title: [\s\S]*?)\n---$/gm)].flatMap(([, matter]) => {
    const field = (key: string) => new RegExp(`^${key}: *["']?(.+?)["']? *$`, "m").exec(matter!)?.[1];
    const name = field("title");
    const website = field("website");
    const careersUrl = field("careers_url");
    if (!name || !website) return [];
    return [{ name, website, careersUrl, board: careersUrl ? boardOf(careersUrl) : undefined, sources: ["remote-jobs"] }];
  });
}

export async function remoteJobs() {
  const { body } = await get(ARCHIVE);
  // One download of the repository, unpacked to standard output, instead of a request per company.
  const tar = execFile("tar", ["-xzOf", "-", COMPANIES], { maxBuffer: Infinity });
  const [files] = await Promise.all([text(tar.stdout!), pipeline(Readable.fromWeb(body!), tar.stdin!)]);
  return parseCompanies(files);
}
