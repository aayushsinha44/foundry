import type { PlatformId } from "@cadence/shared";
import { AppError } from "@foundry/api";
import type { AccessTokens } from "./access-tokens";
import type { MetricsRepository, PublishedTarget } from "./ports/metrics-repository";
import type { MetricsSource } from "./ports/metrics-source";
import { PublishError } from "./ports/publisher";

/** Asks the platforms how a post does, when the user asks, and saves it as today's. */
export class RefreshMetrics {
  constructor(
    private metrics: MetricsRepository,
    private tokens: AccessTokens,
    private sources: Record<PlatformId, MetricsSource>,
  ) {}

  /** Every linked channel is read even when one fails, and what failed is said after. */
  async execute(spaceId: string, postId: string, now = new Date()) {
    const published = await this.metrics.publishedOn(spaceId, postId);
    if (published.length === 0) throw new AppError("not_found", "This post is not out on any channel yet.");
    const targets = published.filter(({ linked }) => linked);
    if (targets.length === 0) throw new AppError("conflict", "This post's channels are unlinked. Link them again to read its metrics.");

    const results = await Promise.allSettled(targets.map((target) => this.read(target, now)));
    const failures = results.flatMap((result) => (result.status === "rejected" ? [result.reason] : []));
    const unexpected = failures.find((failure) => !(failure instanceof PublishError));
    if (unexpected) throw unexpected;
    if (failures.length > 0) throw new AppError("unavailable", failures.map(({ message }) => message).join(" "));
  }

  private async read({ id, channelId, platform, externalId }: PublishedTarget, now: Date) {
    try {
      const { accessToken } = await this.tokens.for(channelId);
      await this.metrics.save(id, await this.sources[platform].read(accessToken, externalId), now);
    } catch (failure) {
      if (failure instanceof PublishError && failure.kind === "revoked") await this.tokens.revoke(channelId);
      throw failure;
    }
  }
}
