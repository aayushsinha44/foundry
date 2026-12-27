import { createTestDatabase, nextMillisecond } from "@foundry/testing";
import { getPlatformProxy } from "wrangler";
import worker from "../src";

const origin = "http://localhost";
/** Counted for all files together, as they share the login rate limit. */
let requests = 0;
const secret = (value: string) => ({ get: async () => value });

/** Calls the API against an empty, migrated database. Nothing is saved to disk. */
export async function createClient() {
  const sent: { to: string; subject: string; html: string; text: string }[] = [];
  const send = async (email: (typeof sent)[number]) => void sent.push(email);
  const platform = await getPlatformProxy<Env>({ persist: false });
  const env = {
    ...platform.env,
    DB: createTestDatabase("migrations"),
    BETTER_AUTH_SECRET: secret("test-secret-that-is-32-characters-long"),
    GOOGLE_CLIENT_ID: secret("test-client-id"),
    GOOGLE_CLIENT_SECRET: secret("test-client-secret"),
    EMAIL: { send },
    EMAIL_LIMIT: { limit: async () => ({ success: true }) },
  } as unknown as Env;

  type Options = { method?: string; body?: object | Uint8Array; cookie?: string; headers?: Record<string, string> };

  // As Cloudflare would call the Worker, through the MCP sign-in in front of the API.
  const context = { waitUntil: () => undefined, passThroughOnException: () => undefined } as unknown as ExecutionContext;

  const request = (path: string, { method, body, cookie = "", headers }: Options = {}) => {
    nextMillisecond();
    return worker.fetch(
      new Request(`${origin}${path}`, {
        method: method ?? (body ? "POST" : "GET"),
        headers: {
          "Content-Type": "application/json",
          Origin: origin,
          Cookie: cookie,
          // A new address each time, so tests do not hit the login rate limit.
          "CF-Connecting-IP": `10.0.${++requests >> 8}.${requests & 255}`,
          ...headers,
        },
        body: body instanceof Uint8Array ? body : body && JSON.stringify(body),
      }),
      env,
      context,
    );
  };

  /** Creates a user and returns a function that makes requests as them. */
  const signUp = async (name: string) => {
    const body = { name, email: `${name.toLowerCase()}@example.com`, password: "correct-horse" };
    const session = cookiesFrom(await request("/api/auth/sign-up/email", { body }));
    // Keeps the session, and adds any cookie a request brings, such as the consent page's.
    return (path: string, { cookie, ...options }: Options = {}) =>
      request(path, { ...options, cookie: [session, cookie].filter(Boolean).join("; ") });
  };

  const restoreEmail = () => Object.assign(env.EMAIL, { send });

  return { request, signUp, env, sent, restoreEmail, db: env.DB, dispose: platform.dispose };
}

/** The cookies a browser would send back after this response. */
export const cookiesFrom = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
