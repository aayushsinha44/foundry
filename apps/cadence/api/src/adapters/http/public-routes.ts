import { type Context, Hono } from "hono";
import type { AppEnv } from "./app-env";

const gone = (c: Context) => c.json({ message: "This link no longer works." }, 404);

/**
 * Reached without a session, with a signed, short-lived link: by platforms that download a post's files,
 * and by an agent sending a file in parts, which it cannot do with a session.
 */
export const publicRoutes = new Hono<AppEnv>()
  .get("/media/:id", async (c) => {
    const id = c.req.param("id");
    const { expires = "", signature = "" } = c.req.query();
    const { mediaLinks, media, store } = c.var.container;

    const file = (await mediaLinks.verify(id, expires, signature)) ? await media.findById(id) : undefined;
    const response = file && !file.uploadId && (await store.serve(file.key, c.req.raw));
    return response || gone(c);
  })
  .put("/uploads/:id/parts/:partNumber", async (c) => {
    const id = c.req.param("id");
    const partNumber = Number(c.req.param("partNumber"));
    const { expires = "", signature = "" } = c.req.query();
    const { uploadLinks, media, uploadPart } = c.var.container;

    const file = (await uploadLinks.verify(id, partNumber, expires, signature)) ? await media.findById(id) : undefined;
    if (!file?.uploadId) return gone(c);
    // The part is the owner's, as the browser would send it, and is checked the same way.
    return c.json(await uploadPart.execute(file.spaceId, id, partNumber, await c.req.arrayBuffer()));
  });
