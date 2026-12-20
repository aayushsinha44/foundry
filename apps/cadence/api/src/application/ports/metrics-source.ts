import type { Details, Metrics } from "@cadence/shared";

/** What a platform gave. `details` is null when it has none. `note` says, in words the user can act on, why something is missing. */
export type Reading = { metrics: Metrics; details: Details | null; note: string | null };

/** Reads how a post does on one platform. Each platform is one adapter. Throws a `PublishError` when it cannot. */
export interface MetricsSource {
  read(accessToken: string, externalId: string): Promise<Reading>;
}
