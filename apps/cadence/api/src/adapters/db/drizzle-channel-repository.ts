import type { PlatformId, TargetStatus } from "@cadence/shared";
import { and, asc, eq, inArray, isNull, notExists, notInArray } from "drizzle-orm";
import type { LinkedAccount, Tokens } from "../../application/ports/channel-provider";
import type { ChannelRepository } from "../../application/ports/channel-repository";
import type { Db } from "./db";
import { channels, postTargets, spaceMembers, users } from "./schema";

/** What may leave the API: never the tokens. */
const visible = {
  id: channels.id,
  platform: channels.platform,
  name: channels.name,
  handle: channels.handle,
  avatarUrl: channels.avatarUrl,
  status: channels.status,
};

/** A post in one of these has reached the platform, or may have, so it stays when its channel is unlinked. */
const WENT_OUT: TargetStatus[] = ["posting", "processing", "published"];

export class DrizzleChannelRepository implements ChannelRepository {
  constructor(private db: Db) {}

  list(spaceId: string) {
    return this.db.select(visible).from(channels).where(and(eq(channels.spaceId, spaceId), isNull(channels.unlinkedAt))).orderBy(asc(channels.platform), asc(channels.name));
  }

  async findMany(spaceId: string, ids: string[]) {
    if (ids.length === 0) return [];
    return this.db.select(visible).from(channels).where(and(eq(channels.spaceId, spaceId), inArray(channels.id, ids), isNull(channels.unlinkedAt)));
  }

  async save(spaceId: string, platform: PlatformId, { externalId, expiresAt, ...account }: LinkedAccount) {
    // Linking again makes a revoked or unlinked channel work again, with its posts.
    const changes = { ...account, tokenExpiresAt: expiresAt, status: "linked" as const, unlinkedAt: null, updatedAt: new Date() };
    const [saved] = await this.db
      .insert(channels)
      .values({ id: crypto.randomUUID(), spaceId, platform, externalId, ...changes })
      .onConflictDoUpdate({ target: [channels.spaceId, channels.platform, channels.externalId], set: changes })
      .returning(visible);
    return saved!;
  }

  async withTokens(id: string) {
    const [row] = await this.db
      .select({
        ...visible,
        spaceId: channels.spaceId,
        externalId: channels.externalId,
        accessToken: channels.accessToken,
        refreshToken: channels.refreshToken,
        expiresAt: channels.tokenExpiresAt,
        ownerEmail: users.email,
      })
      .from(channels)
      .innerJoin(spaceMembers, and(eq(spaceMembers.spaceId, channels.spaceId), eq(spaceMembers.role, "owner")))
      .innerJoin(users, eq(users.id, spaceMembers.userId))
      .where(and(eq(channels.id, id), isNull(channels.unlinkedAt)));
    return row;
  }

  async allLinked() {
    const rows = await this.db.select({ id: channels.id }).from(channels).where(and(eq(channels.status, "linked"), isNull(channels.unlinkedAt)));
    return rows.map(({ id }) => id);
  }

  async saveTokens(id: string, { accessToken, expiresAt }: Pick<Tokens, "accessToken" | "expiresAt">) {
    // Not once unlinked, which may happen while a token is being renewed.
    await this.db
      .update(channels)
      .set({ accessToken, tokenExpiresAt: expiresAt, updatedAt: new Date() })
      .where(and(eq(channels.id, id), isNull(channels.unlinkedAt)));
  }

  async revoke(id: string) {
    const changed = await this.db
      .update(channels)
      .set({ status: "revoked", updatedAt: new Date() })
      .where(and(eq(channels.id, id), eq(channels.status, "linked")))
      .returning({ id: channels.id });
    return changed.length > 0;
  }

  async unlink(spaceId: string, id: string) {
    const [found] = await this.findMany(spaceId, [id]);
    if (!found) return false;
    await this.db.batch([
      this.db.delete(postTargets).where(and(eq(postTargets.channelId, id), notInArray(postTargets.status, WENT_OUT))),
      this.db.update(channels).set({ accessToken: "", refreshToken: null, tokenExpiresAt: null, unlinkedAt: new Date() }).where(eq(channels.id, id)),
      this.db.delete(channels).where(and(eq(channels.id, id), notExists(this.db.select({ id: postTargets.id }).from(postTargets).where(eq(postTargets.channelId, id))))),
    ]);
    return true;
  }
}
