import type { Item, Lesson, LessonKind } from "../content/types";

/** A way to show an item: as a sound, or as one of its parts. */
export type Face = "sound" | "text" | "roman" | "meaning" | "photo";
export type Question = { item: Item; ask: Face; answer: Face; options: Item[] };

const OPTIONS = 4;

/** What each kind of lesson asks, in turns: the face shown, and the face to pick. */
const forms: Record<LessonKind, [ask: Face, answer: Face][]> = {
  letters: [["sound", "text"], ["text", "roman"]],
  numbers: [["sound", "text"], ["text", "roman"], ["meaning", "text"]],
  words: [["photo", "text"], ["sound", "photo"], ["text", "meaning"]],
  sentences: [["sound", "meaning"], ["meaning", "text"]],
  story: [["sound", "meaning"], ["text", "meaning"]],
  grammar: [["meaning", "text"], ["text", "meaning"]],
};

function shuffle<T>(list: T[]): T[] {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/** One question for each item of a lesson, with wrong answers from the same lesson. */
export function makeQuiz({ items, kind }: Lesson): Question[] {
  return shuffle(items).map((item, i) => {
    const [ask, answer] = forms[kind][i % forms[kind].length]!;
    const others = items.filter((other) => other !== item && !(item.sound && other.sound === item.sound));
    return { item, ask, answer, options: shuffle([item, ...shuffle(others).slice(0, OPTIONS - 1)]) };
  });
}
