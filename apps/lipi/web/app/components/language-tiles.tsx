import { languages } from "../content";
import { LanguageTile } from "./language-tile";

/** Every language the app teaches so far. */
export function LanguageTiles() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {languages.map((language) => (
        <LanguageTile key={language.code} language={language} />
      ))}
    </ul>
  );
}
