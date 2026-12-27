import { Button, Card } from "@foundry/ui";
import type { Item, Language, Lesson } from "../../content/types";
import { Photo } from "../photo";
import { SoundButton } from "../sound-button";

type Props = {
  language: Language;
  lesson: Lesson;
  item: Item;
  onBack?: () => void;
  onNext?: () => void;
  onQuiz: () => void;
};

const textSize: Record<Lesson["kind"], string> = {
  letters: "text-8xl leading-normal",
  numbers: "text-8xl leading-normal",
  words: "text-4xl leading-normal",
  sentences: "text-3xl leading-normal",
  grammar: "text-3xl leading-normal",
  story: "text-2xl leading-relaxed",
};

/** One item to learn: how it looks, sounds and what it means. A story also shows what was told before it. */
export function Learn({ language, lesson, item, onBack, onNext, onQuiz }: Props) {
  const told = lesson.kind === "story" ? lesson.items.slice(0, lesson.items.indexOf(item)) : [];

  return (
    <>
      {told.length > 0 && (
        <p lang={language.code} className="px-1 leading-relaxed text-muted">
          {told.map(({ text }) => text).join(" ")}
        </p>
      )}
      <Card>
        <div className="flex flex-col items-center gap-4 text-center">
          {lesson.kind === "words" && (
            <div className="w-full max-w-64">
              <Photo key={item.id} item={item} alt={item.meaning} />
            </div>
          )}
          <p lang={language.code} className={`font-medium ${textSize[lesson.kind]}`}>
            {item.text}
          </p>
          {item.say && (
            <p lang={language.code} className="text-2xl">
              {item.say}
            </p>
          )}
          <div className="space-y-1">
            <p className="text-lg font-medium text-brand-ink">{item.roman}</p>
            <p className="text-muted">{item.meaning}</p>
          </div>
          <SoundButton language={language} item={item} />
        </div>
      </Card>
      <div className="flex items-center justify-between gap-3">
        <Button variant="secondary" onClick={onBack} disabled={!onBack}>
          Back
        </Button>
        <div className="flex gap-2">
          {onNext && (
            <Button variant="quiet" onClick={onQuiz}>
              Skip to the quiz
            </Button>
          )}
          <Button onClick={onNext ?? onQuiz}>{onNext ? "Next" : "Start the quiz"}</Button>
        </div>
      </div>
    </>
  );
}
