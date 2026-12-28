import { setTimeout as wait } from "node:timers/promises";

const TRIES = 4;

/** Fetches with retries when the server is busy. A missing page is an answer, so it is returned. */
export async function get(url: string, headers?: Record<string, string>) {
  for (let i = 1; ; i++) {
    try {
      const response = await fetch(url, { headers, signal: AbortSignal.timeout(30_000) });
      if (response.ok || response.status === 404) return response;
      throw new Error(`${url} answered ${response.status}`);
    } catch (error) {
      if (i === TRIES) throw error;
      await wait(1000 * 2 ** i);
    }
  }
}

export async function getJson<T>(url: string) {
  const response = await get(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.json() as Promise<T>;
}
