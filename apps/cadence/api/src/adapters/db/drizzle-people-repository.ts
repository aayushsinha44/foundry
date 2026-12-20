import type { Role } from "@cadence/shared";
import { and, asc, desc, eq, exists, gt, ne, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import type { PeopleRepository } from "../../application/ports/people-repository";
import type { Db } from "./db";
import { spaceInvites, spaceMembers, spaces, users } from "./schema";

export class DrizzlePeopleRepository implements PeopleRepository {
  constructor(private db: Db) {}

  list(spaceId: string) {
    return this.db
      .select({ userId: users.id, name: users.name, image: users.image, email: users.email, role: spaceMembers.role })
      .from(spaceMembers)
      .innerJoin(users, eq(users.id, spaceMembers.userId))
      .where(eq(spaceMembers.spaceId, spaceId))
      .orderBy(desc(sql`${spaceMembers.role} = 'owner'`), asc(spaceMembers.createdAt));
  }

  async setRole(spaceId: string, userId: string, role: Role) {
    const changed = await this.db
      .update(spaceMembers)
      .set({ role, updatedAt: new Date() })
      .where(and(this.isMember(spaceId, userId), role === "owner" ? undefined : this.leavesAnOwner(spaceId, userId)))
      .returning({ userId: spaceMembers.userId });
    return changed.length > 0;
  }

  async remove(spaceId: string, userId: string) {
    const removed = await this.db
      .delete(spaceMembers)
      .where(and(this.isMember(spaceId, userId), this.leavesAnOwner(spaceId, userId)))
      .returning({ userId: spaceMembers.userId });
    return removed.length > 0;
  }

  private isMember(spaceId: string, userId: string) {
    return and(eq(spaceMembers.spaceId, spaceId), eq(spaceMembers.userId, userId));
  }

  /** In the same statement as the change, so that two owners leaving at once cannot both go. */
  private leavesAnOwner(spaceId: string, userId: string) {
    const other = alias(spaceMembers, "other");
    const otherOwner = this.db
      .select({ userId: other.userId })
      .from(other)
      .where(and(eq(other.spaceId, spaceId), eq(other.role, "owner"), ne(other.userId, userId)));
    return or(ne(spaceMembers.role, "owner"), exists(otherOwner));
  }

  async invites(spaceId: string, now: Date) {
    const rows = await this.db
      .select({ token: spaceInvites.token, name: spaceInvites.name, role: spaceInvites.role, expiresAt: spaceInvites.expiresAt })
      .from(spaceInvites)
      .where(and(eq(spaceInvites.spaceId, spaceId), gt(spaceInvites.expiresAt, now)))
      .orderBy(desc(spaceInvites.createdAt));
    return rows.map((row) => ({ ...row, expiresAt: row.expiresAt.toISOString() }));
  }

  async addInvite(invite: Parameters<PeopleRepository["addInvite"]>[0]) {
    await this.db.insert(spaceInvites).values(invite);
  }

  async findInvite(token: string, now: Date) {
    const [row] = await this.db
      .select({ spaceId: spaces.id, spaceName: spaces.name, inviter: users.name, role: spaceInvites.role })
      .from(spaceInvites)
      .innerJoin(spaces, eq(spaces.id, spaceInvites.spaceId))
      .innerJoin(users, eq(users.id, spaceInvites.inviterId))
      .where(and(eq(spaceInvites.token, token), gt(spaceInvites.expiresAt, now)));
    return row;
  }

  async deleteInvite(spaceId: string, token: string) {
    const deleted = await this.db
      .delete(spaceInvites)
      .where(and(eq(spaceInvites.spaceId, spaceId), eq(spaceInvites.token, token)))
      .returning({ token: spaceInvites.token });
    return deleted.length > 0;
  }

  async join(token: string, userId: string, now: Date) {
    // Deleting it first means that only one of two people using it at once gets in.
    const [used] = await this.db
      .delete(spaceInvites)
      .where(and(eq(spaceInvites.token, token), gt(spaceInvites.expiresAt, now)))
      .returning({ spaceId: spaceInvites.spaceId, role: spaceInvites.role });
    if (!used) return false;
    await this.db.insert(spaceMembers).values({ ...used, userId }).onConflictDoNothing();
    return true;
  }
}
