import type { ConsentRequest } from "@foundry/mcp";
import { ConsentScreen } from "@foundry/ui";
import { data, redirect, redirectDocument } from "react-router";
import { callApi, change, messageFrom } from "@foundry/ui/api";
import { APP_NAME, titleOf } from "../lib/app-name";
import { signInFor } from "@foundry/ui/auth";
import type { Route } from "./+types/authorize";

export const meta: Route.MetaFunction = () => titleOf("Connect an agent");

const API = "/api/oauth/authorize";

/** What a connected agent can do, as Scout's MCP tools allow. */
const ACCESS = [
  "Search the open jobs, with every filter",
  "Read a job, and see whether it is still open",
];

/** An agent sends the person here to sign in to Scout through MCP. Signed out, they sign in first and come back. */
export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const { pathname, search } = new URL(request.url);
  const response = await callApi(API + search);
  if (response.status === 401) throw redirect(signInFor(pathname + search));
  if (!response.ok) throw data(await messageFrom(response), { status: response.status });
  const answer = await response.json<ConsentRequest | { redirectTo: string }>();
  // A request that cannot go on goes back to the agent, which says why.
  if ("redirectTo" in answer) throw redirectDocument(answer.redirectTo);
  return answer;
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  const form = await request.formData();
  const body = { handle: String(form.get("handle")), approve: form.get("approve") === "yes" };
  const { data: answer, error } = await change<{ redirectTo: string }>(API, { body });
  // Back to the agent, which may be an app on this computer rather than a web page.
  return answer ? redirectDocument(answer.redirectTo) : { error };
}

export default function Authorize({ loaderData, actionData }: Route.ComponentProps) {
  return <ConsentScreen name={APP_NAME} access={ACCESS} error={actionData?.error} {...loaderData} />;
}
