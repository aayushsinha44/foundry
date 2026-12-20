import { roles } from "@cadence/shared";
import { timestamp, timestamps } from "@foundry/auth";
import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** A link into a space. Joining with it deletes it, so it works once. */
export const spaceInvites = sqliteTable(
  "space_invites",
  {
    token: text().primaryKey(),
    spaceId: text().notNull(),
    /** Who made it. */
    inviterId: text().notNull(),
    name: text().notNull(),
    role: text({ enum: roles }).notNull(),
    expiresAt: timestamp().notNull(),
    ...timestamps,
  },
  (table) => [index("space_invites_space_id").on(table.spaceId)],
);
