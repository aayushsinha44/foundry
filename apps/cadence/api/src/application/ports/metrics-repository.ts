import type { ChannelMetrics, PlatformId } from "@cadence/shared";
import type { Reading } from "./metrics-source";

/** A post that is out on one channel. `externalId` is the platform's id for it. `linked` is false once the channel was unlinked. */
export type PublishedTarget = { id: string; channelId: string; platform: PlatformId; externalId: string; linked: boolean };

export interface MetricsRepository {
  /** Where one of the space's posts is out. */
  publishedOn(spaceId: string, postId: string): Promise<PublishedTarget[]>;
  /** Saves the totals as that day's, in place of any read earlier that day. */
  save(targetId: string, reading: Reading, readAt: Date): Promise<void>;
  /** The post's totals on each channel it is out on, day by day, oldest first. */
  history(spaceId: string, postId: string): Promise<ChannelMetrics[]>;
}
