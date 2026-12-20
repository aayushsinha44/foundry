import type { Channel, PostPage } from "@cadence/shared";
import { Alert, buttonClass, redirectWithFlash } from "@foundry/ui";
import { Plus } from "lucide-react";
import { Link, Outlet, useNavigation, useSearchParams } from "react-router";
import { BoardCard } from "../../components/board/board-card";
import { StageTabs } from "../../components/board/stage-tabs";
import { load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { movePost } from "../../lib/move-post";
import { reloadUnlessSearch } from "../../lib/reload-unless-search";
import { boardColumns, postsByStage } from "../../lib/stage";
import { apiOf, pathIn, useCan, useSpacePath } from "../../lib/space";
import type { Route } from "./+types/board";

export const meta: Route.MetaFunction = () => titleOf("Board");

/** How far back Posted goes. The others show everything. */
const POSTED_DAYS = 7;

/** Every post that is ready or still to go out, and those posted lately. */
export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const api = apiOf(params.spaceId);
  const since = new Date();
  since.setDate(since.getDate() - POSTED_DAYS);
  const query = new URLSearchParams({ postedSince: since.toISOString(), stages: boardColumns.map(({ id }) => id).join(",") });
  const [{ posts }, channels] = await Promise.all([load<PostPage>(`${api}/posts?${query}`), load<Channel[]>(`${api}/channels`)]);
  return { posts, channels };
}

/** PATCH takes a post off its schedule and keeps it ready, as long as it has not started going out. */
export async function clientAction({ request, params }: Route.ClientActionArgs) {
  const { error } = await movePost(params.spaceId, String((await request.formData()).get("postId")), "ready");
  return error ? { error } : redirectWithFlash(pathIn(params.spaceId, `/board${new URL(request.url).search}`), "📝", "It is ready, without a time");
}

/** Choosing a column on a narrow screen loads nothing. */
export const shouldRevalidate = reloadUnlessSearch;

/** Posts by how far they got, a column for each stage. */
export default function Board({ loaderData: { posts, channels }, actionData }: Route.ComponentProps) {
  const path = useSpacePath();
  const canEdit = useCan()("editor");
  const [params] = useSearchParams();
  const loading = useNavigation().state === "loading";
  const shown = boardColumns.find(({ id }) => id === params.get("stage"))?.id ?? "ready";
  const byStage = postsByStage(posts);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Board</h1>
        {canEdit && (
          <Link to={{ pathname: path("/board/new"), search: params.toString() }} preventScrollReset className={buttonClass()}>
            <Plus className="size-4" />
            New post
          </Link>
        )}
      </div>
      <Alert>{actionData?.error}</Alert>
      <StageTabs shown={shown} posts={byStage} />
      <div aria-busy={loading} className="grid items-start gap-4 transition-opacity delay-100 aria-busy:opacity-50 md:grid-cols-3">
        {boardColumns.map(({ id, label, empty }) => (
          <section key={id} aria-label={label} className={`min-w-0 space-y-2 rounded-xl bg-subtle p-2 ${id === shown ? "" : "hidden md:block"}`}>
            <h2 className="hidden justify-between px-1 py-1 text-sm font-semibold md:flex">
              {label} <span className="font-normal text-muted">{byStage[id].length}</span>
            </h2>
            {byStage[id].length === 0 && <p className="px-1 py-6 text-center text-sm text-muted">{empty}</p>}
            <ul className="space-y-2">
              {byStage[id].map((post) => (
                <li key={post.id}>
                  <BoardCard post={post} channels={channels} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <Outlet />
    </div>
  );
}
