import type { Language } from "../../content/types";
import { audioUrl, play } from "../../lib/media";
import { lessonsOf } from "../../content";
import { Photo } from "../photo";

/** The first word of a few lessons, to tap and hear. */
export function WordCards({ language }: { language: Language }) {
  const words = lessonsOf(language).filter((lesson) => lesson.kind === "words").slice(1, 5).map((lesson) => lesson.items[0]!);

  return (
    <section className="space-y-6">
      <div className="mx-auto max-w-2xl space-y-3 text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">Words you can see and hear</h2>
        <p className="text-pretty text-muted">First words come with a photo and how they are said. These are in {language.name}. Tap one.</p>
      </div>
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {words.map((word) => (
          <li key={word.id}>
            <button
              type="button"
              onClick={() => play(audioUrl(language, word))}
              className="w-full cursor-pointer space-y-3 rounded-xl border border-line bg-surface p-3 text-left shadow-xs transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <Photo language={language} item={word} />
              <span className="block">
                <span lang={language.code} className="block text-xl font-medium">
                  {word.text}
                </span>
                <span className="block text-sm text-muted">
                  {word.roman}, {word.meaning}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
