import { NavLink } from "react-router";

const pages = [
  { to: "/home", label: "Overview" },
  { to: "/runs", label: "Runs" },
  { to: "/boards", label: "Boards" },
];

/** In the header on a wide screen, and above the page on a phone, whose header has no room for it. */
export function AdminNav({ onPhone = false }: { onPhone?: boolean }) {
  return (
    <nav aria-label="Pages" className={onPhone ? "mb-6 flex gap-1 sm:hidden" : "hidden gap-1 sm:flex"}>
      {pages.map(({ to, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `rounded-lg px-2.5 py-2 text-sm font-medium transition-colors sm:px-3 ${isActive ? "bg-brand-soft text-brand-ink" : "text-muted hover:bg-subtle hover:text-ink"}`
          }
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
