import type { Channel, Post, PostPage } from "@cadence/shared";
import { buttonClass } from "@foundry/ui";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link, Outlet, type ShouldRevalidateFunction, useSearchParams } from "react-router";
import { MonthGrid } from "../../components/calendar/month-grid";
import { load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { addMonths, monthKey, monthOf, weeksOf } from "../../lib/calendar";
import { postsByDay } from "../../lib/posts-by-day";
import { apiOf } from "../../lib/space";
import type { Route } from "./+types/calendar";

export const meta: Route.MetaFunction = () => titleOf("Calendar");

/** The posts that go out in the weeks shown, which start before the month and can end after it. */
export async function clientLoader({ request, params }: Route.ClientLoaderArgs) {
  const api = apiOf(params.spaceId);
  const days = weeksOf(monthOf(new URL(request.url).searchParams.get("month")));
  const end = new Date(days.at(-1)!);
  end.setDate(end.getDate() + 1);
  const range = new URLSearchParams({ from: days[0]!.toISOString(), to: end.toISOString() });
  const [{ posts }, channels] = await Promise.all([load<PostPage>(`${api}/posts?${range}`), load<Channel[]>(`${api}/channels`)]);
  return { posts, channels };
}

/** A day's pop-up takes its posts from here, so opening one loads nothing. A new month or a change loads again. */
export const shouldRevalidate: ShouldRevalidateFunction = ({ currentUrl, nextUrl, currentParams, nextParams, formMethod }) =>
  formMethod !== undefined ||
  currentParams.spaceId !== nextParams.spaceId || currentUrl.searchParams.get("month") !== nextUrl.searchParams.get("month");

/** What went out and what is going out, by day. A day opens its posts over the month. Drafts have no day. */
export default function Calendar({ loaderData: { posts } }: Route.ComponentProps) {
  const [params] = useSearchParams();
  const month = monthOf(params.get("month"));
  const monthName = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(month);
  const iconButton = buttonClass({ variant: "secondary", size: "icon" });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{monthName}</h1>
        <div className="flex items-center gap-2">
          <Link to={`?month=${monthKey(addMonths(month, -1))}`} className={iconButton} aria-label="The month before">
            <ChevronLeft className="size-4" />
          </Link>
          <Link to="?" className={buttonClass({ variant: "secondary", size: "small" })}>
            Today
          </Link>
          <Link to={`?month=${monthKey(addMonths(month, 1))}`} className={iconButton} aria-label="The month after">
            <ChevronRight className="size-4" />
          </Link>
        </div>
      </div>
      <MonthGrid days={weeksOf(month)} month={month} postsByDay={postsByDay(posts)} />
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1.5"><span className="h-3 w-2 rounded-xs border border-line bg-subtle" /> Posted</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-2 rounded-xs border-2 border-dashed border-brand" /> Going out</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-2 rounded-xs border-2 border-danger" /> A channel failed</span>
      </p>
      <Outlet />
    </div>
  );
}
