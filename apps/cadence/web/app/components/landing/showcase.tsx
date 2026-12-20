import type { Post } from "@cadence/shared";
import { AgentsFeature, type ChatLine, Example, Feature } from "@foundry/ui";
import { CalendarDays } from "lucide-react";
import { APP_NAME } from "../../lib/app-name";
import { monthOf, weeksOf } from "../../lib/calendar";
import { postsByDay } from "../../lib/posts-by-day";
import { MonthGrid } from "../calendar/month-grid";
import { SampleBoard } from "./sample-board";

const chat: ChatLine[] = [
  { from: "person", text: "What is going out this week?" },
  { from: "agent", used: ["list_posts"], text: "Two posts: Morning routine in 30 seconds tomorrow at 6 pm, and Behind the scenes two days later." },
  { from: "person", text: "Move Behind the scenes to 10 am that day." },
  { from: "agent", used: ["reschedule_post"], text: "Done. It now goes out at 10 am, on YouTube." },
];

/** The app's main pages, shown with its own components and made-up posts. */
export function Showcase({ posts }: { posts: Post[] }) {
  const month = monthOf(null);

  return (
    <>
      <section className="space-y-8">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">Every post, from ready to posted</h2>
          <p className="text-pretty text-muted">
            The board shows what is ready, what is waiting for its time and what went out. A post that fails on a channel stays in
            view, says why in plain words, and can be tried again.
          </p>
        </div>
        <Example>
          <SampleBoard posts={posts} />
        </Example>
      </section>
      <Feature
        icon={<CalendarDays />}
        title="A calendar of it all"
        text="See your month at a glance, and spot the gaps before they happen."
        points={[
          "What went out and what is going out, on its day",
          "Open a day to see its posts, or to add one for it",
          "A red outline when a channel failed",
        ]}
      >
        <MonthGrid days={weeksOf(month)} month={month} postsByDay={postsByDay(posts)} />
      </Feature>
      <AgentsFeature name={APP_NAME} can="plan your week, write a post or move one to another time" chat={chat} flip />
    </>
  );
}
