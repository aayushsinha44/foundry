import type { Field, Level, Place, Skill } from "@scout/shared";
import { timestamp } from "@foundry/auth";
import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

/** Remote software jobs. One that is gone is closed, not deleted. `jobs_search` follows it, see the migrations. */
export const jobs = sqliteTable(
  "jobs",
  {
    id: integer().primaryKey(),
    boardId: integer().notNull(),
    /** The site's own id, which stays the same while the job is open. */
    externalId: text().notNull(),
    title: text().notNull(),
    company: text().notNull(),
    location: text().notNull(),
    url: text().notNull(),
    field: text().$type<Field>().notNull(),
    level: text().$type<Level>().notNull(),
    places: text({ mode: "json" }).$type<Place[]>().notNull(),
    skills: text({ mode: "json" }).$type<Skill[]>().notNull(),
    postedAt: timestamp().notNull(),
    firstSeenAt: timestamp().notNull(),
    closedAt: timestamp(),
  },
  (table) => [
    uniqueIndex("jobs_board_external").on(table.boardId, table.externalId),
    index("jobs_open").on(table.postedAt, table.id).where(sql`closed_at IS NULL`),
  ],
);
