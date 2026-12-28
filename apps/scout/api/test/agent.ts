import { expect } from "vitest";
import { cookiesFrom, type createClient } from "./client";

type Client = Awaited<ReturnType<typeof createClient>>;
type As = (path: string, options?: { body?: object; cookie?: string }) => Promise<Response>;

const redirectUri = "http://localhost:4567/callback";
const form = { "Content-Type": "application/x-www-form-urlencoded" };

/** PKCE: a secret the agent keeps, and its hash, which it sends first. */
async function pkce() {
  const verifier = "agent-secret-that-is-at-least-forty-three-characters-long";
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return { verifier, challenge: Buffer.from(hash).toString("base64url") };
}

/**
 * Connects an agent as an MCP client would: it registers, the person allows it on the consent page, and
 * it trades the code for a token. Returns a function that calls a tool and reads its answer.
 */
export async function connectAgent({ request }: Client, as: As) {
  const registered = await request("/oauth/register", {
    body: { client_name: "Test agent", redirect_uris: [redirectUri], token_endpoint_auth_method: "none" },
  });
  expect(registered.status).toBe(201);
  const { client_id } = await registered.json<{ client_id: string }>();

  const { verifier, challenge } = await pkce();
  const query = new URLSearchParams({
    response_type: "code",
    client_id,
    redirect_uri: redirectUri,
    state: "agent-state",
    code_challenge: challenge,
    code_challenge_method: "S256",
  });
  const asked = await as(`/api/oauth/authorize?${query}`);
  expect(asked.status).toBe(200);
  const { handle } = await asked.json<{ handle: string }>();
  const allowed = await as("/api/oauth/authorize", { body: { handle, approve: true }, cookie: cookiesFrom(asked) });
  const back = new URL((await allowed.json<{ redirectTo: string }>()).redirectTo);
  expect(back.searchParams.get("state")).toBe("agent-state");

  const params = { grant_type: "authorization_code", code: back.searchParams.get("code")!, redirect_uri: redirectUri, client_id, code_verifier: verifier };
  const issued = await request("/oauth/token", { method: "POST", headers: form, body: new TextEncoder().encode(new URLSearchParams(params).toString()) });
  expect(issued.status).toBe(200);
  const { access_token } = await issued.json<{ access_token: string }>();

  let id = 0;
  return async <T = unknown>(name: string, args: object = {}) => {
    const response = await request("/mcp", {
      headers: { Authorization: `Bearer ${access_token}`, Accept: "application/json, text/event-stream", "MCP-Protocol-Version": "2025-06-18" },
      body: { jsonrpc: "2.0", id: ++id, method: "tools/call", params: { name, arguments: args } },
    });
    const text = await response.text();
    // A streamed answer is one `data:` line.
    const message = JSON.parse(text.startsWith("{") ? text : text.split("\n").find((line) => line.startsWith("data:"))!.slice(5));
    if (message.error) throw new Error(message.error.message);
    const [{ text: body }] = message.result.content;
    return { error: message.result.isError === true, body: (message.result.isError ? body : JSON.parse(body)) as T };
  };
}
