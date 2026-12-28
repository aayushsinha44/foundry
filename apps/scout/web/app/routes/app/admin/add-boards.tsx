import { ModalPage, redirectWithFlash, SubmitButton, TextAreaField } from "@foundry/ui";
import { change } from "@foundry/ui/api";
import { FileJson, Link2 } from "lucide-react";
import { Form } from "react-router";
import { boardsIn, partsOf } from "../../../lib/boards-in";
import type { Route } from "./+types/add-boards";

export async function clientAction({ request }: Route.ClientActionArgs) {
  const form = await request.formData();
  const file = form.get("file");
  const boards = [...(file instanceof File ? boardsIn(await file.text()) : []), ...boardsIn(String(form.get("links")))];
  if (boards.length === 0) return { error: "No Greenhouse, Ashby or Lever boards were found in that." };

  let added = 0;
  for (const part of partsOf(boards)) {
    const { data, error } = await change<{ added: number }>("/api/admin/boards", { body: { boards: part } });
    if (error) return { error };
    added += data!.added;
  }
  return redirectWithFlash("/admin/boards", "✅", `${added.toLocaleString()} added, ${(boards.length - added).toLocaleString()} were here already`);
}

export default function AddBoards({ actionData }: Route.ComponentProps) {
  return (
    <ModalPage title="Add boards" description="Those that are here already are left as they are. New ones are read in the next runs." error={actionData?.error}>
      <Form method="post" encType="multipart/form-data" className="grid gap-4">
        <TextAreaField label="Links" icon={<Link2 />} name="links" placeholder="https://jobs.ashbyhq.com/acme" hint="Any link to a company's board or one of its jobs, each on a line of its own." />
        <label className="space-y-1.5 text-sm font-medium">
          <span className="flex items-center gap-1.5">
            <FileJson className="size-4 text-muted" />
            Or the collector's boards.json
          </span>
          <input type="file" name="file" accept="application/json" className="block w-full text-sm font-normal text-muted" />
        </label>
        <SubmitButton>Add</SubmitButton>
      </Form>
    </ModalPage>
  );
}
