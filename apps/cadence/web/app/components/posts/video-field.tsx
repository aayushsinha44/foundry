import { type Media, videoTypes } from "@cadence/shared";
import { Alert, Button, FileField, VideoPlayer } from "@foundry/ui";
import { Clapperboard, X } from "lucide-react";
import type { RefObject } from "react";
import { readVideo } from "../../lib/media";
import { upload } from "../../lib/upload";
import type { useFile } from "../../lib/use-file";
import { UploadProgress } from "./upload-progress";

export type VideoFile = Pick<Media, "id" | "size" | "durationMs" | "width" | "height"> & { url: string };

type Props = { video: ReturnType<typeof useFile<VideoFile>>; videoRef: RefObject<HTMLVideoElement | null> };

const minutes = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.round((ms % 60_000) / 1000)).padStart(2, "0")}`;

/** The post's video: uploaded once, as soon as it is chosen, while the rest is filled in. */
export function VideoField({ video, videoRef }: Props) {
  const choose = (file: File) =>
    video.start(async (onProgress, spaceId) => {
      const contentType = file.type === "video/quicktime" ? "video/quicktime" : "video/mp4";
      const { url, ...info } = await readVideo(file);
      const id = await upload(spaceId, file, { kind: "video", contentType, size: file.size }, info, onProgress);
      return { id, url, size: file.size, ...info };
    });

  return (
    <div className="space-y-3">
      <input type="hidden" name="videoId" value={video.file?.id ?? ""} />
      {video.file && video.progress === null ? (
        <div className="space-y-2">
          <VideoPlayer src={video.file.url} width={video.file.width ?? 9} height={video.file.height ?? 16} videoRef={videoRef} />
          <div className="flex items-center justify-between gap-2 text-xs text-muted">
            <span className="tabular-nums">
              {video.file.width}×{video.file.height}, {minutes(video.file.durationMs ?? 0)},{" "}
              {(video.file.size / 1024 ** 2).toFixed(1)} MB
            </span>
            <Button type="button" variant="quiet" size="small" onClick={video.clear}>
              <X className="size-4" />
              Choose another
            </Button>
          </div>
        </div>
      ) : (
        <FileField
          label="Video"
          icon={<Clapperboard />}
          accept={videoTypes.join(",")}
          hint="An MP4 or MOV, up to 1 GB. It uploads while you fill in the rest."
          onFile={choose}
        />
      )}
      {video.progress !== null && <UploadProgress label="Uploading the video" ratio={video.progress} />}
      <Alert>{video.error}</Alert>
    </div>
  );
}
