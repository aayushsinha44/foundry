import { sites } from "@scout/shared";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** How each site is read, one row each. The migrations add them, and the admin pages change them. */
export const siteSettings = sqliteTable("site_settings", {
  site: text({ enum: sites }).primaryKey(),
  enabled: integer({ mode: "boolean" }).notNull().default(true),
  boardsPerRun: integer().notNull(),
  hiringHours: integer().notNull().default(6),
  quietHours: integer().notNull().default(24),
  missingHours: integer().notNull().default(168),
});
