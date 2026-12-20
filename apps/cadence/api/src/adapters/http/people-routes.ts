import { inviteSchema, type People, roles } from "@cadence/shared";
import { AppError, checkEmailLimit } from "@foundry/api";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv, SpaceEnv } from "./app-env";
import { requireRole } from "./require-space";

const onlyOwner = () => new AppError("conflict", "A space needs an owner. Make someone else one first.");

/** Who is in a space. Everyone sees the names, and its owners invite, change and remove people. */
export const peopleRoutes = new Hono<SpaceEnv>()
  .get("/", async (c) => {
    const { people } = c.var.container;
    const { id, role } = c.var.space;
    const isOwner = role === "owner";
    const [members, invites] = await Promise.all([people.list(id), isOwner ? people.invites(id, new Date()) : []]);
    return c.json<People>({ members: isOwner ? members : members.map((member) => ({ ...member, email: null })), invites });
  })
  // Anyone can leave.
  .delete("/me", async (c) => {
    if (!(await c.var.container.people.remove(c.var.space.id, c.var.user.id))) throw onlyOwner();
    return c.body(null, 204);
  })
  .use(requireRole("owner"))
  .post("/invites", zValidator("json", inviteSchema), async (c) => {
    const input = c.req.valid("json");
    if (input.email) await checkEmailLimit(c.env.EMAIL_LIMIT, c.var.user.id);
    return c.json(await c.var.container.invitePerson.execute(c.var.user, c.var.space, input), 201);
  })
  .delete("/invites/:token", async (c) => {
    if (!(await c.var.container.people.deleteInvite(c.var.space.id, c.req.param("token")))) {
      throw new AppError("not_found", "This invite was already used or turned off.");
    }
    return c.body(null, 204);
  })
  .put("/:userId", zValidator("json", z.object({ role: z.enum(roles) })), async (c) => {
    if (!(await c.var.container.people.setRole(c.var.space.id, c.req.param("userId"), c.req.valid("json").role))) throw onlyOwner();
    return c.body(null, 204);
  })
  .delete("/:userId", async (c) => {
    if (!(await c.var.container.people.remove(c.var.space.id, c.req.param("userId")))) throw onlyOwner();
    return c.body(null, 204);
  });

/** For someone who opened an invite link. */
export const inviteRoutes = new Hono<AppEnv>()
  .get("/:token", async (c) => {
    const { spaceId: _, ...preview } = await c.var.container.joinSpace.preview(c.req.param("token"));
    return c.json(preview);
  })
  .post("/:token/join", async (c) => c.json(await c.var.container.joinSpace.execute(c.req.param("token"), c.var.user.id)));
