import { Menu, MenuAction } from "@foundry/ui";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { Link } from "react-router";
import { lastSpace, pathIn, useAppData, useSpace } from "../lib/space";

/** The space shown, and a way to another one or to make one. */
export function SpaceMenu() {
  const { spaces } = useAppData();
  const shown = useSpace() ?? lastSpace(spaces);

  const trigger = (
    <span className="flex min-w-0 items-center gap-1.5 py-1 pl-2 text-sm font-medium">
      <span className="max-w-40 truncate lg:max-w-36">{shown.name}</span>
      <ChevronsUpDown className="size-4 shrink-0 text-muted" />
    </span>
  );

  return (
    <Menu label={`Space: ${shown.name}`} trigger={trigger} canShrink>
      {spaces.map(({ id, name }) => (
        <MenuAction key={id}>
          {(className) => (
            <Link to={pathIn(id, "/home")} className={className}>
              <Check className={`size-4 shrink-0 text-brand-ink ${id === shown.id ? "" : "invisible"}`} />
              <span className="truncate">{name}</span>
            </Link>
          )}
        </MenuAction>
      ))}
      <MenuAction>
        {(className) => (
          <Link to="/spaces/new" className={className}>
            <Plus className="size-4 shrink-0 text-muted" />
            New space
          </Link>
        )}
      </MenuAction>
    </Menu>
  );
}
