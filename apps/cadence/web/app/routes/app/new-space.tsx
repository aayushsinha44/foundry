import { spaceSchema } from "@cadence/shared";
import { BackLink, FormPage, redirectWithFlash, SubmitButton, TextField } from "@foundry/ui";
import { check } from "@foundry/validation";
import { Plus } from "lucide-react";
import { Form } from "react-router";
import { change } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { pathIn } from "../../lib/space";
import type { Route } from "./+types/new-space";

export const meta: Route.MetaFunction = () => titleOf("New space");

export async function clientAction({ request }: Route.ClientActionArgs) {
  const { data: body, error } = check(spaceSchema, Object.fromEntries(await request.formData()));
  if (!body) return { error };
  const made = await change<{ id: string }>("/api/spaces", { body });
  return made.data ? redirectWithFlash(pathIn(made.data.id, "/channels"), "🪐", `${body.name} is ready. Link its channels`) : { error: made.error };
}

export default function NewSpace({ actionData }: Route.ComponentProps) {
  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-lg">
        <BackLink to="/home" label="Back to posts" />
      </div>
      <FormPage title="New space" description="It has its own channels and posts, such as for another brand." error={actionData?.error}>
        <Form method="post" className="space-y-5">
          <TextField label="Name" name="name" maxLength={60} required autoFocus />
          <SubmitButton icon={<Plus className="size-4" />}>Create space</SubmitButton>
        </Form>
      </FormPage>
    </div>
  );
}
