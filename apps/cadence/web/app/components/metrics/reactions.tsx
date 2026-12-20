import { type MetricId, type Metrics, metrics as known } from "@cadence/shared";
import { BarList } from "@foundry/ui";
import { barOf, formatMetric, formatShare } from "../../lib/metrics";

/** Likes, comments and the rest as bars, largest first, with how many views led to one. */
export function Reactions({ ids, metrics }: { ids: MetricId[]; metrics: Metrics }) {
  // Interactions are the sum of the others.
  const bars = ids
    .filter((id) => id !== "interactions")
    .map((id) => barOf(id, known[id].label, metrics[id] ?? 0))
    .sort((a, b) => b.total - a.total);
  const { interactions, views } = metrics;

  return (
    <>
      {interactions !== undefined && (
        <p className="text-sm text-muted">
          <strong className="text-ink">{formatMetric("interactions", interactions)}</strong> interactions
          {views ? `, ${formatShare(interactions / views)} of views` : ""}
        </p>
      )}
      <BarList bars={bars} format={(value) => formatMetric("likes", value)} />
    </>
  );
}
