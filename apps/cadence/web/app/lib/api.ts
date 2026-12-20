import { data, redirect } from "react-router";

/** `leaving` lets a small request finish after the page is gone. Browsers allow 64 KB for those. */
type Options = { method?: string; body?: object; leaving?: boolean };

const MAX_LEAVING_BYTES = 60_000;

const fallback = "Something went wrong. Please try again.";

/** Calls the API, as whoever the browser's cookie says. Sends a POST when there is a body. */
export function callApi(path: string, { method, body, leaving = false }: Options = {}) {
  const json = body && JSON.stringify(body);
  return fetch(path, {
    method: method ?? (body ? "POST" : "GET"),
    headers: { "Content-Type": "application/json" },
    body: json,
    keepalive: leaving && new Blob([json ?? ""]).size < MAX_LEAVING_BYTES,
  });
}

export const messageFrom = async (response: Response) =>
  (await response.json<{ message?: string }>().catch(() => undefined))?.message ?? fallback;

/** Loads data for a page. A failure shows the error page, or the sign-in page if the session is over. */
export async function load<T>(path: string) {
  const response = await callApi(path);
  if (response.status === 401) throw redirect("/sign-in");
  if (!response.ok) throw data(await messageFrom(response), { status: response.status });
  return response.json<T>();
}

/** Makes a change and returns the answer, or a message to show next to the form. */
export async function change<T>(path: string, options: Options) {
  const response = await callApi(path, options);
  if (response.ok) return { data: (response.status === 204 ? undefined : await response.json<T>()) as T, error: undefined };
  return { data: undefined, error: await messageFrom(response) };
}
