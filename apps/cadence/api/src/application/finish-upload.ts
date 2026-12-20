import type { UploadedPart, VideoInfo } from "@cadence/shared";
import { AppError } from "@foundry/api";
import { findUpload } from "./find-upload";
import type { MediaRepository } from "./ports/media-repository";
import type { MediaStore } from "./ports/media-store";

/** Joins the parts. A file that did not arrive whole is thrown away. */
export class FinishUpload {
  constructor(
    private media: MediaRepository,
    private store: MediaStore,
  ) {}

  async execute(spaceId: string, id: string, { parts, video }: { parts: UploadedPart[]; video?: VideoInfo }) {
    const upload = await findUpload(this.media, spaceId, id);
    if (upload.kind === "video" && !video) throw new AppError("invalid", "The video's length and size are missing.");

    const size = await this.store.finishUpload(upload.key, upload.uploadId, parts);
    if (size !== upload.size) {
      await Promise.all([this.store.delete([upload.key]), this.media.delete([id])]);
      throw new AppError("invalid", "The file did not arrive whole. Please choose it again.");
    }
    await this.media.markReady(id, upload.kind === "video" ? video : undefined);
  }
}
