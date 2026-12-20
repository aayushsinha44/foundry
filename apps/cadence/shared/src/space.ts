import { z } from "zod";

/** What someone can do in a space, from least to most. */
export const roles = ["viewer", "editor", "publisher", "owner"] as const;
export type Role = (typeof roles)[number];

/** Whether a role can do what `least` can. */
export const allows = (role: Role, least: Role) => roles.indexOf(role) >= roles.indexOf(least);

export const roleLabels: Record<Role, { label: string; can: string }> = {
  viewer: { label: "Viewer", can: "Sees posts, notes, the calendar and metrics, and changes nothing." },
  editor: { label: "Editor", can: "Writes drafts, notes and posts that are ready, but cannot schedule or post them." },
  publisher: { label: "Publisher", can: "Does what an editor can, and schedules, posts, and changes or deletes scheduled posts." },
  owner: { label: "Owner", can: "Does everything, including linking channels, inviting people and deleting the space." },
};

/** Where channels, posts and files live, for the people in it. `role` is the signed-in person's. */
export type Space = { id: string; name: string; role: Role };

export const spaceSchema = z.object({ name: z.string().trim().min(1, "Enter a name").max(60, "Use 60 characters or fewer") });
