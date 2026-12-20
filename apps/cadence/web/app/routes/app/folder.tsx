import { folderSchema } from "@cadence/shared";
import { Button, ModalPage, redirectWithFlash, SubmitButton, TextField } from "@foundry/ui";
import { check } from "@foundry/validation";
import { FolderPlus, Trash2 } from "lucide-react";
import { Form, Navigate } from "react-router";
import { change } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { folderPage, useFolders } from "../../lib/folders";
import { apiOf, pathIn } from "../../lib/space";
import type { Route } from "./+types/folder";

export const meta: Route.MetaFunction = ({ params }) => titleOf(params.folderId ? "Rename a folder" : "New folder");

/** Makes a folder, or renames or deletes the one in the address. */
export async function clientAction({ request, params: { spaceId, folderId } }: Route.ClientActionArgs) {
  const folders = `${apiOf(spaceId)}/folders`;
  if (request.method === "DELETE") {
    const { error } = await change(`${folders}/${folderId}`, { method: "DELETE" });
    return error ? { error } : redirectWithFlash(pathIn(spaceId, "/home"), "🧹", "The folder is gone, and its posts are in Unsorted");
  }

  const { data: body, error } = check(folderSchema, Object.fromEntries(await request.formData()));
  if (!body) return { error };
  // Back to the folder if it was open, or to all of them.
  const open = new URL(request.url).searchParams.get("folder");
  const saved = folderId ? await change<undefined>(`${folders}/${folderId}`, { method: "PUT", body }) : await change<{ id: string }>(folders, { body });
  if (saved.error) return { error: saved.error };
  return redirectWithFlash(folderPage(spaceId, open), "📁", folderId ? "The folder is renamed" : `${body.name} is ready to open`);
}

/** A new folder, or one to change, over the posts. */
export default function FolderPage({ params: { folderId }, actionData }: Route.ComponentProps) {
  const folder = useFolders().find(({ id }) => id === folderId);
  if (folderId && !folder) return <Navigate to=".." replace />;

  return (
    <ModalPage
      title={folder ? "Rename folder" : "New folder"}
      description={folder ? "Or delete it, which keeps its posts, in Unsorted." : "Group posts that belong together, such as a series."}
      error={actionData?.error}
    >
      <Form id="folder" method="post">
        <TextField label="Name" name="name" maxLength={60} defaultValue={folder?.name} autoComplete="off" required autoFocus />
      </Form>
      <div className="mt-5 flex flex-wrap justify-between gap-2">
        <SubmitButton form="folder" icon={folder ? undefined : <FolderPlus className="size-4" />}>
          {folder ? "Save name" : "Create folder"}
        </SubmitButton>
        {folder && (
          <Form method="delete">
            <Button variant="dangerOutline">
              <Trash2 className="size-4" />
              Delete folder
            </Button>
          </Form>
        )}
      </div>
    </ModalPage>
  );
}
