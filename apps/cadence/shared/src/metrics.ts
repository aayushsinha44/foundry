import type { PlatformId } from "./platforms";

type Unit = "count" | "seconds" | "percent";

/** Every number a platform gives about a post, by one name on all of them, in the order they are shown. */
export const metrics = {
  views: { label: "Views", unit: "count" },
  engagedViews: { label: "Engaged views", unit: "count" },
  viewers: { label: "Viewers", unit: "count" },
  reach: { label: "Reach", unit: "count" },
  facebookViews: { label: "Views on Facebook", unit: "count" },
  watchTime: { label: "Watch time", unit: "seconds" },
  averageWatchTime: { label: "Average watch time", unit: "seconds" },
  averageWatched: { label: "Average watched", unit: "percent" },
  skipRate: { label: "Skipped in 3 seconds", unit: "percent" },
  likes: { label: "Likes", unit: "count" },
  dislikes: { label: "Dislikes", unit: "count" },
  comments: { label: "Comments", unit: "count" },
  shares: { label: "Shares", unit: "count" },
  saves: { label: "Saves", unit: "count" },
  reposts: { label: "Reposts", unit: "count" },
  interactions: { label: "Interactions", unit: "count" },
  playlistAdds: { label: "Added to playlists", unit: "count" },
  playlistRemoves: { label: "Removed from playlists", unit: "count" },
  subscribersGained: { label: "Subscribers gained", unit: "count" },
  subscribersLost: { label: "Subscribers lost", unit: "count" },
} as const satisfies Record<string, { label: string; unit: Unit }>;

export type MetricId = keyof typeof metrics;
export const metricIds = Object.keys(metrics) as MetricId[];

/** Totals since the post went out. One the platform did not give is left out, never 0. */
export type Metrics = Partial<Record<MetricId, number>>;

/** A post's totals on one channel as last read on one day (UTC). `note` says why some are missing. */
export type DayMetrics = { day: string; readAt: string; metrics: Metrics; note: string | null };

/** A post on one channel it is out on, with its totals day by day, oldest first. */
export type ChannelMetrics = { channelId: string; platform: PlatformId; days: DayMetrics[] };
