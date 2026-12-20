import { AppError } from "@foundry/api";
import type { ChannelProvider, Tokens } from "../../application/ports/channel-provider";
import { answerOf } from "./platform-error";
import { readJson } from "./read-json";

type Credentials = { clientId: () => Promise<string>; clientSecret: () => Promise<string> };

const UPLOAD = "https://www.googleapis.com/auth/youtube.upload";
const READ = "https://www.googleapis.com/auth/youtube.readonly";
/** Watch time, shares and the other metrics of YouTube Analytics. */
const ANALYTICS = "https://www.googleapis.com/auth/yt-analytics.readonly";

type Token = { access_token: string; refresh_token?: string; expires_in: number; scope: string };
type Channels = { items?: { id: string; snippet: { title: string; customUrl?: string; thumbnails?: { default?: { url: string } } } }[] };

/** Links a YouTube channel with Google's OAuth. `offline` access gives a refresh token for posting later. */
export class YoutubeProvider implements ChannelProvider {
  constructor(private credentials: Credentials) {}

  async authorizeUrl(redirectUri: string, state: string) {
    const params = new URLSearchParams({
      client_id: await this.credentials.clientId(),
      redirect_uri: redirectUri,
      response_type: "code",
      scope: `${UPLOAD} ${READ} ${ANALYTICS}`,
      access_type: "offline",
      // Asks every time, or Google gives no refresh token to an account that allowed Cadence before.
      prompt: "consent select_account",
      include_granted_scopes: "true",
      state,
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
  }

  /** Google's access tokens last an hour: a new one comes from the refresh token. */
  async renew({ accessToken, refreshToken, expiresAt }: Tokens, force = false) {
    const soon = Date.now() + 5 * 60 * 1000;
    if (!force && expiresAt && expiresAt.getTime() > soon) return { accessToken, expiresAt };

    const [clientId, clientSecret] = await Promise.all([this.credentials.clientId(), this.credentials.clientSecret()]);
    const body = new URLSearchParams({ client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken ?? "", grant_type: "refresh_token" });
    const token = await answerOf<Token>(await fetch("https://oauth2.googleapis.com/token", { method: "POST", body }), "YouTube");
    return { accessToken: token.access_token, expiresAt: new Date(Date.now() + token.expires_in * 1000) };
  }

  async link(code: string, redirectUri: string) {
    const [clientId, clientSecret] = await Promise.all([this.credentials.clientId(), this.credentials.clientSecret()]);
    const body = new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: "authorization_code" });
    const token = await readJson<Token>(
      await fetch("https://oauth2.googleapis.com/token", { method: "POST", body }),
      "Google did not accept the sign-in. Please try again.",
    );

    // Google lets people untick what they allow.
    if (!token.scope.split(" ").includes(UPLOAD)) throw new AppError("invalid", "Allow Cadence to upload videos, so that it can post for you.");
    if (!token.refresh_token) {
      throw new AppError("invalid", "Google did not give lasting access. Remove Cadence in your Google account's connections, then link again.");
    }

    const { items } = await readJson<Channels>(
      await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", {
        headers: { Authorization: `Bearer ${token.access_token}` },
      }),
      "YouTube did not answer. Please try again.",
    );
    const channel = items?.[0];
    if (!channel) throw new AppError("invalid", "This Google account has no YouTube channel. Create one in YouTube, then link again.");

    return [
      {
        externalId: channel.id,
      name: channel.snippet.title,
      handle: channel.snippet.customUrl ?? null,
      avatarUrl: channel.snippet.thumbnails?.default?.url ?? null,
      accessToken: token.access_token,
      refreshToken: token.refresh_token,
      expiresAt: new Date(Date.now() + token.expires_in * 1000),
      },
    ];
  }
}
