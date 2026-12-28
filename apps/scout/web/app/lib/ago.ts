const DAY = 24 * 60 * 60 * 1000;
const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** How long ago, in whole days or longer: "today", "3 days ago", "2 months ago". */
export function ago(time: number) {
  const days = Math.floor((Date.now() - time) / DAY);
  if (days < 30) return relative.format(-days, "day");
  if (days < 365) return relative.format(-Math.floor(days / 30), "month");
  return relative.format(-Math.floor(days / 365), "year");
}
