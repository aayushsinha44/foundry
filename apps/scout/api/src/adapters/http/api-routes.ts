import { agentRoutes, consentRoutes } from "@foundry/mcp";
import { zValidator } from "@hono/zod-validator";
import { jobQuerySchema } from "@scout/shared";
import { type Context, Hono } from "hono";
import { csrf } from "hono/csrf";
import { createContainer } from "../../container";
import { adminRoutes } from "./admin-routes";
import type { AppEnv } from "./app-env";
import { requireUser } from "./require-user";

/** The signed-in user, for the MCP routes, which do not know Scout's context. */
const userIdOf = (c: Context) => (c as Context<AppEnv>).var.user.id;

export const apiRoutes = new Hono<AppEnv>()
  // Browsers send cookies along with forms posted from other sites.
  .use(csrf())
  .use(async (c, next) => {
    c.set("container", await createContainer(c.env, new URL(c.req.url).origin));
    await next();
  })
  .on(["GET", "POST"], "/auth/*", (c) => c.var.container.auth.handler(c.req.raw))
  .use(requireUser)
  .get("/me", async (c) => c.json({ ...c.var.user, isAdmin: await c.var.container.admins.isAdmin(c.var.user.id) }))
  // The /authorize page asks here before an agent gets into the user's account.
  .route("/oauth/authorize", consentRoutes(userIdOf))
  .route("/agents", agentRoutes(userIdOf))
  .get("/jobs", zValidator("query", jobQuerySchema), async (c) => c.json(await c.var.container.listJobs.execute(c.req.valid("query"))))
  .route("/admin", adminRoutes);
