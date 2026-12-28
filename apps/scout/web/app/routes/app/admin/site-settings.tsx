import { type SiteOverview, siteNames, siteSettingsSchema } from "@scout/shared";
import { CheckField, ModalPage, redirectWithFlash, SubmitButton, TextField } from "@foundry/ui";
import { change } from "@foundry/ui/api";
import { Form, useOutletContext } from "react-router";
import type { Route } from "./+types/site-settings";

export async function clientAction({ request, params }: Route.ClientActionArgs) {
  const form = await request.formData();
  const values = siteSettingsSchema.safeParse({ ...Object.fromEntries(form), enabled: form.has("enabled") });
  if (!values.success) return { error: "Check the numbers: each has a lowest and a highest value." };
  const { error } = await change(`/api/admin/sites/${params.site}`, { method: "PUT", body: values.data });
  return error ? { error } : redirectWithFlash("/admin", "✅", "Saved");
}

const hours = { type: "number", min: 1, max: 720, required: true };

/** How one site is read. */
export default function SiteSettings({ params, actionData }: Route.ComponentProps) {
  const site = useOutletContext<SiteOverview[]>().find((one) => one.site === params.site);
  if (!site) return null;

  return (
    <ModalPage title={`${siteNames[site.site]} settings`} description="They apply from the next run. A board's next time is set when it is read." error={actionData?.error}>
      <Form method="post" className="grid gap-4">
        <CheckField label="Read this site" hint="Off stops the cron for it. Its jobs stay as they are." name="enabled" defaultChecked={site.enabled} />
        <TextField
          label="Boards in a run"
          hint="The most that one run reads. Too many, and the site may refuse us."
          name="boardsPerRun"
          type="number"
          min={1}
          max={200}
          required
          defaultValue={site.boardsPerRun}
        />
        <TextField label="Hours between reads: hiring" hint="Boards with remote software jobs now." name="hiringHours" {...hours} defaultValue={site.hiringHours} />
        <TextField label="Hours between reads: quiet" hint="Boards without any now." name="quietHours" {...hours} defaultValue={site.quietHours} />
        <TextField label="Hours between reads: gone" hint="Boards the site no longer has." name="missingHours" {...hours} defaultValue={site.missingHours} />
        <SubmitButton>Save</SubmitButton>
      </Form>
    </ModalPage>
  );
}
