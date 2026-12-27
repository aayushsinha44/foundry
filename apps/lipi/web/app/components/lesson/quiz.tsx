import { Button, Card } from "@foundry/ui";
import { useState } from "react";
import type { Item, Language } from "../../content/types";
import { audioUrl, play } from "../../lib/media";
import type { Face as FaceName, Question } from "../../lib/quiz";
import { Face } from "./face";

/** Answers longer than this take a whole row. */
const LONG = 14;

const pick: Record<FaceName, string> = {
  text: "Which one is it?",
  roman: "How does it sound?",
  meaning: "What does it mean?",
  photo: "Which photo is it?",
  sound: "Which sound is it?",
};

/** One question. The first answer counts, and the right one is then shown and said. */
export function Quiz({ language, question, onNext }: { language: Language; question: Question; onNext: (isCorrect: boolean) => void }) {
  const { item, ask, answer, options } = question;
  const [chosen, setChosen] = useState<Item>();
  const isCorrect = chosen === item;
  const isLong = answer !== "photo" && answer !== "sound" && options.some((option) => option[answer].length > LONG);

  function choose(option: Item) {
    setChosen(option);
    play(audioUrl(language, item));
  }

  function look(option: Item) {
    if (!chosen) return "border-line-strong hover:bg-subtle";
    if (option === item) return "border-brand bg-brand-soft";
    return option === chosen ? "border-danger bg-danger-soft" : "border-line opacity-60";
  }

  return (
    <>
      <Card>
        <div className="flex min-h-32 flex-col items-center justify-center gap-4 text-center">
          <h2 className="text-sm text-muted">{ask === "sound" ? `Listen. ${pick[answer]}` : pick[answer]}</h2>
          <div className={ask === "photo" ? "w-full max-w-56" : "text-3xl leading-normal font-medium"}>
            <Face face={ask} language={language} item={item} />
          </div>
        </div>
      </Card>
      <div className={`grid gap-3 ${isLong ? "" : "grid-cols-2"}`}>
        {options.map((option, i) => (
          <button
            key={option.id}
            type="button"
            disabled={chosen !== undefined}
            onClick={() => choose(option)}
            aria-label={answer === "photo" ? `Photo ${i + 1}` : undefined}
            className={`cursor-pointer rounded-xl border bg-surface p-3 text-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-default ${look(option)}`}
          >
            <Face face={answer} language={language} item={option} />
          </button>
        ))}
      </div>
      <div className="flex min-h-10 items-center justify-between gap-3" aria-live="polite">
        {chosen && (
          <>
            <p className={isCorrect ? "text-brand-ink" : "text-danger-ink"}>
              {isCorrect ? "Right: " : "It is "}
              <span lang={language.code}>{item.text}</span>, {item.roman}
            </p>
            <Button onClick={() => onNext(isCorrect)}>Next</Button>
          </>
        )}
      </div>
    </>
  );
}
