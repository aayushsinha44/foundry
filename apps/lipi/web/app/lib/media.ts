import type { Item, Language, Lesson } from "../content/types";

export const audioUrl = (language: Language, item: Item) => `/media/${language.code}/audio/${item.id}.mp3`;
/** The same for every language, as a photo shows what a word means. */
export const photoName = ({ meaning }: Item) => meaning.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const photoUrl = (item: Item) => `/media/photos/${photoName(item)}.webp`;

/** The service worker answers from this cache, see app/service-worker.js. */
const MEDIA_CACHE = "lipi-media";

/** Keeps a lesson's sounds and photos on the device, so that it works offline once opened. */
export async function saveLesson(language: Language, lesson: Lesson) {
  if (!("caches" in window)) return;
  const cache = await caches.open(MEDIA_CACHE);
  const urls = lesson.items.flatMap((item) => [
    audioUrl(language, item),
    ...(lesson.kind === "words" ? [photoUrl(item)] : []),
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
