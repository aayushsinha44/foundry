import { type Channel, isLocked, mayWrite, type Post, type PostWithVideo } from "@cadence/shared";
import { redirectWithFlash } from "@foundry/ui";
import { PostDetails } from "../../components/posts/post-details";
import { PostForm } from "../../components/posts/post-form";
import { PostHeader } from "../../components/posts/post-header";
import { PostOutcome } from "../../components/posts/post-outcome";
import { change, load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { folderPage } from "../../lib/folders";
import { movePost } from "../../lib/move-post";
import { readPost } from "../../lib/post-form";
import { apiOf, pathIn, useSpace } from "../../lib/space";
import type { Route } from "./+types/edit-post";

export const meta: Route.MetaFunction = ({ loaderData }) => titleOf(loaderData?.post.title ?? "Post");

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const api = apiOf(params.spaceId);
  const [post, channels] = await Promise.all([load<PostWithVideo>(`${api}/posts/${params.postId}`), load<Channel[]>(`${api}/channels`)]);
  return { post, channels };
}

/** POST saves the post, PATCH puts it in a folder, sets it aside or brings it back, or tries its failed channels again, DELETE deletes it with its files. */
export async function clientAction({ request, params }: Route.ClientActionArgs) {
  const path = `${apiOf(params.spaceId)}/posts/${params.postId}`;
  const page = pathIn(params.spaceId, `/posts/${params.postId}`);
  /** The list the post is in: its folder's. */
  const listOf = async () => folderPage(params.spaceId, (await load<Post>(path)).folderId);

  if (request.method === "PATCH") {
    const form = await request.formData();
    if (form.has("folderId")) {
      const { error } = await change(`${path}/folder`, { method: "PUT", body: { folderId: form.get("folderId") || null } });
      return { error };
    }
    const state = form.get("state");
    if (state === "aside" || state === "draft") {
      const { error } = await movePost(params.spaceId, params.postId, state);
      if (error) return { error };
      return state === "aside" ? redirectWithFlash(await listOf(), "📦", "Set aside, for later") : redirectWithFlash(page, "📝", "It is a draft again");
    }
    const { error } = await change(`${path}/retry`, { body: {} });
    return error ? { error } : redirectWithFlash(page, "🔁", "It goes out again within a minute");
  }

  if (request.method === "DELETE") {
    // Asked for first, as the post is gone after.
    const list = await listOf();
    const { error } = await change(path, { method: "DELETE" });
    return error ? { error } : redirectWithFlash(list, "🧹", "The post is deleted");
  }

  const { data: body, error } = await readPost(request);
  if (!body) return { error };
  const saved = await change(path, { method: "PUT", body });
  return saved.error ? { error: saved.error } : redirectWithFlash(await listOf(), "✨", "Your post is saved");
}

export default function EditPost({ loaderData: { post, channels }, actionData }: Route.ComponentProps) {
  const readOnly = !mayWrite(useSpace()!.role, post) || isLocked(post);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PostHeader post={post} />
      {post.targets.some(({ status }) => status !== "draft") && <PostOutcome post={post} channels={channels} />}
      {readOnly ? (
        <PostDetails post={post} />
      ) : (
        <PostForm key={post.id} post={post} channels={channels} error={actionData?.error} />
      )}
    </div>
  );
}
