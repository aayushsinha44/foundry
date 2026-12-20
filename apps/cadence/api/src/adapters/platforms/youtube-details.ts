import { type BreakdownId, breakdownIds, type BreakdownRow, type Details } from "@cadence/shared";
import { PublishError } from "../../application/ports/publisher";
import { metricsOf, type Query, type Row, youtubeReport } from "./youtube-report";

const VIEWS = ["views", "estimatedMinutesWatched"];
const most = { sort: "-views", maxResults: "25" };

/** Each way of splitting the audience. Its dimension is the row's key, and its first metric the value. */
const queries: Record<BreakdownId, Query & { dimensions: string }> = {
  traffic: { dimensions: "insightTrafficSourceType", metrics: VIEWS },
  searches: { dimensions: "insightTrafficSourceDetail", metrics: VIEWS, filters: "insightTrafficSourceType==YT_SEARCH", ...most },
  websites: { dimensions: "insightTrafficSourceDetail", metrics: VIEWS, filters: "insightTrafficSourceType==EXT_URL", ...most },
  places: { dimensions: "insightPlaybackLocationType", metrics: VIEWS },
  subscribed: { dimensions: "subscribedStatus", metrics: VIEWS },
  ages: { dimensions: "ageGroup", metrics: ["viewerPercentage"] },
  genders: { dimensions: "gender", metrics: ["viewerPercentage"] },
  countries: { dimensions: "country", metrics: VIEWS },
  cities: { dimensions: "city", metrics: VIEWS, ...most },
  devices: { dimensions: "deviceType", metrics: VIEWS },
  systems: { dimensions: "operatingSystem", metrics: VIEWS },
  sharing: { dimensions: "sharingService", metrics: ["shares"] },
};

const dailyNames = { views: "views", likes: "likes", comments: "comments", engagedViews: "engagedViews", estimatedMinutesWatched: "watchTime", shares: "shares", subscribersGained: "subscribersGained" } as const;

/** What YouTube Analytics says beyond totals, one request each. One that is refused is left empty, so the others still show. */
export async function youtubeDetails(accessToken: string, videoId: string): Promise<Details> {
  const ask = (query: Query): Promise<Row[]> =>
    youtubeReport(accessToken, videoId, query).catch((failure) => {
      if (failure instanceof PublishError && failure.kind !== "revoked") return [];
      throw failure;
    });

  const [daily, retention, ...split] = await Promise.all([
    ask({ dimensions: "day", metrics: Object.keys(dailyNames), sort: "day" }),
    ask({ dimensions: "elapsedVideoTimeRatio", metrics: ["audienceWatchRatio", "relativeRetentionPerformance"] }),
    ...breakdownIds.map((id) => ask(queries[id])),
  ]);

  return {
    daily: daily.map((row) => ({ day: String(row.day), metrics: metricsOf(row, dailyNames) })),
    retention: retention
      .map((row) => ({ at: Number(row.elapsedVideoTimeRatio), watched: Number(row.audienceWatchRatio), compared: Number(row.relativeRetentionPerformance) }))
      .sort((a, b) => a.at - b.at),
    breakdowns: Object.fromEntries(breakdownIds.map((id, i) => [id, rowsOf(split[i]!, queries[id])] as const).filter(([, rows]) => rows!.length > 0)),
  };
}

/** Largest first, or youngest first for ages, without empty ones. */
const rowsOf = (rows: Row[], { dimensions, metrics }: Query & { dimensions: string }): BreakdownRow[] =>
  rows
    .map((row) => ({
      key: String(row[dimensions]),
      value: Number(row[metrics[0]!]),
      ...("estimatedMinutesWatched" in row && { watchTime: Number(row.estimatedMinutesWatched) * 60 }),
    }))
    .filter(({ value }) => value > 0)
    .sort((a, b) => (dimensions === "ageGroup" ? a.key.localeCompare(b.key) : b.value - a.value));
