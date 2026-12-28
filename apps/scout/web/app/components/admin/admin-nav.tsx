import { NavLink } from "react-router";

const pages = [
  { to: "/admin", label: "Overview" },
  { to: "/admin/runs", label: "Runs" },
  { to: "/admin/boards", label: "Boards" },
];

/** The admin pages, as tabs above them. */
export function AdminNav() {
  return (
    <nav aria-label="Admin pages" className="flex gap-1">
      {pages.map(({ to, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/admin"}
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
