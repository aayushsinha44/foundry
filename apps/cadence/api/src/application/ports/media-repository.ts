import type { Media, NewUpload, VideoInfo } from "@cadence/shared";

export type StoredMedia = Media & { spaceId: string; key: string; uploadId: string | null };

export interface MediaRepository {
  create(media: NewUpload & { id: string; spaceId: string; key: string; uploadId: string }): Promise<void>;
  /** Only the space's own. */
  find(spaceId: string, id: string): Promise<StoredMedia | undefined>;
  list(spaceId: string): Promise<StoredMedia[]>;
  markReady(id: string, video?: VideoInfo): Promise<void>;
  /** Anyone's, for the scheduler and signed links, which have no user. */
  findById(id: string): Promise<StoredMedia | undefined>;
  delete(ids: string[]): Promise<void>;
}
