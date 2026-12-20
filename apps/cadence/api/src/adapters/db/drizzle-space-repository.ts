import type { Space } from "@cadence/shared";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import type { SpaceRepository } from "../../application/ports/space-repository";
import type { Db } from "./db";
import { deleteMetrics } from "./delete-metrics";
import { channels, folders, media, posts, postTargets, spaceInvites, spaceMembers, spaces, users } from "./schema";

export class DrizzleSpaceRepository implements SpaceRepository {
  constructor(private db: Db) {}

  private selectFor(userId: string, id?: string): Promise<Space[]> {
    return this.db
      .select({ id: spaces.id, name: spaces.name, role: spaceMembers.role })
      .from(spaceMembers)
      .innerJoin(spaces, eq(spaces.id, spaceMembers.spaceId))
      .where(and(eq(spaceMembers.userId, userId), id ? eq(spaces.id, id) : undefined))
      .orderBy(desc(sql`${spaces.id} = ${userId}`), asc(spaces.createdAt));
  }

  listFor(userId: string) {
    return this.selectFor(userId);
  }

  async findFor(userId: string, id: string) {
    return (await this.selectFor(userId, id))[0];
  }

  async create(id: string, name: string, userId: string) {
    await this.db.batch([
      this.db.insert(spaces).values({ id, name }).onConflictDoNothing(),
      this.db.insert(spaceMembers).values({ spaceId: id, userId, role: "owner" }).onConflictDoNothing(),
    ]);
  }

  async createFirst(userId: string) {
    const [user] = await this.db.select({ name: users.name }).from(users).where(eq(users.id, userId));
    await this.create(userId, `${user?.name.split(" ")[0] || "My"}'s space`, userId);
  }

  async rename(id: string, name: string) {
    await this.db.update(spaces).set({ name, updatedAt: new Date() }).where(eq(spaces.id, id));
  }

  async isPosting(id: string) {
    const [row] = await this.db
      .select({ id: postTargets.id })
      .from(postTargets)
      .where(and(inArray(postTargets.status, ["posting", "processing"]), this.isIn(id)))
      .limit(1);
    return row !== undefined;
  }

  async delete(id: string) {
    await this.db.batch([
      deleteMetrics(this.db, this.isIn(id)),
      this.db.delete(postTargets).where(this.isIn(id)),
      this.db.delete(posts).where(eq(posts.spaceId, id)),
      this.db.delete(folders).where(eq(folders.spaceId, id)),
      this.db.delete(media).where(eq(media.spaceId, id)),
      this.db.delete(channels).where(eq(channels.spaceId, id)),
      this.db.delete(spaceInvites).where(eq(spaceInvites.spaceId, id)),
      this.db.delete(spaceMembers).where(eq(spaceMembers.spaceId, id)),
      this.db.delete(spaces).where(eq(spaces.id, id)),
    ]);
  }

  /** Targets of the space's posts. */
  private isIn(id: string) {
    return inArray(postTargets.postId, this.db.select({ id: posts.id }).from(posts).where(eq(posts.spaceId, id)));
  }
}
