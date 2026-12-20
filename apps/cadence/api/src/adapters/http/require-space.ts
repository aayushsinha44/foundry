import type { Role } from "@cadence/shared";
import { AppError } from "@foundry/api";
import { createMiddleware } from "hono/factory";
import type { SpaceEnv } from "./app-env";

/** Loads the space in the address. Someone who is not in it is told it does not exist. */
export const requireSpace = createMiddleware<SpaceEnv>(async (c, next) => {
  const space = await c.var.container.spaces.findFor(c.var.user.id, c.req.param("spaceId") ?? "");
  if (!space) throw new AppError("not_found", "This space does not exist.");
  c.set("space", space);
  await next();
});

/** For what only its owner may do. */
export const requireRole = (role: Role) =>
  createMiddleware<SpaceEnv>(async (c, next) => {
    if (c.var.space.role !== role) throw new AppError("forbidden", `Only an ${role} of this space can do that.`);
    await next();
  });
