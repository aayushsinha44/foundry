import type { Post } from "@cadence/shared";
import { AgentsFeature, type ChatLine, Example, Feature } from "@foundry/ui";
import { CalendarDays, ChartNoAxesColumn, Users } from "lucide-react";
import type { ReactNode } from "react";
import { APP_NAME } from "../../lib/app-name";
import { monthOf, weeksOf } from "../../lib/calendar";
import { postsByDay } from "../../lib/posts-by-day";
import { MonthGrid } from "../calendar/month-grid";
import { SampleBoard } from "./sample-board";
import { SampleLibrary } from "./sample-library";
import { SampleMetrics } from "./sample-metrics";
import { SamplePeople } from "./sample-people";

const chat: ChatLine[] = [
  { from: "person", text: "What is going out this week?" },
  { from: "agent", used: ["list_posts"], text: "Two posts: Morning routine in 30 seconds tomorrow at 6 pm, and Behind the scenes two days later." },
  { from: "person", text: "How did My desk setup do?" },
  { from: "agent", used: ["refresh_metrics"], text: "8,160 views on YouTube, watched 81% of the way on average, with 864 likes. On Instagram it reached 4,300 people." },
  { from: "person", text: "Start a post on pasta, three ways, in Recipes, with a short script in its notes." },
  { from: "agent", used: ["create_post", "move_to_folder", "write_notes"], text: "Done. It is a draft in Recipes, with a 30-second script in its notes, ready for its video." },
];

/** A whole-width part of the page: a heading and its text, above an example. */
function Wide({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="space-y-8">
      <div className="mx-auto max-w-2xl space-y-3 text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{title}</h2>
        <p className="text-pretty text-muted">{text}</p>
      </div>
      <Example>{children}</Example>
    </section>
  );
}

/** The app's main pages, shown with its own components and made-up posts. */
export function Showcase({ posts }: { posts: Post[] }) {
  const month = monthOf(null);

  return (
    <>
      <Wide
        title="Start with an idea"
        text="A title is enough to begin. Keep the script, the shots and links in its notes, add the video when it is filmed, and group posts in folders by series, topic or client."
      >
        <SampleLibrary posts={posts} />
      </Wide>
      <Wide
        title="Every post, from ready to posted"
        text="The board shows what is ready, what is waiting for its time and what went out. A post that fails on a channel stays in view, says why in plain words, and can be tried again."
      >
        <SampleBoard posts={posts} />
      </Wide>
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
      <Feature
        icon={<ChartNoAxesColumn />}
        title="See how each post does"
        text="Once a post is out, its Metrics tab shows everything YouTube and Instagram say about it, a channel at a time, under the same names."
        points={[
          "Views, reach, watch time, likes, comments, shares and saves",
          "Each day's views, and where people stop watching",
          "How people found it, and who they are: age, country, device",
        ]}
        flip
      >
        <SampleMetrics />
      </Feature>
      <Feature
        icon={<Users />}
        title="Work on it together"
        text="Make a space for each brand or client, with its own channels, posts and folders. Invite people with a link, and choose what each can do."
        points={[
          "Editors write, publishers schedule and post, owners run the space",
          "An invite link works once and lasts 7 days: copy it, or have it emailed",
          "AI tools act as their person, with that person's role",
        ]}
      >
        <SamplePeople />
      </Feature>
      <AgentsFeature name={APP_NAME} can="plan your week, start a post with its notes, sort posts into folders or tell you how one did" chat={chat} flip />
    </>
  );
}
