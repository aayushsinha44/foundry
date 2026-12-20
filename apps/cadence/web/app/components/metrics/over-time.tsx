import { type ChannelMetrics, type Details, type MetricId, metricIds, metrics } from "@cadence/shared";
import { Button, Card, LineChart } from "@foundry/ui";
import { useState } from "react";
import { formatMetric, pointsOf } from "../../lib/metrics";

/** Totals worth following from one refresh to the next, where the platform does not say what happened each day. */
const followed: MetricId[] = ["views", "reach", "interactions", "watchTime"];

/** Charts shown before asking for the rest. */
const FIRST = 6;

/** What happened each day where the platform says, or else how the totals grew over the days they were read. */
export function OverTime({ days, daily }: { days: ChannelMetrics["days"]; daily: Details["daily"] }) {
  const [all, setAll] = useState(false);
  const byDay = daily.length > 1;
  const charts = (byDay ? metricIds : followed)
    .map((id) => ({ id, points: pointsOf(byDay ? daily : days, id) }))
    .filter(({ points }) => points.length > 1 && points.some(({ value }) => value > 0));
  if (charts.length === 0) return null;

  return (
    <Card>
      <div className="space-y-5">
        <h2 className="font-semibold">{byDay ? "Day by day" : "Totals over time"}</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {(all ? charts : charts.slice(0, FIRST)).map(({ id, points }) => (
            <LineChart key={id} name={metrics[id].label} points={points} format={(value) => formatMetric(id, value)} />
          ))}
        </div>
        {charts.length > FIRST && (
          <Button type="button" size="small" variant="quiet" onClick={() => setAll(!all)}>
            {all ? "Show fewer" : `Show all ${charts.length}`}
          </Button>
        )}
      </div>
    </Card>
  );
}
