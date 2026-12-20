import type { MetricId, Metrics } from "@cadence/shared";
import type { MetricsSource } from "../../application/ports/metrics-source";
import { PublishError } from "../../application/ports/publisher";
import { answerOf } from "./platform-error";

type Statistics = { viewCount?: string; likeCount?: string; dislikeCount?: string; commentCount?: string };
type Report = { columnHeaders: { name: string }[]; rows?: number[][] };

/** YouTube Analytics' names for what the video itself does not say. */
const analytics: Record<string, MetricId> = {
  engagedViews: "engagedViews",
  estimatedMinutesWatched: "watchTime",
  averageViewDuration: "averageWatchTime",
  averageViewPercentage: "averageWatched",
  shares: "shares",
  videosAddedToPlaylists: "playlistAdds",
  videosRemovedFromPlaylists: "playlistRemoves",
  subscribersGained: "subscribersGained",
  subscribersLost: "subscribersLost",
};

/** YouTube's first day: a report needs a start, and this asks for a video's whole life. */
const BEGINNING = "2005-02-14";

/**
 * Views, likes and comments come from the video, which is up to date. The rest comes from YouTube
 * Analytics, 2 to 3 days behind, which needs its own permission: without it, the first are still kept.
 */
export class YoutubeMetrics implements MetricsSource {
  async read(accessToken: string, videoId: string) {
    const headers = { Authorization: `Bearer ${accessToken}` };
    const [counts, report] = await Promise.all([this.counts(videoId, headers), this.report(videoId, headers)]);
    return { metrics: { ...report.metrics, ...counts }, note: report.note };
  }

  private async counts(id: string, headers: HeadersInit): Promise<Metrics> {
    const params = new URLSearchParams({ part: "statistics", id });
    const { items } = await answerOf<{ items?: { statistics: Statistics }[] }>(
      await fetch(`https://www.googleapis.com/youtube/v3/videos?${params}`, { headers }),
      "YouTube",
      "the metrics",
    );
    if (!items?.[0]) throw new PublishError("failed", "YouTube no longer has this video.");
    const { viewCount, likeCount, dislikeCount, commentCount } = items[0].statistics;
    // A count the channel hides is left out, not 0.
    const counts = Object.entries({ views: viewCount, likes: likeCount, dislikes: dislikeCount, comments: commentCount });
    return Object.fromEntries(counts.flatMap(([name, count]) => (count === undefined ? [] : [[name, Number(count)]])));
  }

  private async report(id: string, headers: HeadersInit): Promise<{ metrics: Metrics; note: string | null }> {
    const params = new URLSearchParams({
      ids: "channel==MINE",
      startDate: BEGINNING,
      endDate: new Date().toISOString().slice(0, 10),
      metrics: Object.keys(analytics).join(","),
      filters: `video==${id}`,
    });
    try {
      const { columnHeaders, rows } = await answerOf<Report>(
        await fetch(`https://youtubeanalytics.googleapis.com/v2/reports?${params}`, { headers }),
        "YouTube",
        "its other metrics",
      );
      // No row until YouTube has worked through the video's first days.
      if (!rows?.[0]) return { metrics: {}, note: "YouTube gives watch time and the rest 2 to 3 days after a video goes out." };
      const metrics: Metrics = Object.fromEntries(columnHeaders.map(({ name }, i) => [analytics[name], rows[0]![i]]));
      if (metrics.watchTime !== undefined) metrics.watchTime *= 60;
      return { metrics, note: null };
    } catch (failure) {
      if (!(failure instanceof PublishError) || failure.kind !== "failed") throw failure;
      return { metrics: {}, note: `${failure.message} Link the channel again on the Channels page to allow them.` };
    }
  }
}
