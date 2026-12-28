import { redirect } from "react-router";
import { callApi, change } from "./api";

export type User = { id: string; name: string; email: string; emailVerified: boolean };

/** The signed-in person, with what the app adds to them, or null. */
export async function getUser<T extends User = User>() {
  const response = await callApi("/api/me");
  if (response.status === 401) return null;
  if (!response.ok) throw new Response("Could not load your account", { status: 502 });
  return response.json() as Promise<T>;
}

/**
 * Where to go after signing in: the `next` page in the address, such as an agent's sign-in, or home.
 * Only a page of this app, so a link cannot send someone elsewhere.
 */
export function nextPage(url: string) {
  const next = new URL(url).searchParams.get("next");
  return next && /^\/(?![/\\])/.test(next) ? next : "/home";
}

/** The page to go to after, carried between signing in and signing up, such as an invite. */
export const keepNext = (params: URLSearchParams) => (params.has("next") ? `?${new URLSearchParams({ next: params.get("next")! })}` : "");

/** The sign-in page, coming back to `page` after. */
export const signInFor = (page: string) => `/sign-in?next=${encodeURIComponent(page)}`;

/** Runs an auth request. On success, goes to the page it names, or to `next`. */
export async function authenticate(path: string, body: object, next = "/home") {
  const { data, error } = await change<{ url?: string }>(`/api/auth/${path}`, { body });
  return data ? redirect(data.url ?? next) : { error };
}
