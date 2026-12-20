import { type NewUpload, PART_BYTES, type UploadedPart, type VideoInfo } from "@cadence/shared";
import { AppError } from "@foundry/api";
import type { FinishUpload } from "./finish-upload";
import type { StartUpload } from "./start-upload";
import type { UploadPart } from "./upload-part";

type Source = { url: string; kind: NewUpload["kind"]; video?: VideoInfo };

/**
 * Brings a file in from a public address, for an agent, which cannot upload as a browser does. It goes
 * through the same steps as an upload, in parts, so its size and type are checked the same way. The
 * address must say the file's size, and the agent says a video's length and size, as the Worker cannot
 * play it.
 */
export class ImportMedia {
  constructor(
    private startUpload: StartUpload,
    private uploadPart: UploadPart,
    private finishUpload: FinishUpload,
  ) {}

  async execute(spaceId: string, { url, kind, video }: Source) {
    if (!/^https:\/\//.test(url)) throw new AppError("invalid", "Give the file's address, starting with https://.");
    const response = await fetch(url).catch(() => undefined);
    if (!response?.ok || !response.body) throw new AppError("invalid", `Could not download ${url}.`);

    const size = Number(response.headers.get("content-length"));
    if (!size) throw new AppError("invalid", "The file's address must say its size (Content-Length).");
    const contentType = (response.headers.get("content-type") ?? "").split(";")[0]!.trim();
    const { id } = await this.startUpload.execute(spaceId, { kind, contentType, size } as NewUpload);

    const parts: UploadedPart[] = [];
    const send = async (bytes: Uint8Array) => {
      parts.push(await this.uploadPart.execute(spaceId, id, parts.length + 1, bytes.buffer as ArrayBuffer));
    };
    // Chunks are kept until they make a part, and joined once, so no byte is copied twice.
    let chunks: Uint8Array[] = [];
    let length = 0;
    const flush = async (upTo: number) => {
      const part = new Uint8Array(upTo);
      let at = 0;
      const rest: Uint8Array[] = [];
      for (const chunk of chunks) {
        const take = Math.min(chunk.length, upTo - at);
        part.set(chunk.subarray(0, take), at);
        at += take;
        if (take < chunk.length) rest.push(chunk.subarray(take));
      }
      chunks = rest;
      length -= upTo;
      await send(part);
    };

    const reader = response.body.getReader();
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      chunks.push(chunk.value);
      length += chunk.value.length;
      while (length >= PART_BYTES) await flush(PART_BYTES);
    }
    if (length > 0 || parts.length === 0) await flush(length);

    await this.finishUpload.execute(spaceId, id, { parts, video });
    return id;
  }
}
