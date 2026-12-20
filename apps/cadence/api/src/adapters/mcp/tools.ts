import { finishUploadSchema, folderSchema, notesSchema, placeSchema, type PostInput, type PostWithVideo, postQuerySchema, postSchema, type Role, type Space, newUploadSchema, targetSchema, type When, whenSchema } from "@cadence/shared";
import { AppError } from "@foundry/api";
import { answer, type McpUser } from "@foundry/mcp";
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { type Container, createContainer } from "../../container";
import { checkRole } from "../http/require-space";

/** When a post goes out now, kept as it is: without a time it stays the draft or ready post it is, a future time stays, and one due goes now. */
function whenOf({ publishAt, state }: PostWithVideo): When {
  if (!publishAt) return { type: state };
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

/** Which space a tool works in. */
const inSpace = { space: z.string().optional().describe("The space's id, from list_spaces. Without it, the person's first one.") };

const id = z.object({ ...inSpace, id: z.string().describe("The post's id, from list_posts.") });

/** A video's length and size, as an agent tells them: the Worker cannot play the file. */
const videoSize = {
  durationSeconds: z.number().positive(),
  width: z.int().positive(),
  height: z.int().positive(),
};

/** A post's files, as an agent gives them. */
const files = {
  videoId: z.string().optional(),
  videoUrl: z.string().url().optional(),
  video: z.object(videoSize).optional(),
  thumbnailId: z.string().optional(),
  thumbnailUrl: z.string().url().optional(),
};

/**
 * The files given, if any: those uploaded with start_upload and finish_upload, or those fetched from a public
 * address, which go through the same steps as an upload.
 */
async function filesOf(
  container: Container,
  spaceId: string,
  { videoId, videoUrl, video, thumbnailId, thumbnailUrl }: z.infer<z.ZodObject<typeof files>>,
) {
  const { importMedia } = container;
  let uploaded = videoId;
  if (!uploaded && videoUrl) {
    if (!video) throw new AppError("invalid", "Give the video's length and size, as width, height and durationSeconds.");
    const info = { durationMs: Math.round(video.durationSeconds * 1000), width: video.width, height: video.height };
    uploaded = await importMedia.execute(spaceId, { url: videoUrl, kind: "video", video: info });
  }

  let thumbnail = thumbnailId;
  if (!thumbnail && thumbnailUrl) thumbnail = await importMedia.execute(spaceId, { url: thumbnailUrl, kind: "image" });
  return { ...(uploaded && { videoId: uploaded }), ...(thumbnail && { thumbnailId: thumbnail }) };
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
async function save({ savePost, getPost }: Container, space: Space, id: string | undefined, input: z.input<typeof postSchema>) {
  const post = postSchema.safeParse(input);
  if (!post.success) throw new AppError("invalid", post.error.issues[0]!.message);
  const saved = await savePost.execute(space, id, post.data);
  return getPost.execute(space.id, saved.id);
}

/**
 * Cadence's tools for agents, acting as the user who allowed them in. They call the same use cases as
 * the app, so the same rules hold: only the user's own posts and channels, and no change once a post
 * has gone out.
 */
export function cadenceTools(server: McpServer, env: Env, { userId }: McpUser) {
  let made: Promise<Container> | undefined;
  const app = () => (made ??= createContainer(env, env.APP_URL));

  /** Answers with what `work` does in the space, if the person is in it with the role it takes, or above. */
  const within = (space: string | undefined, least: Role, work: (container: Container, spaceId: string, found: Space) => Promise<unknown>) =>
    answer(async () => {
      const container = await app();
      const found = space ? await container.spaces.findFor(userId, space) : (await container.listSpaces.execute(userId))[0];
      if (!found) throw new AppError("not_found", "This space does not exist.");
      checkRole(found.role, least);
      return work(container, found.id, found);
    });

  server.registerTool(
    "list_spaces",
    { description: "The spaces the person is in, and their role in each: a viewer only looks, an editor writes drafts and ready posts, a publisher also schedules and posts, and an owner also manages the space. Channels and posts belong to a space, and the other tools take its id as `space`.", annotations: read },
    () => answer(async () => (await app()).listSpaces.execute(userId)),
  );

  server.registerTool(
    "list_channels",
    { description: "The YouTube channels and Instagram accounts posts can go to, and whether each still works.", inputSchema: z.object(inSpace), annotations: read },
    ({ space }) => within(space, "viewer", ({ channels }, spaceId) => channels.list(spaceId)),
  );

  server.registerTool(
    "list_posts",
    {
      description:
        "Posts, newest first, 30 a page (pass `after` as the last id for the next page), or every post going out between `from` and `to` (ISO times), as in the calendar, or with `postedSince` (ISO time) every post without a time, waiting or failed, and those posted since. `stages` keeps only some, such as `draft,ready`, out of draft (an idea, only its title is needed), ready (complete, without a time), scheduled, posted and aside (set aside, left out unless asked for). `folder` keeps one folder's, or with `unsorted` those in none. Each has its channels' status and live links.",
      inputSchema: postQuerySchema.extend(inSpace),
      annotations: read,
    },
    ({ space, ...query }) => within(space, "viewer", ({ listPosts }, spaceId) => listPosts.execute(spaceId, query)),
  );

  server.registerTool(
    "list_folders",
    { description: "The folders that group a space's posts, such as a series, with how many posts each has. A post in none is unsorted.", inputSchema: z.object(inSpace), annotations: read },
    ({ space }) => within(space, "viewer", ({ manageFolders }, spaceId) => manageFolders.list(spaceId)),
  );

  server.registerTool(
    "create_folder",
    { description: "Makes a folder to group posts in. move_to_folder then puts posts in it.", inputSchema: folderSchema.extend(inSpace) },
    ({ space, name }) =>
      within(space, "editor", async ({ manageFolders }, spaceId) => {
        // Trimmed and checked, as the app does.
        return manageFolders.create(spaceId, folderSchema.parse({ name }).name);
      }),
  );

  server.registerTool(
    "move_to_folder",
    {
      description: "Puts a post in a folder, from list_folders, or in none with null. Works after the post is out too.",
      inputSchema: id.extend(placeSchema.shape),
      annotations: { idempotentHint: true },
    },
    ({ space, id, folderId }) =>
      within(space, "editor", async ({ manageFolders, getPost }, spaceId) => {
        await manageFolders.place(spaceId, id, folderId);
        return getPost.execute(spaceId, id);
      }),
  );

  server.registerTool(
    "get_post",
    { description: "One post, with what it says, its channels' status, live links and latest views, and its video.", inputSchema: id, annotations: read },
    ({ space, id }) => within(space, "viewer", ({ getPost }, spaceId) => getPost.execute(spaceId, id)),
  );

  server.registerTool(
    "get_notes",
    { description: "A post's notes, in Markdown: the idea, a script, a checklist. Only people in the space see them, and they are never posted.", inputSchema: id, annotations: read },
    ({ space, id }) => within(space, "viewer", ({ postNotes }, spaceId) => postNotes.get(spaceId, id)),
  );

  server.registerTool(
    "write_notes",
    {
      description:
        "Replaces a post's notes, in Markdown, with headings, lists, checklists (`- [ ]`) and links. Read them with get_notes first, and keep what the person wrote unless asked not to. Works after the post is out too.",
      inputSchema: id.extend(notesSchema.shape),
      annotations: { idempotentHint: true },
    },
    ({ space, id, notes }) =>
      within(space, "editor", async ({ postNotes }, spaceId) => {
        await postNotes.save(spaceId, id, { notes });
        return postNotes.get(spaceId, id);
      }),
  );

  server.registerTool(
    "get_metrics",
    {
      description:
        "How a post does on each channel it is out on: views, watch time, likes, comments, shares and whatever else the platform gives, as totals since it went out, one entry per day, oldest first. `details` has what YouTube says beyond totals: activity each day, how much of the audience is still watching at each moment (`watched` can pass 1 when people replay), and views by traffic source, search, country, device and more. Times are in seconds and rates in percent. A metric left out was not given by the platform, and is not 0. Only days it was refreshed are there: call refresh_metrics for today's.",
      inputSchema: id,
      annotations: read,
    },
    ({ space, id }) => within(space, "viewer", ({ getMetrics }, spaceId) => getMetrics.execute(spaceId, id)),
  );

  server.registerTool(
    "refresh_metrics",
    {
      description: "Asks the platforms for a post's metrics now, saves them as today's, and answers as get_metrics does. Platforms themselves can be 2 to 3 days behind.",
      inputSchema: id,
      annotations: { idempotentHint: true },
    },
    ({ space, id }) =>
      within(space, "editor", async (container, spaceId) => {
        await container.refreshMetrics.execute(spaceId, id);
        return container.getMetrics.execute(spaceId, id);
      }),
  );

  server.registerTool(
    "start_upload",
    {
      description:
        "Starts sending a file: a video (MP4 or MOV, up to 1 GB) or a JPEG image (up to 8 MB). Returns the file's id and one address per part of 20 MB. Send each part with a PUT of its bytes, as application/octet-stream, to its address: the answer gives its partNumber and etag. Then call finish_upload. The addresses last 6 hours and need no sign-in.",
      inputSchema: z.object({
        ...inSpace,
        kind: z.enum(["video", "image"]),
        contentType: z.string().describe("video/mp4 or video/quicktime for a video, image/jpeg for an image."),
        size: z.number().int().positive().describe("The file's size in bytes."),
      }),
    },
    ({ space, ...input }) =>
      within(space, "editor", async (container, spaceId) => {
        const upload = newUploadSchema.safeParse(input);
        if (!upload.success) throw new AppError("invalid", upload.error.issues[0]!.message);

        const { id, partBytes } = await container.startUpload.execute(spaceId, upload.data);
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
        ...inSpace,
        id: z.string().describe("The file's id, from start_upload."),
        parts: finishUploadSchema.shape.parts,
        video: z.object(videoSize).optional(),
      }),
    },
    ({ space, id, parts, video }) =>
      within(space, "editor", async (container, spaceId) => {
        await container.finishUpload.execute(spaceId, id, {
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
        "Makes a post. A draft needs only a title, for an idea to finish later: write_notes then adds what it is about. One that is `ready`, goes out now or has a time needs everything: a video, an answer about AI, and a channel with its settings. Its video is a file from finish_upload (`videoId`), or a video at a public https address (`videoUrl`, MP4 or MOV, up to 1 GB), which Cadence downloads: then give its length and size. A thumbnail is a JPEG, as `thumbnailId` from start_upload or as `thumbnailUrl`. `when` is a draft, ready, aside (set aside), now, or a time in 5-minute steps.",
      inputSchema: z.object({
        ...inSpace,
        ...files,
        ...z.object(details).partial().shape,
        title: details.title,
        when: whenSchema,
      }),
    },
    ({ space, videoId, videoUrl, video, thumbnailId, thumbnailUrl, ...post }) =>
      within(space, "editor", async (container, spaceId, found) => {
        const given = await filesOf(container, spaceId, { videoId, videoUrl, video, thumbnailId, thumbnailUrl });
        return save(container, found, undefined, { ...post, ...given });
      }),
  );

  server.registerTool(
    "update_post",
    {
      description: "Changes what a post says, its files, or its channels and their settings, until it goes out. Files are given as in create_post. Anything left out stays.",
      inputSchema: id.extend({ ...files, ...z.object(details).partial().shape }),
      annotations: { idempotentHint: true },
    },
    ({ space, id, videoId, videoUrl, video, thumbnailId, thumbnailUrl, ...changes }) =>
      within(space, "editor", async (container, spaceId, found) => {
        const before = inputOf(await container.getPost.execute(spaceId, id));
        const given = await filesOf(container, spaceId, { videoId, videoUrl, video, thumbnailId, thumbnailUrl });
        return save(container, found, id, { ...before, ...changes, ...given });
      }),
  );

  server.registerTool(
    "reschedule_post",
    {
      description: "Moves a post to another time (in 5-minute steps), posts it now, or takes its time away: ready if it is complete, a draft, or aside to set it aside. Until it goes out.",
      inputSchema: id.extend({ when: whenSchema }),
      annotations: { idempotentHint: true },
    },
    ({ space, id, when }) =>
      within(space, "editor", async (container, spaceId, found) => {
        return save(container, found, id, { ...inputOf(await container.getPost.execute(spaceId, id)), when });
      }),
  );

  server.registerTool(
    "retry_post",
    { description: "Sends a post again, now, to the channels it failed on. The others stay as they are.", inputSchema: id },
    ({ space, id }) =>
      within(space, "publisher", async (container, spaceId) => {
        await container.retryPost.execute(spaceId, id);
        return container.getPost.execute(spaceId, id);
      }),
  );

  server.registerTool(
    "delete_post",
    {
      description: "Deletes a post and its files from Cadence. A post already out stays on its platforms.",
      inputSchema: id,
      annotations: { destructiveHint: true },
    },
    ({ space, id }) => within(space, "editor", ({ deletePost }, _, found) => deletePost.execute(found, id)),
  );
}
