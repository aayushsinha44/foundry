import { postSchema } from "@cadence/shared";
import { BackLink, FormPage, redirectWithFlash, SubmitButton, TextField } from "@foundry/ui";
import { check } from "@foundry/validation";
import { Lightbulb } from "lucide-react";
import { Form } from "react-router";
import { change } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import type { Route } from "./+types/new-idea";

export const meta: Route.MetaFunction = () => titleOf("New idea");

/** Makes a draft with only a title, and opens its notes to write the rest. */
export async function clientAction({ request }: Route.ClientActionArgs) {
  const { data: body, error } = check(postSchema, { title: (await request.formData()).get("title"), when: { type: "draft" } });
  if (!body) return { error };
  const saved = await change<{ id: string }>("/api/posts", { body });
  return saved.data ? redirectWithFlash(`/posts/${saved.data.id}/notes`, "💡", "Your idea is saved") : { error: saved.error };
}

export default function NewIdea({ actionData }: Route.ComponentProps) {
  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-lg">
        <BackLink to="/home" label="Back to posts" />
      </div>
      <FormPage title="New idea" description="Give it a title, then write your notes. It is a draft until you finish it." error={actionData?.error}>
        <Form method="post" className="space-y-5">
          <TextField label="Title" name="title" maxLength={100} required autoFocus />
          <SubmitButton icon={<Lightbulb className="size-4" />}>Start writing</SubmitButton>
        </Form>
      </FormPage>
    </div>
  );
}
