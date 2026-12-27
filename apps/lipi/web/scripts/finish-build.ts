/**
 * Finishes the build: puts the 404 page where Cloudflare looks for it, and writes the service worker with the
 * list of files that make the app open offline.
 */
import { createHash } from "node:crypto";
import { readFile, readdir, rename, writeFile } from "node:fs/promises";

const BUILD = "build/client";
/** Not pages to open offline. The media is saved as lessons are opened. */
const SKIP = /^\/(media\/|404\.html|__spa-fallback\.html)/;

await rename(`${BUILD}/404/index.html`, `${BUILD}/404.html`);

const files = (await readdir(BUILD, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => `${entry.parentPath}/${entry.name}`.slice(BUILD.length))
  .filter((path) => !SKIP.test(path))
  .sort();

const hash = createHash("sha256");
for (const path of files) hash.update(path).update(await readFile(BUILD + path));

/** A page is asked for without its file name. */
const urls = files.map((path) => path.replace(/\/index\.html$/, "") || "/");

await writeFile(
  `${BUILD}/service-worker.js`,
  `const VERSION = "${hash.digest("hex").slice(0, 12)}";\nconst FILES = ${JSON.stringify(urls)};\n${await readFile("app/service-worker.js", "utf8")}`,
);
