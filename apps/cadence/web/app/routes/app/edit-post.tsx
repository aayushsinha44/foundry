import { type Channel, isLocked, type PostWithVideo } from "@cadence/shared";
import { redirectWithFlash } from "@foundry/ui";
import { PostDetails } from "../../components/posts/post-details";
import { PostForm } from "../../components/posts/post-form";
import { PostHeader } from "../../components/posts/post-header";
import { PostOutcome } from "../../components/posts/post-outcome";
import { change, load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { movePost } from "../../lib/move-post";
import { readPost } from "../../lib/post-form";
import type { Route } from "./+types/edit-post";

export const meta: Route.MetaFunction = ({ loaderData }) => titleOf(loaderData?.post.title ?? "Post");

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const [post, channels] = await Promise.all([load<PostWithVideo>(`/api/posts/${params.postId}`), load<Channel[]>("/api/channels")]);
  return { post, channels };
}

/** POST saves the post, PATCH sets it aside or brings it back, or tries its failed channels again, DELETE deletes it with its files. */
export async function clientAction({ request, params }: Route.ClientActionArgs) {
  const path = `/api/posts/${params.postId}`;

  if (request.method === "PATCH") {
    const state = (await request.formData()).get("state");
    if (state === "aside" || state === "draft") {
      const { error } = await movePost(params.postId, state);
      if (error) return { error };
      return state === "aside" ? redirectWithFlash("/home", "📦", "Set aside, for later") : redirectWithFlash(`/posts/${params.postId}`, "📝", "It is a draft again");
    }
    const { error } = await change(`${path}/retry`, { body: {} });
    return error ? { error } : redirectWithFlash(path.replace("/api", ""), "🔁", "It goes out again within a minute");
  }

  if (request.method === "DELETE") {
    const { error } = await change(path, { method: "DELETE" });
    return error ? { error } : redirectWithFlash("/home", "🧹", "The post is deleted");
  }

  const { data: body, error } = await readPost(request);
  if (!body) return { error };
  const saved = await change(path, { method: "PUT", body });
  return saved.error ? { error: saved.error } : redirectWithFlash("/home", "✨", "Your post is saved");
}

export default function EditPost({ loaderData: { post, channels }, actionData }: Route.ComponentProps) {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PostHeader post={post} />
      {post.targets.some(({ status }) => status !== "draft") && <PostOutcome post={post} channels={channels} />}
      {isLocked(post) ? (
        <PostDetails post={post} />
      ) : (
        <PostForm key={post.id} post={post} channels={channels} error={actionData?.error} />
      )}
    </div>
  );
}
