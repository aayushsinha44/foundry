import type { PostWithVideo } from "@cadence/shared";
import { AppError } from "@foundry/api";
import type { MediaRepository } from "./ports/media-repository";
import type { PostRepository } from "./ports/post-repository";

/** One of the space's posts, with its video, which is gone once the post is out on every channel. */
export class GetPost {
  constructor(
    private posts: PostRepository,
    private media: MediaRepository,
  ) {}

  async execute(spaceId: string, id: string): Promise<PostWithVideo> {
    const post = await this.posts.find(spaceId, id);
    if (!post) throw new AppError("not_found", "This post no longer exists.");
    const file = post.videoId ? await this.media.find(spaceId, post.videoId) : undefined;
    const video = file ? (({ spaceId: _, key, uploadId, ...rest }) => rest)(file) : null;
    return { ...post, video };
  }
}
