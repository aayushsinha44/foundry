import { buttonClass, Card } from "@foundry/ui";
import { Link } from "react-router";
import { lessonPath, lessonsOf } from "../content";
import type { Language, Lesson } from "../content/types";
import { progressKey, useProgress } from "../lib/progress";
import { ProgressLine } from "./progress-line";

/** How far along a language is, and the way to its next lesson. */
export function ProgressSummary({ language, next }: { language: Language; next?: Lesson }) {
  const progress = useProgress();
  const lessons = lessonsOf(language);
  const done = lessons.filter((lesson) => progress[progressKey(language, lesson)]?.passedAt).length;

  return (
    <Card>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1 space-y-3">
          <h1 className="text-2xl font-semibold tracking-tight">
            {language.name} <span lang={language.code} className="font-normal text-muted">{language.nativeName}</span>
          </h1>
          <ProgressLine label="Lessons done" ratio={done / lessons.length} />
          <p className="text-sm text-muted">
            {done} of {lessons.length} lessons done. Kept on this device.
          </p>
        </div>
        {next ? (
          <Link to={lessonPath(language, next)} className={buttonClass()}>
            {done ? "Continue" : "Start"}: {next.title}
          </Link>
        ) : (
          <p className="font-medium text-brand-ink">All lessons done. Well done!</p>
        )}
      </div>
    </Card>
  );
}
