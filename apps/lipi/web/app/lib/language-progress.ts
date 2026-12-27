import { lessonsOf } from "../content";
import type { Language } from "../content/types";
import { progressKey, useProgress } from "./progress";

/** How many of a language's lessons are done. */
export function useLanguageProgress(language: Language) {
  const progress = useProgress();
  const lessons = lessonsOf(language);
  return { done: lessons.filter((lesson) => progress[progressKey(language, lesson)]?.passedAt).length, total: lessons.length };
}
