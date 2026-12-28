import { eq, sql } from "drizzle-orm";
import type { Db } from "./db";
import { allowedEmails } from "./schema";

export class DrizzleAllowedEmailRepository {
  constructor(private db: Db) {}

  /** Typed by hand into the table, so spaces and capitals do not matter. */
  async has(email: string) {
    return (await this.db.$count(allowedEmails, eq(sql`lower(trim(${allowedEmails.email}))`, email.toLowerCase()))) > 0;
  }
}
