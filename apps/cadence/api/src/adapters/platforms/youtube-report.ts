import type { MetricId, Metrics } from "@cadence/shared";
import { answerOf } from "./platform-error";

type Answer = { columnHeaders: { name: string }[]; rows?: (string | number)[][] };
export type Row = Record<string, string | number>;

/** What a report asks for, in YouTube Analytics' words. `filters` are added to the video's own. */
export type Query = { metrics: string[]; dimensions?: string; filters?: string; sort?: string; maxResults?: string };

/** YouTube's first day: a report needs a start, and this asks for a video's whole life. */
const BEGINNING = "2005-02-14";

/** One report about a video from YouTube Analytics, its rows by column name. */
export async function youtubeReport(accessToken: string, videoId: string, { metrics, filters, ...rest }: Query): Promise<Row[]> {
  const params = new URLSearchParams({
    ids: "channel==MINE",
    startDate: BEGINNING,
    endDate: new Date().toISOString().slice(0, 10),
    metrics: metrics.join(","),
    filters: [`video==${videoId}`, filters].filter(Boolean).join(";"),
    ...rest,
  });
  const { columnHeaders, rows = [] } = await answerOf<Answer>(
    await fetch(`https://youtubeanalytics.googleapis.com/v2/reports?${params}`, { headers: { Authorization: `Bearer ${accessToken}` } }),
    "YouTube",
    "its other metrics",
  );
  return rows.map((row) => Object.fromEntries(columnHeaders.map(({ name }, i) => [name, row[i]!])));
}

/** YouTube Analytics' names for our metrics. Its views run behind the video's own count, so they are not among them. */
export const analyticsNames: Record<string, MetricId> = {
  engagedViews: "engagedViews",
  redViews: "premiumViews",
  estimatedMinutesWatched: "watchTime",
  estimatedRedMinutesWatched: "premiumWatchTime",
  averageViewDuration: "averageWatchTime",
  averageViewPercentage: "averageWatched",
  shares: "shares",
  subscribersGained: "subscribersGained",
  subscribersLost: "subscribersLost",
  videosAddedToPlaylists: "playlistAdds",
  videosRemovedFromPlaylists: "playlistRemoves",
  cardImpressions: "cardImpressions",
  cardClicks: "cardClicks",
  cardTeaserImpressions: "cardTeaserImpressions",
  cardTeaserClicks: "cardTeaserClicks",
};

const MINUTES = ["estimatedMinutesWatched", "estimatedRedMinutesWatched"];

/** A row's numbers as our metrics, with minutes turned into seconds. */
export const metricsOf = (row: Row, names = analyticsNames): Metrics =>
  Object.fromEntries(
    Object.entries(names).flatMap(([name, id]) => (name in row ? [[id, Number(row[name]) * (MINUTES.includes(name) ? 60 : 1)]] : [])),
  );
