import { z } from "zod";

const MB = 1024 * 1024;

/** Videos are sent in parts of this size, so each request stays well under the Worker's 100 MB. */
export const PART_BYTES = 20 * MB;

export const MAX_VIDEO_BYTES = 1024 * MB;

/** Instagram's limit for a Reel's cover. YouTube allows more. */
export const MAX_IMAGE_BYTES = 8 * MB;

/** What YouTube and Instagram both take. */
export const videoTypes = ["video/mp4", "video/quicktime"] as const;

/** Thumbnails are turned into JPEG in the browser, which is what Instagram takes for a cover. */
export const imageTypes = ["image/jpeg"] as const;

export const newUploadSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("video"),
    contentType: z.enum(videoTypes, "Use an MP4 or MOV video"),
    size: z.int().positive().max(MAX_VIDEO_BYTES, "Use a video of 1 GB or less"),
  }),
  z.object({
    kind: z.literal("image"),
    contentType: z.enum(imageTypes, "Use a JPEG image"),
    size: z.int().positive().max(MAX_IMAGE_BYTES, "Use an image of 8 MB or less"),
  }),
]);

/** What the browser measured, as the server cannot play the video. */
export const videoInfoSchema = z.object({
  durationMs: z.int().positive(),
  width: z.int().positive(),
  height: z.int().positive(),
});

export const finishUploadSchema = z.object({
  parts: z
    .array(z.object({ partNumber: z.int().min(1), etag: z.string().min(1) }))
    .min(1)
    .max(10_000),
  video: videoInfoSchema.optional(),
});

export type NewUpload = z.infer<typeof newUploadSchema>;
export type VideoInfo = z.infer<typeof videoInfoSchema>;
export type UploadedPart = z.infer<typeof finishUploadSchema>["parts"][number];

export type Media = {
  id: string;
  kind: NewUpload["kind"];
  contentType: string;
  size: number;
  status: "uploading" | "ready";
  durationMs: number | null;
  width: number | null;
  height: number | null;
};

/** Where the browser can load a file that was uploaded, for the people in its space. */
export const mediaUrl = (spaceId: string, id: string) => `/api/spaces/${spaceId}/media/${id}/file`;
