import { existsSync, readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { findLanguage, languages, lessonsOf } from "../app/content";
import { credits } from "../app/content/credits";
import { audioUrl, photoName, photoUrl } from "../app/lib/media";

/** Drawn for the app, so nobody to credit. */
const OWN_PHOTOS = ["one", "five", "seven"];

for (const language of languages) {
  const lessons = lessonsOf(language);
  const items = lessons.flatMap((lesson) => lesson.items);
  const missing = (urls: string[]) => urls.filter((url) => !existsSync(`public${url}`));

  test(`${language.name}: no two lessons or items share an id`, () => {
    for (const list of [lessons, items]) expect(new Set(list.map(({ id }) => id)).size).toBe(list.length);
  });

  test(`${language.name}: every item can be heard, and every word seen, with its photo credited`, () => {
    const words = lessons.filter(({ kind }) => kind === "words").flatMap((lesson) => lesson.items);
    expect(missing(items.map((item) => audioUrl(language, item)))).toEqual([]);
    expect(missing(words.map(photoUrl))).toEqual([]);
    expect(words.map(photoName).filter((name) => !credits[name] && !OWN_PHOTOS.includes(name))).toEqual([]);
  });

  test(`${language.name}: every lesson has enough to choose from, and no two answers read the same`, () => {
    for (const { items } of lessons) {
      expect(items.length).toBeGreaterThanOrEqual(4);
      for (const face of ["text", "roman", "meaning"] as const) expect(new Set(items.map((item) => item[face])).size).toBe(items.length);
    }
  });
}

test("no photo or credit is left over", () => {
  const used = new Set(languages.flatMap(lessonsOf).filter(({ kind }) => kind === "words").flatMap(({ items }) => items.map(photoName)));
  expect(readdirSync("public/media/photos").map((file) => file.replace(".webp", "")).filter((name) => !used.has(name))).toEqual([]);
  expect(Object.keys(credits).filter((name) => !used.has(name))).toEqual([]);
});

test("numbers are written in the language's own digits", () => {
  const texts = (code: string) => lessonsOf(findLanguage(code)!).filter(({ kind }) => kind === "numbers").flatMap(({ items }) => items.map(({ text }) => text));
  expect(texts("kn").slice(9, 12)).toEqual(["೯", "೧೦", "೧೧"]);
  expect(texts("or").slice(9, 12)).toEqual(["୯", "୧୦", "୧୧"]);
});

test("Kannada has its 49 letters, and five words for each of the 13 vowels", () => {
  const count = (kind: string) => lessonsOf(languages[0]!).filter((lesson) => lesson.kind === kind).map(({ items }) => items.length);
  expect(count("letters").reduce((sum, n) => sum + n)).toBe(49);
  expect(count("words")).toEqual(Array(13).fill(5));
});
