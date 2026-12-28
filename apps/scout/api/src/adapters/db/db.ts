import { drizzle } from "drizzle-orm/d1";

export const createDb = (d1: D1Database) => drizzle(d1, { casing: "snake_case" });

export type Db = ReturnType<typeof createDb>;
