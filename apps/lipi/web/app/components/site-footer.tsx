import { Link } from "react-router";
import { APP_NAME, SOURCE_URL } from "../lib/app-name";

const linkClass = "hover:text-ink hover:underline";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>{APP_NAME} is a personal project, free to use.</p>
        <nav className="flex gap-5">
          <Link to="/credits" className={linkClass}>
            Photo credits
          </Link>
          <a href={SOURCE_URL} className={linkClass}>
            Source code
          </a>
        </nav>
      </div>
    </footer>
  );
}
