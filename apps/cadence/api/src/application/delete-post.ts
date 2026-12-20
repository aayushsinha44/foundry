import type { Space } from "@cadence/shared";
import { AppError } from "@foundry/api";
import { checkMayWrite } from "./check-may-write";
import type { DeleteMedia } from "./delete-media";
import type { MediaRepository } from "./ports/media-repository";
import type { PostRepository } from "./ports/post-repository";

/** Deletes a post with its video and thumbnail. */
export class DeletePost {
  constructor(
    private posts: PostRepository,
    private media: MediaRepository,
    private deleteMedia: DeleteMedia,
  ) {}

  async execute({ id: spaceId, role }: Pick<Space, "id" | "role">, postId: string) {
    const post = await this.posts.find(spaceId, postId);
    if (!post) throw new AppError("not_found", "This post no longer exists.");
    checkMayWrite(role, post);
    if (post.targets.some(({ status }) => status === "posting" || status === "processing")) {
      throw new AppError("conflict", "This post is going out right now. Delete it once it has finished.");
    }

    await this.posts.delete(postId);
    const ids = [post.videoId, post.thumbnailId].filter((id) => id !== null);
    const files = await Promise.all(ids.map((id) => this.media.find(spaceId, id)));
    await this.deleteMedia.remove(files.filter((file) => file !== undefined));
  }
}
