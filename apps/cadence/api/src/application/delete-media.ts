import { AppError } from "@foundry/api";
import type { MediaRepository, StoredMedia } from "./ports/media-repository";
import type { MediaStore } from "./ports/media-store";
import type { PostRepository } from "./ports/post-repository";

/** Throws away files, such as one that was replaced before the post was saved. */
export class DeleteMedia {
  constructor(
    private media: MediaRepository,
    private store: MediaStore,
    private posts: PostRepository,
  ) {}

  async execute(spaceId: string, id: string) {
    const found = await this.media.find(spaceId, id);
    if (!found) throw new AppError("not_found", "This file no longer exists.");
    if (await this.posts.usesMedia(spaceId, id)) throw new AppError("conflict", "A post uses this file.");
    await this.remove([found]);
  }

  /** For files already checked to be the space's. */
  async remove(files: StoredMedia[]) {
    await Promise.all(
      files.map(({ key, uploadId }) => (uploadId ? this.store.abortUpload(key, uploadId) : this.store.delete([key]))),
    );
    await this.media.delete(files.map(({ id }) => id));
  }
}
