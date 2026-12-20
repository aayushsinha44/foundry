import { timestamps } from "@foundry/auth";
import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** A group of a space's posts. A post names its folder in `folder_id`. */
export const folders = sqliteTable(
  "folders",
  { id: text().primaryKey(), spaceId: text().notNull(), name: text().notNull(), ...timestamps },
  (table) => [index("folders_space_id").on(table.spaceId)],
);
