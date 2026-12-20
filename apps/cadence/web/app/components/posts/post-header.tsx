import { isLocked, mayWrite, type Post } from "@cadence/shared";
import { BackLink, ConfirmButton, SubmitButton } from "@foundry/ui";
import { Archive, ArchiveRestore, Trash2 } from "lucide-react";
import { Form, NavLink, useParams } from "react-router";
import { FolderSelect } from "../folders/folder-select";
import { folderPage, useFolders } from "../../lib/folders";
import { useSpace, useSpacePath } from "../../lib/space";

/** The top of a post's pages: its title, deleting it, its folder, and its tabs. Metrics come once it is out somewhere. */
export function PostHeader({ post }: { post: Post }) {
  const path = useSpacePath();
  const { spaceId } = useParams();
  const folder = useFolders().find(({ id }) => id === post.folderId);
  const canWrite = mayWrite(useSpace()!.role, post);
  const page = path(`/posts/${post.id}`);
  return (
    <>
      <BackLink to={folderPage(spaceId, post.folderId)} label={folder ? `Back to ${folder.name}` : "Back to posts"} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold tracking-tight">{post.title}</h1>
          <p className="text-muted">{isLocked(post) ? "It has gone out, so it can no longer change." : canWrite ? "Change anything until it goes out." : "You can look at it, but not change it."}</p>
        </div>
        {canWrite && (
          <div className="flex shrink-0 flex-wrap gap-2">
            {!post.publishAt && <SetAside post={post} page={page} />}
            <ConfirmButton
              variant="dangerOutline"
              label="Delete"
              icon={<Trash2 className="size-4" />}
              title="Delete this post?"
              text="Its video, thumbnail and metrics are deleted too. This cannot be undone."
            >
              {(buttons) => (
                <Form method="delete" action={page}>
                  {buttons}
                </Form>
              )}
            </ConfirmButton>
          </div>
        )}
      </div>
      <FolderSelect post={post} page={page} />
      <nav aria-label="About this post" className="flex gap-6 border-b border-line">
        <Tab to={page} label="Post" />
        <Tab to={`${page}/notes`} label="Notes" />
        {post.targets.some(({ status }) => status === "published") && <Tab to={`${page}/metrics`} label="Metrics" />}
      </nav>
    </>
  );
}

/** Keeps an idea out of the way for later, or brings it back as a draft. */
function SetAside({ post, page }: { post: Post; page: string }) {
  const isAside = post.state === "aside";
  return (
    <Form method="patch" action={page}>
      <input type="hidden" name="state" value={isAside ? "draft" : "aside"} />
      <SubmitButton variant="secondary" icon={isAside ? <ArchiveRestore className="size-4" /> : <Archive className="size-4" />}>
        {isAside ? "Bring back" : "Set aside"}
      </SubmitButton>
    </Form>
  );
}

const Tab = ({ to, label }: { to: string; label: string }) => (
  <NavLink
    to={to}
    end
    replace
    className="-mb-px border-b-2 border-transparent px-1 py-2.5 text-sm font-medium text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-brand aria-[current=page]:border-brand-ink aria-[current=page]:text-brand-ink"
  >
    {label}
  </NavLink>
);
