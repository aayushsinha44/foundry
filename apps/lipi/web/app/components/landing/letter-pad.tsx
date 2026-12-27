import { Card } from "@foundry/ui";
import { useState } from "react";
import { lessonsOf } from "../../content";
import type { Language } from "../../content/types";
import { audioUrl, play } from "../../lib/media";

/** The first letters of a language, to tap and hear. */
export function LetterPad({ language }: { language: Language }) {
  const letters = lessonsOf(language).filter((lesson) => lesson.kind === "letters").flatMap((lesson) => lesson.items).slice(0, 12);
  const [chosen, setChosen] = useState(letters[0]!);

  return (
    <Card>
      <div className="space-y-5">
        <div className="flex items-center gap-5" aria-live="polite">
          <span lang={language.code} className="flex size-28 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-6xl text-brand-ink">
            {chosen.text}
          </span>
          <div className="space-y-1">
            <p className="text-2xl font-semibold">{chosen.roman}</p>
            <p className="text-muted">{chosen.meaning}</p>
          </div>
        </div>
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {letters.map((letter) => (
            <li key={letter.id}>
              <button
                type="button"
                lang={language.code}
                aria-pressed={letter === chosen}
                onClick={() => {
                  setChosen(letter);
                  play(audioUrl(language, letter));
                }}
                className={`h-14 w-full cursor-pointer rounded-lg border text-2xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${letter === chosen ? "border-brand bg-brand-soft" : "border-line hover:bg-subtle"}`}
              >
                {letter.text}
              </button>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted">These are {language.name} letters. Tap one to hear it.</p>
      </div>
    </Card>
  );
}
