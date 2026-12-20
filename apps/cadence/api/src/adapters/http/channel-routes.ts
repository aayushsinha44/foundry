import { type PlatformId, platformIds, platforms } from "@cadence/shared";
import { AppError } from "@foundry/api";
import { zValidator } from "@hono/zod-validator";
import { type Context, Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { z } from "zod";
import type { AppEnv } from "./app-env";

const platform = zValidator("param", z.object({ platform: z.enum(platformIds) }));

/** Proves that the user who comes back from the platform is the one who left from here. */
const STATE_COOKIE = "channel_state";

const redirectUriOf = (c: Context, platform: PlatformId) => `${new URL(c.req.url).origin}/api/channels/${platform}/callback`;

/** Back to the channels page, with a message that `FlashMessage` or the page shows. */
function backToChannels(c: Context, result: { linked: string } | { error: string }) {
  if ("error" in result) return c.redirect(`/channels?${new URLSearchParams({ error: result.error })}`);
  const text = `${result.linked} ${result.linked.includes(" and ") ? "are" : "is"} linked`;
  setCookie(c, "flash", JSON.stringify({ emoji: "🔗", text }), { path: "/", maxAge: 20 });
  return c.redirect("/channels");
}

/** Linking goes to the platform and comes back to the callback, which the platform's app lists. */
export const channelRoutes = new Hono<AppEnv>()
  .get("/", async (c) => c.json(await c.var.container.channels.list(c.var.user.id)))
  .get("/:platform/connect", platform, async (c) => {
    const { platform } = c.req.valid("param");
    const state = crypto.randomUUID();
    const secure = new URL(c.req.url).protocol === "https:";
    setCookie(c, STATE_COOKIE, `${platform}.${state}`, { path: "/api/channels", httpOnly: true, secure, sameSite: "Lax", maxAge: 600 });
    return c.redirect(await c.var.container.providers[platform].authorizeUrl(redirectUriOf(c, platform), state));
  })
  .get("/:platform/callback", platform, async (c) => {
    const { platform } = c.req.valid("param");
    const expected = getCookie(c, STATE_COOKIE);
    deleteCookie(c, STATE_COOKIE, { path: "/api/channels" });
    const { code, state, error } = c.req.query();

    if (error) return backToChannels(c, { error: `${platforms[platform].name} was not linked, as access was not allowed.` });
    if (!code || !state || expected !== `${platform}.${state}`) {
      return backToChannels(c, { error: "Linking took too long or was started elsewhere. Please try again." });
    }
    try {
      const linked = await c.var.container.linkChannel.execute(c.var.user.id, platform, code, redirectUriOf(c, platform));
      return backToChannels(c, { linked: new Intl.ListFormat("en").format(linked.map(({ name }) => name)) });
    } catch (failure) {
      if (failure instanceof AppError) return backToChannels(c, { error: failure.message });
      throw failure;
    }
  })
  .delete("/:id", async (c) => {
    if (!(await c.var.container.channels.unlink(c.var.user.id, c.req.param("id")))) {
      throw new AppError("not_found", "This channel is no longer linked.");
    }
    return c.body(null, 204);
  });
