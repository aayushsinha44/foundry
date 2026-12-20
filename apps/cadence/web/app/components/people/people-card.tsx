import { type People, type Role, roleLabels, roles } from "@cadence/shared";
import { Avatar, buttonClass, Card, Chip, ConfirmButton, FilterSelect } from "@foundry/ui";
import { UserPlus } from "lucide-react";
import { Form, Link, useSubmit } from "react-router";
import { useUser } from "../../lib/user";
import { InviteRow } from "./invite-row";

const roleOptions = roles.map((role) => ({ value: role, label: roleLabels[role].label }));

/** Who is in the space and what each can do. Its owners change that, and everyone else can leave. */
export function PeopleCard({ people: { members, invites }, isOwner }: { people: People; isOwner: boolean }) {
  const me = useUser().id;
  const submit = useSubmit();
  const setRole = (userId: string, role: string) => submit({ intent: "role", userId, role }, { method: "post" });

  return (
    <Card flush>
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="font-semibold">People</h2>
        {isOwner && (
          <Link to="invite" preventScrollReset className={buttonClass({ size: "small" })}>
            <UserPlus className="size-4" />
            Invite
          </Link>
        )}
      </div>
      <ul className="divide-y divide-line">
        {members.map(({ userId, name, email, role }) => (
          <li key={userId} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar name={name} />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {name} {userId === me && <span className="font-normal text-muted">(you)</span>}
                </p>
                {email && <p className="truncate text-xs text-muted">{email}</p>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isOwner ? (
                <FilterSelect label={`What ${name} can do`} value={role} options={roleOptions} onChange={(event) => setRole(userId, event.target.value)} />
              ) : (
                <Chip>{roleLabels[role].label}</Chip>
              )}
              {(isOwner || userId === me) && <RemoveButton userId={userId} name={name} isMe={userId === me} />}
            </div>
          </li>
        ))}
        {invites.map((invite) => (
          <InviteRow key={invite.token} invite={invite} />
        ))}
      </ul>
      <RoleGuide />
    </Card>
  );
}

function RemoveButton({ userId, name, isMe }: { userId: string; name: string; isMe: boolean }) {
  return (
    <ConfirmButton
      size="small"
      label={isMe ? "Leave" : "Remove"}
      title={isMe ? "Leave this space?" : `Remove ${name}?`}
      text={isMe ? "You no longer see its posts and channels. An owner can invite you again." : "They no longer see this space, and neither do their agents. What they made stays."}
    >
      {(buttons) => (
        <Form method="post">
          <input type="hidden" name="intent" value={isMe ? "leave" : "remove"} />
          <input type="hidden" name="userId" value={userId} />
          {buttons}
        </Form>
      )}
    </ConfirmButton>
  );
}

/** What each role means, for someone choosing one. */
function RoleGuide() {
  return (
    <dl className="space-y-1 border-t border-line px-5 py-4 text-xs text-muted">
      {roles.map((role: Role) => (
        <div key={role} className="flex gap-2">
          <dt className="w-16 shrink-0 font-medium text-ink">{roleLabels[role].label}</dt>
          <dd>{roleLabels[role].can}</dd>
        </div>
      ))}
    </dl>
  );
}
