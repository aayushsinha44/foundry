import { and, asc, desc, eq, isNotNull, sql } from "drizzle-orm";
import type { MetricsRepository, PublishedTarget } from "../../application/ports/metrics-repository";
import type { Reading } from "../../application/ports/metrics-source";
import type { Db } from "./db";
import { channels, postMetrics, posts, postTargets } from "./schema";

const published = {
  id: postTargets.id,
  channelId: postTargets.channelId,
  platform: postTargets.platform,
  externalId: postTargets.externalId,
  linked: sql<boolean>`${channels.unlinkedAt} is null`.mapWith(Boolean),
};

const isPublished = and(eq(postTargets.status, "published"), isNotNull(postTargets.externalId));

export class DrizzleMetricsRepository implements MetricsRepository {
  constructor(private db: Db) {}

  async publishedOn(spaceId: string, postId: string) {
    const rows = await this.db
      .select(published)
      .from(postTargets)
      .innerJoin(posts, eq(posts.id, postTargets.postId))
      .innerJoin(channels, eq(channels.id, postTargets.channelId))
      .where(and(eq(posts.spaceId, spaceId), eq(posts.id, postId), isPublished));
    return rows as PublishedTarget[];
  }

  async save(targetId: string, { metrics, details, note }: Reading, readAt: Date) {
    const values = { metrics, details, note, readAt };
    await this.db
      .insert(postMetrics)
      .values({ targetId, day: readAt.toISOString().slice(0, 10), ...values })
      .onConflictDoUpdate({ target: [postMetrics.targetId, postMetrics.day], set: values });
  }

  async history(spaceId: string, postId: string) {
    const [targets, rows] = await Promise.all([
      this.publishedOn(spaceId, postId),
      this.db
        .select({ targetId: postMetrics.targetId, day: postMetrics.day, readAt: postMetrics.readAt, metrics: postMetrics.metrics, note: postMetrics.note })
        .from(postMetrics)
        .innerJoin(postTargets, eq(postTargets.id, postMetrics.targetId))
        .where(eq(postTargets.postId, postId))
        .orderBy(asc(postMetrics.day)),
    ]);
    return Promise.all(
      targets.map(async ({ id, channelId, platform }) => ({
        channelId,
        platform,
        days: rows.filter(({ targetId }) => targetId === id).map(({ targetId: _, readAt, ...day }) => ({ ...day, readAt: readAt.toISOString() })),
        details: await this.latestDetails(id),
      })),
    );
  }

  /** Read apart from the days, as they are large and only the latest are shown. */
  private async latestDetails(targetId: string) {
    const [row] = await this.db
      .select({ details: postMetrics.details })
      .from(postMetrics)
      .where(and(eq(postMetrics.targetId, targetId), isNotNull(postMetrics.details)))
      .orderBy(desc(postMetrics.day))
      .limit(1);
    return row?.details ?? null;
  }
}
