import type { Invite, InvitePreview, Member, Role } from "@cadence/shared";

/** Who is in a space, and the links that let others in. */
export interface PeopleRepository {
  /** Owners first, then by when they joined. */
  list(spaceId: string): Promise<(Member & { email: string })[]>;
  /** False if they are not in the space, or are its only owner and would stop being one. */
  setRole(spaceId: string, userId: string, role: Role): Promise<boolean>;
  /** False if they are not in the space, or are its only owner. */
  remove(spaceId: string, userId: string): Promise<boolean>;
  /** Those that still work, newest first. */
  invites(spaceId: string, now: Date): Promise<Invite[]>;
  addInvite(invite: { token: string; spaceId: string; inviterId: string; name: string; role: Role; expiresAt: Date }): Promise<void>;
  /** Undefined if it was used, turned off or has expired. */
  findInvite(token: string, now: Date): Promise<(InvitePreview & { spaceId: string }) | undefined>;
  deleteInvite(spaceId: string, token: string): Promise<boolean>;
  /** Uses the invite up and lets the person in. False if someone else just used it. */
  join(token: string, userId: string, now: Date): Promise<boolean>;
}
