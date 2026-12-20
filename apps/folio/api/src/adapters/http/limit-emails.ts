import { checkEmailLimit } from "@foundry/api";
import { createMiddleware } from "hono/factory";
import type { AppEnv } from "./app-env";

export const limitEmails = createMiddleware<AppEnv>(async (c, next) => {
  await checkEmailLimit(c.env.EMAIL_LIMIT, c.var.user.id);
  await next();
});
