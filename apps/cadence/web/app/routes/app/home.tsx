import type { Channel, PostPage } from "@cadence/shared";
import { buttonClass, ConfirmEmail, CursorPages, Emoji, EmptyState, redirectWithFlash } from "@foundry/ui";
import { CalendarClock, ListFilter, Plus } from "lucide-react";
import { Link, Outlet, useNavigation, useSearchParams } from "react-router";
import { FolderBar } from "../../components/folders/folder-bar";
import { StageFilter } from "../../components/posts/stage-filter";
import { PostGrid } from "../../components/posts/post-tile";
import { change, load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { getUser } from "../../lib/auth";
import { useUser } from "../../lib/user";
import { apiOf, useCan, useSpacePath } from "../../lib/space";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => titleOf("Your posts");

/** A page of posts, newest first. `?after=` is the last post of the page before, and `?stages=` and `?folder=` keep only some. */
export async function clientLoader({ request, params }: Route.ClientLoaderArgs) {
  const api = apiOf(params.spaceId);
  const query = new URLSearchParams([...new URL(request.url).searchParams].filter(([name]) => ["after", "stages", "folder"].includes(name)));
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

export default function Home({ loaderData: { posts, next, channels }, actionData }: Route.ComponentProps) {
  const user = useUser();
  const path = useSpacePath();
  const [params] = useSearchParams();
  const filtered = params.has("stages") || params.has("folder");
  const loading = useNavigation().state === "loading";
  const [firstName] = user.name.split(" ");
  const newPost = useCan()("editor") && (
    <Link to={{ pathname: path("/home/new"), search: params.toString() }} preventScrollReset className={buttonClass()}>
      <Plus className="size-4" />
      New post
    </Link>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Hi {firstName} <Emoji wave>👋</Emoji>
          </h1>
          <p className="text-muted">Here are your posts.</p>
        </div>
        {(posts.length > 0 || filtered) && newPost}
      </div>
      {!user.emailVerified && <ConfirmEmail why="to make sure it is yours" error={actionData?.error} />}
      {(posts.length > 0 || filtered) && (
        <div className="space-y-3">
          <FolderBar />
          <StageFilter />
        </div>
      )}
      {posts.length > 0 ? (
        <div aria-busy={loading} className="space-y-6 transition-opacity delay-100 aria-busy:opacity-50">
          <PostGrid posts={posts} channels={channels} />
          <CursorPages next={next} />
        </div>
      ) : filtered ? (
        <EmptyState
          icon={<ListFilter />}
          title="No posts here"
          text={params.has("stages") ? "None of your posts match this filter." : "Open a post to put it in this folder, or make a new one here."}
          action={
            <Link to={path("/home")} className={buttonClass({ variant: "secondary" })}>
              Show all posts
            </Link>
          }
        />
      ) : (
        <EmptyState
          icon={<CalendarClock />}
          title="Create your first post"
          text="Start with a title, then add the video and choose whether it goes to YouTube, Instagram or both."
          action={newPost}
        />
      )}
      <Outlet />
    </div>
  );
}
