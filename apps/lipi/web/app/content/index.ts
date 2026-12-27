import { kannada } from "./kn";
import { odia } from "./or";
import type { Language, Lesson } from "./types";

/** Every language the app teaches. To add one, write its folder and list it here. */
export const languages: Language[] = [kannada, odia];

export const findLanguage = (code: string) => languages.find((language) => language.code === code);

/** Every lesson of a language, in the order to take them. */
export const lessonsOf = (language: Language): Lesson[] =>
  Object.values(language.units).flatMap((units) => units.flatMap((unit) => unit.lessons));

export const languagePath = (language: Language) => `/learn/${language.code}`;
export const lessonPath = (language: Language, lesson: Lesson) => `${languagePath(language)}/${lesson.id}`;
