import { type BoardState, sites } from "@scout/shared";
import { timestamp } from "@foundry/auth";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

/** Every company's job board, and when to read it next. */
export const boards = sqliteTable(
  "boards",
  {
    id: integer().primaryKey(),
    site: text({ enum: sites }).notNull(),
    slug: text().notNull(),
    state: text().$type<BoardState>().notNull().default("new"),
    jobs: integer().notNull().default(0),
    remoteJobs: integer().notNull().default(0),
    /** Times in a row it was gone or suddenly empty. Its jobs close on the second. */
    misses: integer().notNull().default(0),
    lastError: text(),
    checkedAt: timestamp(),
    nextCheckAt: timestamp().notNull(),
  },
  (table) => [uniqueIndex("boards_site_slug").on(table.site, table.slug), index("boards_due").on(table.site, table.nextCheckAt)],
);
