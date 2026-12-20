import type { ReactNode } from "react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

/** `nav` is the app's main pages, beside the logo. An app with them shows only its icon on a phone, to leave room. `children` go on the right, such as the user's menu. */
type Props = { name: string; home?: string; nav?: ReactNode; children?: ReactNode };

export function SiteHeader({ name, home, nav, children }: Props) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className={`flex items-center gap-6 ${nav ? "shrink-0" : "min-w-0"}`}>
          <Logo name={name} to={home} short={nav !== undefined} />
          {nav}
        </div>
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <ThemeToggle />
          {children}
        </div>
      </div>
    </header>
  );
}
