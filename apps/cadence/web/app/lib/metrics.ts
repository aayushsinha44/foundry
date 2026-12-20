import { type MetricId, metrics, type Post } from "@cadence/shared";

const count = new Intl.NumberFormat();
const short = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });
const decimal = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });

/** Such as "12.4s", "3m 20s" or "41h 5m". */
function formatSeconds(seconds: number) {
  if (seconds < 60) return `${decimal.format(seconds)}s`;
  const whole = Math.round(seconds);
  if (whole < 3600) return `${Math.floor(whole / 60)}m ${whole % 60}s`;
  return `${count.format(Math.floor(whole / 3600))}h ${Math.floor((whole % 3600) / 60)}m`;
}

/** A metric's value as the person reads it, in its unit. */
export function formatMetric(id: MetricId, value: number) {
  const { unit } = metrics[id];
  if (unit === "seconds") return formatSeconds(value);
  return unit === "percent" ? `${decimal.format(value)}%` : count.format(value);
}

/** A post's views on all its channels, such as "1.2K views", or nothing before they were first read. */
export function viewsOf({ targets }: Pick<Post, "targets">) {
  const known = targets.flatMap(({ views }) => (views === null ? [] : [views]));
  if (known.length === 0) return undefined;
  const views = known.reduce((sum, value) => sum + value, 0);
  return `${short.format(views)} ${views === 1 ? "view" : "views"}`;
}

/** A day in UTC, as metrics are kept, such as "20 Dec". */
export const formatDay = (day: string) =>
  new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(day));
