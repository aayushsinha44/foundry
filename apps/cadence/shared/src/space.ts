import { z } from "zod";

/** What someone can do in a space, from least to most. */
export const roles = ["viewer", "editor", "publisher", "owner"] as const;
export type Role = (typeof roles)[number];

/** Where channels, posts and files live, for the people in it. `role` is the signed-in person's. */
export type Space = { id: string; name: string; role: Role };

export const spaceSchema = z.object({ name: z.string().trim().min(1, "Enter a name").max(60, "Use 60 characters or fewer") });
