import type { Channel, Post } from "@cadence/shared";
import { Link } from "react-router";
import { viewsOf } from "../../lib/metrics";
import { whenOf } from "../../lib/stage";
import { PostThumbnail } from "./post-thumbnail";
import { TargetBadge } from "./target-status";
import { useSpacePath } from "../../lib/space";

/** A post as an upright tile, as Shorts and Reels are: its thumbnail, each channel's status on it, and its title. */
export function PostTile({ post, channels }: { post: Post; channels: Channel[] }) {
  const path = useSpacePath();
  const nameOf = (id: string) => channels.find((channel) => channel.id === id)?.name;
  const views = viewsOf(post);

  return (
    <Link to={path(`/posts/${post.id}`)} className="group block min-w-0 space-y-1.5 rounded-lg focus-visible:outline-2 focus-visible:outline-brand">
      <div className="relative aspect-[9/16] overflow-hidden rounded-lg bg-subtle">
        <PostThumbnail post={post} />
        <span className="absolute inset-x-1.5 bottom-1.5 flex flex-wrap gap-1">
          {post.targets.map((target) => (
            <TargetBadge key={target.channelId} target={target} channelName={nameOf(target.channelId)} />
          ))}
        </span>
      </div>
      <div className="px-0.5">
        <p className="line-clamp-2 text-sm leading-snug font-medium">{post.title}</p>
        <p className="truncate text-xs text-muted">{whenOf(post)}</p>
        {views && <p className="truncate text-xs text-muted">{views}</p>}
      </div>
    </Link>
  );
}

/** Posts as a grid of tiles, newest first: three across on a phone, more on wider screens. */
export function PostGrid({ posts, channels }: { posts: Post[]; channels: Channel[] }) {
  return (
    <ul className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-4 lg:grid-cols-5">
      {posts.map((post) => (
        <li key={post.id}>
          <PostTile post={post} channels={channels} />
        </li>
      ))}
    </ul>
  );
}
