import { type Channel, type Post, platforms } from "@cadence/shared";
import { Card, SubmitButton } from "@foundry/ui";
import { ExternalLink, RotateCw } from "lucide-react";
import { Form } from "react-router";
import { useCan } from "../../lib/space";
import { ChannelLabel } from "../channels/channel-label";
import { TargetSettings } from "./target-settings";
import { GoesOut, TargetStatus } from "./target-status";

/** Where a post is on each channel: its live link once published, or why it failed. */
export function PostOutcome({ post, channels }: { post: Post; channels: Channel[] }) {
  const canPublish = useCan()("publisher");
  return (
    <Card flush>
      <div className="border-b border-line px-5 py-3">
        <div className="flex items-center justify-between gap-3">
          <p className="font-semibold">Where it goes</p>
          {canPublish && post.targets.some(({ status }) => status === "failed") && (
            <Form method="patch">
              <SubmitButton size="small" variant="secondary" icon={<RotateCw className="size-4" />}>
                Try again
              </SubmitButton>
            </Form>
          )}
        </div>
        <GoesOut post={post} />
      </div>
      <ul className="divide-y divide-line">
        {post.targets.map((target) => {
          const channel = channels.find(({ id }) => id === target.channelId);
          return (
            <li key={target.channelId} className="space-y-2 px-5 py-3">
              <div className="flex items-center justify-between gap-3">
                {channel ? <ChannelLabel channel={channel} /> : <span className="text-muted">A channel that was unlinked</span>}
                <TargetStatus target={target} />
              </div>
              <TargetSettings target={target} post={post} />
              {target.url && (
                <a href={target.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-ink hover:underline">
                  <ExternalLink className="size-4" />
                  View on {platforms[target.platform].name}
                </a>
              )}
              {target.error && <p className="text-sm text-danger-ink">{target.error}</p>}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
