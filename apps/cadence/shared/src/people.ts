import { z } from "zod";
import type { Role } from "./space";

/** Someone in a space. Only its owners see addresses. */
export type Member = { userId: string; name: string; image: string | null; email: string | null; role: Role };

/** Days an invite's link works. */
export const INVITE_DAYS = 7;

/** A link that lets one person in, once, until it expires. `name` is who the owner made it for. */
export type Invite = { token: string; name: string; role: Role; expiresAt: string };

export type People = { members: Member[]; /** Only for owners. */ invites: Invite[] };

/** What someone who opened an invite sees before joining. */
export type InvitePreview = { spaceName: string; inviter: string; role: Role };

/** An owner is made from someone already in the space, never by a link. */
export const invitedRoles = ["viewer", "editor", "publisher"] as const satisfies Role[];

export const inviteSchema = z.object({
  name: z.string().trim().min(1, "Enter a name").max(80, "Use 80 characters or fewer"),
  role: z.enum(invitedRoles, "Choose what they can do"),
  /** Where to send the link. Not kept. Without it, the link is for sharing by hand. */
  email: z.union([z.literal("").transform(() => undefined), z.email("Enter an email address")]).optional(),
});

export type InviteInput = z.infer<typeof inviteSchema>;
