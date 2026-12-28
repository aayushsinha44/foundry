import { zValidator } from "@hono/zod-validator";
import { boardQuerySchema, importSchema, runQuerySchema, sites, siteSettingsSchema, startRunSchema, uniqueBoards } from "@scout/shared";
import { Hono } from "hono";
import { csrf } from "hono/csrf";
import { z } from "zod";
import { createAdminContainer } from "../../container";
import type { AdminEnv } from "./app-env";
import { requireAdmin } from "./require-admin";

const PAGE_SIZE = 50;

/** One more than fits is read, to know whether there is a next page. */
const pageOf = <T extends { id: number }>(found: T[]) => {
  const items = found.slice(0, PAGE_SIZE);
  return { items, next: found.length > PAGE_SIZE ? items.at(-1)!.id : null };
};

/** What the admin site calls. Only its Worker can reach it, and everything needs a person who is allowed. */
export const adminRoutes = new Hono<AdminEnv>()
  .use(csrf())
  .use(async (c, next) => {
    c.set("container", await createAdminContainer(c.env, new URL(c.req.url).origin));
    await next();
  })
  .on(["GET", "POST"], "/auth/*", (c) => c.var.container.auth.handler(c.req.raw))
  .use(requireAdmin)
  .get("/me", (c) => c.json(c.var.user))
  .get("/sites", async (c) => c.json(await c.var.container.getOverview.execute()))
  .put("/sites/:site", zValidator("param", z.object({ site: z.enum(sites) })), zValidator("json", siteSettingsSchema), async (c) => {
    await c.var.container.sites.update({ ...c.req.valid("param"), ...c.req.valid("json") });
    return c.body(null, 204);
  })
  .get("/runs", zValidator("query", runQuerySchema), async (c) => {
    const { site, after } = c.req.valid("query");
    const { items: runs, next } = pageOf(await c.var.container.runs.page(site, PAGE_SIZE + 1, after));
    return c.json({ runs, next });
  })
  .post("/runs", zValidator("json", startRunSchema), async (c) => {
    await c.var.container.runChecks.manual(c.req.valid("json").site);
    return c.body(null, 204);
  })
  .get("/boards", zValidator("query", boardQuerySchema), async (c) => {
    const { items: boards, next } = pageOf(await c.var.container.boards.page(c.req.valid("query"), PAGE_SIZE + 1));
    return c.json({ boards, next });
  })
  .post("/boards", zValidator("json", importSchema), async (c) =>
    c.json({ added: await c.var.container.boards.add(uniqueBoards(c.req.valid("json").boards), new Date()) }),
  )
  .post("/boards/:id/check", zValidator("param", z.object({ id: z.coerce.number().int() })), async (c) =>
    c.json(await c.var.container.checkOneBoard.execute(c.req.valid("param").id)),
  );
