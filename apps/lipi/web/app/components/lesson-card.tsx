import { CircleCheck } from "lucide-react";
import { Link } from "react-router";
import { lessonPath } from "../content";
import type { Language, Lesson } from "../content/types";
import { progressKey, useProgress } from "../lib/progress";

const PREVIEW: Record<Lesson["kind"], number> = { letters: 8, numbers: 8, words: 3, sentences: 1, grammar: 1, story: 1 };

export function LessonCard({ language, lesson, isNext }: { language: Language; lesson: Lesson; isNext: boolean }) {
  const result = useProgress()[progressKey(language, lesson)];

  return (
    <li>
      <Link
        to={lessonPath(language, lesson)}
        className={`flex h-full items-start justify-between gap-3 rounded-xl border bg-surface p-4 shadow-xs transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${isNext ? "border-brand" : "border-line"}`}
      >
        <span className="min-w-0 space-y-1">
          <span className="block font-medium">{lesson.title}</span>
          <span lang={language.code} className="block truncate text-sm text-muted">
            {lesson.items.slice(0, PREVIEW[lesson.kind]).map((item) => item.text).join("  ")}
          </span>
          {result && (
            <span className="block text-xs text-muted">
              Best: {result.correct} of {result.total}
            </span>
          )}
        </span>
        {result?.passedAt && <CircleCheck aria-label="Done" className="size-5 shrink-0 text-brand-ink" />}
      </Link>
    </li>
  );
}
