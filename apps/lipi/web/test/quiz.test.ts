import { expect, test } from "vitest";
import { languages, lessonsOf } from "../app/content";
import { makeQuiz } from "../app/lib/quiz";

const lessons = languages.flatMap(lessonsOf);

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
  const alike = lessons.filter(({ items }) => items.some(({ sound }) => sound));
  expect(alike.length).toBeGreaterThan(1);
  for (const lesson of alike.flatMap((lesson) => Array(20).fill(lesson) as typeof alike)) {
    for (const { item, options } of makeQuiz(lesson)) {
      expect(options.filter(({ sound }) => sound && sound === item.sound).length).toBeLessThanOrEqual(1);
      expect(options.length).toBeGreaterThanOrEqual(3);
    }
  }
});
