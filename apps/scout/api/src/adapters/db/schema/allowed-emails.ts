import { sqliteTable, text } from "drizzle-orm/sqlite-core";

/** Who can open the admin pages, see `isAdmin`. Only the owner changes it, by hand, in the Cloudflare dashboard. */
export const allowedEmails = sqliteTable("allowed_emails", { email: text().primaryKey() });
