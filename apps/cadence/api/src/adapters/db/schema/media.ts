import { timestamps } from "@foundry/auth";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** A file in the bucket, under `key`. `uploadId` is set while its parts are still being sent. */
export const media = sqliteTable(
  "media",
  {
    id: text().primaryKey(),
    spaceId: text().notNull(),
    kind: text({ enum: ["video", "image"] }).notNull(),
    key: text().notNull().unique(),
    contentType: text().notNull(),
    size: integer().notNull(),
    status: text({ enum: ["uploading", "ready"] }).notNull(),
    uploadId: text(),
    durationMs: integer(),
    width: integer(),
    height: integer(),
    ...timestamps,
  },
  (table) => [index("media_space_id").on(table.spaceId)],
);
