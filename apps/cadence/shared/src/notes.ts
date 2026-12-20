import { z } from "zod";

/** A post's notes: ideas, a script, a checklist, in Markdown. They never go to a platform. */
export const notesSchema = z.object({ notes: z.string().max(100_000, "Use 100,000 characters or fewer") });

export type Notes = z.infer<typeof notesSchema>;
