import { APP_NAME } from "../lib/app-name";

/** The other apps from the same place. */
const links = [
  { name: "Folio", url: "https://folio.aayushsinha.me" },
  { name: "Cadence", url: "https://cadence.aayushsinha.me" },
  { name: "Lipi", url: "https://lipi.aayushsinha.me" },
  { name: "Foundry", url: "https://foundry.aayushsinha.me" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>{APP_NAME} is a personal project. Apply on the company's own page.</p>
        <nav aria-label="More apps" className="flex gap-5">
          {links.map(({ name, url }) => (
            <a key={name} href={url} className="hover:text-ink hover:underline">
              {name}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
