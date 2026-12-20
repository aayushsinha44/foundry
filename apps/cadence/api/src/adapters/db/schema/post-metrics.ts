import type { Details, Metrics } from "@cadence/shared";
import { timestamp } from "@foundry/auth";
import { primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** A post's totals on one channel, one row a day: reading them again that day replaces the row. */
export const postMetrics = sqliteTable(
  "post_metrics",
  {
    /** The post on one channel, in post_targets. */
    targetId: text().notNull(),
    /** The day in UTC, such as 2026-12-20. */
    day: text().notNull(),
    metrics: text({ mode: "json" }).$type<Metrics>().notNull(),
    /** Who watched, how they found it and where they stopped, on the platforms that say. */
    details: text({ mode: "json" }).$type<Details>(),
    /** Why some are missing, in words the user can act on. */
    note: text(),
    readAt: timestamp().notNull(),
  },
  (table) => [primaryKey({ columns: [table.targetId, table.day] })],
);
