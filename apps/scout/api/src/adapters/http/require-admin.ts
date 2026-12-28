import { AppError } from "@foundry/api";
import { createMiddleware } from "hono/factory";
import type { AppEnv } from "./app-env";

/** After `requireUser`. Checked on every request, so taking a row away locks the person out at once. Others are told there is nothing here. */
export const requireAdmin = createMiddleware<AppEnv>(async (c, next) => {
  if (!(await c.var.container.admins.isAdmin(c.var.user.id))) throw new AppError("not_found", "Not found");
  await next();
});
