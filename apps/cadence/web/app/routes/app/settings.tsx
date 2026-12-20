import { type Space, spaceSchema } from "@cadence/shared";
import { Alert, Card, ConfirmButton, redirectWithFlash, SubmitButton, TextField } from "@foundry/ui";
import { check } from "@foundry/validation";
import { Trash2 } from "lucide-react";
import { Form } from "react-router";
import { change } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { apiOf, pathIn, useSpace } from "../../lib/space";
import type { Route } from "./+types/settings";

export const meta: Route.MetaFunction = () => titleOf("Settings");

/** PUT renames the space, DELETE deletes it with everything in it. */
export async function clientAction({ request, params: { spaceId } }: Route.ClientActionArgs) {
  if (request.method === "DELETE") {
    const { error } = await change(apiOf(spaceId), { method: "DELETE" });
    return error ? { error } : redirectWithFlash("/home", "🧹", "The space is deleted");
  }
  const { data: body, error } = check(spaceSchema, Object.fromEntries(await request.formData()));
  if (!body) return { error };
  const saved = await change(apiOf(spaceId), { method: "PUT", body });
  return saved.error ? { error: saved.error } : redirectWithFlash(pathIn(spaceId, "/settings"), "✨", "The name is saved");
}

/** A space's name, and deleting it. Only its owner can change either. */
export default function Settings({ actionData }: Route.ComponentProps) {
  const space = useSpace()!;
  const isOwner = space.role === "owner";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-muted">{isOwner ? "About this space, and everything in it." : "Only an owner of this space can change these."}</p>
      </div>
      <Alert>{actionData?.error}</Alert>
      <Card>
        <Form method="put" className="space-y-5">
          <TextField key={space.name} label="Name" name="name" maxLength={60} defaultValue={space.name} readOnly={!isOwner} required />
          {isOwner && <SubmitButton>Save name</SubmitButton>}
        </Form>
      </Card>
      {isOwner && <DeleteSpace space={space} />}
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
