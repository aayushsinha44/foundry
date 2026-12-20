import { invitedRoles, inviteSchema, roleLabels } from "@cadence/shared";
import { ChoiceField, ModalPage, redirectWithFlash, SubmitButton, TextField } from "@foundry/ui";
import { check } from "@foundry/validation";
import { Mail, ShieldCheck, UserPlus, UserRound } from "lucide-react";
import { useState } from "react";
import { Form, Navigate } from "react-router";
import { change } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { apiOf, pathIn, useSpace } from "../../lib/space";
import type { Route } from "./+types/invite";

export const meta: Route.MetaFunction = () => titleOf("Invite someone");

export async function clientAction({ request, params: { spaceId } }: Route.ClientActionArgs) {
  const { data: body, error } = check(inviteSchema, Object.fromEntries(await request.formData()));
  if (!body) return { error };
  const made = await change(`${apiOf(spaceId)}/people/invites`, { body });
  if (made.error) return { error: made.error };
  return redirectWithFlash(pathIn(spaceId, "/settings"), "💌", body.email ? `Invite sent to ${body.email}` : `Copy ${body.name}'s link to share it`);
}

const options = invitedRoles.map((role) => ({ value: role, label: roleLabels[role].label }));

/** Makes a link into the space for one person, over its settings. */
export default function InvitePerson({ actionData }: Route.ComponentProps) {
  const [role, setRole] = useState<(typeof invitedRoles)[number]>("viewer");
  if (useSpace()?.role !== "owner") return <Navigate to=".." replace />;

  return (
    <ModalPage title="Invite someone" description="They get a link that works once, for 7 days." error={actionData?.error}>
      <Form method="post" className="space-y-5" onChange={(event) => readRole(event.target, setRole)}>
        <TextField label="Name" icon={<UserRound />} name="name" maxLength={80} autoComplete="off" required autoFocus />
        <ChoiceField label="What they can do" icon={<ShieldCheck />} hint={roleLabels[role].can} name="role" options={options} defaultValue={role} required />
        <TextField
          label="Their email"
          icon={<Mail />}
          hint="We email them the link, and do not keep the address. Leave it empty to share the link yourself."
          name="email"
          type="email"
          autoComplete="off"
        />
        <SubmitButton icon={<UserPlus className="size-4" />}>Invite</SubmitButton>
      </Form>
    </ModalPage>
  );
}

/** The hint says what the role just chosen can do. */
function readRole(target: EventTarget, setRole: (role: (typeof invitedRoles)[number]) => void) {
  if (target instanceof HTMLInputElement && target.name === "role") setRole(target.value as (typeof invitedRoles)[number]);
}
