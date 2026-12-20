import { type MetricId, type Metrics, metrics } from "@cadence/shared";
import type { MetricsSource } from "../../application/ports/metrics-source";
import { PublishError } from "../../application/ports/publisher";
import { answerOf } from "./platform-error";

const GRAPH = "https://graph.facebook.com/v27.0";

type Insight = { name: string; values?: { value?: number }[]; total_value?: { value?: number } };
type Names = Record<string, MetricId>;

/** What Meta gives for every Reel. */
const basic: Names = {
  views: "views",
  reach: "reach",
  likes: "likes",
  comments: "comments",
  shares: "shares",
  saved: "saves",
  total_interactions: "interactions",
  ig_reels_avg_watch_time: "averageWatchTime",
  ig_reels_video_view_total_time: "watchTime",
};

/** Meta refuses a whole request for one metric it does not have for a Reel, so the others are asked for in groups that fail together. */
const newer: Names = { viewers: "viewers", reels_skip_rate: "skipRate", reposts: "reposts" };
const withAds: Names = { total_views: "totalViews", total_viewers: "totalViewers", total_likes: "totalLikes", total_comments: "totalComments" };
/** Refused unless the Reel is on Facebook too, which is usual and needs no note. */
const facebook: Names = { facebook_views: "facebookViews", crossposted_views: "crosspostedViews" };

/** In milliseconds, which Meta's reference does not say. */
const MILLISECONDS = ["ig_reels_avg_watch_time", "ig_reels_video_view_total_time"];

/** A Reel's insights, up to 48 hours behind. They need the `instagram_manage_insights` permission. */
export class InstagramMetrics implements MetricsSource {
  async read(accessToken: string, mediaId: string) {
    const first = await this.insights(accessToken, mediaId, basic);
    if (first instanceof PublishError) {
      throw new PublishError("failed", `${first.message} If you linked the account before Cadence had metrics, link it again on the Channels page, without unlinking it.`);
    }

    const [newerOnes, adsOnes, facebookOnes] = await Promise.all([newer, withAds, facebook].map((names) => this.insights(accessToken, mediaId, names)));
    const missing = [
      ...(newerOnes instanceof PublishError ? Object.values(newer).map((id) => metrics[id].label.toLowerCase()) : []),
      ...(adsOnes instanceof PublishError ? ["totals with ads"] : []),
    ];
    const given = [first, newerOnes, adsOnes, facebookOnes].filter((group) => !(group instanceof PublishError));
    return {
      metrics: Object.assign({}, ...given) as Metrics,
      details: null,
      note: missing.length > 0 ? `Instagram did not give this Reel's ${missing.join(", ")}.` : null,
    };
  }

  /** A group's metrics, or the refusal. */
  private async insights(accessToken: string, mediaId: string, names: Names): Promise<Metrics | PublishError> {
    const params = new URLSearchParams({ metric: Object.keys(names).join(",") });
    try {
      const { data } = await answerOf<{ data: Insight[] }>(
        await fetch(`${GRAPH}/${mediaId}/insights?${params}`, { headers: { Authorization: `Bearer ${accessToken}` } }),
        "Instagram",
        "the metrics",
      );
      return Object.fromEntries(
        data.flatMap(({ name, values, total_value }) => {
          const value = values?.[0]?.value ?? total_value?.value;
          const id = names[name];
          return id && value !== undefined ? [[id, value / (MILLISECONDS.includes(name) ? 1000 : 1)]] : [];
        }),
      );
    } catch (failure) {
      if (failure instanceof PublishError && failure.kind === "failed") return failure;
      throw failure;
    }
  }
}
