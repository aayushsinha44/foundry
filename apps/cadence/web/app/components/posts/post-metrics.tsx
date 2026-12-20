import { type Channel, type ChannelMetrics, metricIds, metrics } from "@cadence/shared";
import { Alert, Card, LineChart, SubmitButton } from "@foundry/ui";
import { RefreshCw } from "lucide-react";
import { Form } from "react-router";
import { formatDay, formatMetric } from "../../lib/metrics";
import { formatTime } from "../../lib/when";
import { ChannelLabel } from "../channels/channel-label";

/** How a post does on each channel it is out on, as last read, with its views over time. */
export function PostMetrics({ posted, channels, error }: { posted: ChannelMetrics[]; channels: Channel[]; error?: string }) {
  return (
    <Card flush>
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
        <div>
          <p className="font-semibold">How it does</p>
          <p className="text-xs text-muted">Refresh to read the latest. Platforms can be 2 to 3 days behind.</p>
        </div>
        <Form method="patch">
          <input type="hidden" name="intent" value="refresh" />
          <SubmitButton size="small" variant="secondary" icon={<RefreshCw className="size-4" />}>
            Refresh
          </SubmitButton>
        </Form>
      </div>
      {error && (
        <div className="px-5 pt-4">
          <Alert>{error}</Alert>
        </div>
      )}
      <ul className="divide-y divide-line">
        {posted.map((target) => (
          <li key={target.channelId} className="space-y-4 px-5 py-4">
            <ChannelNumbers target={target} channel={channels.find(({ id }) => id === target.channelId)} />
          </li>
        ))}
      </ul>
    </Card>
  );
}

function ChannelNumbers({ target: { days }, channel }: { target: ChannelMetrics; channel?: Channel }) {
  const latest = days.at(-1);
  const views = days.flatMap(({ day, metrics: { views } }) => (views === undefined ? [] : [{ at: Date.parse(day), label: formatDay(day), value: views }]));

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        {channel && <ChannelLabel channel={channel} />}
        <span className="text-right text-xs text-muted">{latest ? `Updated ${formatTime(latest.readAt)}` : "No numbers yet"}</span>
      </div>
      {latest && (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
          {metricIds.map((id) => {
            const value = latest.metrics[id];
            return (
              value !== undefined && (
                <div key={id}>
                  <dt className="text-xs text-muted">{metrics[id].label}</dt>
                  <dd className="text-lg font-semibold">{formatMetric(id, value)}</dd>
                </div>
              )
            );
          })}
        </dl>
      )}
      {latest?.note && <p className="text-sm text-muted">{latest.note}</p>}
      {views.length > 1 && <LineChart name="Total views" points={views} format={(value) => formatMetric("views", value)} />}
    </>
  );
}
