import type { Folder } from "@cadence/shared";
import { BackLink, buttonClass } from "@foundry/ui";
import { FolderOpen, Pencil } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { useCan, useSpacePath } from "../../lib/space";
import { countOf } from "./folder-grid";

/** The top of an open folder: the way back to all of them, its name, and renaming it. `children` are more to do in it. */
export function FolderHeader({ folder: { id, name, posts }, children }: { folder: Folder; children: ReactNode }) {
  const path = useSpacePath();
  const canEdit = useCan()("editor");
  return (
    <div className="space-y-4">
      <BackLink to={path("/home")} label="All folders" />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <FolderOpen className="size-10 shrink-0 fill-brand-soft stroke-[1.25] text-brand-ink" aria-hidden />
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-semibold tracking-tight">{name}</h1>
            <p className="text-sm text-muted">{countOf(posts)}</p>
          </div>
        </div>
        {canEdit && (
          <div className="flex shrink-0 gap-2">
            {/* The folder stays in the address, to come back to it. */}
            <Link to={path(`/home/folders/${id}?folder=${id}`)} preventScrollReset className={buttonClass({ variant: "secondary" })}>
              <Pencil className="size-4" />
              Rename
            </Link>
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
