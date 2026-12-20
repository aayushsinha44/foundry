import { agentRoutes, consentRoutes } from "@foundry/mcp";
import { type Context, Hono } from "hono";
import { csrf } from "hono/csrf";
import { createContainer } from "../../container";
import type { AppEnv } from "./app-env";
import { linkRoutes } from "./link-routes";
import { inviteRoutes } from "./people-routes";
import { publicRoutes } from "./public-routes";
import { requireUser } from "./require-user";
import { spaceRoutes } from "./space-routes";

/** The signed-in user, for the MCP routes, which do not know Cadence's context. */
const userIdOf = (c: Context) => (c as Context<AppEnv>).var.user.id;

export const apiRoutes = new Hono<AppEnv>()
  // Browsers send cookies along with forms posted from other sites.
  .use(csrf())
  .use(async (c, next) => {
    c.set("container", await createContainer(c.env, new URL(c.req.url).origin));
    await next();
  })
  .on(["GET", "POST"], "/auth/*", (c) => c.var.container.auth.handler(c.req.raw))
  .route("/public", publicRoutes)
  .use(requireUser)
  .get("/me", (c) => c.json(c.var.user))
  // The /authorize page asks here before an agent gets into the user's account.
  .route("/oauth/authorize", consentRoutes(userIdOf))
  .route("/agents", agentRoutes(userIdOf))
  .route("/channels", linkRoutes)
  .route("/invites", inviteRoutes)
  .route("/spaces", spaceRoutes);
