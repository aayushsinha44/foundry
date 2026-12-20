import { type Post, SCHEDULE_STEP_MINUTES } from "@cadence/shared";
import { nextSlot, OFFERED_STEP_MINUTES } from "../../lib/when";
import { useCan } from "../../lib/space";
import { ScheduleTime } from "./schedule-time";

const choices = [
  { value: "draft", label: "Keep as draft" },
  { value: "ready", label: "Ready" },
  { value: "now", label: "Post now" },
  { value: "schedule", label: "Schedule" },
] as const;

export type Choice = (typeof choices)[number]["value"];

/** What an editor can choose: giving a post a time takes a publisher. */
const isUnscheduled = (choice: Choice) => choice === "draft" || choice === "ready";

/** What a post's own time says to pick: a future time is still scheduled, a past or failed one posts now. */
export function choiceOf(post?: Pick<Post, "publishAt" | "state" | "targets">): Choice {
  if (!post?.publishAt) return post?.state === "ready" ? "ready" : "draft";
  const failed = post.targets.some(({ status }) => status === "failed");
  return !failed && new Date(post.publishAt) > new Date() ? "schedule" : "now";
}

/** `at` is the time a schedule starts at, such as the day chosen in the calendar. */
type Props = { post?: Pick<Post, "publishAt" | "targets">; at?: Date; choice: Choice; onChoose: (choice: Choice) => void };

/** When the post goes out. A scheduled time is in the person's timezone, in 5-minute steps. */
export function WhenField({ post, at, choice, onChoose: setChoice }: Props) {
  const canPublish = useCan()("publisher");
  const scheduled = post?.publishAt && new Date(post.publishAt) > new Date() ? new Date(post.publishAt) : (at ?? nextSlot());

  return (
    <fieldset className="space-y-3">
      <legend className="sr-only">When it goes out</legend>
      <div className="flex flex-wrap gap-2">
        {choices.filter(({ value }) => canPublish || isUnscheduled(value)).map(({ value, label }) => (
          <label key={value} className="cursor-pointer">
            <input
              type="radio"
              name="when"
              value={value}
              checked={choice === value}
              onChange={() => setChoice(value)}
              className="peer sr-only"
            />
            <span className="inline-flex h-10 items-center rounded-full border border-line-strong px-4 text-sm font-medium text-muted peer-checked:border-brand peer-checked:bg-brand-soft peer-checked:text-brand-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
              {label}
            </span>
          </label>
        ))}
      </div>
      {choice === "schedule" && (
        <ScheduleTime at={scheduled} />
      )}
      <p className="text-xs text-pretty text-muted">
        {choice === "draft" && "An idea to finish later. Only its title is needed."}
        {choice === "ready" && (canPublish ? "Complete, and not posted until you choose a time." : "Complete, for a publisher to choose its time.")}
        {choice === "now" && "Goes out within a minute."}
        {choice === "schedule" && `In your timezone. Times are offered every ${OFFERED_STEP_MINUTES} minutes, or type your own in steps of ${SCHEDULE_STEP_MINUTES}.`}
      </p>
    </fieldset>
  );
}
