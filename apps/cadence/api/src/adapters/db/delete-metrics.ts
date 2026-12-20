import { inArray, type SQL } from "drizzle-orm";
import type { Db } from "./db";
import { postMetrics, postTargets } from "./schema";

/** Deletes the metrics of the post targets that match. Goes before deleting the targets, which it looks up. */
export const deleteMetrics = (db: Db, targets: SQL) =>
  db.delete(postMetrics).where(inArray(postMetrics.targetId, db.select({ id: postTargets.id }).from(postTargets).where(targets)));
