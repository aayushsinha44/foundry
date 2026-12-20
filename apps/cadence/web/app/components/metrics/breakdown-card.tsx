import { type BreakdownId, type BreakdownRow, breakdowns } from "@cadence/shared";
import { BarList, Button, Card } from "@foundry/ui";
import { useState } from "react";
import { nameOfKey } from "../../lib/breakdown-names";
import { barOf, formatMetric, formatShare } from "../../lib/metrics";

/** Rows shown before asking for the rest. */
const FIRST = 7;

/** One way the audience splits, as bars, in the order the API gives. */
export function BreakdownCard({ id, rows }: { id: BreakdownId; rows: BreakdownRow[] }) {
  const [all, setAll] = useState(false);
  const { label, unit } = breakdowns[id];
  const sum = rows.reduce((total, { value }) => total + value, 0);
  const format = (value: number) => (unit === "percent" ? formatShare(value / 100) : `${formatMetric("views", value)} · ${formatShare(value / sum)}`);
  const bars = (all ? rows : rows.slice(0, FIRST)).map(({ key, value, watchTime }) =>
    barOf(key, nameOfKey(id, key), value, watchTime === undefined ? unit : `${unit}, ${formatMetric("watchTime", watchTime)} watched`),
  );

  return (
    <Card>
      <div className="space-y-5">
        <h2 className="font-semibold">{label}</h2>
        <BarList bars={bars} format={format} />
        {rows.length > FIRST && (
          <Button type="button" size="small" variant="quiet" onClick={() => setAll(!all)}>
            {all ? "Show fewer" : `Show all ${rows.length}`}
          </Button>
        )}
      </div>
    </Card>
  );
}
