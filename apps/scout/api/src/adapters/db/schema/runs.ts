import { type Run, sites } from "@scout/shared";
import { timestamp } from "@foundry/auth";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** What each run did, for the admin pages. Old ones are deleted. */
export const runs = sqliteTable(
  "runs",
  {
    id: integer().primaryKey({ autoIncrement: true }),
    site: text({ enum: sites }).notNull(),
    trigger: text().$type<Run["trigger"]>().notNull(),
    startedAt: timestamp().notNull(),
    finishedAt: timestamp(),
    boards: integer().notNull().default(0),
    failed: integer().notNull().default(0),
    added: integer().notNull().default(0),
    closed: integer().notNull().default(0),
    error: text(),
  },
  (table) => [index("runs_site").on(table.site, table.id), index("runs_started").on(table.startedAt)],
);
