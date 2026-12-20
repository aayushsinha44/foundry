import { AppError } from "@foundry/api";
import type { MediaRepository } from "./ports/media-repository";
import type { MediaStore } from "./ports/media-store";
import type { SpaceRepository } from "./ports/space-repository";

/** R2 deletes this many files at once. */
const FILES_AT_ONCE = 1000;

/** Deletes a space with its channels, posts, notes, metrics and files. What was posted stays on its platforms. */
export class DeleteSpace {
  constructor(
    private spaces: SpaceRepository,
    private media: MediaRepository,
    private store: MediaStore,
  ) {}

  async execute(spaceId: string) {
    if (await this.spaces.isPosting(spaceId)) {
      throw new AppError("conflict", "A post is going out right now. Delete the space once it has finished.");
    }
    const files = await this.media.list(spaceId);
    for (const { key, uploadId } of files) {
      // One that cannot be stopped is gone already, and R2 clears the rest after a week.
      if (uploadId) await this.store.abortUpload(key, uploadId).catch(console.error);
    }
    const keys = files.filter(({ uploadId }) => !uploadId).map(({ key }) => key);
    for (let start = 0; start < keys.length; start += FILES_AT_ONCE) await this.store.delete(keys.slice(start, start + FILES_AT_ONCE));
    await this.spaces.delete(spaceId);
  }
}
