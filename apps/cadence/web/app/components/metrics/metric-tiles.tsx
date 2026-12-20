import { type MetricId, type Metrics, metrics as known } from "@cadence/shared";
import { formatMetric } from "../../lib/metrics";

/** Totals, each with its name. */
export function MetricTiles({ ids, metrics }: { ids: MetricId[]; metrics: Metrics }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
      {ids.map((id) => (
        <div key={id}>
          <dt className="text-xs text-muted">{known[id].label}</dt>
          <dd className="text-xl font-semibold tracking-tight">{formatMetric(id, metrics[id] ?? 0)}</dd>
        </div>
      ))}
    </dl>
  );
}
