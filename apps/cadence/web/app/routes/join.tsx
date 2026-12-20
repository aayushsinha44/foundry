import { type InvitePreview, roleLabels } from "@cadence/shared";
import { FormPage, Logo, redirectWithFlash, SubmitButton } from "@foundry/ui";
import { data, Form, redirect } from "react-router";
import { callApi, change, messageFrom } from "../lib/api";
import { APP_NAME, titleOf } from "../lib/app-name";
import { signInFor } from "../lib/auth";
import { pathIn } from "../lib/space";
import type { Route } from "./+types/join";

export const meta: Route.MetaFunction = () => titleOf("Join a space");

/** Someone with an invite link. Signed out, they sign in or make an account first, and come back. */
export async function clientLoader({ params, request }: Route.ClientLoaderArgs) {
  const response = await callApi(`/api/invites/${params.token}`);
  if (response.status === 401) throw redirect(signInFor(new URL(request.url).pathname));
  if (!response.ok) throw data(await messageFrom(response), { status: response.status });
  return response.json<InvitePreview>();
}

export async function clientAction({ params }: Route.ClientActionArgs) {
  const joined = await change<{ id: string }>(`/api/invites/${params.token}/join`, { method: "POST" });
  return joined.data ? redirectWithFlash(pathIn(joined.data.id, "/home"), "🎉", "You joined the space") : { error: joined.error };
}

export default function Join({ loaderData: { spaceName, inviter, role }, actionData }: Route.ComponentProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 px-4 py-12">
      <Logo name={APP_NAME} />
      <FormPage title={`Join ${spaceName}`} description={`${inviter} invited you as ${roleLabels[role].label}. ${roleLabels[role].can}`} error={actionData?.error}>
        <Form method="post" className="grid">
          <SubmitButton>Join space</SubmitButton>
        </Form>
      </FormPage>
    </main>
  );
}
