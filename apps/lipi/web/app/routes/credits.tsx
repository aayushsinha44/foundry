import { SiteHeader } from "@foundry/ui";
import { SiteFooter } from "../components/site-footer";
import { languages, lessonsOf } from "../content";
import { credits } from "../content/credits";
import { APP_NAME } from "../lib/app-name";

export const meta = () => [{ title: `Photo credits: ${APP_NAME}` }];

const linkClass = "text-brand-ink hover:underline";

/** Who took each photo, and its licence, as those licences ask. */
export default function Credits() {
  return (
    <>
      <SiteHeader name={APP_NAME} />
      <main className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:px-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">Photo credits</h1>
          <p className="text-pretty text-muted">
            Every photo is from Wikimedia Commons, cropped to a square and made smaller. Each keeps its own licence. The voice is
            made with ElevenLabs.
          </p>
        </div>
        {languages.map((language) => (
          <ul key={language.code} className="space-y-3 text-sm">
            {lessonsOf(language)
              .flatMap((lesson) => lesson.items)
              .map((item) => ({ item, credit: credits[language.code]?.[item.id] }))
              .map(
                ({ item, credit }) =>
                  credit && (
                    <li key={item.id} className="wrap-anywhere">
                      <span lang={language.code}>{item.text}</span> ({item.meaning}):{" "}
                      <a href={credit.page} className={linkClass}>
                        {credit.title}
                      </a>{" "}
                      by {credit.author},{" "}
                      {credit.licenseUrl ? (
                        <a href={credit.licenseUrl} className={linkClass}>
                          {credit.license}
                        </a>
                      ) : (
                        credit.license
                      )}
                    </li>
                  ),
              )}
          </ul>
        ))}
      </main>
      <SiteFooter />
    </>
  );
}
