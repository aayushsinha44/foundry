import type { Channel } from "@cadence/shared";
import { BackLink, redirectWithFlash } from "@foundry/ui";
import { useSearchParams } from "react-router";
import { PostForm } from "../../components/posts/post-form";
import { change, load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { readPost } from "../../lib/post-form";
import { timeOnDay } from "../../lib/when";
import { apiOf, pathIn } from "../../lib/space";
import type { Route } from "./+types/new-post";

export const meta: Route.MetaFunction = () => titleOf("New post");

export const clientLoader = ({ params }: Route.ClientLoaderArgs) => load<Channel[]>(`${apiOf(params.spaceId)}/channels`);

export async function clientAction({ request, params }: Route.ClientActionArgs) {
  const { data: body, error } = await readPost(request);
  if (!body) return { error };
  const saved = await change(`${apiOf(params.spaceId)}/posts`, { body });
  return saved.error ? { error: saved.error } : redirectWithFlash(pathIn(params.spaceId, "/home"), "🎬", "Your post is saved");
}

/** Everything about a post at once, for a day chosen in the calendar. A full page, not a modal: going back would close a modal, and stop the upload with it. */
export default function NewPost({ params, loaderData: channels, actionData }: Route.ComponentProps) {
  // From a day in the calendar.
  const day = useSearchParams()[0].get("day");
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-3">
        <BackLink to={pathIn(params.spaceId, "/home")} label="Back to posts" />
        <h1 className="text-2xl font-semibold tracking-tight">New post</h1>
        <p className="text-muted">Upload the video once, then choose where it goes.</p>
      </div>
      <PostForm channels={channels} scheduleAt={day && /^\d{4}-\d{2}-\d{2}$/.test(day) ? timeOnDay(day) : undefined} error={actionData?.error} />
    </div>
  );
}
