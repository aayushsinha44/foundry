import { withMcp } from "@foundry/mcp";
import { WorkerEntrypoint } from "cloudflare:workers";
import { scoutTools } from "./adapters/mcp/tools";
import { adminApp, app } from "./app";
import { createChecks } from "./container";

/** The API, with the MCP server for agents in front of it, which they sign in to through the browser. */
const fetch = withMcp<Env>({ name: "Scout", version: "1.0.0", app, tools: scoutTools });

/** A way in of its own for the admin site, so that nothing of it can be reached from Scout's address. */
export class Admin extends WorkerEntrypoint<Env> {
  override fetch(request: Request) {
    return adminApp.fetch(request, this.env, this.ctx);
  }
}

export default {
  fetch,
  scheduled: (controller, env) => createChecks(env).runChecks.all(new Date(controller.scheduledTime)),
} satisfies ExportedHandler<Env>;
