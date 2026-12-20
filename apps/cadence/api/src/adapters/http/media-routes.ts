import { finishUploadSchema, newUploadSchema } from "@cadence/shared";
import { AppError } from "@foundry/api";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { SpaceEnv } from "./app-env";
import { requireRole } from "./require-space";

const part = zValidator("param", z.object({ id: z.string(), partNumber: z.coerce.number().int().min(1).max(10_000) }));

/** Files are sent in parts: start, send each part, then finish. */
export const mediaRoutes = new Hono<SpaceEnv>()
  .post("/", requireRole("editor"), zValidator("json", newUploadSchema), async (c) =>
    c.json(await c.var.container.startUpload.execute(c.var.space.id, c.req.valid("json")), 201),
  )
  .put("/:id/parts/:partNumber", requireRole("editor"), part, async (c) => {
    const { id, partNumber } = c.req.valid("param");
    const body = await c.req.arrayBuffer();
    return c.json(await c.var.container.uploadPart.execute(c.var.space.id, id, partNumber, body));
  })
  .post("/:id/finish", requireRole("editor"), zValidator("json", finishUploadSchema), async (c) => {
    await c.var.container.finishUpload.execute(c.var.space.id, c.req.param("id"), c.req.valid("json"));
    return c.body(null, 204);
  })
  .get("/:id/file", async (c) => {
    const file = await c.var.container.media.find(c.var.space.id, c.req.param("id"));
    const response = file && !file.uploadId && (await c.var.container.store.serve(file.key, c.req.raw));
    if (!response) throw new AppError("not_found", "This file no longer exists.");
    return response;
  })
  .delete("/:id", requireRole("editor"), async (c) => {
    await c.var.container.deleteMedia.execute(c.var.space.id, c.req.param("id"));
    return c.body(null, 204);
  });
