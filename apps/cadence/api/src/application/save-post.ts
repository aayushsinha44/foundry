import { isLocked, isUnfinished, type PostInput, scheduleProblem, shortProblem, type Space, videoProblem } from "@cadence/shared";
import { AppError } from "@foundry/api";
import { checkMayWrite } from "./check-may-write";
import type { DeleteMedia } from "./delete-media";
import type { ChannelRepository } from "./ports/channel-repository";
import type { PublishQueue } from "./ports/publish-queue";
import { sendWhenDue } from "./send-when-due";
import type { MediaRepository } from "./ports/media-repository";
import type { PostRepository } from "./ports/post-repository";

/** Creates a post, or changes one. A video or thumbnail it no longer uses is thrown away. */
export class SavePost {
  constructor(
    private posts: PostRepository,
    private media: MediaRepository,
    private deleteMedia: DeleteMedia,
    private channels: ChannelRepository,
    private queue: PublishQueue,
  ) {}

  async execute({ id: spaceId, role }: Pick<Space, "id" | "role">, postId: string | undefined, input: PostInput) {
    const before = postId ? await this.posts.find(spaceId, postId) : undefined;
    if (postId && !before) throw new AppError("not_found", "This post no longer exists.");
    if (before && isLocked(before)) throw new AppError("conflict", "This post has started going out, so it can no longer change.");
    checkMayWrite(role, before);
    const publishAt = publishTimeOf(input.when);
    checkMayWrite(role, { publishAt: publishAt?.toISOString() ?? null });

    const video = input.videoId ? await this.readyFile(spaceId, input.videoId, "video") : undefined;
    if (input.thumbnailId) await this.readyFile(spaceId, input.thumbnailId, "image");

    const linked = await this.channels.findMany(spaceId, input.targets.map(({ channelId }) => channelId));
    for (const target of input.targets) {
      const channel = linked.find(({ id }) => id === target.channelId);
      if (channel?.platform !== target.platform) {
        throw new AppError("invalid", "A channel you chose is no longer linked. Choose the channels again.");
      }
      // A draft may still get another video.
      if (!video || isUnfinished(input.when.type)) continue;
      const problem = videoProblem(target.platform, video) ?? (target.platform === "youtube" && target.settings.short ? shortProblem(video) : undefined);
      if (problem) throw new AppError("invalid", problem);
    }

    const id = postId ?? crypto.randomUUID();
    const { targetIds } = await this.posts.save(spaceId, id, input, publishAt);
    // Now, or at its time: the queue delivers it then. One further ahead is sent by the cron when near.
    if (publishAt) await sendWhenDue(this.queue, targetIds, publishAt);

    const unused = [before?.videoId, before?.thumbnailId].filter(
      (fileId): fileId is string => !!fileId && fileId !== input.videoId && fileId !== input.thumbnailId,
    );
    const files = await Promise.all(unused.map((fileId) => this.media.find(spaceId, fileId)));
    await this.deleteMedia.remove(files.filter((file) => file !== undefined));

    return { id };
  }

  private async readyFile(spaceId: string, id: string, kind: "video" | "image") {
    const file = await this.media.find(spaceId, id);
    if (!file || file.kind !== kind) throw new AppError("invalid", `This ${kind} no longer exists. Please choose it again.`);
    if (file.status !== "ready") throw new AppError("invalid", `Wait until the ${kind} has finished uploading.`);
    return file;
  }
}

/** When the post goes out, or null while it has no time. */
function publishTimeOf(when: PostInput["when"]) {
  if (when.type === "now") return new Date();
  if (when.type !== "schedule") return null;
  const at = new Date(when.at);
  const problem = scheduleProblem(at);
  if (problem) throw new AppError("invalid", problem);
  return at;
}
