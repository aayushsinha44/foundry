import { EmailLayout, Paragraph, renderEmail } from "@foundry/email";
import { scout } from "./scout";

type Props = { appUrl: string; name: string; confirmUrl?: string };

const about = "Scout finds remote software jobs on companies' own job boards, so you can look through them in one place.";

/**
 * Until the address is confirmed, anyone could have typed it. So the name they chose is left out, or
 * it could be used to send a stranger a message.
 */
export default function Welcome({ appUrl, name, confirmUrl }: Props) {
  return (
    <EmailLayout
      app={scout(appUrl)}
      title={confirmUrl ? "Welcome to Scout 👋" : `Welcome to Scout, ${name} 👋`}
      preview={about}
      action={confirmUrl ? { label: "Confirm your email", url: confirmUrl } : { label: "See the jobs", url: `${appUrl}/home` }}
      footer="You get this because this address was used to create a Scout account."
    >
      <Paragraph>{about}</Paragraph>
      <Paragraph>Start with the place you work from: many remote jobs are only for some countries.</Paragraph>
      {confirmUrl && <Paragraph>Please confirm that this is your email address.</Paragraph>}
    </EmailLayout>
  );
}

export const welcomeEmail = (props: Props) =>
  renderEmail(props.confirmUrl ? "Welcome to Scout, please confirm your email" : "Welcome to Scout", <Welcome {...props} />);

Welcome.PreviewProps = { appUrl: "https://scout.aayushsinha.me", name: "Asha", confirmUrl: "https://scout.aayushsinha.me" } satisfies Props;
