import type { Channel, Post } from "@cadence/shared";
import { buttonClass, CursorPages, EmptyState, withParams } from "@foundry/ui";
import { ListFilter } from "lucide-react";
import type { ReactNode } from "react";
import { Link, useNavigation, useSearchParams } from "react-router";
import { PostGrid } from "./post-tile";
import { StageFilter } from "./stage-filter";

type Props = { posts: Post[]; next: string | null; channels: Channel[]; /** Instead of posts, when there are none at all. */ empty: ReactNode };

/** A page of the posts in one place, such as a folder, with the stage filter for them. */
export function PostList({ posts, next, channels, empty }: Props) {
  const [params] = useSearchParams();
  const loading = useNavigation().state === "loading";
  const filtered = params.has("stages");
  if (posts.length === 0 && !filtered) return empty;

  return (
    <div className="space-y-6">
      <StageFilter />
      {posts.length > 0 ? (
        <div aria-busy={loading} className="space-y-6 transition-opacity delay-100 aria-busy:opacity-50">
          <PostGrid posts={posts} channels={channels} />
          <CursorPages next={next} />
        </div>
      ) : (
        <EmptyState
          icon={<ListFilter />}
          title="No posts here"
          text="None of these posts match this filter."
          action={
            <Link to={withParams(params, { stages: null })} className={buttonClass({ variant: "secondary" })}>
              Clear the filter
            </Link>
          }
        />
      )}
    </div>
  );
}
