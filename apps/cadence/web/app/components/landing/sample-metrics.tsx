import type { Channel, ChannelMetrics, MetricId, Metrics } from "@cadence/shared";
import { Card, LineChart } from "@foundry/ui";
import { formatMetric, pointsOf } from "../../lib/metrics";
import { ChannelTabs } from "../metrics/channel-tabs";
import { MetricTiles } from "../metrics/metric-tiles";
import { Reactions } from "../metrics/reactions";

const channels: Channel[] = [
  { id: "youtube", platform: "youtube", name: "Cooking at home", handle: null, avatarUrl: null, status: "linked" },
  { id: "instagram", platform: "instagram", name: "cookingathome", handle: null, avatarUrl: null, status: "linked" },
];

const today = new Date();
const dayOf = (back: number) => new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - back)).toISOString().slice(0, 10);

/** Views on each of the last 7 days, oldest first. */
const daily = [820, 2140, 1630, 1190, 940, 760, 680].map((views, index) => ({ day: dayOf(6 - index), metrics: { views } }));

const latest: Metrics = {
  views: 8160,
  viewers: 6420,
  watchTime: 50400,
  averageWatched: 81.5,
  interactions: 1062,
  likes: 864,
  comments: 57,
  shares: 141,
};

const totals: MetricId[] = ["views", "viewers", "watchTime", "averageWatched"];
const reactions: MetricId[] = ["interactions", "likes", "comments", "shares"];

const posted = channels.map(({ id, platform }): ChannelMetrics => ({ channelId: id, platform, days: [], details: null }));

/** A post's Metrics tab on YouTube, with made-up numbers: its parts, gathered into less room. */
export function SampleMetrics() {
  return (
    <div className="space-y-4">
      <ChannelTabs posted={posted} channels={channels} shown={posted[0]} />
      <Card>
        <div className="space-y-6">
          <MetricTiles ids={totals} metrics={latest} />
          <LineChart name="Views day by day" points={pointsOf(daily, "views")} format={(value) => formatMetric("views", value)} />
        </div>
      </Card>
      <Card>
        <div className="space-y-5">
          <h2 className="font-semibold">Reactions</h2>
          <Reactions ids={reactions} metrics={latest} />
        </div>
      </Card>
    </div>
  );
}
