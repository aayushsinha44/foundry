import { Alert, Button, FileField, LabelText } from "@foundry/ui";
import { Camera, ImageIcon, X } from "lucide-react";
import type { RefObject } from "react";
import { frameOf, imageAsJpeg } from "../../lib/media";
import { upload } from "../../lib/upload";
import type { useFile } from "../../lib/use-file";
import { UploadProgress } from "./upload-progress";

type Props = {
  thumbnail: ReturnType<typeof useFile<{ id: string; url: string }>>;
  videoRef: RefObject<HTMLVideoElement | null>;
  /** Whether the video is there to take a frame from. */
  hasVideo: boolean;
};

/** The picture shown before the video plays: a frame of the video, or an image. Optional. */
export function ThumbnailField({ thumbnail, videoRef, hasVideo }: Props) {
  const send = (makeJpeg: () => Promise<Blob>) =>
    thumbnail.start(async (onProgress, spaceId) => {
      const jpeg = await makeJpeg();
      const id = await upload(spaceId, jpeg, { kind: "image", contentType: "image/jpeg", size: jpeg.size }, undefined, onProgress);
      return { id, url: URL.createObjectURL(jpeg) };
    });

  const useFrame = () => {
    const video = videoRef.current;
    if (video) send(() => frameOf(video));
  };

  return (
    <div className="space-y-3">
      <input type="hidden" name="thumbnailId" value={thumbnail.file?.id ?? ""} />
      <LabelText label="Thumbnail" icon={<ImageIcon />} />
      {thumbnail.file && (
        <div className="flex flex-wrap items-end gap-3">
          <img src={thumbnail.file.url} alt="The thumbnail" className="h-40 max-w-full rounded-lg border border-line object-cover" />
          <Button type="button" variant="quiet" size="small" onClick={thumbnail.clear}>
            <X className="size-4" />
            Remove
          </Button>
        </div>
      )}
      <Button type="button" variant="secondary" onClick={useFrame} disabled={!hasVideo}>
        <Camera className="size-4" />
        Use the frame the video shows
      </Button>
      <FileField
        label="Or upload an image"
        accept="image/jpeg,image/png,image/webp"
        hint="Optional. Without one, YouTube and Instagram pick a frame. Upright (9:16) suits both."
        onFile={(file) => send(() => imageAsJpeg(file))}
      />
      {thumbnail.progress !== null && <UploadProgress label="Uploading the thumbnail" ratio={thumbnail.progress} />}
      <Alert>{thumbnail.error}</Alert>
    </div>
  );
}
