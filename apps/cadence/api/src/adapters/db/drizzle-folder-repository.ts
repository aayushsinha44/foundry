import { and, asc, count, eq, exists, ne, sql } from "drizzle-orm";
import type { FolderRepository } from "../../application/ports/folder-repository";
import type { Db } from "./db";
import { folders, posts } from "./schema";

export class DrizzleFolderRepository implements FolderRepository {
  constructor(private db: Db) {}

  list(spaceId: string) {
    return this.db
      .select({ id: folders.id, name: folders.name, posts: count(posts.id) })
      .from(folders)
      .leftJoin(posts, and(eq(posts.folderId, folders.id), ne(posts.state, "aside")))
      .where(eq(folders.spaceId, spaceId))
      .groupBy(folders.id)
      .orderBy(asc(sql`lower(${folders.name})`));
  }

  async create(spaceId: string, id: string, name: string) {
    await this.db.insert(folders).values({ id, spaceId, name });
  }

  async rename(spaceId: string, id: string, name: string) {
    const renamed = await this.db.update(folders).set({ name, updatedAt: new Date() }).where(this.isOwn(spaceId, id)).returning({ id: folders.id });
    return renamed.length > 0;
  }

  async delete(spaceId: string, id: string) {
    const [, deleted] = await this.db.batch([
      this.db.update(posts).set({ folderId: null }).where(and(eq(posts.spaceId, spaceId), eq(posts.folderId, id))),
      this.db.delete(folders).where(this.isOwn(spaceId, id)).returning({ id: folders.id }),
    ]);
    return deleted.length > 0;
  }

  async place(spaceId: string, postId: string, folderId: string | null) {
    const folder = this.db.select({ id: folders.id }).from(folders).where(this.isOwn(spaceId, folderId ?? ""));
    const placed = await this.db
      .update(posts)
      .set({ folderId })
      .where(and(eq(posts.spaceId, spaceId), eq(posts.id, postId), folderId === null ? undefined : exists(folder)))
      .returning({ id: posts.id });
    return placed.length > 0;
  }

  private isOwn(spaceId: string, id: string) {
    return and(eq(folders.spaceId, spaceId), eq(folders.id, id));
  }
}
