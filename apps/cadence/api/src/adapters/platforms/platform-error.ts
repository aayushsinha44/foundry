import { PublishError } from "../../application/ports/publisher";

type Body = {
  error?: string | { message?: string; code?: number; errors?: { reason?: string }[] };
  error_description?: string;
};

/** Meta's codes for too many requests, which it sends as a refusal. */
const META_LIMITS = [4, 17, 32, 613, 80002];

/** Turns a platform's refusal of `what` into a `PublishError`: revoked access, worth retrying, or failed for good. */
export async function platformError(response: Response, platform: string, what = "the post") {
  const text = await response.text();
  // Without its query, which can hold a token.
  console.error(platform, response.url.split("?")[0], response.status, text);
  const body = (() => {
    try {
      return JSON.parse(text) as Body;
    } catch {
      return {} as Body;
    }
  })();
  const error = typeof body.error === "object" ? body.error : undefined;
  const message = error?.message ?? body.error_description ?? (typeof body.error === "string" ? body.error : text.slice(0, 200));

  // Google says invalid_grant for a refresh token it no longer accepts, and Meta's code 190 is an invalid token.
  if (response.status === 401 || error?.code === 190 || body.error === "invalid_grant") {
    return new PublishError("revoked", `${platform} no longer lets Cadence post to this channel. Link it again on the Channels page.`);
  }
  // Only posting is tried again by itself.
  const again = what === "the post" ? "Cadence tries again" : "Try again";
  if (error?.errors?.some(({ reason }) => reason === "quotaExceeded")) {
    return new PublishError("retry", `${platform}'s daily limit is used up. ${again} later.`);
  }
  if (error?.code && META_LIMITS.includes(error.code)) {
    return new PublishError("retry", `${platform} had too many requests this hour. ${again} later.`);
  }
  if (response.status === 429 || response.status >= 500) {
    return new PublishError("retry", `${platform} did not answer (${message}). ${again}${what === "the post" ? "" : " later"}.`);
  }
  return new PublishError("failed", `${platform} refused ${what}: ${message}`);
}

/** The answer, or a `PublishError` saying why the platform refused. */
export async function answerOf<T>(response: Response, platform: string, what?: string): Promise<T> {
  if (!response.ok) throw await platformError(response, platform, what);
  return response.json<T>();
}
