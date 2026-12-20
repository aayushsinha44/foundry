import { finishUploadSchema, type PostInput, type PostWithVideo, postQuerySchema, newUploadSchema, targetSchema, type When, whenSchema } from "@cadence/shared";
import { AppError } from "@foundry/api";
import { answer, type McpUser } from "@foundry/mcp";
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { type Container, createContainer } from "../../container";

/** When a post goes out now, kept as it is: a draft stays one, a future time stays, and one due goes now. */
function whenOf({ publishAt }: PostWithVideo): When {
  if (!publishAt) return { type: "draft" };
  return new Date(publishAt) > new Date() ? { type: "schedule", at: publishAt } : { type: "now" };
}

/** A saved post as what saving takes, so a change can start from it. */
const inputOf = (post: PostWithVideo): PostInput => ({
  videoId: post.videoId,
  thumbnailId: post.thumbnailId,
  title: post.title,
  description: post.description,
  tags: post.tags,
  madeWithAi: post.madeWithAi,
  when: whenOf(post),
  targets: post.targets.map(({ channelId, platform, settings }) => ({ channelId, platform, settings }) as PostInput["targets"][number]),
});

const id = z.object({ id: z.string().describe("The post's id, from list_posts.") });

/** A video's length and size, as an agent tells them: the Worker cannot play the file. */
const videoSize = {
  durationSeconds: z.number().positive(),
  width: z.int().positive(),
  height: z.int().positive(),
};

/**
 * The post's files: those uploaded with start_upload and finish_upload, or those fetched from a public
 * address, which go through the same steps as an upload.
 */
async function filesOf(
  container: Container,
  userId: string,
  { videoId, videoUrl, video, thumbnailId, thumbnailUrl }: { videoId?: string; videoUrl?: string; video?: { durationSeconds: number; width: number; height: number }; thumbnailId?: string; thumbnailUrl?: string },
) {
  const { importMedia } = container;
  let uploaded = videoId;
  if (!uploaded && videoUrl) {
    if (!video) throw new AppError("invalid", "Give the video's length and size, as width, height and durationSeconds.");
    const info = { durationMs: Math.round(video.durationSeconds * 1000), width: video.width, height: video.height };
    uploaded = await importMedia.execute(userId, { url: videoUrl, kind: "video", video: info });
  }
  if (!uploaded) throw new AppError("invalid", "Give the video's id from finish_upload, or its public address in videoUrl.");

  let thumbnail = thumbnailId;
  if (!thumbnail && thumbnailUrl) thumbnail = await importMedia.execute(userId, { url: thumbnailUrl, kind: "image" });
  return { videoId: uploaded, thumbnailId: thumbnail ?? null };
}

const details = {
  title: z.string().describe("YouTube's title, up to 100 characters."),
  description: z.string().describe("YouTube's description, and Instagram's caption unless a channel has its own."),
  tags: z.array(z.string()).describe("YouTube's tags, and hashtags on Instagram."),
  madeWithAi: z.boolean().describe("Whether AI made or changed realistic people, places or events in it. Both platforms label it."),
  targets: z.array(targetSchema).describe("The channels it goes to, from list_channels, each with its platform's settings."),
};

const read = { readOnlyHint: true };

/** Saves a post and answers with it as it now is, so the agent sees its time and channels' status. */
async function save({ savePost, getPost }: Container, userId: string, id: string | undefined, input: PostInput) {
  const saved = await savePost.execute(userId, id, input);
  return getPost.execute(userId, saved.id);
}

/**
 * Cadence's tools for agents, acting as the user who allowed them in. They call the same use cases as
 * the app, so the same rules hold: only the user's own posts and channels, and no change once a post
 * has gone out.
 */
export function cadenceTools(server: McpServer, env: Env, { userId }: McpUser) {
  let made: Promise<Container> | undefined;
  const app = () => (made ??= createContainer(env, env.APP_URL));

  server.registerTool(
    "list_channels",
    { description: "The YouTube channels and Instagram accounts posts can go to, and whether each still works.", annotations: read },
    () => answer(async () => (await app()).channels.list(userId)),
  );

  server.registerTool(
    "list_posts",
    {
      description:
        "Posts, newest first, 30 a page (pass `after` as the last id for the next page), or every post going out between `from` and `to` (ISO times), as in the calendar, or with `postedSince` (ISO time) the board: every draft, waiting or failed post, and those posted since. `stages` keeps only some, such as `draft,scheduled`, out of draft, scheduled and posted. Each has its channels' status and live links.",
      inputSchema: postQuerySchema,
      annotations: read,
    },
    (query) => answer(async () => (await app()).listPosts.execute(userId, query)),
  );

  server.registerTool(
    "get_post",
    { description: "One post, with what it says, its channels' status, live links and latest views, and its video.", inputSchema: id, annotations: read },
    ({ id }) => answer(async () => (await app()).getPost.execute(userId, id)),
  );

  server.registerTool(
    "get_metrics",
    {
      description:
        "How a post does on each channel it is out on: views, watch time, likes, comments, shares and whatever else the platform gives, as totals since it went out, one entry per day, oldest first. `details` has what YouTube says beyond totals: activity each day, how much of the audience is still watching at each moment (`watched` can pass 1 when people replay), and views by traffic source, search, country, device and more. Times are in seconds and rates in percent. A metric left out was not given by the platform, and is not 0. Only days it was refreshed are there: call refresh_metrics for today's.",
      inputSchema: id,
      annotations: read,
    },
    ({ id }) => answer(async () => (await app()).getMetrics.execute(userId, id)),
  );

  server.registerTool(
    "refresh_metrics",
    {
      description: "Asks the platforms for a post's metrics now, saves them as today's, and answers as get_metrics does. Platforms themselves can be 2 to 3 days behind.",
      inputSchema: id,
      annotations: { idempotentHint: true },
    },
    ({ id }) =>
      answer(async () => {
        const container = await app();
        await container.refreshMetrics.execute(userId, id);
        return container.getMetrics.execute(userId, id);
      }),
  );

  server.registerTool(
    "start_upload",
    {
      description:
        "Starts sending a file: a video (MP4 or MOV, up to 1 GB) or a JPEG image (up to 8 MB). Returns the file's id and one address per part of 20 MB. Send each part with a PUT of its bytes, as application/octet-stream, to its address: the answer gives its partNumber and etag. Then call finish_upload. The addresses last 6 hours and need no sign-in.",
      inputSchema: z.object({
        kind: z.enum(["video", "image"]),
        contentType: z.string().describe("video/mp4 or video/quicktime for a video, image/jpeg for an image."),
        size: z.number().int().positive().describe("The file's size in bytes."),
      }),
    },
    (input) =>
      answer(async () => {
        const upload = newUploadSchema.safeParse(input);
        if (!upload.success) throw new AppError("invalid", upload.error.issues[0]!.message);

        const container = await app();
        const { id, partBytes } = await container.startUpload.execute(userId, upload.data);
        const parts = await Promise.all(
          Array.from({ length: Math.ceil(upload.data.size / partBytes) }, async (_, index) => ({
            partNumber: index + 1,
            url: await container.uploadLinks.sign(id, index + 1),
          })),
        );
        return { id, partBytes, parts };
      }),
  );

  server.registerTool(
    "finish_upload",
    {
      description:
        "Joins the parts of a file sent with start_upload, once every part is sent. Give each part's partNumber and etag, as the answers gave them. A video needs its length and size, as Cadence cannot play it.",
      inputSchema: z.object({
        id: z.string().describe("The file's id, from start_upload."),
        parts: finishUploadSchema.shape.parts,
        video: z.object(videoSize).optional(),
      }),
    },
    ({ id, parts, video }) =>
      answer(async () => {
        const container = await app();
        await container.finishUpload.execute(userId, id, {
          parts,
          video: video && { durationMs: Math.round(video.durationSeconds * 1000), width: video.width, height: video.height },
        });
        return { id };
      }),
  );

  server.registerTool(
    "create_post",
    {
      description:
        "Makes a post. Its video is a file from finish_upload (`videoId`), or a video at a public https address (`videoUrl`, MP4 or MOV, up to 1 GB), which Cadence downloads: then give its length and size. A thumbnail is a JPEG, as `thumbnailId` from start_upload or as `thumbnailUrl`. `when` is a draft, now, or a time in 5-minute steps.",
      inputSchema: z.object({
        videoId: z.string().optional(),
        videoUrl: z.string().url().optional(),
        video: z.object(videoSize).optional(),
        thumbnailId: z.string().optional(),
        thumbnailUrl: z.string().url().optional(),
        ...details,
        when: whenSchema,
      }),
    },
    ({ videoId, videoUrl, video, thumbnailId, thumbnailUrl, when, ...post }) =>
      answer(async () => {
        const container = await app();
        const files = await filesOf(container, userId, { videoId, videoUrl, video, thumbnailId, thumbnailUrl });
        return save(container, userId, undefined, { ...post, ...files, when });
      }),
  );

  server.registerTool(
    "update_post",
    {
      description: "Changes what a post says, or its channels and their settings, until it goes out. Anything left out stays.",
      inputSchema: id.extend(z.object(details).partial().shape),
      annotations: { idempotentHint: true },
    },
    ({ id, ...changes }) =>
      answer(async () => {
        const container = await app();
        return save(container, userId, id, { ...inputOf(await container.getPost.execute(userId, id)), ...changes });
      }),
  );

  server.registerTool(
    "reschedule_post",
    {
      description: "Moves a post to another time (in 5-minute steps), posts it now, or keeps it as a draft, until it goes out.",
      inputSchema: id.extend({ when: whenSchema }),
      annotations: { idempotentHint: true },
    },
    ({ id, when }) =>
      answer(async () => {
        const container = await app();
        return save(container, userId, id, { ...inputOf(await container.getPost.execute(userId, id)), when });
      }),
  );

  server.registerTool(
    "retry_post",
    { description: "Sends a post again, now, to the channels it failed on. The others stay as they are.", inputSchema: id },
    ({ id }) =>
      answer(async () => {
        const container = await app();
        await container.retryPost.execute(userId, id);
        return container.getPost.execute(userId, id);
      }),
  );

  server.registerTool(
    "delete_post",
    {
      description: "Deletes a post and its files from Cadence. A post already out stays on its platforms.",
      inputSchema: id,
      annotations: { destructiveHint: true },
    },
    ({ id }) => answer(async () => (await app()).deletePost.execute(userId, id)),
  );
}
