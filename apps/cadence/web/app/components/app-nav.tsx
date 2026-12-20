import { CalendarDays, Columns3, LayoutGrid, Radio, Settings } from "lucide-react";
import { Link, useLocation, useNavigation } from "react-router";
import { lastSpace, pathIn, useAppData, useSpace } from "../lib/space";

const tabs = [
  { to: "/home", label: "Posts", icon: LayoutGrid, also: "/posts" },
  { to: "/calendar", label: "Calendar", icon: CalendarDays, also: undefined },
  { to: "/board", label: "Board", icon: Columns3, also: undefined },
  { to: "/channels", label: "Channels", icon: Radio, also: undefined },
  { to: "/settings", label: "Settings", icon: Settings, also: undefined },
];

/** The tabs of the space shown, or of the last one outside a space, with the one being opened active, so that a tap shows at once. A post's own pages count as Posts. */
function useTabs() {
  const current = useLocation().pathname;
  const pathname = useNavigation().location?.pathname ?? current;
  const { spaces } = useAppData();
  const { id } = useSpace() ?? lastSpace(spaces);
  const isOn = (page: string | undefined) => page !== undefined && pathname.startsWith(pathIn(id, page));
  return tabs.map((tab) => ({ ...tab, to: pathIn(id, tab.to), active: isOn(tab.to) || isOn(tab.also) }));
}

/** The app's main pages, in the header beside the logo. Hidden on a phone, which has `BottomNav`. */
export function HeaderNav() {
  return (
    <nav aria-label="Pages" className="hidden lg:block">
      <ul className="flex gap-1">
        {useTabs().map((tab) => (
          <li key={tab.to}>
            <Link
              to={tab.to}
              aria-current={tab.active ? "page" : undefined}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                tab.active ? "bg-brand-soft text-brand-ink" : "text-muted hover:bg-subtle hover:text-ink"
              }`}
            >
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The app's main pages as a tab bar at the bottom of a phone's screen, within reach of a thumb. */
export function BottomNav() {
  return (
    <nav aria-label="Pages" className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      <ul className="grid grid-cols-5">
        {useTabs().map((tab) => (
          <li key={tab.to}>
            <Link
              to={tab.to}
              aria-current={tab.active ? "page" : undefined}
              className={`flex flex-col items-center gap-1 py-2.5 text-xs font-medium ${tab.active ? "text-brand-ink" : "text-muted"}`}
            >
              <tab.icon className="size-5" />
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
