import type { Folder } from "@cadence/shared";
import { buttonClass } from "@foundry/ui";
import { Folder as FolderIcon, Pencil } from "lucide-react";
import { Link } from "react-router";
import { useCan, useSpacePath } from "../../lib/space";

/** The space's folders, as icons to open, with a way to rename each. A phone has room for that only inside the folder. */
export function FolderGrid({ folders }: { folders: Folder[] }) {
  return (
    <section aria-labelledby="folders" className="space-y-3">
      <h2 id="folders" className="font-semibold">
        Folders
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {folders.map((folder) => (
          <li key={folder.id} className="relative">
            <FolderTile folder={folder} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function FolderTile({ folder: { id, name, posts } }: { folder: Folder }) {
  const path = useSpacePath();
  const canEdit = useCan()("editor");
  return (
    <>
      <Link
        to={path(`/home?folder=${id}`)}
        className={`flex h-full items-center gap-3 rounded-xl border border-line bg-surface p-3 shadow-xs hover:border-line-strong hover:bg-subtle focus-visible:outline-2 focus-visible:outline-brand ${canEdit ? "sm:pr-11" : ""}`}
      >
        <FolderIcon className="size-9 shrink-0 fill-brand-soft stroke-[1.25] text-brand-ink" aria-hidden />
        <span className="min-w-0">
          <span className="line-clamp-2 text-sm leading-snug font-medium break-words" title={name}>
            {name}
          </span>
          <span className="block text-xs text-muted">{countOf(posts)}</span>
        </span>
      </Link>
      {canEdit && (
        <Link
          to={path(`/home/folders/${id}`)}
          preventScrollReset
          aria-label={`Rename ${name}`}
          title="Rename"
          className={`absolute top-1/2 right-2 -translate-y-1/2 max-sm:hidden ${buttonClass({ variant: "quiet", size: "icon" })}`}
        >
          <Pencil className="size-4" />
        </Link>
      )}
    </>
  );
}

export const countOf = (posts: number) => `${posts} ${posts === 1 ? "post" : "posts"}`;
