import type { Config } from "@react-router/dev/config";
import { languagePath, languages, lessonPath, lessonsOf } from "./app/content";

export default {
  // No server: every page is built to plain HTML, so it shows before any script runs.
  ssr: false,
  prerender: [
    "/",
    "/404",
    "/credits",
    "/learn",
    ...languages.flatMap((language) => [
      languagePath(language),
      ...lessonsOf(language).map((lesson) => lessonPath(language, lesson)),
    ]),
  ],
} satisfies Config;
