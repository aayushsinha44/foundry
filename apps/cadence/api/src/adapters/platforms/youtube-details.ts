import type { BreakdownId, BreakdownRow, Details, Moment } from "@cadence/shared";
import { PublishError } from "../../application/ports/publisher";
import { answerOf } from "./platform-error";
import { analyticsNames, metricsOf, type Query, type Row, youtubeReport } from "./youtube-report";

const VIEWS = ["views", "estimatedMinutesWatched"];
const most = { sort: "-views", maxResults: "25" };

/** What led to views of one kind of source, such as the words searched. */
const sourceDetail = (type: string) => ({ dimensions: "insightTrafficSourceDetail", metrics: VIEWS, filters: `insightTrafficSourceType==${type}`, ...most });

type Split = Query & { dimensions: string };

/** Each way of splitting the audience. Its dimension is the row's key, and its first metric the value. Ages and genders come together, below. */
const queries: Record<Exclude<BreakdownId, "ages" | "genders">, Split> = {
  traffic: { dimensions: "insightTrafficSourceType", metrics: VIEWS },
  searches: sourceDetail("YT_SEARCH"),
  hashtags: sourceDetail("HASHTAGS"),
  related: sourceDetail("RELATED_VIDEO"),
  websites: sourceDetail("EXT_URL"),
  places: { dimensions: "insightPlaybackLocationType", metrics: VIEWS },
  embeds: { dimensions: "insightPlaybackLocationDetail", metrics: VIEWS, filters: "insightPlaybackLocationType==EMBEDDED", ...most },
  products: { dimensions: "youtubeProduct", metrics: VIEWS },
  subscribed: { dimensions: "subscribedStatus", metrics: VIEWS },
  countries: { dimensions: "country", metrics: VIEWS },
  cities: { dimensions: "city", metrics: VIEWS, ...most },
  devices: { dimensions: "deviceType", metrics: VIEWS },
  systems: { dimensions: "operatingSystem", metrics: VIEWS },
  sharing: { dimensions: "sharingService", metrics: ["shares"] },
};

const dailyNames = { ...analyticsNames, views: "views", likes: "likes", dislikes: "dislikes", comments: "comments" } as const;

/** What YouTube Analytics says beyond totals, about one request each. One that is refused is left empty, so the others still show. */
export async function youtubeDetails(accessToken: string, videoId: string): Promise<Details> {
  const ask = (query: Query) => youtubeReport(accessToken, videoId, query).catch(orEmpty<Row[]>([]));
  const split = async ([id, query]: [string, Split]) => [id, rowsOf(await ask(query), query)] as const;

  const [daily, viewers, retention, people, ...splits] = await Promise.all([
    ask({ dimensions: "day", metrics: Object.keys(dailyNames), sort: "day" }),
    // Asked for alone, as YouTube lists it for this report but does not describe it.
    ask({ dimensions: "day", metrics: ["uniques"], sort: "day" }),
    ask({
      dimensions: "elapsedVideoTimeRatio",
      metrics: ["audienceWatchRatio", "relativeRetentionPerformance", "startedWatching", "stoppedWatching", "totalSegmentImpressions"],
    }),
    ask({ dimensions: "ageGroup,gender", metrics: ["viewerPercentage"] }),
    ...Object.entries(queries).map(split),
  ]);

  const breakdowns: Details["breakdowns"] = { ...Object.fromEntries(splits), ages: agesOf(people), genders: gendersOf(people) };
  if (breakdowns.related?.length) breakdowns.related = await withTitles(accessToken, breakdowns.related);

  const viewersOn = new Map(viewers.map(({ day, uniques }) => [day, Number(uniques)]));
  return {
    daily: daily.map((row) => {
      const seen = viewersOn.get(row.day!);
      return { day: String(row.day), metrics: { ...metricsOf(row, dailyNames), ...(seen !== undefined && { viewers: seen }) } };
    }),
    retention: retention.map(momentOf).sort((a, b) => a.at - b.at),
    breakdowns: Object.fromEntries(Object.entries(breakdowns).filter(([, rows]) => rows.length > 0)),
  };
}

/** For what can be missing: anything but lost access gives `empty`. */
const orEmpty =
  <T>(empty: T) =>
  (failure: unknown): T => {
    if (failure instanceof PublishError && failure.kind !== "revoked") return empty;
    throw failure;
  };

const momentOf = (row: Row): Moment => ({
  at: Number(row.elapsedVideoTimeRatio),
  watched: Number(row.audienceWatchRatio),
  compared: Number(row.relativeRetentionPerformance),
  started: Number(row.startedWatching),
  stopped: Number(row.stoppedWatching),
  seen: Number(row.totalSegmentImpressions),
});

const largestFirst = (a: { value: number }, b: { value: number }) => b.value - a.value;

/** Largest first, without empty ones. */
const rowsOf = (rows: Row[], { dimensions, metrics }: Split): BreakdownRow[] =>
  rows
    .map((row) => ({
      key: String(row[dimensions]),
      value: Number(row[metrics[0]!]),
      ...("estimatedMinutesWatched" in row && { watchTime: Number(row.estimatedMinutesWatched) * 60 }),
    }))
    .filter(({ value }) => value > 0)
    .sort(largestFirst);

/** The viewers' shares summed by a column. */
function sumBy(people: Row[], column: "ageGroup" | "gender") {
  const sums = new Map<string, number>();
  for (const row of people) sums.set(String(row[column]), (sums.get(String(row[column])) ?? 0) + Number(row.viewerPercentage));
  return [...sums].map(([key, value]) => ({ key, value })).filter(({ value }) => value > 0);
}

/** Youngest first, each split by gender. */
const agesOf = (people: Row[]): BreakdownRow[] =>
  sumBy(people, "ageGroup")
    .map((age) => ({ ...age, parts: sumBy(people.filter(({ ageGroup }) => ageGroup === age.key), "gender") }))
    .sort((a, b) => a.key.localeCompare(b.key));

const gendersOf = (people: Row[]): BreakdownRow[] => sumBy(people, "gender").sort(largestFirst);

/** YouTube names other videos by id. Their titles are easier to read, and an id stays where there is none. */
async function withTitles(accessToken: string, rows: BreakdownRow[]) {
  const params = new URLSearchParams({ part: "snippet", id: rows.map(({ key }) => key).join(",") });
  const { items = [] } = await fetch(`https://www.googleapis.com/youtube/v3/videos?${params}`, { headers: { Authorization: `Bearer ${accessToken}` } })
    .then((response) => answerOf<{ items?: { id: string; snippet: { title: string } }[] }>(response, "YouTube", "the titles"))
    .catch(orEmpty<{ items?: { id: string; snippet: { title: string } }[] }>({}));
  const titles = new Map(items.map(({ id, snippet }) => [id, snippet.title]));
  return rows.map((row) => ({ ...row, key: titles.get(row.key) ?? row.key }));
}
