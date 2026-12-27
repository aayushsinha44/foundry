import { SiteHeader } from "@foundry/ui";
import { SiteFooter } from "../components/site-footer";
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
        <ul className="space-y-3 text-sm">
          {Object.values(credits).map((credit) => (
            <li key={credit.page} className="wrap-anywhere">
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
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}
