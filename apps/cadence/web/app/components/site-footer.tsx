import { Link } from "react-router";
import { APP_NAME } from "../lib/app-name";
import { CONTACT_EMAIL, SOURCE_URL } from "../lib/legal";

const linkClass = "hover:text-ink hover:underline";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>{APP_NAME} is a personal project, for its owner's own use.</p>
        <nav className="flex flex-wrap gap-x-5 gap-y-2">
          <Link to="/terms" className={linkClass}>
            Terms
          </Link>
          <Link to="/privacy" className={linkClass}>
            Privacy
          </Link>
          <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
            Contact
          </a>
          <a href={SOURCE_URL} className={linkClass}>
            Source code
          </a>
          <a href="https://scout.aayushsinha.me" className={linkClass}>
            Scout: remote software jobs
          </a>
        </nav>
      </div>
    </footer>
  );
}
