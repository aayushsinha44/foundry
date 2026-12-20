import { PART_BYTES } from "@cadence/shared";
import { AppError } from "@foundry/api";
import { findUpload } from "./find-upload";
import type { MediaRepository } from "./ports/media-repository";
import type { MediaStore } from "./ports/media-store";

export class UploadPart {
  constructor(
    private media: MediaRepository,
    private store: MediaStore,
  ) {}

  async execute(spaceId: string, id: string, partNumber: number, body: ArrayBuffer) {
    const { key, uploadId } = await findUpload(this.media, spaceId, id);
    if (body.byteLength === 0 || body.byteLength > PART_BYTES) throw new AppError("invalid", "This part is the wrong size.");
    return this.store.uploadPart(key, uploadId, partNumber, body);
  }
}
