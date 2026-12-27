import type { Item, Lesson, LessonKind } from "./types";

export const letter = (text: string, id: string, roman: string, meaning: string, more?: Partial<Item>): Item => ({
  id: `letter-${id}`,
  text,
  roman,
  meaning,
  ...more,
});

type Word = [text: string, id: string, roman: string, meaning: string];

/** Words that have a letter. Their photos are found by `meaning`, so that languages share them. */
export const wordLesson = (letter: string, id: string, words: Word[], notes?: string[]): Lesson => ({
  id: `words-${id}`,
  title: `Words with ${letter}`,
  kind: "words",
  notes,
  items: words.map(([text, id, roman, meaning]) => ({ id, text, roman, meaning })),
});

type NumberWord = [value: number, say: string, roman: string];

/** Numbers, written in the language's own `digits`, from zero to nine. */
export const numberLesson = (digits: string, id: string, title: string, numbers: NumberWord[], notes?: string[]): Lesson => ({
  id: `numbers-${id}`,
  title,
  kind: "numbers",
  notes,
  items: numbers.map(([value, say, roman]) => ({
    id: `number-${value}`,
    text: String(value).replace(/\d/g, (digit) => digits[Number(digit)]!),
    say,
    roman,
    meaning: String(value),
  })),
});

type Phrase = [id: string, text: string, roman: string, meaning: string];

/** Things to say: sentences, or words with no photo. */
export const phraseLesson = (kind: LessonKind, id: string, title: string, phrases: Phrase[], notes?: string[]): Lesson => ({
  id,
  title,
  kind,
  notes,
  items: phrases.map(([id, text, roman, meaning]) => ({ id: `say-${id}`, text, roman, meaning })),
});
