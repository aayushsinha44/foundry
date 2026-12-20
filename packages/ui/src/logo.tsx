import { Link } from "react-router";

/** The app's icon, from `/icons/icon.svg`, and its name, which `short` leaves out on a phone. */
export function Logo({ name, to = "/", short = false }: { name: string; to?: string; short?: boolean }) {
  return (
    <Link to={to} className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
      <img src="/icons/icon.svg" alt="" className="size-8 shrink-0 rounded-lg" />
      <span className={short ? "max-sm:sr-only" : undefined}>{name}</span>
    </Link>
  );
}
