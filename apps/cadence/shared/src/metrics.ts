import type { Details } from "./details";
import type { PlatformId } from "./platforms";

type Unit = "count" | "seconds" | "percent";

/** How metrics are gathered on the page, in order. */
export const metricGroups = {
  reach: "Views and reach",
  watching: "Watching",
  reactions: "Reactions",
  followers: "Subscribers and playlists",
  withAds: "With ads and boosts",
  cards: "Cards",
} as const;

export type MetricGroup = keyof typeof metricGroups;

/** Every number a platform gives about a post, by one name on all of them, in the order they are shown. */
export const metrics = {
  views: { label: "Views", unit: "count", group: "reach" },
  engagedViews: { label: "Engaged views", unit: "count", group: "reach" },
  viewers: { label: "Viewers", unit: "count", group: "reach" },
  reach: { label: "Reach", unit: "count", group: "reach" },
  facebookViews: { label: "Views on Facebook", unit: "count", group: "reach" },
  crosspostedViews: { label: "Views on both", unit: "count", group: "reach" },
  premiumViews: { label: "Premium views", unit: "count", group: "reach" },
  watchTime: { label: "Watch time", unit: "seconds", group: "watching" },
  averageWatchTime: { label: "Average watch time", unit: "seconds", group: "watching" },
  averageWatched: { label: "Average watched", unit: "percent", group: "watching" },
  skipRate: { label: "Skipped in 3 seconds", unit: "percent", group: "watching" },
  premiumWatchTime: { label: "Premium watch time", unit: "seconds", group: "watching" },
  interactions: { label: "Interactions", unit: "count", group: "reactions" },
  likes: { label: "Likes", unit: "count", group: "reactions" },
  dislikes: { label: "Dislikes", unit: "count", group: "reactions" },
  comments: { label: "Comments", unit: "count", group: "reactions" },
  shares: { label: "Shares", unit: "count", group: "reactions" },
  saves: { label: "Saves", unit: "count", group: "reactions" },
  reposts: { label: "Reposts", unit: "count", group: "reactions" },
  subscribersGained: { label: "Subscribers gained", unit: "count", group: "followers" },
  subscribersLost: { label: "Subscribers lost", unit: "count", group: "followers" },
  playlistAdds: { label: "Added to playlists", unit: "count", group: "followers" },
  playlistRemoves: { label: "Removed from playlists", unit: "count", group: "followers" },
  totalViews: { label: "Views", unit: "count", group: "withAds" },
  totalViewers: { label: "Viewers", unit: "count", group: "withAds" },
  totalLikes: { label: "Likes", unit: "count", group: "withAds" },
  totalComments: { label: "Comments", unit: "count", group: "withAds" },
  cardImpressions: { label: "Cards shown", unit: "count", group: "cards" },
  cardClicks: { label: "Card clicks", unit: "count", group: "cards" },
  cardClickRate: { label: "Clicked when shown", unit: "percent", group: "cards" },
  cardTeaserImpressions: { label: "Teasers shown", unit: "count", group: "cards" },
  cardTeaserClicks: { label: "Teaser clicks", unit: "count", group: "cards" },
  cardTeaserClickRate: { label: "Teasers clicked when shown", unit: "percent", group: "cards" },
} as const satisfies Record<string, { label: string; unit: Unit; group: MetricGroup }>;

export type MetricId = keyof typeof metrics;
export const metricIds = Object.keys(metrics) as MetricId[];

/** Totals since the post went out. One the platform did not give is left out, never 0. */
export type Metrics = Partial<Record<MetricId, number>>;

/** A post's totals on one channel as last read on one day (UTC). `note` says why some are missing. */
export type DayMetrics = { day: string; readAt: string; metrics: Metrics; note: string | null };

/** A post on one channel it is out on, with its totals day by day, oldest first, and the latest details, if the platform has any. */
export type ChannelMetrics = { channelId: string; platform: PlatformId; days: DayMetrics[]; details: Details | null };
