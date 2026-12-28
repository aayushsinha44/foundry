import { createMiddleware } from "hono/factory";
import type { AdminEnv } from "./app-env";

/** Rejects the request unless the person is in `allowed_emails` now, so taking a row away locks them out at once. */
export const requireAdmin = createMiddleware<AdminEnv>(async (c, next) => {
  const { auth, allowedEmails } = c.var.container;
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session?.user.emailVerified || !(await allowedEmails.has(session.user.email))) return c.json({ message: "Sign in required" }, 401);

  const { id, name, email, emailVerified } = session.user;
  c.set("user", { id, name, email, emailVerified });
  await next();
});
