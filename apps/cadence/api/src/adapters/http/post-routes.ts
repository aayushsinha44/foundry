import { notesSchema, placeSchema, postQuerySchema, postSchema } from "@cadence/shared";
import { AppError } from "@foundry/api";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { SpaceEnv } from "./app-env";
import { requireRole } from "./require-space";

const validPost = zValidator("json", postSchema, (result) => {
  if (!result.success) throw new AppError("invalid", result.error.issues[0]?.message ?? "Check the post.");
});

/** Saving and deleting check the role themselves, as it depends on the post. */
export const postRoutes = new Hono<SpaceEnv>()
  .get("/", zValidator("query", postQuerySchema), async (c) => c.json(await c.var.container.listPosts.execute(c.var.space.id, c.req.valid("query"))))
  .post("/", validPost, async (c) =>
    c.json(await c.var.container.savePost.execute(c.var.space, undefined, c.req.valid("json")), 201),
  )
  .get("/:id", async (c) => c.json(await c.var.container.getPost.execute(c.var.space.id, c.req.param("id"))))
  .put("/:id", validPost, async (c) =>
    c.json(await c.var.container.savePost.execute(c.var.space, c.req.param("id"), c.req.valid("json"))),
  )
  .get("/:id/notes", async (c) => c.json(await c.var.container.postNotes.get(c.var.space.id, c.req.param("id"))))
  .put("/:id/notes", requireRole("editor"), zValidator("json", notesSchema), async (c) => {
    await c.var.container.postNotes.save(c.var.space.id, c.req.param("id"), c.req.valid("json"));
    return c.body(null, 204);
  })
  .put("/:id/folder", requireRole("editor"), zValidator("json", placeSchema), async (c) => {
    await c.var.container.manageFolders.place(c.var.space.id, c.req.param("id"), c.req.valid("json").folderId);
    return c.body(null, 204);
  })
  .get("/:id/metrics", async (c) => c.json(await c.var.container.getMetrics.execute(c.var.space.id, c.req.param("id"))))
  /** Asks each platform now, and saves what they say. */
  .post("/:id/metrics", requireRole("editor"), async (c) => {
    await c.var.container.refreshMetrics.execute(c.var.space.id, c.req.param("id"));
    return c.body(null, 204);
  })
  .post("/:id/retry", requireRole("publisher"), async (c) => {
    await c.var.container.retryPost.execute(c.var.space.id, c.req.param("id"));
    return c.body(null, 204);
  })
  .delete("/:id", async (c) => {
    await c.var.container.deletePost.execute(c.var.space, c.req.param("id"));
    return c.body(null, 204);
  });
