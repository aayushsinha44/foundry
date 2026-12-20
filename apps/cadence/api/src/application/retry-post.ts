import { AppError } from "@foundry/api";
import type { MediaRepository } from "./ports/media-repository";
import type { PostRepository } from "./ports/post-repository";
import type { PublishQueue } from "./ports/publish-queue";
import { sendWhenDue } from "./send-when-due";

/** Sends a post again, at once, to the channels it failed on. The others are left as they are. */
export class RetryPost {
  constructor(
    private posts: PostRepository,
    private media: MediaRepository,
    private queue: PublishQueue,
  ) {}

  async execute(spaceId: string, postId: string) {
    const post = await this.posts.find(spaceId, postId);
    if (!post) throw new AppError("not_found", "This post no longer exists.");
    if (!post.targets.some(({ status }) => status === "failed")) throw new AppError("conflict", "Nothing failed, so there is nothing to try again.");
    if (!post.videoId || !(await this.media.find(spaceId, post.videoId))) throw new AppError("conflict", "The video is no longer in storage. Make a new post with it.");
    const now = new Date();
    const { targetIds } = await this.posts.retryFailed(postId, now);
    await sendWhenDue(this.queue, targetIds, now, now);
  }
}
