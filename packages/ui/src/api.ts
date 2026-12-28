/** How an app's pages call its own API, and sign people in, see `auth.ts`. */
import { data, redirect } from "react-router";

type Options = { method?: string; body?: object };

const fallback = "Something went wrong. Please try again.";

/** Calls the API, as whoever the browser's cookie says. Sends a POST when there is a body. */
export function callApi(path: string, { method, body }: Options = {}) {
  return fetch(path, {
    method: method ?? (body ? "POST" : "GET"),
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
}

export const messageFrom = async (response: Response) =>
  ((await response.json().catch(() => undefined)) as { message?: string } | undefined)?.message ?? fallback;

/** Loads data for a page. A failure shows the error page, or the sign-in page if the session is over. */
export async function load<T>(path: string, signIn = "/sign-in") {
  const response = await callApi(path);
  if (response.status === 401) throw redirect(signIn);
  if (!response.ok) throw data(await messageFrom(response), { status: response.status });
  return response.json() as Promise<T>;
}

/** Makes a change and returns the answer, or a message to show next to the form. */
export async function change<T>(path: string, options: Options) {
  const response = await callApi(path, options);
  if (response.ok) return { data: (response.status === 204 ? undefined : await response.json()) as T, error: undefined };
  return { data: undefined, error: await messageFrom(response) };
}
