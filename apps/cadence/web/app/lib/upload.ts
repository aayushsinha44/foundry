import type { NewUpload, UploadedPart, VideoInfo } from "@cadence/shared";
import { callApi, change, messageFrom } from "./api";
import { apiOf } from "./space";

type Progress = (ratio: number) => void;

/** Sends one part. XMLHttpRequest, unlike fetch, says how much has been sent so far. */
function sendPart(url: string, part: Blob, onProgress: Progress) {
  return new Promise<UploadedPart>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", url);
    request.upload.onprogress = (event) => onProgress(event.loaded);
    request.onload = () =>
      request.status === 200
        ? resolve(JSON.parse(request.responseText))
        : reject(new Error(JSON.parse(request.responseText || "{}").message ?? "The upload stopped."));
    request.onerror = () => reject(new Error("The upload stopped. Check your connection and try again."));
    request.send(part);
  });
}

/**
 * Uploads a file in parts, reporting progress from 0 to 1, and returns its id.
 * A video also needs what the browser measured about it.
 */
export async function upload(spaceId: string, file: Blob, upload: NewUpload, video: VideoInfo | undefined, onProgress: Progress) {
  const started = await change<{ id: string; partBytes: number }>(`${apiOf(spaceId)}/media`, { body: upload });
  if (!started.data) throw new Error(started.error);
  const { id, partBytes } = started.data;

  const parts: UploadedPart[] = [];
  for (let start = 0; start < file.size; start += partBytes) {
    const part = file.slice(start, start + partBytes);
    const partNumber = parts.length + 1;
    parts.push(await sendPart(`${apiOf(spaceId)}/media/${id}/parts/${partNumber}`, part, (sent) => onProgress((start + sent) / file.size)));
  }

  const finished = await callApi(`${apiOf(spaceId)}/media/${id}/finish`, { body: { parts, video } });
  if (!finished.ok) throw new Error(await messageFrom(finished));
  return id;
}

/** Throws away a file that was replaced before the post was saved. */
export const discard = (spaceId: string, id: string) => void callApi(`${apiOf(spaceId)}/media/${id}`, { method: "DELETE" });
