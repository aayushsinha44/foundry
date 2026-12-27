import { useState } from "react";
import type { Language, Lesson } from "../../content/types";
import { audioUrl, play } from "../../lib/media";
import { progressKey, type Result, saveResult } from "../../lib/progress";
import { makeQuiz, type Question } from "../../lib/quiz";
import { ProgressLine } from "../progress-line";
import { Learn } from "./learn";
import { Notes } from "./notes";
import { Quiz } from "./quiz";
import { Summary } from "./summary";

type Step = { name: "notes" } | { name: "learn"; index: number } | { name: "quiz"; index: number; correct: number } | { name: "summary"; result: Result };

/** Takes a person through a lesson: what to know, each item, a question on each, and how it went. */
export function LessonPlayer({ language, lesson, next }: { language: Language; lesson: Lesson; next?: Lesson }) {
  const { items } = lesson;
  const [step, setStep] = useState<Step>(lesson.notes ? { name: "notes" } : { name: "learn", index: 0 });
  const [questions, setQuestions] = useState<Question[]>([]);

  /** Sounds play here, in the tap itself, as a phone allows no others. */
  function learn(index: number) {
    play(audioUrl(language, items[index]!));
    setStep({ name: "learn", index });
  }

  function ask(list: Question[], index: number, correct: number) {
    const question = list[index]!;
    if (question.ask === "sound") play(audioUrl(language, question.item));
    setStep({ name: "quiz", index, correct });
  }

  function startQuiz() {
    const list = makeQuiz(lesson);
    setQuestions(list);
    ask(list, 0, 0);
  }

  function answered(isCorrect: boolean) {
    if (step.name !== "quiz") return;
    const correct = step.correct + (isCorrect ? 1 : 0);
    if (step.index + 1 < questions.length) return ask(questions, step.index + 1, correct);
    const result = { correct, total: questions.length };
    saveResult(progressKey(language, lesson), result);
    setStep({ name: "summary", result });
  }

  if (step.name === "notes") return <Notes notes={lesson.notes ?? []} onStart={() => learn(0)} />;
  if (step.name === "summary") {
    return <Summary language={language} result={step.result} next={next} onRetry={startQuiz} onReview={() => learn(0)} />;
  }

  const done = step.name === "learn" ? step.index : items.length + step.index;
  return (
    <div className="space-y-6">
      <ProgressLine label="Lesson" ratio={done / (items.length * 2)} />
      {step.name === "learn" ? (
        <Learn
          language={language}
          lesson={lesson}
          item={items[step.index]!}
          onBack={step.index > 0 ? () => learn(step.index - 1) : undefined}
          onNext={step.index + 1 < items.length ? () => learn(step.index + 1) : undefined}
          onQuiz={startQuiz}
        />
      ) : (
        <Quiz key={step.index} language={language} question={questions[step.index]!} onNext={answered} />
      )}
    </div>
  );
}
