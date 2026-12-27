import { ConfirmButton } from "@foundry/ui";
import { RotateCcw } from "lucide-react";
import { resetProgress, useProgress } from "../lib/progress";

type Props = {
  label: string;
  title: string;
  text: string;
  /** The lesson to forget, from `progressKey`. Without it, everything. */
  lesson?: string;
  onReset?: () => void;
};

/** Forgets progress, after asking. Shows only when there is some. */
export function ResetButton({ label, title, text, lesson, onReset }: Props) {
  const progress = useProgress();
  if (lesson ? !progress[lesson] : Object.keys(progress).length === 0) return null;

  return (
    <ConfirmButton label={label} icon={<RotateCcw className="size-4" />} title={title} text={text} variant="quiet" size="small">
      {(buttons) => (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            resetProgress(lesson);
            onReset?.();
          }}
        >
          {buttons}
        </form>
      )}
    </ConfirmButton>
  );
}
