const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const MINUTE = 60 * 1000;

/** How far a time is from now, such as "3 minutes ago" or "in 5 hours". */
export function fromNow(time: number) {
  const minutes = Math.round((time - Date.now()) / MINUTE);
  if (Math.abs(minutes) < 60) return relative.format(minutes, "minute");
  if (Math.abs(minutes) < 60 * 48) return relative.format(Math.round(minutes / 60), "hour");
  return relative.format(Math.round(minutes / 60 / 24), "day");
}

/** A run cannot be longer, so one that has not finished by then was cut off. */
export const LONGEST_RUN = 15 * MINUTE;

export const seconds = (from: number, to: number) => `${Math.max(1, Math.round((to - from) / 1000))}s`;
