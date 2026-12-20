import { allows, type Role, roleLabels } from "@cadence/shared";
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

/** Stops someone whose role in the space is below `least`. */
export function checkRole(role: Role, least: Role) {
  if (allows(role, least)) return;
  const label = roleLabels[least].label.toLowerCase();
  throw new AppError("forbidden", `Only ${least === "owner" ? "an owner" : `${/^[aeiou]/.test(label) ? "an" : "a"} ${label} or above`} can do that in this space.`);
}

export const requireRole = (least: Role) =>
  createMiddleware<SpaceEnv>(async (c, next) => {
    checkRole(c.var.space.role, least);
    await next();
  });
