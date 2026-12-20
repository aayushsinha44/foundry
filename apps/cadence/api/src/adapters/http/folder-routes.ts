import { folderSchema } from "@cadence/shared";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { SpaceEnv } from "./app-env";
import { requireRole } from "./require-space";

/** A space's folders. Putting a post in one is in post-routes.ts. */
export const folderRoutes = new Hono<SpaceEnv>()
  .get("/", async (c) => c.json(await c.var.container.manageFolders.list(c.var.space.id)))
  .use(requireRole("editor"))
  .post("/", zValidator("json", folderSchema), async (c) =>
    c.json(await c.var.container.manageFolders.create(c.var.space.id, c.req.valid("json").name), 201),
  )
  .put("/:id", zValidator("json", folderSchema), async (c) => {
    await c.var.container.manageFolders.rename(c.var.space.id, c.req.param("id"), c.req.valid("json").name);
    return c.body(null, 204);
  })
  .delete("/:id", async (c) => {
    await c.var.container.manageFolders.delete(c.var.space.id, c.req.param("id"));
    return c.body(null, 204);
  });
