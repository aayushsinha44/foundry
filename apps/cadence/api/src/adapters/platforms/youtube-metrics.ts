import type { Metrics } from "@cadence/shared";
import type { MetricsSource, Reading } from "../../application/ports/metrics-source";
import { PublishError } from "../../application/ports/publisher";
import { answerOf } from "./platform-error";
import { youtubeDetails } from "./youtube-details";
import { analyticsNames, metricsOf, youtubeReport } from "./youtube-report";

type Statistics = { viewCount?: string; likeCount?: string; dislikeCount?: string; commentCount?: string };

/**
 * Views, likes and comments come from the video, which is up to date. The rest comes from YouTube
 * Analytics, 2 to 3 days behind, which needs its own permission: without it, the first are still kept.
 */
export class YoutubeMetrics implements MetricsSource {
  async read(accessToken: string, videoId: string) {
    const [counts, rest] = await Promise.all([this.counts(accessToken, videoId), this.analytics(accessToken, videoId)]);
    return { ...rest, metrics: { ...rest.metrics, ...counts } };
  }

  private async counts(accessToken: string, id: string): Promise<Metrics> {
    const params = new URLSearchParams({ part: "statistics", id });
    const { items } = await answerOf<{ items?: { statistics: Statistics }[] }>(
      await fetch(`https://www.googleapis.com/youtube/v3/videos?${params}`, { headers: { Authorization: `Bearer ${accessToken}` } }),
      "YouTube",
      "the metrics",
    );
    if (!items?.[0]) throw new PublishError("failed", "YouTube no longer has this video.");
    const { viewCount, likeCount, dislikeCount, commentCount } = items[0].statistics;
    // A count the channel hides is left out, not 0.
    const counts = Object.entries({ views: viewCount, likes: likeCount, dislikes: dislikeCount, comments: commentCount });
    return Object.fromEntries(counts.flatMap(([name, count]) => (count === undefined ? [] : [[name, Number(count)]])));
  }

  private async analytics(accessToken: string, videoId: string): Promise<Reading> {
    try {
      const [totals] = await youtubeReport(accessToken, videoId, { metrics: ["views", ...Object.keys(analyticsNames)] });
      // Until YouTube has worked through a video's first days, it answers with zeros, which are not its numbers.
      if (!totals?.views) {
        return { metrics: {}, details: null, note: "YouTube gives watch time, audience and the rest 2 to 3 days after a video goes out." };
      }
      return { metrics: withRates(metricsOf(totals)), details: await youtubeDetails(accessToken, videoId), note: null };
    } catch (failure) {
      if (!(failure instanceof PublishError) || failure.kind !== "failed") throw failure;
      return { metrics: {}, details: null, note: `${failure.message} Link the channel again on the Channels page to allow them, without unlinking it.` };
    }
  }
}

/** How often cards were clicked when shown, in percent. Worked out here, as YouTube does not say if its own is a share or a percentage. */
function withRates(metrics: Metrics): Metrics {
  const rate = (clicks = 0, shown = 0) => (shown > 0 ? (clicks / shown) * 100 : undefined);
  const cardClickRate = rate(metrics.cardClicks, metrics.cardImpressions);
  const cardTeaserClickRate = rate(metrics.cardTeaserClicks, metrics.cardTeaserImpressions);
  return { ...metrics, ...(cardClickRate !== undefined && { cardClickRate }), ...(cardTeaserClickRate !== undefined && { cardTeaserClickRate }) };
}
