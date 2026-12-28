import { and, eq, exists, ne, notExists, sql } from "drizzle-orm";
import type { Db } from "./db";
import { accounts, allowedEmails, users } from "./schema";

const GOOGLE = "google";

export class DrizzleAdminRepository {
  constructor(private db: Db) {}

  /**
   * Whether the person is in `allowed_emails` now, and signs in with Google alone. Anyone can make an account
   * with a password and someone else's address, so one that has a password is never an admin's.
   */
  async isAdmin(userId: string) {
    const has = (provider: ReturnType<typeof eq>) => this.db.select({ id: accounts.id }).from(accounts).where(and(eq(accounts.userId, users.id), provider));
    const [admin] = await this.db
      .select({ id: users.id })
      .from(users)
      // Typed by hand into the table, so spaces and capitals do not matter.
      .innerJoin(allowedEmails, eq(sql`lower(trim(${allowedEmails.email}))`, users.email))
      .where(and(eq(users.id, userId), eq(users.emailVerified, true), exists(has(eq(accounts.providerId, GOOGLE))), notExists(has(ne(accounts.providerId, GOOGLE)))))
      .limit(1);
    return admin !== undefined;
  }
}
