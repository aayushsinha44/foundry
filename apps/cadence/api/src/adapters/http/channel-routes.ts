import { AppError } from "@foundry/api";
import { Hono } from "hono";
import type { SpaceEnv } from "./app-env";
import { requireRole } from "./require-space";

/** A space's channels. Linking one is in link-routes.ts. */
export const channelRoutes = new Hono<SpaceEnv>()
  .get("/", async (c) => c.json(await c.var.container.channels.list(c.var.space.id)))
  .delete("/:id", requireRole("owner"), async (c) => {
    if (!(await c.var.container.channels.unlink(c.var.space.id, c.req.param("id")))) {
      throw new AppError("not_found", "This channel is no longer linked.");
    }
    return c.body(null, 204);
  });
