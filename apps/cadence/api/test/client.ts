import { readdirSync, readFileSync } from "node:fs";
import { vi } from "vitest";
import { getPlatformProxy } from "wrangler";
import worker from "../src";
import type { PublishMessage } from "../src/application/ports/publish-queue";

const origin = "http://localhost";
const secret = (value: string) => ({ get: async () => value });

/** Calls the API against an empty, migrated database. Nothing is saved to disk. */
export async function createClient() {
  const sent: { to: string; subject: string; html: string; text: string }[] = [];
  /** What was sent to the publish queue, and when Cloudflare would deliver it. Tests deliver it themselves. */
  const queued: { body: PublishMessage; deliverAt: number }[] = [];
  const platform = await getPlatformProxy<Env>({ persist: false });
  const env = {
    ...platform.env,
    BETTER_AUTH_SECRET: secret("test-secret-that-is-32-characters-long"),
    GOOGLE_CLIENT_ID: secret("test-client-id"),
    GOOGLE_CLIENT_SECRET: secret("test-client-secret"),
    TOKEN_KEY: secret("test-token-key-that-is-long-enough"),
    YOUTUBE_CLIENT_ID: secret("test-youtube-client-id"),
    YOUTUBE_CLIENT_SECRET: secret("test-youtube-client-secret"),
    INSTAGRAM_APP_ID: secret("test-instagram-app-id"),
    INSTAGRAM_APP_SECRET: secret("test-instagram-app-secret"),
    EMAIL: { send: async (email: (typeof sent)[number]) => void sent.push(email) },
    PUBLISH: {
      send: async (body: PublishMessage, options?: { delaySeconds?: number }) =>
        void queued.push({ body, deliverAt: Date.now() + (options?.delaySeconds ?? 0) * 1000 }),
    },
  } as unknown as Env;

  for (const file of readdirSync("migrations").filter((name) => name.endsWith(".sql")).sort()) {
    const statements = readFileSync(`migrations/${file}`, "utf8").split("--> statement-breakpoint");
    await env.DB.batch(statements.map((statement) => env.DB.prepare(statement)));
  }

  let requests = 0;
  type Options = { method?: string; body?: object | Uint8Array; cookie?: string; headers?: Record<string, string> };

  /** As Cloudflare would call the Worker, through the MCP sign-in in front of the API. */
  const context = { waitUntil: () => undefined, passThroughOnException: () => undefined } as unknown as ExecutionContext;

  const request = (path: string, { method, body, cookie = "", headers }: Options = {}) =>
    worker.fetch(
      new Request(`${origin}${path}`, {
        method: method ?? (body ? "POST" : "GET"),
        headers: {
          "Content-Type": "application/json",
          Origin: origin,
          Cookie: cookie,
          // A new address each time, so tests do not hit the login rate limit.
          "CF-Connecting-IP": `10.0.0.${++requests % 250}`,
          ...headers,
        },
        body: body instanceof Uint8Array ? body : body && JSON.stringify(body),
      }),
      env,
      context,
    );

  /** Signs in with Google as this person, answering for Google, and returns the session's cookies. */
  const signInWithGoogle = async (person: { sub: string; name: string; email: string }) => {
    const body = { provider: "google", callbackURL: "/home", errorCallbackURL: "/sign-in" };
    const start = await request("/api/auth/sign-in/social", { body });
    const state = new URL((await start.json<{ url: string }>()).url).searchParams.get("state");

    const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
    const id_token = `${encode({ alg: "RS256" })}.${encode({ ...person, email_verified: true })}.x`;
    vi.stubGlobal("fetch", async () =>
      Response.json({ access_token: "token", id_token, token_type: "Bearer", expires_in: 3600 }),
    );
    try {
      return await request(`/api/auth/callback/google?code=code&state=${state}`, {
        cookie: cookiesFrom(start),
      });
    } finally {
      vi.unstubAllGlobals();
    }
  };

  /**
   * Creates a user with a password, and returns a function that makes requests as them. Posts, channels and files
   * are those of their first space, so `/api/posts` is `/api/spaces/<id>/posts`. Linking a channel is outside spaces.
   */
  const signUp = async (name: string) => {
    const body = { name, email: `${name.toLowerCase()}@example.com`, password: "correct-horse" };
    const session = cookiesFrom(await request("/api/auth/sign-up/email", { body }));
    const [space] = await (await request("/api/spaces", { cookie: session })).json<{ id: string }[]>();
    const inSpace = (path: string) =>
      /^\/api\/channels\/\w+\/(connect|callback)/.test(path) ? path : path.replace(/^\/api\/(posts|channels|media)/, `/api/spaces/${space!.id}/$1`);
    return Object.assign(
      (path: string, { cookie, ...options }: Options = {}) =>
        request(inSpace(path), { ...options, cookie: [session, cookie].filter(Boolean).join("; ") }),
      { space: space!.id },
    );
  };

  return { request, signUp, signInWithGoogle, sent, queued, env, db: env.DB, dispose: platform.dispose };
}

/** The cookies a browser would send back after this response. */
export const cookiesFrom = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
