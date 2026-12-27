import { SiteHeader } from "@foundry/ui";
import { LanguageTiles } from "../components/language-tiles";
import { APP_NAME } from "../lib/app-name";

export const meta = () => [{ title: `Your languages: ${APP_NAME}` }];

/** The dashboard: a tile for each language. */
export default function Languages() {
  return (
    <>
      <SiteHeader name={APP_NAME} />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Choose a language</h1>
          <p className="text-muted">More are on the way.</p>
        </div>
        <LanguageTiles />
      </main>
    </>
  );
}
