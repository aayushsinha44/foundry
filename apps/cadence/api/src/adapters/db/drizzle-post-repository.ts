import { type IdleState, isUnfinished, type Post, type PostInput, type PostQuery, type Stage, type Target, type TargetState, UNSORTED } from "@cadence/shared";
import { and, desc, eq, exists, getTableColumns, gt, gte, inArray, isNotNull, isNull, lt, lte, ne, notExists, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import type { PostRepository } from "../../application/ports/post-repository";
import type { Db } from "./db";
import { deleteMetrics } from "./delete-metrics";
import { postMetrics, posts, postTargets } from "./schema";

/** Everything but the notes, which can be long and are read alone. */
const { notes: _, ...columns } = getTableColumns(posts);
type PostRow = Omit<typeof posts.$inferSelect, "notes">;

/** The order the channels were chosen in: SQLite keeps rows in the order they were added. */
const chosenOrder = sql`${postTargets}.rowid`;

/** A post's channels, each with its views when they were last read. */
const selectTargets = (db: Db) =>
  db
    .select({
      ...getTableColumns(postTargets),
      views: sql<number | null>`(
        select json_extract(${postMetrics.metrics}, '$.views') from ${postMetrics}
        where ${postMetrics.targetId} = ${postTargets}.id order by ${postMetrics.day} desc limit 1
      )`,
    })
    .from(postTargets);
type TargetRow = Awaited<ReturnType<typeof selectTargets>>[number];

const toPost = ({ spaceId, createdAt, updatedAt, publishAt, ...row }: PostRow, targets: TargetRow[]): Post => ({
  ...row,
  createdAt: createdAt.toISOString(),
  publishAt: publishAt?.toISOString() ?? null,
  targets: targets.map(
    ({ channelId, platform, settings, status, url, error, views }) => ({ channelId, platform, settings, status, url, error, views }) as TargetState,
  ),
});

export class DrizzlePostRepository implements PostRepository {
  constructor(private db: Db) {}

  async list(spaceId: string, { after, from, to, postedSince, stages, folder, size }: PostQuery & { size: number }) {
    const rows = await this.db
      .select(columns)
      .from(posts)
      .where(
        and(
          eq(posts.spaceId, spaceId),
          from ? gte(posts.publishAt, new Date(from)) : undefined,
          to ? lt(posts.publishAt, new Date(to)) : undefined,
          postedSince ? this.isOpenOrSince(new Date(postedSince)) : undefined,
          stages ? or(...stages.split(",").map((stage) => this.isIn(stage as Stage))) : ne(posts.state, "aside"),
          folder ? (folder === UNSORTED ? isNull(posts.folderId) : eq(posts.folderId, folder)) : undefined,
          after ? this.isAfter(spaceId, after) : undefined,
        ),
      )
      .orderBy(desc(posts.createdAt), desc(posts.id))
      .limit(size);

    // D1 takes 100 values in a statement, so the targets come a part at a time.
    const ids = rows.map(({ id }) => id);
    const parts = Array.from({ length: Math.ceil(ids.length / 90) }, (_, i) => ids.slice(i * 90, i * 90 + 90));
    const targets = (
      await Promise.all(parts.map((part) => selectTargets(this.db).where(inArray(postTargets.postId, part)).orderBy(chosenOrder)))
    ).flat();
    return rows.map((row) => toPost(row, targets.filter((target) => target.postId === row.id)));
  }

  /** Posts without a time, those still waiting or failed on a channel, and those that went out from `since` on. */
  private isOpenOrSince(since: Date) {
    return or(isNull(posts.publishAt), gte(posts.publishAt, since), exists(this.openTargets()));
  }

  /** The same rule as `stageOf` in the shared package, as a query. */
  private isIn(stage: Stage) {
    const now = new Date();
    if (stage === "draft" || stage === "ready" || stage === "aside") return and(isNull(posts.publishAt), eq(posts.state, stage));
    if (stage === "posted") return and(lte(posts.publishAt, now), notExists(this.openTargets()));
    return and(isNotNull(posts.publishAt), or(gt(posts.publishAt, now), exists(this.openTargets())));
  }

  /** The post's channels it is not out on yet. */
  private openTargets() {
    return this.db
      .select({ id: postTargets.id })
      .from(postTargets)
      .where(and(eq(postTargets.postId, posts.id), ne(postTargets.status, "published")));
  }

  /** Posts listed after the post `id`: newest first, then by id, as ids are random. Never an offset. */
  private isAfter(spaceId: string, id: string) {
    const last = alias(posts, "last");
    const position = this.db
      .select({ createdAt: last.createdAt, id: last.id })
      .from(last)
      .where(and(eq(last.spaceId, spaceId), eq(last.id, id)));
    return sql`(${posts.createdAt}, ${posts.id}) < ${position}`;
  }

  async find(spaceId: string, id: string) {
    const [[row], targets] = await Promise.all([
      this.db.select(columns).from(posts).where(this.isOwn(spaceId, id)),
      selectTargets(this.db).where(eq(postTargets.postId, id)).orderBy(chosenOrder),
    ]);
    return row && toPost(row, targets);
  }

  async save(spaceId: string, id: string, { targets: chosen, when, ...details }: PostInput, publishAt: Date | null) {
    const state = isUnfinished(when.type) ? (when.type as IdleState) : ("ready" as const);
    const post = { ...details, publishAt, state };
    const values = { id, spaceId, ...post };
    const status = publishAt ? ("scheduled" as const) : ("draft" as const);
    const targets = chosen.map((target: Target) => ({ id: crypto.randomUUID(), postId: id, ...target, status }));

    await this.db.batch([
      this.db.insert(posts).values(values).onConflictDoUpdate({ target: posts.id, set: { ...post, updatedAt: new Date() } }),
      this.db.delete(postTargets).where(eq(postTargets.postId, id)),
      ...targets.map((target) => this.db.insert(postTargets).values(target)),
    ]);
    return { targetIds: targets.map(({ id }) => id) };
  }

  async findNotes(spaceId: string, id: string) {
    const [row] = await this.db.select({ notes: posts.notes }).from(posts).where(this.isOwn(spaceId, id));
    return row?.notes;
  }

  async saveNotes(spaceId: string, id: string, notes: string) {
    const saved = await this.db.update(posts).set({ notes }).where(this.isOwn(spaceId, id)).returning({ id: posts.id });
    return saved.length > 0;
  }

  private isOwn(spaceId: string, id: string) {
    return and(eq(posts.spaceId, spaceId), eq(posts.id, id));
  }

  async usesMedia(spaceId: string, mediaId: string) {
    const [row] = await this.db
      .select({ id: posts.id })
      .from(posts)
      .where(and(eq(posts.spaceId, spaceId), or(eq(posts.videoId, mediaId), eq(posts.thumbnailId, mediaId))))
      .limit(1);
    return row !== undefined;
  }

  async retryFailed(id: string, now: Date) {
    const [retried] = await this.db.batch([
      this.db
        .update(postTargets)
        .set({ status: "scheduled", attempts: 0, error: null, containerId: null, updatedAt: now })
        .where(and(eq(postTargets.postId, id), eq(postTargets.status, "failed")))
        .returning({ id: postTargets.id }),
      this.db.update(posts).set({ publishAt: now, updatedAt: now }).where(eq(posts.id, id)),
    ]);
    return { targetIds: retried.map(({ id: targetId }) => targetId) };
  }

  async delete(id: string) {
    await this.db.batch([
      deleteMetrics(this.db, eq(postTargets.postId, id)),
      this.db.delete(postTargets).where(eq(postTargets.postId, id)),
      this.db.delete(posts).where(eq(posts.id, id)),
    ]);
  }
}
