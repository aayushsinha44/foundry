import type { PlatformId } from "@cadence/shared";
import { and, asc, eq, inArray } from "drizzle-orm";
import type { LinkedAccount, Tokens } from "../../application/ports/channel-provider";
import type { ChannelRepository } from "../../application/ports/channel-repository";
import type { Db } from "./db";
import { deleteMetrics } from "./delete-metrics";
import { channels, postTargets, users } from "./schema";

/** What may leave the API: never the tokens. */
const visible = {
  id: channels.id,
  platform: channels.platform,
  name: channels.name,
  handle: channels.handle,
  avatarUrl: channels.avatarUrl,
  status: channels.status,
};

export class DrizzleChannelRepository implements ChannelRepository {
  constructor(private db: Db) {}

  list(userId: string) {
    return this.db.select(visible).from(channels).where(eq(channels.userId, userId)).orderBy(asc(channels.platform), asc(channels.name));
  }

  async findMany(userId: string, ids: string[]) {
    if (ids.length === 0) return [];
    return this.db.select(visible).from(channels).where(and(eq(channels.userId, userId), inArray(channels.id, ids)));
  }

  async save(userId: string, platform: PlatformId, { externalId, expiresAt, ...account }: LinkedAccount) {
    // Linking again makes a revoked channel work again.
    const changes = { ...account, tokenExpiresAt: expiresAt, status: "linked" as const, updatedAt: new Date() };
    const [saved] = await this.db
      .insert(channels)
      .values({ id: crypto.randomUUID(), userId, platform, externalId, ...changes })
      .onConflictDoUpdate({ target: [channels.userId, channels.platform, channels.externalId], set: changes })
      .returning(visible);
    return saved!;
  }

  async withTokens(id: string) {
    const [row] = await this.db
      .select({
        ...visible,
        userId: channels.userId,
        externalId: channels.externalId,
        accessToken: channels.accessToken,
        refreshToken: channels.refreshToken,
        expiresAt: channels.tokenExpiresAt,
        ownerEmail: users.email,
      })
      .from(channels)
      .innerJoin(users, eq(users.id, channels.userId))
      .where(eq(channels.id, id));
    return row;
  }

  async allLinked() {
    const rows = await this.db.select({ id: channels.id }).from(channels).where(eq(channels.status, "linked"));
    return rows.map(({ id }) => id);
  }

  async saveTokens(id: string, { accessToken, expiresAt }: Pick<Tokens, "accessToken" | "expiresAt">) {
    await this.db.update(channels).set({ accessToken, tokenExpiresAt: expiresAt, updatedAt: new Date() }).where(eq(channels.id, id));
  }

  async revoke(id: string) {
    const changed = await this.db
      .update(channels)
      .set({ status: "revoked", updatedAt: new Date() })
      .where(and(eq(channels.id, id), eq(channels.status, "linked")))
      .returning({ id: channels.id });
    return changed.length > 0;
  }

  async delete(userId: string, id: string) {
    const [found] = await this.findMany(userId, [id]);
    if (!found) return false;
    await this.db.batch([
      deleteMetrics(this.db, eq(postTargets.channelId, id)),
      this.db.delete(postTargets).where(eq(postTargets.channelId, id)),
      this.db.delete(channels).where(eq(channels.id, id)),
    ]);
    return true;
  }
}
