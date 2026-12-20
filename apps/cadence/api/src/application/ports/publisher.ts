import type { PostInput, Target } from "@cadence/shared";
import type { StoredMedia } from "./media-repository";

/** Everything a platform needs to post one post to one channel. */
export type PublishJob = {
  post: Pick<PostInput, "title" | "description" | "tags"> & { madeWithAi: boolean };
  target: Target & { containerId: string | null };
  /** The platform's own id for the channel. */
  account: string;
  accessToken: string;
  video: StoredMedia;
  thumbnail: StoredMedia | null;
};

/** Published, or still processing on the platform, to check again on the next run. */
export type Progress =
  | { status: "published"; externalId: string; url: string }
  | { status: "processing"; containerId: string };

/** Posts to one platform. Each platform is one adapter. */
export interface Publisher {
  start(job: PublishJob): Promise<Progress>;
  /** For a post still processing: publishes it once the platform is ready. */
  check(job: PublishJob): Promise<Progress>;
}

/**
 * Why posting did not work. `revoked`: the platform no longer accepts the channel's tokens.
 * `retry`: worth trying again, such as the platform being down. `failed`: it will not work as it is.
 */
export class PublishError extends Error {
  constructor(
    readonly kind: "revoked" | "retry" | "failed",
    message: string,
  ) {
    super(message);
  }
}
