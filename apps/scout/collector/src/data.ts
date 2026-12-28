import { mkdir, readFile, writeFile } from "node:fs/promises";

export const read = async <T>(name: string) => JSON.parse(await readFile(`data/${name}.json`, "utf8")) as T;

export async function write(name: string, value: unknown) {
  await mkdir("data", { recursive: true });
  await writeFile(`data/${name}.json`, `${JSON.stringify(value, null, 2)}\n`);
}
