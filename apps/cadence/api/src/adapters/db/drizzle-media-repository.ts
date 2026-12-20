import type { VideoInfo } from "@cadence/shared";
import { and, eq, inArray } from "drizzle-orm";
import type { MediaRepository, StoredMedia } from "../../application/ports/media-repository";
import type { Db } from "./db";
import { media } from "./schema";

export class DrizzleMediaRepository implements MediaRepository {
  constructor(private db: Db) {}

  async create(row: Parameters<MediaRepository["create"]>[0]) {
    await this.db.insert(media).values({ ...row, status: "uploading" });
  }

  async find(spaceId: string, id: string) {
    const [row] = await this.db.select().from(media).where(and(eq(media.spaceId, spaceId), eq(media.id, id)));
    return row && (row satisfies StoredMedia);
  }

  list(spaceId: string): Promise<StoredMedia[]> {
    return this.db.select().from(media).where(eq(media.spaceId, spaceId));
  }

  async findById(id: string) {
    const [row] = await this.db.select().from(media).where(eq(media.id, id));
    return row && (row satisfies StoredMedia);
  }

  async markReady(id: string, video?: VideoInfo) {
    await this.db.update(media).set({ status: "ready", uploadId: null, ...video }).where(eq(media.id, id));
  }

  async delete(ids: string[]) {
    if (ids.length > 0) await this.db.delete(media).where(inArray(media.id, ids));
  }
}
