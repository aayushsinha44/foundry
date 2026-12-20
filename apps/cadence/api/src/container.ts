import { platforms } from "@cadence/shared";
import { CloudflareEmailSender } from "@foundry/email";
import { createAuth } from "./adapters/auth/auth";
import { AesTokenCipher } from "./adapters/crypto/aes-token-cipher";
import { HmacMediaLinks } from "./adapters/crypto/hmac-media-links";
import { HmacUploadLinks } from "./adapters/crypto/hmac-upload-links";
import { createDb } from "./adapters/db/db";
import { DrizzleChannelRepository } from "./adapters/db/drizzle-channel-repository";
import { DrizzleFolderRepository } from "./adapters/db/drizzle-folder-repository";
import { DrizzleMediaRepository } from "./adapters/db/drizzle-media-repository";
import { DrizzleMetricsRepository } from "./adapters/db/drizzle-metrics-repository";
import { DrizzlePeopleRepository } from "./adapters/db/drizzle-people-repository";
import { DrizzlePostRepository } from "./adapters/db/drizzle-post-repository";
import { DrizzleSpaceRepository } from "./adapters/db/drizzle-space-repository";
import { DrizzleTargetRepository } from "./adapters/db/drizzle-target-repository";
import { channelRevokedEmail } from "./adapters/email/channel-revoked";
import { inviteEmail } from "./adapters/email/invite";
import { welcomeEmail } from "./adapters/email/welcome";
import { InstagramMetrics } from "./adapters/platforms/instagram-metrics";
import { InstagramProvider } from "./adapters/platforms/instagram-provider";
import { InstagramPublisher } from "./adapters/platforms/instagram-publisher";
import { YoutubeMetrics } from "./adapters/platforms/youtube-metrics";
import { YoutubeProvider } from "./adapters/platforms/youtube-provider";
import { YoutubePublisher } from "./adapters/platforms/youtube-publisher";
import { CloudflarePublishQueue } from "./adapters/queue/cloudflare-publish-queue";
import { R2MediaStore } from "./adapters/storage/r2-media-store";
import { AccessTokens } from "./application/access-tokens";
import { CheckChannels } from "./application/check-channels";
import { DeleteMedia } from "./application/delete-media";
import { DeletePost } from "./application/delete-post";
import { DeleteSpace } from "./application/delete-space";
import { FinishUpload } from "./application/finish-upload";
import { GetPost } from "./application/get-post";
import { ImportMedia } from "./application/import-media";
import { InvitePerson } from "./application/invite-person";
import { JoinSpace } from "./application/join-space";
import { LinkChannel } from "./application/link-channel";
import { ListPosts } from "./application/list-posts";
import { ListSpaces } from "./application/list-spaces";
import { EnqueueDue } from "./application/enqueue-due";
import { GetMetrics } from "./application/get-metrics";
import { PostNotes } from "./application/post-notes";
import { ManageFolders } from "./application/manage-folders";
import { PublishTarget } from "./application/publish-target";
import { RefreshMetrics } from "./application/refresh-metrics";
import { RetryPost } from "./application/retry-post";
import { SavePost } from "./application/save-post";
import { StartUpload } from "./application/start-upload";
import { UploadPart } from "./application/upload-part";

/** Builds everything a request, a cron run or a queue message needs. `origin` is the address the user sees. */
export async function createContainer(env: Env, origin: string) {
  const [secret, clientId, clientSecret] = await Promise.all([
    env.BETTER_AUTH_SECRET.get(),
    env.GOOGLE_CLIENT_ID.get(),
    env.GOOGLE_CLIENT_SECRET.get(),
  ]);
  const emails = new CloudflareEmailSender(env.EMAIL, env.EMAIL_FROM, "Cadence");
  const db = createDb(env.DB);
  const media = new DrizzleMediaRepository(db);
  const posts = new DrizzlePostRepository(db);
  const spaces = new DrizzleSpaceRepository(db);
  const people = new DrizzlePeopleRepository(db);
  const store = new R2MediaStore(env.MEDIA);
  const deleteMedia = new DeleteMedia(media, store, posts);
  const channels = new DrizzleChannelRepository(db);
  // Read only when needed, so that most requests do not wait for these secrets.
  const providers = {
    youtube: new YoutubeProvider({ clientId: () => env.YOUTUBE_CLIENT_ID.get(), clientSecret: () => env.YOUTUBE_CLIENT_SECRET.get() }),
    instagram: new InstagramProvider({
      appId: () => env.INSTAGRAM_APP_ID.get(),
      appSecret: () => env.INSTAGRAM_APP_SECRET.get(),
      configId: env.INSTAGRAM_CONFIG_ID,
    }),
  };

  const tokenKey = env.TOKEN_KEY.get();
  const cipher = new AesTokenCipher(tokenKey);
  const mediaLinks = new HmacMediaLinks(tokenKey, env.APP_URL);
  const uploadLinks = new HmacUploadLinks(tokenKey, env.APP_URL);
  const tokens = new AccessTokens(providers, channels, cipher, async (channel) => {
    const email = await channelRevokedEmail({ appUrl: env.APP_URL, spaceId: channel.spaceId, channel: channel.name, platform: platforms[channel.platform].name });
    await emails.send(channel.ownerEmail, email).catch(console.error);
  });
  const startUpload = new StartUpload(media, store);
  const uploadPart = new UploadPart(media, store);
  const finishUpload = new FinishUpload(media, store);
  const publishers = { youtube: new YoutubePublisher(store), instagram: new InstagramPublisher(mediaLinks) };
  const queue = new CloudflarePublishQueue(env.PUBLISH);
  const targets = new DrizzleTargetRepository(db);
  const metrics = new DrizzleMetricsRepository(db);
  const metricsSources = { youtube: new YoutubeMetrics(), instagram: new InstagramMetrics() };

  return {
    auth: createAuth({
      db,
      baseURL: origin,
      secret,
      google: { clientId, clientSecret },
      sessionDays: env.SESSION_DAYS,
      // Signing up must work even when the email does not.
      welcome: ({ name, email }, confirmUrl) =>
        welcomeEmail({ appUrl: origin, name, confirmUrl })
          .then((welcome) => emails.send(email, welcome))
          .catch(console.error),
    }),
    channels,
    providers,
    linkChannel: new LinkChannel(providers, channels, cipher),
    listPosts: new ListPosts(posts),
    mediaLinks,
    uploadLinks,
    publishTarget: new PublishTarget(targets, media, tokens, publishers, deleteMedia, queue),
    enqueueDue: new EnqueueDue(targets, queue),
    getMetrics: new GetMetrics(posts, metrics),
    refreshMetrics: new RefreshMetrics(metrics, tokens, metricsSources),
    checkChannels: new CheckChannels(channels, tokens),
    media,
    posts,
    store,
    deleteMedia,
    deletePost: new DeletePost(posts, media, deleteMedia),
    finishUpload,
    getPost: new GetPost(posts, media),
    importMedia: new ImportMedia(startUpload, uploadPart, finishUpload),
    manageFolders: new ManageFolders(new DrizzleFolderRepository(db)),
    postNotes: new PostNotes(posts),
    retryPost: new RetryPost(posts, media, queue),
    spaces,
    people,
    invitePerson: new InvitePerson(people, async (address, content) => emails.send(address, await inviteEmail({ appUrl: origin, ...content }))),
    joinSpace: new JoinSpace(people, spaces),
    listSpaces: new ListSpaces(spaces),
    deleteSpace: new DeleteSpace(spaces, media, store),
    savePost: new SavePost(posts, media, deleteMedia, channels, queue),
    startUpload,
    uploadPart,
  };
}

export type Container = Awaited<ReturnType<typeof createContainer>>;
