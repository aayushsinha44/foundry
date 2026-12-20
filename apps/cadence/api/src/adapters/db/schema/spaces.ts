import { roles } from "@cadence/shared";
import { timestamps } from "@foundry/auth";
import { index, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** Everything else belongs to a space. A person's first one has their user id, from when things belonged to users. */
export const spaces = sqliteTable("spaces", { id: text().primaryKey(), name: text().notNull(), ...timestamps });

export const spaceMembers = sqliteTable(
  "space_members",
  { spaceId: text().notNull(), userId: text().notNull(), role: text({ enum: roles }).notNull(), ...timestamps },
  (table) => [primaryKey({ columns: [table.spaceId, table.userId] }), index("space_members_user_id").on(table.userId)],
);
