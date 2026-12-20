import { UNSORTED } from "@cadence/shared";
import { buttonClass, withParams } from "@foundry/ui";
import { Folder, FolderPlus, Inbox, LayoutGrid, type LucideIcon, Pencil } from "lucide-react";
import { Link, useNavigation, useSearchParams } from "react-router";
import { UNSORTED_LABEL, useFolders } from "../../lib/folders";
import { useCan, useSpacePath } from "../../lib/space";

/** The space's folders, to show one's posts, in a row that scrolls on a phone. One chosen can be renamed or deleted. */
export function FolderBar() {
  const folders = useFolders();
  const canEdit = useCan()("editor");
  const path = useSpacePath();
  const [params] = useSearchParams();
  // What was just pressed shows at once, before its posts arrive.
  const next = useNavigation().location;
  const current = next?.pathname.endsWith("/home") ? new URLSearchParams(next.search) : params;
  const chosen = current.get("folder");
  const folder = folders.find(({ id }) => id === chosen);

  const choices: { id: string | null; label: string; icon: LucideIcon; posts?: number }[] = [
    { id: null, label: "All posts", icon: LayoutGrid },
    ...folders.map(({ id, name, posts }) => ({ id, label: name, icon: Folder, posts })),
    { id: UNSORTED, label: UNSORTED_LABEL, icon: Inbox },
  ];
  const modal = (page: string) => ({ pathname: path(`/home/folders/${page}`), search: params.toString() });
  if (folders.length === 0 && !canEdit) return null;

  return (
    <div className="flex items-center gap-2">
      {folders.length > 0 && (
        <nav aria-label="Folders" className="-mx-1 flex min-w-0 gap-1 overflow-x-auto p-1">
          {choices.map(({ id, label, icon: Icon, posts }) => (
            <Link
              key={id}
              to={withParams(current, { folder: id })}
              preventScrollReset
              aria-current={id === chosen ? "true" : undefined}
              className="flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-brand aria-[current=true]:bg-brand-soft aria-[current=true]:text-brand-ink"
            >
              <Icon className="size-4 shrink-0" />
              <span className="max-w-40 truncate">{label}</span>
              {posts !== undefined && <span className="font-normal tabular-nums opacity-70">{posts}</span>}
            </Link>
          ))}
        </nav>
      )}
      {canEdit && (
        <div className="flex shrink-0 gap-1">
          {folder && (
            <Link to={modal(folder.id)} preventScrollReset aria-label={`Change ${folder.name}`} title={`Change ${folder.name}`} className={buttonClass({ variant: "quiet", size: "icon" })}>
              <Pencil className="size-4" />
            </Link>
          )}
          <Link to={modal("new")} preventScrollReset aria-label="New folder" title="New folder" className={buttonClass({ variant: "quiet", size: folders.length > 0 ? "icon" : "small" })}>
            <FolderPlus className="size-4" />
            {folders.length === 0 && "New folder"}
          </Link>
        </div>
      )}
    </div>
  );
}
