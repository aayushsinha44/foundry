import { boardOf, uniqueBoards } from "@scout/shared";
import { ModalPage, redirectWithFlash, SubmitButton, TextAreaField } from "@foundry/ui";
import { change } from "@foundry/ui/api";
import { Link2 } from "lucide-react";
import { Form } from "react-router";
import type { Route } from "./+types/add-boards";

export async function clientAction({ request }: Route.ClientActionArgs) {
  const form = await request.formData();
  const boards = uniqueBoards(String(form.get("links")).split(/\s+/).flatMap((link) => boardOf(link) ?? []));
  if (boards.length === 0) return { error: "No Greenhouse, Ashby or Lever boards were found in that." };

  const { data, error } = await change<{ added: number }>("/api/admin/boards", { body: { boards } });
  if (error) return { error };
  return redirectWithFlash("/admin/boards", "✅", `${data!.added} added, ${boards.length - data!.added} were here already`);
}

export default function AddBoards({ actionData }: Route.ComponentProps) {
  return (
    <ModalPage title="Add boards" description="Those that are here already are left as they are. New ones are read in the next runs." error={actionData?.error}>
      <Form method="post" className="grid gap-4">
        <TextAreaField label="Links" icon={<Link2 />} name="links" required placeholder="https://jobs.ashbyhq.com/acme" hint="Any link to a company's board or one of its jobs, each on a line of its own." />
        <SubmitButton>Add</SubmitButton>
      </Form>
    </ModalPage>
  );
}
