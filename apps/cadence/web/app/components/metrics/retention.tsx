import type { Moment } from "@cadence/shared";
import { Card, LineChart } from "@foundry/ui";
import { formatShare } from "../../lib/metrics";

/** Where people stop watching, along the video, and how that compares with videos of a similar length. */
export function Retention({ moments }: { moments: Moment[] }) {
  const along = (value: (moment: Moment) => number) =>
    moments.map((moment) => ({ at: moment.at, label: `${formatShare(moment.at)} in`, value: value(moment) }));

  return (
    <Card>
      <div className="space-y-5">
        <div className="space-y-1">
          <h2 className="font-semibold">Where people stop watching</h2>
          <p className="text-sm text-muted">From the start of the video to its end. Above 100% means people replayed that part.</p>
        </div>
        <LineChart name="Still watching" points={along(({ watched }) => watched)} format={formatShare} />
        <LineChart name="Better than this share of similar videos" points={along(({ compared }) => compared)} format={formatShare} />
      </div>
    </Card>
  );
}
