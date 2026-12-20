import type { Metrics } from "@cadence/shared";

/** What a platform gave. `note` says, in words the user can act on, why some metrics are missing. */
export type Reading = { metrics: Metrics; note: string | null };

/** Reads how a post does on one platform. Each platform is one adapter. Throws a `PublishError` when it cannot. */
export interface MetricsSource {
  read(accessToken: string, externalId: string): Promise<Reading>;
}
