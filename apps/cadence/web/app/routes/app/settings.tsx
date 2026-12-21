import { type People, type Space, spaceSchema } from "@cadence/shared";
import { Alert, Card, ConfirmButton, redirectWithFlash, SubmitButton, TextField } from "@foundry/ui";
import { check } from "@foundry/validation";
import { Trash2 } from "lucide-react";
import { Form, Outlet } from "react-router";
import { PeopleCard } from "../../components/people/people-card";
import { change, load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { apiOf, pathIn, useSpace } from "../../lib/space";
import { useUser } from "../../lib/user";
import type { Route } from "./+types/settings";

export const meta: Route.MetaFunction = () => titleOf("Settings");

export const clientLoader = ({ params }: Route.ClientLoaderArgs) => load<People>(`${apiOf(params.spaceId)}/people`);

/** PUT renames the space, DELETE deletes it with everything in it, and POST changes who is in it. */
export async function clientAction({ request, params: { spaceId } }: Route.ClientActionArgs) {
  if (request.method === "POST") return changePeople(spaceId, await request.formData());
  if (request.method === "DELETE") {
    const { error } = await change(apiOf(spaceId), { method: "DELETE" });
    return error ? { error } : redirectWithFlash("/home", "🧹", "The space is deleted");
  }
  const { data: body, error } = check(spaceSchema, Object.fromEntries(await request.formData()));
  if (!body) return { error };
  const saved = await change(apiOf(spaceId), { method: "PUT", body });
  return saved.error ? { error: saved.error } : redirectWithFlash(pathIn(spaceId, "/settings"), "✨", "The name is saved");
}

async function changePeople(spaceId: string, form: FormData) {
  const people = `${apiOf(spaceId)}/people`;
  const intent = form.get("intent");
  const path = intent === "leave" ? `${people}/me` : intent === "cancel" ? `${people}/invites/${form.get("token")}` : `${people}/${form.get("userId")}`;
  const { error } = await change(path, intent === "role" ? { method: "PUT", body: { role: form.get("role") } } : { method: "DELETE" });
  if (error) return { error };
  return intent === "leave" ? redirectWithFlash("/home", "👋", "You left the space") : null;
}

/** A space's name, the people in it, and deleting it. Only its owners can change them. */
export default function Settings({ loaderData: people, actionData }: Route.ComponentProps) {
  const space = useSpace()!;
  const isOwner = space.role === "owner";
  const me = useUser().id;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-muted">{isOwner ? "About this space, and who is in it." : "Only an owner of this space can change these."}</p>
      </div>
      <Alert>{actionData?.error}</Alert>
      <Card>
        <Form method="put" className="space-y-5">
          <TextField key={space.name} label="Name" name="name" maxLength={60} defaultValue={space.name} readOnly={!isOwner} required />
          {isOwner && <SubmitButton>Save name</SubmitButton>}
        </Form>
      </Card>
      <PeopleCard people={people} isOwner={isOwner} me={me} />
      {isOwner && <DeleteSpace space={space} />}
      <Outlet />
    </div>
  );
}

function DeleteSpace({ space }: { space: Space }) {
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold">Delete this space</h2>
          <p className="text-sm text-muted">With its channels, posts, notes, metrics and files.</p>
        </div>
        <ConfirmButton
          variant="dangerOutline"
          label="Delete"
          icon={<Trash2 className="size-4" />}
          title={`Delete ${space.name}?`}
          text="Everything in it is deleted, and scheduled posts do not go out. What was posted stays on YouTube and Instagram. This cannot be undone."
        >
          {(buttons) => (
            <Form method="delete" className="space-y-5">
              <TextField label={`Type ${space.name} to confirm`} name="confirm" pattern={exactly(space.name)} title={space.name} autoComplete="off" required />
              {buttons}
            </Form>
          )}
        </ConfirmButton>
      </div>
    </Card>
  );
}

/** A pattern that only this text matches. */
const exactly = (text: string) => text.replace(/[\\^$.*+?()[\]{}|/-]/g, "\\$&");
