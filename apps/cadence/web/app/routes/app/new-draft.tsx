import { postSchema } from "@cadence/shared";
import { ModalPage, redirectWithFlash, SelectField, SubmitButton, TextField } from "@foundry/ui";
import { check } from "@foundry/validation";
import { Clapperboard, Folder, PencilLine } from "lucide-react";
import { Form, useSearchParams } from "react-router";
import { change } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { folderOptions, useFolders } from "../../lib/folders";
import { apiOf, pathIn } from "../../lib/space";
import type { Route } from "./+types/new-draft";

export const meta: Route.MetaFunction = () => titleOf("New post");

/** Makes a draft with only a title, then opens it where the person chose to go on: its notes, or its form. */
export async function clientAction({ request, params }: Route.ClientActionArgs) {
  const form = await request.formData();
  const { data: body, error } = check(postSchema, { title: form.get("title"), when: { type: "draft" } });
  if (!body) return { error };
  const saved = await change<{ id: string }>(`${apiOf(params.spaceId)}/posts`, { body });
  if (!saved.data) return { error: saved.error };
  const folderId = form.get("folderId");
  // Left unsorted if this does not work, as the draft is made.
  if (folderId) await change(`${apiOf(params.spaceId)}/posts/${saved.data.id}/folder`, { method: "PUT", body: { folderId } });
  return redirectWithFlash(pathIn(params.spaceId, `/posts/${saved.data.id}${form.get("next") === "video" ? "" : "/notes"}`), "📝", "Your draft is saved");
}

/** A new post starts with its title, over the page it was opened from, so it opens at once. No upload starts here, so closing it loses none. */
export default function NewDraft({ actionData }: Route.ComponentProps) {
  const folders = useFolders();
  // The folder it was opened from.
  const [params] = useSearchParams();

  return (
    <ModalPage title="New post" description="Start with a title. It is a draft until you finish it." error={actionData?.error}>
      <Form method="post" className="space-y-5">
        <TextField label="Title" name="title" maxLength={100} required autoFocus />
        {folders.length > 0 && <SelectField label="Folder" icon={<Folder />} name="folderId" options={folderOptions(folders)} defaultValue={params.get("folder") ?? ""} />}
        <div className="flex flex-wrap gap-2">
          <SubmitButton name="next" value="notes" icon={<PencilLine className="size-4" />}>
            Write notes
          </SubmitButton>
          <SubmitButton name="next" value="video" variant="secondary" icon={<Clapperboard className="size-4" />}>
            Add video
          </SubmitButton>
        </div>
      </Form>
    </ModalPage>
  );
}
