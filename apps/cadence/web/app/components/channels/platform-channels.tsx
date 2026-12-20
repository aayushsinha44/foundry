import { type Channel, type PlatformId, platforms } from "@cadence/shared";
import { buttonClass, Card, Chip, ConfirmButton } from "@foundry/ui";
import { Link2, RefreshCw, Unlink } from "lucide-react";
import { Form, useParams } from "react-router";
import { useCan } from "../../lib/space";
import { PlatformLogo } from "../platforms/platform-logo";
import { ChannelLabel } from "./channel-label";

const what: Record<PlatformId, string> = {
  youtube: "YouTube channels. A Short goes up as an upright video of 3 minutes or less.",
  instagram: "Professional Instagram accounts, for Reels.",
};

/**
 * One platform's channels, under its logo, with a button in its colour to link another. Linking leaves the
 * app for the platform's own page, which brings the person back here.
 */
export function PlatformChannels({ platform, channels }: { platform: PlatformId; channels: Channel[] }) {
  const { name } = platforms[platform];
  const connect = `/api/channels/${platform}/connect?space=${useParams().spaceId}`;
  const isOwner = useCan()("owner");
  const button = buttonClass({ variant: "secondary", size: "small" });

  return (
    <Card flush>
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <PlatformLogo platform={platform} className="size-9" />
          <div className="min-w-0">
            <h2 className="font-semibold">{name}</h2>
            <p className="text-xs text-pretty text-muted">{what[platform]}</p>
          </div>
        </div>
        {isOwner && (
          <a href={connect} className={button}>
            <Link2 className="size-4" />
            Link<span className="max-sm:sr-only"> {name}</span>
          </a>
        )}
      </div>
      {channels.length > 0 ? (
        <ul className="divide-y divide-line">
          {channels.map((channel) => (
            <li key={channel.id} className="space-y-3 px-5 py-3">
              <div className="flex items-center justify-between gap-4">
                <ChannelLabel channel={channel} />
                {isOwner && (
                  <ConfirmButton
                    label="Unlink"
                    size="small"
                    icon={<Unlink className="size-4" />}
                    title={`Unlink ${channel.name}?`}
                    text={`It comes off your drafts and scheduled posts, and linking it again does not put it back on them. Posts already out keep their links and metrics. To only renew its access, close this and choose Link ${name} instead. To remove Cadence's access entirely, also remove it in ${name}'s settings.`}
                  >
                    {(buttons) => (
                      <Form method="delete">
                        <input type="hidden" name="channelId" value={channel.id} />
                        <input type="hidden" name="name" value={channel.name} />
                        {buttons}
                      </Form>
                    )}
                  </ConfirmButton>
                )}
              </div>
              {channel.status === "revoked" && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Chip tone="danger">Needs linking again</Chip>
                  {isOwner && (
                    <a href={connect} className={buttonClass({ size: "small" })}>
                      <RefreshCw className="size-4" />
                      Link again
                    </a>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-5 py-4 text-sm text-muted">No {name} account linked yet.</p>
      )}
    </Card>
  );
}
