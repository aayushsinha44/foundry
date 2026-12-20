import { idleStates } from "@cadence/shared";
import { timestamp, timestamps } from "@foundry/auth";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** One video with what is said about it, from an idea on: a draft may have neither video nor answers. Each platform it goes to is a row in `post_targets`. */
export const posts = sqliteTable(
  "posts",
  {
    id: text().primaryKey(),
    spaceId: text().notNull(),
    videoId: text(),
    thumbnailId: text(),
    title: text().notNull(),
    description: text().notNull(),
    tags: text({ mode: "json" }).$type<string[]>().notNull(),
    madeWithAi: integer({ mode: "boolean" }),
    /** When it goes out. Null until it has a time. */
    publishAt: timestamp(),
    /** How far it is while it has no time. `ready` once it has one. */
    state: text({ enum: idleStates }).notNull().default("ready"),
    /** The folder it is in, if any. */
    folderId: text(),
    /** The user's own, in Markdown. Never posted. */
    notes: text().notNull().default(""),
    ...timestamps,
  },
  (table) => [
    // In the order posts are listed, so that a page reads only its own rows.
    index("posts_space_created").on(table.spaceId, table.createdAt, table.id),
  ],
);
