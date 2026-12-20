import { type BreakdownId, type BreakdownRow, breakdowns } from "@cadence/shared";
import { BarList, Button, Card } from "@foundry/ui";
import { useState } from "react";
import { nameOfKey } from "../../lib/breakdown-names";
import { barOf, formatMetric, formatShare } from "../../lib/metrics";

/** Rows shown before asking for the rest. */
const FIRST = 7;

/** A gender keeps its colour in every bar. */
const genderColors: Record<string, string> = {
  female: "var(--color-series-1)",
  male: "var(--color-series-2)",
  user_specified: "var(--color-series-3)",
};

/** One way the audience splits, as bars, in the order the API gives. Ages are split by gender too. */
export function BreakdownCard({ id, rows }: { id: BreakdownId; rows: BreakdownRow[] }) {
  const [all, setAll] = useState(false);
  const { label, unit } = breakdowns[id];
  const sum = rows.reduce((total, { value }) => total + value, 0);
  const format = (value: number) => (unit === "percent" ? formatShare(value / 100) : `${formatMetric("views", value)} · ${formatShare(value / sum)}`);

  const bars = (all ? rows : rows.slice(0, FIRST)).map(({ key, value, watchTime, parts }) => {
    const bar = barOf(key, nameOfKey(id, key), value, watchTime === undefined ? unit : `${unit}, ${formatMetric("watchTime", watchTime)} watched`);
    return parts ? { ...bar, parts: parts.map((part) => ({ id: part.key, name: nameOfKey("genders", part.key), value: part.value, color: genderColors[part.key]! })) } : bar;
  });
  const genders = Object.keys(genderColors).filter((gender) => rows.some(({ parts }) => parts?.some(({ key }) => key === gender)));

  return (
    <Card>
      <div className="space-y-5">
        <h2 className="font-semibold">{label}</h2>
        {genders.length > 0 && (
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            {genders.map((gender) => (
              <li key={gender} className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm" style={{ backgroundColor: genderColors[gender] }} />
                {nameOfKey("genders", gender)}
              </li>
            ))}
          </ul>
        )}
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
