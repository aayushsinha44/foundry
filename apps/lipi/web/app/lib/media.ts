import type { Item, Language, Lesson } from "../content/types";

export const audioUrl = (language: Language, item: Item) => `/media/${language.code}/audio/${item.id}.mp3`;
export const photoUrl = (language: Language, item: Item) => `/media/${language.code}/photos/${item.id}.webp`;

/** The service worker answers from this cache, see app/service-worker.js. */
const MEDIA_CACHE = "lipi-media";

/** Keeps a lesson's sounds and photos on the device, so that it works offline once opened. */
export async function saveLesson(language: Language, lesson: Lesson) {
  if (!("caches" in window)) return;
  const cache = await caches.open(MEDIA_CACHE);
  const urls = lesson.items.flatMap((item) => [
    audioUrl(language, item),
    ...(lesson.kind === "words" ? [photoUrl(language, item)] : []),
  ]);
  const saved = await Promise.all(urls.map((url) => cache.match(url)));
  await cache.addAll(urls.filter((_, i) => !saved[i]));
}

let playing: HTMLAudioElement | undefined;

/** Plays a sound, in place of the one before it. A browser may refuse before the first tap, which is fine. */
export function play(url: string) {
  playing?.pause();
  playing = new Audio(url);
  playing.play().catch(() => {});
}
