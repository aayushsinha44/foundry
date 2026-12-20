import { spaceSchema } from "@cadence/shared";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { AppEnv, SpaceEnv } from "./app-env";
import { channelRoutes } from "./channel-routes";
import { folderRoutes } from "./folder-routes";
import { mediaRoutes } from "./media-routes";
import { peopleRoutes } from "./people-routes";
import { postRoutes } from "./post-routes";
import { requireRole, requireSpace } from "./require-space";

/** One space, and everything in it. */
const spaceRoute = new Hono<SpaceEnv>()
  .use(requireSpace)
  .put("/", requireRole("owner"), zValidator("json", spaceSchema), async (c) => {
    await c.var.container.spaces.rename(c.var.space.id, c.req.valid("json").name);
    return c.body(null, 204);
  })
  .delete("/", requireRole("owner"), async (c) => {
    await c.var.container.deleteSpace.execute(c.var.space.id);
    return c.body(null, 204);
  })
  .route("/channels", channelRoutes)
  .route("/folders", folderRoutes)
  .route("/media", mediaRoutes)
  .route("/people", peopleRoutes)
  .route("/posts", postRoutes);

export const spaceRoutes = new Hono<AppEnv>()
  .get("/", async (c) => c.json(await c.var.container.listSpaces.execute(c.var.user.id)))
  .post("/", zValidator("json", spaceSchema), async (c) => {
    const id = crypto.randomUUID();
    await c.var.container.spaces.create(id, c.req.valid("json").name, c.var.user.id);
    return c.json({ id }, 201);
  })
  .route("/:spaceId", spaceRoute);
