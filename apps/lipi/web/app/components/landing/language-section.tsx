import { languages } from "../../content";
import { APP_NAME } from "../../lib/app-name";
import { LanguageTiles } from "../language-tiles";

const ready = languages.map(({ name }) => name).join(" and ");

/** What can be learned today, and what is planned. */
export function LanguageSection() {
  return (
    <section className="space-y-6">
      <div className="mx-auto max-w-2xl space-y-3 text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">One way to learn, many languages</h2>
        <p className="text-pretty text-muted">
          Every language in {APP_NAME} follows the same steps, so the next one feels familiar. {ready} are ready today. More Indian
          languages, such as Tamil and Bengali, and others, such as French and German, are planned.
        </p>
      </div>
      <LanguageTiles />
    </section>
  );
}
