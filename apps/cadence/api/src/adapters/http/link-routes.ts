import { type PlatformId, platformIds, platforms } from "@cadence/shared";
import { AppError } from "@foundry/api";
import { zValidator } from "@hono/zod-validator";
import { type Context, Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { z } from "zod";
import type { AppEnv } from "./app-env";

const platform = zValidator("param", z.object({ platform: z.enum(platformIds) }));

/** Proves that the user who comes back from the platform is the one who left from here, and says for which space. */
const STATE_COOKIE = "channel_state";

const redirectUriOf = (c: Context, platform: PlatformId) => `${new URL(c.req.url).origin}/api/channels/${platform}/callback`;

/** Only a space's owner links its channels. */
async function checkOwner(c: Context<AppEnv>, spaceId: string) {
  const space = await c.var.container.spaces.findFor(c.var.user.id, spaceId);
  if (space?.role !== "owner") throw new AppError("forbidden", "Only an owner of this space can link channels.");
}

/** Back to the space's channels, with a message that `FlashMessage` or the page shows. */
function backToChannels(c: Context, spaceId: string | undefined, result: { linked: string } | { error: string }) {
  const page = `${spaceId ? `/s/${spaceId}` : ""}/channels`;
  if ("error" in result) return c.redirect(`${page}?${new URLSearchParams({ error: result.error })}`);
  const text = `${result.linked} ${result.linked.includes(" and ") ? "are" : "is"} linked`;
  setCookie(c, "flash", JSON.stringify({ emoji: "🔗", text }), { path: "/", maxAge: 20 });
  return c.redirect(page);
}

/** Linking goes to the platform and comes back to the callback, whose address the platform's app lists, so it is the same for every space. */
export const linkRoutes = new Hono<AppEnv>()
  .get("/:platform/connect", platform, async (c) => {
    const { platform } = c.req.valid("param");
    const spaceId = c.req.query("space") ?? "";
    await checkOwner(c, spaceId);
    const state = crypto.randomUUID();
    const secure = new URL(c.req.url).protocol === "https:";
    setCookie(c, STATE_COOKIE, `${platform}.${state}.${spaceId}`, { path: "/api/channels", httpOnly: true, secure, sameSite: "Lax", maxAge: 600 });
    return c.redirect(await c.var.container.providers[platform].authorizeUrl(redirectUriOf(c, platform), state));
  })
  .get("/:platform/callback", platform, async (c) => {
    const { platform } = c.req.valid("param");
    const [leftFor, expected, spaceId] = getCookie(c, STATE_COOKIE)?.split(".") ?? [];
    deleteCookie(c, STATE_COOKIE, { path: "/api/channels" });
    const { code, state, error } = c.req.query();

    if (error) return backToChannels(c, spaceId, { error: `${platforms[platform].name} was not linked, as access was not allowed.` });
    if (!code || !state || !spaceId || leftFor !== platform || expected !== state) {
      return backToChannels(c, spaceId, { error: "Linking took too long or was started elsewhere. Please try again." });
    }
    try {
      await checkOwner(c, spaceId);
      const linked = await c.var.container.linkChannel.execute(spaceId, platform, code, redirectUriOf(c, platform));
      return backToChannels(c, spaceId, { linked: new Intl.ListFormat("en").format(linked.map(({ name }) => name)) });
    } catch (failure) {
      if (failure instanceof AppError) return backToChannels(c, spaceId, { error: failure.message });
      throw failure;
    }
  });
