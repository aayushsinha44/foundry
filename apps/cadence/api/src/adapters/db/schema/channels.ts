import { platformIds } from "@cadence/shared";
import { timestamp, timestamps } from "@foundry/auth";
import { index, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

/** An account the user linked on a platform. Tokens are encrypted with CADENCE_TOKEN_KEY. */
export const channels = sqliteTable(
  "channels",
  {
    id: text().primaryKey(),
    spaceId: text().notNull(),
    platform: text({ enum: platformIds }).notNull(),
    /** The platform's own id for the account. */
    externalId: text().notNull(),
    name: text().notNull(),
    handle: text(),
    avatarUrl: text(),
    accessToken: text().notNull(),
    refreshToken: text(),
    tokenExpiresAt: timestamp(),
    /** `revoked` once the platform refuses its tokens, until the user links it again. */
    status: text({ enum: ["linked", "revoked"] }).notNull().default("linked"),
    /** When the user unlinked it. Kept, without its tokens, for the posts that went out to it. */
    unlinkedAt: timestamp(),
    ...timestamps,
  },
  (table) => [
    index("channels_space_id").on(table.spaceId),
    uniqueIndex("channels_space_account").on(table.spaceId, table.platform, table.externalId),
  ],
);
