import { type Channel, type ChannelMetrics, platforms } from "@cadence/shared";
import { withParams } from "@foundry/ui";
import { Link, useSearchParams } from "react-router";
import { PlatformLogo } from "../platforms/platform-logo";

type Props = { posted: ChannelMetrics[]; channels: Channel[]; shown?: ChannelMetrics };

/** Chooses the channel whose numbers show, in the address. */
export function ChannelTabs({ posted, channels, shown }: Props) {
  const [params] = useSearchParams();
  return (
    <nav aria-label="Channels" className="flex flex-wrap gap-1 rounded-lg bg-subtle p-1">
      {posted.map(({ channelId, platform }) => (
        <Link
          key={channelId}
          to={withParams(params, { channel: channelId })}
          replace
          preventScrollReset
          aria-current={channelId === shown?.channelId ? "true" : undefined}
          className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium ${channelId === shown?.channelId ? "bg-surface text-ink shadow-xs" : "text-muted"}`}
        >
          <PlatformLogo platform={platform} className="size-4" />
          {channels.find(({ id }) => id === channelId)?.name ?? `${platforms[platform].name} (unlinked)`}
        </Link>
      ))}
    </nav>
  );
}
