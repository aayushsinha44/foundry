import { z } from "zod";

/** A group of a space's posts, such as a series. `posts` counts them, without those set aside. */
export type Folder = { id: string; name: string; posts: number };

export const folderSchema = z.object({ name: z.string().trim().min(1, "Enter a name").max(60, "Use 60 characters or fewer") });

/** Where a post goes. Null is no folder, which shows as Unsorted. */
export const placeSchema = z.object({ folderId: z.string().min(1).nullable() });

/** Asks for the posts in no folder. */
export const UNSORTED = "unsorted";
