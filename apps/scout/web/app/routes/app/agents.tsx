import type { ConnectedAgent } from "@foundry/mcp";
import { Alert, ConnectedAgents, McpSetup, redirectWithFlash } from "@foundry/ui";
import { change, load } from "@foundry/ui/api";
import { APP_NAME, titleOf } from "../../lib/app-name";
import type { Route } from "./+types/agents";

export const meta: Route.MetaFunction = () => titleOf("Agents");

export const clientLoader = () => load<ConnectedAgent[]>("/api/agents");

/** Disconnects an agent: its access ends at once. */
export async function clientAction({ request }: Route.ClientActionArgs) {
  const form = await request.formData();
  const { error } = await change(`/api/agents/${form.get("agentId")}`, { method: "DELETE" });
  return error ? { error } : redirectWithFlash("/agents", "🔌", `${form.get("name")} is disconnected`);
}

/** How to connect an AI agent through MCP, and the agents connected. */
export default function Agents({ loaderData: agents, actionData }: Route.ComponentProps) {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Agents</h1>
        <p className="text-muted">Let an AI agent look for jobs for you.</p>
      </div>
      <Alert>{actionData?.error}</Alert>
      <McpSetup name={APP_NAME} url={`${location.origin}/mcp`} />
      <ConnectedAgents agents={agents} />
    </div>
  );
}
