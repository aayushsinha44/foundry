import { type Channel, isLocked, type Post } from "@cadence/shared";
import { SubmitButton } from "@foundry/ui";
import { CalendarX2 } from "lucide-react";
import { Form, Link } from "react-router";
import { hasFailed, whenOf } from "../../lib/stage";
import { PostThumbnail } from "../posts/post-thumbnail";
import { TargetBadge } from "../posts/target-status";
import { useCan, useSpacePath } from "../../lib/space";

/**
 * A post on the board: a small thumbnail beside its title, its time and each channel's status. Red if a channel
 * failed. One with a time can go back to being ready, until it starts going out.
 */
export function BoardCard({ post, channels }: { post: Post; channels: Channel[] }) {
  const path = useSpacePath();
  const canPublish = useCan()("publisher");
  const failed = hasFailed(post);

  return (
    <article className={`rounded-lg border bg-surface shadow-xs ${failed ? "border-danger" : "border-line hover:border-line-strong"}`}>
      <Link to={path(`/posts/${post.id}`)} className="group flex gap-3 rounded-lg p-2 focus-visible:outline-2 focus-visible:outline-brand">
        <div className="aspect-[9/16] w-12 shrink-0 self-start overflow-hidden rounded-md bg-subtle">
          <PostThumbnail post={post} />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="line-clamp-2 text-sm leading-snug font-medium">{post.title}</p>
          {post.publishAt && <p className={`text-xs ${failed ? "text-danger-ink" : "text-muted"}`}>{whenOf(post)}</p>}
          <div className="flex flex-wrap gap-1">
            {post.targets.map((target) => (
              <TargetBadge key={target.channelId} target={target} channelName={channels.find(({ id }) => id === target.channelId)?.name} />
            ))}
          </div>
        </div>
      </Link>
      {canPublish && post.publishAt && !isLocked(post) && (
        <Form method="patch" className="flex justify-end border-t border-line p-1">
          <input type="hidden" name="postId" value={post.id} />
          <SubmitButton variant="quiet" size="small" icon={<CalendarX2 className="size-3.5" />}>
            Take off schedule
          </SubmitButton>
        </Form>
      )}
    </article>
  );
}
