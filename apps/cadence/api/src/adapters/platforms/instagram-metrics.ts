import type { MetricId, Metrics } from "@cadence/shared";
import type { MetricsSource } from "../../application/ports/metrics-source";
import { PublishError } from "../../application/ports/publisher";
import { answerOf } from "./platform-error";

const GRAPH = "https://graph.facebook.com/v27.0";

type Insight = { name: string; values?: { value?: number }[]; total_value?: { value?: number } };
type Names = Record<string, { id: MetricId; divideBy?: number }>;

const basic: Names = {
  views: { id: "views" },
  reach: { id: "reach" },
  likes: { id: "likes" },
  comments: { id: "comments" },
  shares: { id: "shares" },
  saved: { id: "saves" },
  total_interactions: { id: "interactions" },
  // In milliseconds, which Meta's reference does not say.
  ig_reels_avg_watch_time: { id: "averageWatchTime", divideBy: 1000 },
  ig_reels_video_view_total_time: { id: "watchTime", divideBy: 1000 },
};

/** Newer ones, which Meta may refuse for some Reels, and then refuses the whole request. */
const all: Names = {
  ...basic,
  viewers: { id: "viewers" },
  facebook_views: { id: "facebookViews" },
  reels_skip_rate: { id: "skipRate" },
  reposts: { id: "reposts" },
};

/** A Reel's insights, up to 48 hours behind. They need the `instagram_manage_insights` permission. */
export class InstagramMetrics implements MetricsSource {
  async read(accessToken: string, mediaId: string) {
    try {
      return { metrics: await this.insights(accessToken, mediaId, all), note: null };
    } catch (failure) {
      if (!refused(failure)) throw failure;
    }
    try {
      return { metrics: await this.insights(accessToken, mediaId, basic), note: "Instagram did not give some of this Reel's metrics." };
    } catch (failure) {
      if (!refused(failure)) throw failure;
      throw new PublishError("failed", `${failure.message} If you linked the account before Cadence had metrics, link it again on the Channels page.`);
    }
  }

  private async insights(accessToken: string, mediaId: string, names: Names): Promise<Metrics> {
    const params = new URLSearchParams({ metric: Object.keys(names).join(",") });
    const { data } = await answerOf<{ data: Insight[] }>(
      await fetch(`${GRAPH}/${mediaId}/insights?${params}`, { headers: { Authorization: `Bearer ${accessToken}` } }),
      "Instagram",
      "the metrics",
    );
    return Object.fromEntries(
      data.flatMap(({ name, values, total_value }) => {
        const value = values?.[0]?.value ?? total_value?.value;
        const known = names[name];
        return known && value !== undefined ? [[known.id, value / (known.divideBy ?? 1)]] : [];
      }),
    );
  }
}

const refused = (failure: unknown): failure is PublishError => failure instanceof PublishError && failure.kind === "failed";
