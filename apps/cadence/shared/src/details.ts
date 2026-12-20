import type { Metrics } from "./metrics";

/** Ways a platform splits a post's audience, in the order they are shown. `unit` is what each row counts. */
export const breakdowns = {
  traffic: { label: "How people found it", unit: "views" },
  searches: { label: "What they searched for", unit: "views" },
  hashtags: { label: "Hashtags it was found under", unit: "views" },
  related: { label: "Videos it was suggested beside", unit: "views" },
  websites: { label: "Websites and apps it was opened from", unit: "views" },
  places: { label: "Where it played", unit: "views" },
  embeds: { label: "Websites it is embedded in", unit: "views" },
  products: { label: "YouTube apps", unit: "views" },
  subscribed: { label: "Subscribers and others", unit: "views" },
  ages: { label: "Age", unit: "percent" },
  genders: { label: "Gender", unit: "percent" },
  countries: { label: "Countries", unit: "views" },
  cities: { label: "Cities", unit: "views" },
  devices: { label: "Devices", unit: "views" },
  systems: { label: "Operating systems", unit: "views" },
  sharing: { label: "Where it was shared", unit: "shares" },
} as const satisfies Record<string, { label: string; unit: "views" | "shares" | "percent" }>;

export type BreakdownId = keyof typeof breakdowns;
export const breakdownIds = Object.keys(breakdowns) as BreakdownId[];

/** `key` is the platform's own, such as `YT_SEARCH` or `IN`. `watchTime` is in seconds. `parts` splits an age by gender. */
export type BreakdownRow = { key: string; value: number; watchTime?: number; parts?: { key: string; value: number }[] };

/**
 * A moment of the video, from 0 to 1 of its length. `watched` is the share of views still watching, above 1
 * when people replay it. `compared` is 0 to 1 against videos of a similar length, where 0.5 is the middle.
 * The rest are counts: plays that `started` or `stopped` here, and times it was `seen`. Older readings lack them.
 */
export type Moment = { at: number; watched: number; compared: number; started?: number; stopped?: number; seen?: number };

/** What a platform says beyond totals. What it did not give is left empty. */
export type Details = {
  /** What happened on each day, not totals so far. */
  daily: { day: string; metrics: Metrics }[];
  retention: Moment[];
  breakdowns: Partial<Record<BreakdownId, BreakdownRow[]>>;
};
