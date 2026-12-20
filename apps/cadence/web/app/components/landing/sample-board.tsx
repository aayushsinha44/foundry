import type { Post } from "@cadence/shared";
import { boardColumns, postsByStage } from "../../lib/stage";
import { BoardCard } from "../board/board-card";

/** The board's three columns, with a few cards in each. A phone shows Scheduled, as the app shows one at a time. */
export function SampleBoard({ posts }: { posts: Post[] }) {
  const byStage = postsByStage(posts);

  return (
    <div className="grid items-start gap-4 md:grid-cols-3">
      {boardColumns.map(({ id, label }) => (
        <div key={id} className={`min-w-0 space-y-2 rounded-xl bg-subtle p-2 ${id === "scheduled" ? "" : "hidden md:block"}`}>
          <p className="px-1 py-1 text-sm font-semibold">{label}</p>
          {byStage[id].slice(0, 3).map((post) => (
            <BoardCard key={post.id} post={post} channels={[]} />
          ))}
        </div>
      ))}
    </div>
  );
}
