import { withMcp } from "@foundry/mcp";
import { scoutTools } from "./adapters/mcp/tools";
import { app } from "./app";
import { createChecks } from "./container";

/** The API, with the MCP server for agents in front of it, which they sign in to through the browser. */
const fetch = withMcp<Env>({ name: "Scout", version: "1.0.0", app, tools: scoutTools });

export default {
  fetch,
  scheduled: (controller, env) => createChecks(env).runChecks.all(new Date(controller.scheduledTime)),
} satisfies ExportedHandler<Env>;
