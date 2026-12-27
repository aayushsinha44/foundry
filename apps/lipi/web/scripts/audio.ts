/**
 * Makes the sound of every item that has none. To make one again, delete its file first.
 * Needs ELEVENLABS_API_KEY, and ffmpeg for letters.
 */
import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { runnerImport } from "vite";
import type { Item, Lesson } from "../app/content/types.ts";
import { speak } from "./elevenlabs.ts";
import { splitAtPauses } from "./split-at-pauses.ts";

/** Said alone, a letter comes out clipped. Said in a short row, each has its natural length. */
const ROW = 3;
const TRIES = 15;

const { module } = await runnerImport<typeof import("../app/content/index.ts")>("./app/content/index.ts");

async function speakRow(items: Item[], language: string) {
  for (let i = 0; i < TRIES; i++) {
    const parts = splitAtPauses(await speak(`${items.map((item) => item.text).join(" ... ")}.`, language), items.length);
    if (parts) return parts;
  }
  throw new Error(`No clear pauses between ${items.map((item) => item.text).join(" ")}`);
}

/** The items to say in one go. */
function rowsOf(lesson: Lesson) {
  if (lesson.kind !== "letters" || lesson.items[0]!.say) return lesson.items.map((item) => [item]);
  const count = Math.ceil(lesson.items.length / ROW);
  const size = Math.ceil(lesson.items.length / count);
  return Array.from({ length: count }, (_, i) => lesson.items.slice(i * size, (i + 1) * size));
}

for (const language of module.languages) {
  const fileOf = (item: Item) => `public/media/${language.code}/audio/${item.id}.mp3`;

  for (const lesson of module.lessonsOf(language)) {
    for (const row of rowsOf(lesson)) {
      if (row.every((item) => existsSync(fileOf(item)))) continue;
      const sounds = row.length > 1 ? await speakRow(row, language.code) : [await speak(row[0]!.say ?? row[0]!.text, language.code)];
      await Promise.all(row.map((item, i) => writeFile(fileOf(item), sounds[i]!)));
      console.log(row.map((item) => item.text).join(" "));
    }
  }
}
