import { Button, buttonClass, Card } from "@foundry/ui";
import { Link } from "react-router";
import { lessonPath } from "../../content";
import type { Language, Lesson } from "../../content/types";
import { isPass, type Result } from "../../lib/progress";

type Props = { language: Language; result: Result; next?: Lesson; onRetry: () => void; onReview: () => void };

/** How the quiz went, and what to do next. */
export function Summary({ language, result, next, onRetry, onReview }: Props) {
  const passed = isPass(result);

  return (
    <Card>
      <div className="flex flex-col items-center gap-5 py-4 text-center">
        <p className="text-5xl font-semibold tracking-tight">
          {result.correct} / {result.total}
        </p>
        <div className="space-y-1">
          <h2 className="text-xl font-semibold">{passed ? "Lesson done" : "Not yet"}</h2>
          <p className="text-muted">{passed ? "Come back any time to keep it fresh." : "Go through it once more, then try again."}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {passed && next ? (
            <Link to={lessonPath(language, next)} className={buttonClass()}>
              Next: {next.title}
            </Link>
          ) : (
            <Button onClick={onReview}>Learn it again</Button>
          )}
          <Button variant="secondary" onClick={onRetry}>
            Try the quiz again
          </Button>
        </div>
      </div>
    </Card>
  );
}
