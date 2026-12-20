import { type NewUpload, PART_BYTES } from "@cadence/shared";
import type { MediaRepository } from "./ports/media-repository";
import type { MediaStore } from "./ports/media-store";

/** Gets ready for a file, which the browser then sends in parts of `partBytes`. */
export class StartUpload {
  constructor(
    private media: MediaRepository,
    private store: MediaStore,
  ) {}

  async execute(spaceId: string, upload: NewUpload) {
    const id = crypto.randomUUID();
    const key = `${spaceId}/${id}`;
    const uploadId = await this.store.startUpload(key, upload.contentType);
    await this.media.create({ ...upload, id, spaceId, key, uploadId });
    return { id, partBytes: PART_BYTES };
  }
}
