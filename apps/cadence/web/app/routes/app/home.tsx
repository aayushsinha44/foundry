import { type Channel, type PostPage, UNSORTED } from "@cadence/shared";
import { buttonClass, ConfirmEmail, Emoji, EmptyState, redirectWithFlash } from "@foundry/ui";
import { CalendarClock, FolderOpen, FolderPlus, Plus } from "lucide-react";
import { Link, Navigate, Outlet, useSearchParams } from "react-router";
import { FolderGrid } from "../../components/folders/folder-grid";
import { FolderHeader } from "../../components/folders/folder-header";
import { PostList } from "../../components/posts/post-list";
import { change, load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { getUser } from "../../lib/auth";
import { UNSORTED_LABEL, useFolders } from "../../lib/folders";
import { apiOf, useCan, useSpacePath } from "../../lib/space";
import { useUser } from "../../lib/user";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => titleOf("Your posts");

/**
 * A page of the posts in the folder open, or of those in none, newest first. `?after=` is the last post of the
 * page before, and `?stages=` keeps only some.
 */
export async function clientLoader({ request, params }: Route.ClientLoaderArgs) {
  const api = apiOf(params.spaceId);
  const query = new URLSearchParams([...new URL(request.url).searchParams].filter(([name]) => ["after", "stages", "folder"].includes(name)));
  if (!query.has("folder")) query.set("folder", UNSORTED);
  const [page, channels] = await Promise.all([
    load<PostPage>(`${api}/posts?${query}`),
    load<Channel[]>(`${api}/channels`),
  ]);
  return { ...page, channels };
}

/** PATCH sends a new link to confirm the email. */
export async function clientAction() {
  const body = { email: (await getUser())?.email, callbackURL: "/email-confirmed" };
  const { error } = await change("/api/auth/send-verification-email", { body });
  return error ? { error } : redirectWithFlash("/home", "📬", "Check your inbox");
}

/** The folders, then the posts in none. With a folder open, only its posts. */
export default function Home({ loaderData, actionData }: Route.ComponentProps) {
  const user = useUser();
  const path = useSpacePath();
  const canEdit = useCan()("editor");
  const folders = useFolders();
  const [params] = useSearchParams();
  const folderId = params.get("folder");
  const folder = folders.find(({ id }) => id === folderId);
  if (folderId && !folder) return <Navigate to={path("/home")} replace />;

  const newPost = canEdit && (
    <Link to={{ pathname: path("/home/new"), search: params.toString() }} preventScrollReset className={buttonClass()}>
      <Plus className="size-4" />
      New post
    </Link>
  );

  if (folder) {
    return (
      <div className="space-y-6">
        <FolderHeader folder={folder}>{newPost}</FolderHeader>
        <PostList
          {...loaderData}
          empty={<EmptyState icon={<FolderOpen />} title="This folder is empty" text="Make a post here, or open another post and choose this folder on it." action={newPost} />}
        />
        <Outlet />
      </div>
    );
  }

  const [firstName] = user.name.split(" ");
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">
            Hi {firstName} <Emoji wave>👋</Emoji>
          </h1>
          <p className="text-muted">Here are your posts.</p>
        </div>
        {canEdit && (
          <div className="flex shrink-0 gap-2">
            <Link to={path("/home/folders/new")} preventScrollReset className={buttonClass({ variant: "secondary" })}>
              <FolderPlus className="size-4" />
              <span className="max-sm:sr-only">New folder</span>
            </Link>
            {newPost}
          </div>
        )}
      </div>
      {!user.emailVerified && <ConfirmEmail why="to make sure it is yours" error={actionData?.error} />}
      {folders.length > 0 && (
        <>
          <FolderGrid folders={folders} />
          <hr className="border-line-strong" />
          <h2 className="font-semibold">{UNSORTED_LABEL}</h2>
        </>
      )}
      <PostList
        {...loaderData}
        empty={
          folders.length > 0 ? (
            <p className="text-sm text-muted">Every post is in a folder.</p>
          ) : (
            <EmptyState
              icon={<CalendarClock />}
              title="Create your first post"
              text="Start with a title, then add the video and choose whether it goes to YouTube, Instagram or both."
              action={newPost}
            />
          )
        }
      />
      <Outlet />
    </div>
  );
}
