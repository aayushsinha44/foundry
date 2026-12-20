import type { Post } from "@cadence/shared";
import { FilterSelect } from "@foundry/ui";
import { Folder } from "lucide-react";
import { useFetcher } from "react-router";
import { folderOptions, UNSORTED_LABEL, useFolders } from "../../lib/folders";
import { useCan } from "../../lib/space";

/** Which folder a post is in, saved as soon as another is chosen. `page` is the post's. Nothing until the space has folders. */
export function FolderSelect({ post, page }: { post: Post; page: string }) {
  const folders = useFolders();
  const canEdit = useCan()("editor");
  const fetcher = useFetcher<{ error?: string }>();
  if (folders.length === 0) return null;

  // What was just chosen shows at once, and goes back if it could not be saved.
  const folderId = String(fetcher.formData?.get("folderId") ?? post.folderId ?? "");
  const move = (next: string) => fetcher.submit({ folderId: next }, { method: "patch", action: page });

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
      <Folder className="size-4 shrink-0" />
      {canEdit ? (
        <FilterSelect label="Folder" value={folderId} options={folderOptions(folders)} onChange={(event) => move(event.target.value)} />
      ) : (
        (folders.find(({ id }) => id === folderId)?.name ?? UNSORTED_LABEL)
      )}
      {fetcher.data?.error && <span className="text-danger-ink">{fetcher.data.error}</span>}
    </div>
  );
}
