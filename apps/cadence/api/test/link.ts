import { vi } from "vitest";
import { cookiesFrom, type createClient } from "./client";

export type As = Awaited<ReturnType<Awaited<ReturnType<typeof createClient>>["signUp"]>>;

type Answers = Record<string, object | ((url: string, init?: RequestInit) => Response)>;

/**
 * Answers the platform's calls whose address starts with a key, as the platform would. Other calls go
 * to the fake set up before it, and in the end to test/no-network.ts, which refuses them.
 */
export function fakePlatform(answers: Answers) {
  const before = globalThis.fetch;
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input);
    const answer = Object.entries(answers).find(([prefix]) => url.startsWith(prefix))?.[1];
    if (!answer) return before(input, init);
    return typeof answer === "function" ? answer(url, init) : Response.json(answer);
  });
}

/** Leaves for the platform, and comes back with a code, as the browser would. */
export async function link(as: As, platform: "youtube" | "instagram", answers: Answers, query?: Record<string, string>) {
  const start = await as(`/api/channels/${platform}/connect?space=${as.space}`);
  const state = new URL(start.headers.get("location")!).searchParams.get("state")!;
  fakePlatform(answers);
  try {
    const params = new URLSearchParams(query ?? { code: "code-from-platform", state });
    return await as(`/api/channels/${platform}/callback?${params}`, { cookie: cookiesFrom(start) });
  } finally {
    vi.unstubAllGlobals();
  }
}

export const UPLOAD = "https://www.googleapis.com/auth/youtube.upload";
const READ = "https://www.googleapis.com/auth/youtube.readonly";

export const youtubeAnswers = (channel = { id: "UC-asha", title: "Asha Cooks" }, scope = `${UPLOAD} ${READ}`): Answers => ({
  "https://oauth2.googleapis.com/token": { access_token: "yt-access", refresh_token: "yt-refresh", expires_in: 3600, scope },
  "https://www.googleapis.com/youtube/v3/channels": {
    items: [{ id: channel.id, snippet: { title: channel.title, customUrl: "@ashacooks", thumbnails: { default: { url: "https://yt.example/a.jpg" } } } }],
  },
});

export const firstInstagram = { id: "17841400000", username: "asha.cooks", name: "Asha" };
export const secondInstagram = { id: "17841400001", username: "asha.travels" };

/** Meta's answers: a system-user token, then the Instagram accounts the user shared with it. */
export const instagramAnswers = (accounts: object[] = [firstInstagram]): Answers => ({
  "https://graph.facebook.com/v27.0/oauth/access_token": { access_token: "system-user-token", token_type: "bearer" },
  "https://graph.facebook.com/v27.0/me/assigned_instagram_accounts": { data: accounts },
});

/** Links a YouTube channel and an Instagram account, and returns their ids. */
export async function linkBoth(as: As) {
  await link(as, "youtube", youtubeAnswers());
  await link(as, "instagram", instagramAnswers());
  const channels = await (await as("/api/channels")).json<{ id: string; platform: string }[]>();
  return {
    youtube: channels.find(({ platform }) => platform === "youtube")!.id,
    instagram: channels.find(({ platform }) => platform === "instagram")!.id,
  };
}
