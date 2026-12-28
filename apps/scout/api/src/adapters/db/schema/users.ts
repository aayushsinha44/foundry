import { userColumns } from "@foundry/auth";
import { sqliteTable } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", userColumns);
