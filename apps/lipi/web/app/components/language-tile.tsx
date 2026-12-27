import { Link } from "react-router";
import { languagePath } from "../content";
import type { Language } from "../content/types";
import { useLanguageProgress } from "../lib/language-progress";
import { ProgressLine } from "./progress-line";

/** A language to open, with how far along it is. */
export function LanguageTile({ language }: { language: Language }) {
  const { done, total } = useLanguageProgress(language);

  return (
    <li>
      <Link
        to={languagePath(language)}
        className="flex h-full flex-col gap-4 rounded-xl border border-line bg-surface p-5 shadow-xs transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <span className="flex items-center gap-4">
          <span lang={language.code} className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-3xl text-brand-ink">
            {language.letter}
          </span>
          <span>
            <span className="block text-lg font-semibold">{language.name}</span>
            <span lang={language.code} className="block text-muted">
              {language.nativeName}
            </span>
          </span>
        </span>
        <ProgressLine label={`${language.name} lessons done`} ratio={done / total} />
        <span className="text-sm text-muted">{done ? `${done} of ${total} lessons done` : `${total} lessons`}</span>
      </Link>
    </li>
  );
}
