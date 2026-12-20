import type { Post, PostInput, PostQuery } from "@cadence/shared";

export interface PostRepository {
  /** Newest first, up to `size`, after the post `after`, going out between `from` and `to`, or not out everywhere before `postedSince`, and in one of `stages`. */
  list(spaceId: string, query: PostQuery & { size: number }): Promise<Post[]>;
  /** Only the space's own. */
  find(spaceId: string, id: string): Promise<Post | undefined>;
  /** Creates the post, or replaces it and its channels, which are scheduled if it has a time. */
  save(spaceId: string, id: string, post: PostInput, publishAt: Date | null): Promise<{ targetIds: string[] }>;
  /** Undefined if the space has no such post. */
  findNotes(spaceId: string, id: string): Promise<string | undefined>;
  /** False if the space has no such post. Saving the post itself leaves its notes as they are. */
  saveNotes(spaceId: string, id: string, notes: string): Promise<boolean>;
  delete(id: string): Promise<void>;
  /** Schedules the post's failed channels again, for the scheduler's next run. */
  retryFailed(id: string, now: Date): Promise<{ targetIds: string[] }>;
  /** Whether one of the space's posts uses this file. */
  usesMedia(spaceId: string, mediaId: string): Promise<boolean>;
}
