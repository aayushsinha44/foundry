import { type Invite, roleLabels } from "@cadence/shared";
import { Button, CopyButton } from "@foundry/ui";
import { Form } from "react-router";

const days = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const expires = (at: string) => days.format(Math.max(0, Math.ceil((Date.parse(at) - Date.now()) / 86_400_000)), "day");

/** An invite nobody used yet, with its link to share. */
export function InviteRow({ invite: { token, name, role, expiresAt } }: { invite: Invite }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">
          {name} <span className="font-normal text-muted">(invited)</span>
        </p>
        <p className="text-xs text-muted">
          {roleLabels[role].label}. The link expires {expires(expiresAt)}.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <CopyButton text={`${location.origin}/join/${token}`}>Copy link</CopyButton>
        <Form method="post">
          <input type="hidden" name="token" value={token} />
          <Button name="intent" value="cancel" size="small" variant="quiet">
            Turn off
          </Button>
        </Form>
      </div>
    </li>
  );
}
