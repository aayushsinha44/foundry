import { breakdownIds, type ChannelMetrics, type DayMetrics, type MetricGroup, metricGroups, metricIds, metrics } from "@cadence/shared";
import { Card } from "@foundry/ui";
import { BreakdownCard } from "./breakdown-card";
import { MetricTiles } from "./metric-tiles";
import { OverTime } from "./over-time";
import { Reactions } from "./reactions";
import { Retention } from "./retention";

const groups = Object.keys(metricGroups) as MetricGroup[];

/** Everything known about a post on one channel: its totals, what changed over time, then who watched. Parts with nothing in them are left out. */
export function ChannelReport({ report: { days, details }, latest }: { report: ChannelMetrics; latest: DayMetrics }) {
  return (
    <>
      {latest.note && <p className="rounded-lg bg-subtle px-4 py-3 text-sm text-muted">{latest.note}</p>}
      {groups.map((group) => {
        const ids = metricIds.filter((id) => metrics[id].group === group && latest.metrics[id] !== undefined);
        // Cards nobody saw are cards the video does not have.
        if (ids.length === 0 || (group === "cards" && ids.every((id) => !latest.metrics[id]))) return null;
        return (
          <Card key={group}>
            <div className="space-y-5">
              <h2 className="font-semibold">{metricGroups[group]}</h2>
              {group === "reactions" ? <Reactions ids={ids} metrics={latest.metrics} /> : <MetricTiles ids={ids} metrics={latest.metrics} />}
            </div>
          </Card>
        );
      })}
      <OverTime days={days} daily={details?.daily ?? []} />
      {details && details.retention.length > 1 && <Retention moments={details.retention} />}
      {details && (
        <div className="gap-6 space-y-6 sm:columns-2">
          {breakdownIds.map((id) => {
            const rows = details.breakdowns[id];
            return (
              rows && (
                <div key={id} className="break-inside-avoid">
                  <BreakdownCard id={id} rows={rows} />
                </div>
              )
            );
          })}
        </div>
      )}
    </>
  );
}
