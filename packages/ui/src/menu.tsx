import { Menu as HeadlessMenu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import type { ReactElement, ReactNode } from "react";

/** `canShrink` lets a trigger with a long name give way when there is little room. */
type Props = { label: string; trigger: ReactNode; canShrink?: boolean; header?: ReactNode; children: ReactNode };

/** A button that opens a list of actions. */
export function Menu({ label, trigger, canShrink = false, header, children }: Props) {
  return (
    <HeadlessMenu>
      <MenuButton
        aria-label={label}
        className={`flex cursor-pointer items-center gap-1.5 rounded-full p-0.5 pr-2 transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-brand ${canShrink ? "min-w-0" : "shrink-0"}`}
      >
        {trigger}
      </MenuButton>
      <MenuItems
        transition
        anchor={{ to: "bottom end", gap: 8 }}
        className="z-10 w-64 rounded-xl border border-line bg-surface p-1.5 text-ink shadow-lg transition duration-100 focus:outline-none data-closed:scale-95 data-closed:opacity-0"
      >
        {header && <div className="mb-1.5 border-b border-line px-3 py-2">{header}</div>}
        {children}
      </MenuItems>
    </HeadlessMenu>
  );
}

const itemClass =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm data-focus:bg-subtle";

/** Wraps one link or button. */
export function MenuAction({ children }: { children: (className: string) => ReactElement }) {
  return <MenuItem>{children(itemClass)}</MenuItem>;
}
