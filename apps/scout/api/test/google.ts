import { vi } from "vitest";
import { cookiesFrom, type createClient } from "./client";

type Person = { name: string; email: string; email_verified?: boolean };
type Send = Awaited<ReturnType<typeof createClient>>["request"];

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");

/** Signs in as a browser would, with Google's answer for this person made up. */
export async function signInWithGoogle(send: Send, person: Person) {
  const id_token = `${encode({ alg: "RS256" })}.${encode({ sub: person.email, email_verified: true, ...person })}.x`;
  vi.stubGlobal("fetch", async () => Response.json({ access_token: "token", id_token, token_type: "Bearer", expires_in: 3600 }));
  const start = await send("/api/auth/sign-in/social", { body: { provider: "google", callbackURL: "/home" } });
  const state = new URL((await start.json<{ url: string }>()).url).searchParams.get("state");
  const back = await send(`/api/auth/callback/google?code=code&state=${encodeURIComponent(state!)}`, { cookie: cookiesFrom(start) });
  vi.unstubAllGlobals();
  return back;
}
