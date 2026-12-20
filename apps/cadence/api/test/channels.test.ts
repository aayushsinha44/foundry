import { afterAll, beforeAll, expect, test } from "vitest";
import { createClient } from "./client";
import { firstInstagram, instagramAnswers, link, linkBoth, secondInstagram, UPLOAD, youtubeAnswers } from "./link";
import { upload } from "./upload";

let client: Awaited<ReturnType<typeof createClient>>;
beforeAll(async () => void (client = await createClient()));
afterAll(() => client.dispose());

test("linking YouTube asks Google for lasting upload access, and comes back here", async () => {
  const asha = await client.signUp("Asha");
  const response = await asha(`/api/channels/youtube/connect?space=${asha.space}`);
  const google = new URL(response.headers.get("location")!);

  expect(google.origin + google.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
  expect(google.searchParams.get("scope")).toContain(UPLOAD);
  expect(google.searchParams.get("access_type")).toBe("offline");
  expect(google.searchParams.get("redirect_uri")).toBe("http://localhost/api/channels/youtube/callback");
  expect(response.headers.get("set-cookie")).toMatch(/channel_state=youtube\.[^;]+;.*HttpOnly/);
});

test("a linked YouTube channel is listed, without its tokens, which are stored encrypted", async () => {
  const asha = await client.signUp("Ravi");
  const response = await link(asha, "youtube", youtubeAnswers());

  expect(response.headers.get("location")).toBe(`/s/${asha.space}/channels`);
  expect(decodeURIComponent(response.headers.get("set-cookie") ?? "")).toContain("Asha Cooks is linked");
  expect(await (await asha("/api/channels")).json()).toEqual([
    { id: expect.any(String), platform: "youtube", name: "Asha Cooks", handle: "@ashacooks", avatarUrl: "https://yt.example/a.jpg", status: "linked" },
  ]);

  const row = await client.db.prepare("SELECT access_token, refresh_token FROM channels").first<Record<string, string>>();
  expect(row!.access_token).not.toContain("yt-access");
  expect(row!.refresh_token).not.toContain("yt-refresh");
});

test("linking the same channel again refreshes it, rather than adding another", async () => {
  const meera = await client.signUp("Meera");
  await link(meera, "youtube", youtubeAnswers({ id: "UC-meera", title: "Old name" }));
  await link(meera, "youtube", youtubeAnswers({ id: "UC-meera", title: "New name" }));

  expect(await (await meera("/api/channels")).json()).toMatchObject([{ name: "New name" }]);
});

test("linking Instagram signs in with Meta's Unified Login, using the app's configuration", async () => {
  const kiran = await client.signUp("Kiran");
  const meta = new URL((await kiran("/api/channels/instagram/connect")).headers.get("location")!);

  expect(meta.origin + meta.pathname).toBe("https://www.facebook.com/dialog/oauth");
  expect(meta.searchParams.get("config_id")).toBe("1085763097882211");
  expect(meta.searchParams.get("response_type")).toBe("code");
  expect(meta.searchParams.get("redirect_uri")).toBe("http://localhost/api/channels/instagram/callback");
});

test("every Instagram account the user shared is linked", async () => {
  const kiran = await client.signUp("Kiran2");
  const response = await link(kiran, "instagram", instagramAnswers([firstInstagram, secondInstagram]));

  expect(response.headers.get("location")).toBe(`/s/${kiran.space}/channels`);
  expect(decodeURIComponent(response.headers.get("set-cookie") ?? "")).toContain("Asha and asha.travels are linked");
  expect(await (await kiran("/api/channels")).json()).toMatchObject([
    { platform: "instagram", name: "Asha", handle: "@asha.cooks" },
    { platform: "instagram", name: "asha.travels", handle: "@asha.travels" },
  ]);
});

test("no Instagram account shared links nothing, and says what to do", async () => {
  const sam = await client.signUp("Sam");
  const response = await link(sam, "instagram", instagramAnswers([]));

  const error = new URL(response.headers.get("location")!, "http://x").searchParams.get("error");
  expect(error).toBe("No Instagram account was shared. Link again, and choose your Instagram professional account.");
  expect(await (await sam("/api/channels")).json()).toEqual([]);
});

test("nothing is linked when the state does not match, access was refused, or upload was unticked", async () => {
  const dev = await client.signUp("Dev");
  const forged = await link(dev, "youtube", youtubeAnswers(), { code: "code", state: "someone-elses" });
  const refused = await link(dev, "youtube", youtubeAnswers(), { error: "access_denied" });
  const noUpload = await link(dev, "youtube", youtubeAnswers(undefined, "https://www.googleapis.com/auth/youtube.readonly"));

  const errorOf = (response: Response) => new URL(response.headers.get("location")!, "http://x").searchParams.get("error");
  expect(errorOf(forged)).toBe("Linking took too long or was started elsewhere. Please try again.");
  expect(errorOf(refused)).toBe("YouTube was not linked, as access was not allowed.");
  expect(errorOf(noUpload)).toBe("Allow Cadence to upload videos, so that it can post for you.");
  expect(await (await dev("/api/channels")).json()).toEqual([]);
});

test("unlinking takes the channel off posts, and nobody else can unlink it", async () => {
  const lena = await client.signUp("Lena");
  const other = await client.signUp("Omar");
  const { youtube, instagram } = await linkBoth(lena);
  const post = {
    title: "Morning", description: "", tags: [], madeWithAi: false, when: { type: "draft" }, videoId: await upload(lena, "video"), thumbnailId: null,
    targets: [
      { channelId: youtube, platform: "youtube", settings: { privacy: "public", categoryId: "22", madeForKids: false, notifySubscribers: true, short: true } },
      { channelId: instagram, platform: "instagram", settings: { caption: "", shareToFeed: true } },
    ],
  };
  const { id } = await (await lena("/api/posts", { body: post })).json<{ id: string }>();

  expect((await other(`/api/channels/${youtube}`, { method: "DELETE" })).status).toBe(404);
  expect((await lena(`/api/channels/${youtube}`, { method: "DELETE" })).status).toBe(204);
  expect(await (await lena(`/api/posts/${id}`)).json()).toMatchObject({ targets: [{ channelId: instagram }] });
  // Nothing went out to it, so nothing of it is kept.
  expect(await client.db.prepare("SELECT count(*) AS n FROM channels WHERE id = ?").bind(youtube).first("n")).toBe(0);
});

test("a post that went out keeps its link and metrics when its channel is unlinked, and linking again brings the same channel back", async () => {
  const nina = await client.signUp("Nina");
  const { instagram } = await linkBoth(nina);
  const draft = async () => {
    const body = {
      title: "Evening", description: "", tags: [], madeWithAi: false, when: { type: "draft" }, videoId: await upload(nina, "video"), thumbnailId: null,
      targets: [{ channelId: instagram, platform: "instagram", settings: { caption: "", shareToFeed: true } }],
    };
    return (await (await nina("/api/posts", { body })).json<{ id: string }>()).id;
  };
  const [out, waiting] = [await draft(), await draft()];
  await client.db.prepare("UPDATE post_targets SET status = 'published', external_id = 'ig-1', url = 'https://ig.example/1' WHERE post_id = ?").bind(out).run();
  await client.db.prepare("INSERT INTO post_metrics (target_id, day, metrics, read_at) SELECT id, '2026-12-01', '{\"views\":7}', 0 FROM post_targets WHERE post_id = ?").bind(out).run();

  expect((await nina(`/api/channels/${instagram}`, { method: "DELETE" })).status).toBe(204);
  expect(await (await nina("/api/channels")).json()).toMatchObject([{ platform: "youtube" }]);
  const row = await client.db.prepare("SELECT access_token, refresh_token FROM channels WHERE id = ?").bind(instagram).first();
  expect(row).toEqual({ access_token: "", refresh_token: null });

  expect(await (await nina(`/api/posts/${out}`)).json()).toMatchObject({ targets: [{ url: "https://ig.example/1", views: 7 }] });
  expect(await (await nina(`/api/posts/${out}/metrics`)).json()).toMatchObject([{ channelId: instagram, days: [{ metrics: { views: 7 } }] }]);
  expect((await nina(`/api/posts/${out}/metrics`, { method: "POST" })).status).toBe(409);
  expect(await (await nina(`/api/posts/${waiting}`)).json()).toMatchObject({ targets: [] });
  // It is gone for anything new.
  expect((await nina(`/api/channels/${instagram}`, { method: "DELETE" })).status).toBe(404);

  await link(nina, "instagram", instagramAnswers());
  expect(await (await nina("/api/channels")).json()).toContainEqual(expect.objectContaining({ id: instagram, status: "linked" }));
});
