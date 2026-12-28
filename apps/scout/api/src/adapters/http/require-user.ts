import { createMiddleware } from "hono/factory";
import type { AppEnv } from "./app-env";

/** Rejects the request unless it belongs to a session that still exists. */
export const requireUser = createMiddleware<AppEnv>(async (c, next) => {
  const session = await c.var.container.auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) return c.json({ message: "Sign in required" }, 401);

  const { id, name, email, emailVerified } = session.user;
  c.set("user", { id, name, email, emailVerified });
  await next();
});
