import type { Post, PostInput, PostQuery } from "@cadence/shared";

export interface PostRepository {
  /** Newest first, up to `size`, after the post `after`, going out between `from` and `to`, or not out everywhere before `postedSince`, and in one of `stages`. */
  list(userId: string, query: PostQuery & { size: number }): Promise<Post[]>;
  /** Only the user's own. */
  find(userId: string, id: string): Promise<Post | undefined>;
  /** Creates the post, or replaces it and its channels, which are scheduled if it has a time. */
  save(userId: string, id: string, post: PostInput, publishAt: Date | null): Promise<{ targetIds: string[] }>;
  /** Undefined if the user has no such post. */
  findNotes(userId: string, id: string): Promise<string | undefined>;
  /** False if the user has no such post. Saving the post itself leaves its notes as they are. */
  saveNotes(userId: string, id: string, notes: string): Promise<boolean>;
  delete(id: string): Promise<void>;
  /** Schedules the post's failed channels again, for the scheduler's next run. */
  retryFailed(id: string, now: Date): Promise<{ targetIds: string[] }>;
  /** Whether one of the user's posts uses this file. */
  usesMedia(userId: string, mediaId: string): Promise<boolean>;
}
