import { roleLabels } from "@cadence/shared";
import { EmailLayout, Paragraph, renderEmail } from "@foundry/email";
import type { InviteContent } from "../../application/invite-person";
import { cadence } from "./cadence";

type Props = InviteContent & { appUrl: string };

const headlineOf = ({ inviter, spaceName }: Props) => `${inviter} invited you to ${spaceName}`;

export default function Invite(props: Props) {
  const { appUrl, inviter, spaceName, name, role, token } = props;
  const { label, can } = roleLabels[role];

  return (
    <EmailLayout
      app={cadence(appUrl)}
      title={headlineOf(props)}
      preview="Join to plan its videos together."
      action={{ label: "Join the space", url: `${appUrl}/join/${token}` }}
      footer={`You get this because ${inviter} entered your address in Cadence. If you do not know them, you can ignore it.`}
    >
      <Paragraph>
        Hi {name}, {inviter} plans videos for YouTube and Instagram in {spaceName} on Cadence, and wants you to join as {label}. {can}
      </Paragraph>
      <Paragraph>The link works once, for 7 days, so please do not share it.</Paragraph>
    </EmailLayout>
  );
}

export const inviteEmail = (props: Props) => renderEmail(headlineOf(props), <Invite {...props} />);

/** For `moon run cadence-api:email-preview`. */
Invite.PreviewProps = {
  appUrl: "https://cadence.aayushsinha.me",
  inviter: "Asha Rao",
  spaceName: "Asha Cooks",
  name: "Ravi",
  role: "editor",
  token: "token",
} satisfies Props;
