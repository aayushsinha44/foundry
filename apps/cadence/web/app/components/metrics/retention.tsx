import type { Moment } from "@cadence/shared";
import { Card, LineChart } from "@foundry/ui";
import { formatMetric, formatShare } from "../../lib/metrics";

const formatCount = (value: number) => formatMetric("views", value);

const charts: { id: Exclude<keyof Moment, "at">; name: string; format: (value: number) => string }[] = [
  { id: "watched", name: "Still watching", format: formatShare },
  { id: "compared", name: "Better than this share of similar videos", format: formatShare },
  { id: "stopped", name: "Stopped here", format: formatCount },
  { id: "started", name: "Started here", format: formatCount },
  { id: "seen", name: "Times this part was seen", format: formatCount },
];

/** Where people stop watching, along the video, and how that compares with videos of a similar length. */
export function Retention({ moments }: { moments: Moment[] }) {
  return (
    <Card>
      <div className="space-y-5">
        <div className="space-y-1">
          <h2 className="font-semibold">Where people stop watching</h2>
          <p className="text-sm text-muted">From the start of the video to its end. Above 100% means people replayed that part.</p>
        </div>
        {charts.map(({ id, name, format }) => {
          const points = moments.flatMap((moment) => {
            const value = moment[id];
            return value === undefined ? [] : [{ at: moment.at, label: `${formatShare(moment.at)} in`, value }];
          });
          return points.length > 1 && <LineChart key={id} name={name} points={points} format={format} />;
        })}
      </div>
    </Card>
  );
}
