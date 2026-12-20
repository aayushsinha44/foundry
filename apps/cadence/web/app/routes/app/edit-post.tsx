import { type Channel, type ChannelMetrics, isLocked, type PostWithVideo } from "@cadence/shared";
import { BackLink, ConfirmButton, redirectWithFlash } from "@foundry/ui";
import { Trash2 } from "lucide-react";
import { Form } from "react-router";
import { PostDetails } from "../../components/posts/post-details";
import { PostForm } from "../../components/posts/post-form";
import { PostMetrics } from "../../components/posts/post-metrics";
import { PostOutcome } from "../../components/posts/post-outcome";
import { change, load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { readPost } from "../../lib/post-form";
import type { Route } from "./+types/edit-post";

export const meta: Route.MetaFunction = ({ loaderData }) => titleOf(loaderData?.post.title ?? "Post");

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const path = `/api/posts/${params.postId}`;
  const [post, channels, posted] = await Promise.all([load<PostWithVideo>(path), load<Channel[]>("/api/channels"), load<ChannelMetrics[]>(`${path}/metrics`)]);
  return { post, channels, posted };
}

/** POST saves the post, PATCH reads its metrics or tries its failed channels again, DELETE deletes it with its files. */
export async function clientAction({ request, params }: Route.ClientActionArgs) {
  const path = `/api/posts/${params.postId}`;

  if (request.method === "PATCH") {
    if ((await request.formData()).get("intent") === "refresh") {
      const { error } = await change(`${path}/metrics`, { method: "POST" });
      return { metricsError: error };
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

export default function EditPost({ loaderData: { post, channels, posted }, actionData }: Route.ComponentProps) {
  const metricsError = actionData && "metricsError" in actionData ? actionData.metricsError : undefined;
  const error = actionData && "error" in actionData ? actionData.error : undefined;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <BackLink to="/home" label="Back to posts" />
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold tracking-tight">{post.title}</h1>
          <p className="text-muted">{isLocked(post) ? "It has gone out, so it can no longer change." : "Change anything until it goes out."}</p>
        </div>
        <ConfirmButton
          variant="dangerOutline"
          label="Delete"
          icon={<Trash2 className="size-4" />}
          title="Delete this post?"
          text="Its video and thumbnail are deleted too. This cannot be undone."
        >
          {(buttons) => <Form method="delete">{buttons}</Form>}
        </ConfirmButton>
      </div>
      {post.targets.some(({ status }) => status !== "draft") && <PostOutcome post={post} channels={channels} />}
      {posted.length > 0 && <PostMetrics posted={posted} channels={channels} error={metricsError} />}
      {isLocked(post) ? (
        <PostDetails post={post} />
      ) : (
        <PostForm key={post.id} post={post} channels={channels} error={error} />
      )}
    </div>
  );
}
