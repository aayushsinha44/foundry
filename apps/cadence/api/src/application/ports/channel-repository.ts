import type { Channel, PlatformId } from "@cadence/shared";
import type { LinkedAccount, Tokens } from "./channel-provider";

/** A channel with its tokens, still encrypted, and who owns it. For the scheduler only. */
export type ChannelWithTokens = Channel & Tokens & { spaceId: string; externalId: string; ownerEmail: string };

export interface ChannelRepository {
  list(spaceId: string): Promise<Channel[]>;
  /** Only the space's own, and linked. */
  findMany(spaceId: string, ids: string[]): Promise<Channel[]>;
  /** Links the account, or the same channel again if the user linked it before, with the posts that went out to it. Tokens are already encrypted. */
  save(spaceId: string, platform: PlatformId, account: LinkedAccount): Promise<Channel>;
  /**
   * Forgets the channel's tokens and takes it off every post that has not gone out. Its record stays, hidden,
   * while a post went out to it. False if it is not linked.
   */
  unlink(spaceId: string, id: string): Promise<boolean>;
  /** Undefined once unlinked. */
  withTokens(id: string): Promise<ChannelWithTokens | undefined>;
  /** Every linked channel, for the daily check. */
  allLinked(): Promise<string[]>;
  saveTokens(id: string, tokens: Pick<Tokens, "accessToken" | "expiresAt">): Promise<void>;
  /** Marks it revoked. True if it was linked until now, so the user is told once. */
  revoke(id: string): Promise<boolean>;
}
