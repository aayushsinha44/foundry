import { expect, test } from "vitest";
import { languages, lessonsOf } from "../app/content";
import { makeQuiz } from "../app/lib/quiz";

const lessons = lessonsOf(languages[0]!);

test("a quiz asks about each item once, with the right answer among different options", () => {
  for (const lesson of lessons) {
    const quiz = makeQuiz(lesson);
    expect(quiz.map(({ item }) => item.id).sort()).toEqual(lesson.items.map(({ id }) => id).sort());
    for (const { item, ask, answer, options } of quiz) {
      expect(options).toContain(item);
      expect(new Set(options).size).toBe(options.length);
      expect(ask).not.toBe(answer);
    }
  }
});

test("letters that sound the same are never offered together", () => {
  const lesson = lessons.find(({ id }) => id === "consonants-sha")!;
  for (let i = 0; i < 50; i++) {
    for (const { item, options } of makeQuiz(lesson)) {
      if (item.twin) expect(options.map(({ id }) => id)).not.toContain(item.twin);
      expect(options.filter(({ twin }) => twin === item.id)).toEqual([]);
    }
  }
});
