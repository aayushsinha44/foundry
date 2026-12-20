import type { Channel, Post } from "@cadence/shared";
import { buttonClass, ModalPage } from "@foundry/ui";
import { Plus } from "lucide-react";
import { Link, useRouteLoaderData } from "react-router";
import { PostTile } from "../../components/posts/post-tile";
import { dayKey } from "../../lib/calendar";
import { postsByDay } from "../../lib/posts-by-day";
import { pathIn, useCan } from "../../lib/space";
import type { Route } from "./+types/calendar-day";

/** One day's posts, over the calendar, with a way to make a post for it. Its data is the calendar's. */
export default function CalendarDay({ params: { spaceId, day } }: Route.ComponentProps) {
  const { posts, channels } = useRouteLoaderData("calendar") as { posts: Post[]; channels: Channel[] };
  const shown = postsByDay(posts).get(day) ?? [];
  const date = new Date(`${day}T12:00`);
  const title = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" }).format(date);
  const canSchedule = useCan()("publisher") && day >= dayKey(new Date());

  return (
    <ModalPage
      title={title}
      description={shown.length === 0 ? "Nothing went out or is going out this day." : `${shown.length} ${shown.length === 1 ? "post" : "posts"}`}
    >
      {shown.length > 0 && (
        <ul className="grid max-h-[55dvh] grid-cols-3 gap-x-2 gap-y-4 overflow-y-auto">
          {shown.map((post) => (
            <li key={post.id}>
              <PostTile post={post} channels={channels} />
            </li>
          ))}
        </ul>
      )}
      {canSchedule && (
        <Link to={pathIn(spaceId, `/posts/new?day=${day}`)} className={`${buttonClass()} w-full`}>
          <Plus className="size-4" />
          New post for this day
        </Link>
      )}
    </ModalPage>
  );
}
