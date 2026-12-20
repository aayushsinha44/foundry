import { EmailLayout, Paragraph, renderEmail } from "@foundry/email";
import { cadence } from "./cadence";

type Props = { appUrl: string; spaceId: string; channel: string; platform: string };

/** Sent once, when a platform stops accepting a channel's tokens. */
export default function ChannelRevoked({ appUrl, spaceId, channel, platform }: Props) {
  return (
    <EmailLayout
      app={cadence(appUrl)}
      title={`Link ${channel} again`}
      preview={`${platform} no longer lets Cadence post to ${channel}.`}
      action={{ label: "Link it again", url: `${appUrl}/s/${spaceId}/channels` }}
      footer="You get this because a channel you linked in Cadence stopped working."
    >
      <Paragraph>
        {platform} no longer lets Cadence post to {channel}. This happens when access is removed in {platform}'s
        settings, or after some account changes.
      </Paragraph>
      <Paragraph>Posts to it fail until you link it again on the Channels page. It takes a minute.</Paragraph>
    </EmailLayout>
  );
}

export const channelRevokedEmail = (props: Props) => renderEmail(`Link ${props.channel} again in Cadence`, <ChannelRevoked {...props} />);

/** For `moon run cadence-api:email-preview`. */
ChannelRevoked.PreviewProps = { appUrl: "https://cadence.aayushsinha.me", spaceId: "example", channel: "Asha Cooks", platform: "YouTube" } satisfies Props;
