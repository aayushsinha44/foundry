import type { Folder } from "@cadence/shared";

export interface FolderRepository {
  /** By name. */
  list(spaceId: string): Promise<Folder[]>;
  create(spaceId: string, id: string, name: string): Promise<void>;
  /** False if the space has no such folder. */
  rename(spaceId: string, id: string, name: string): Promise<boolean>;
  /** Its posts stay, in no folder. False if the space has no such folder. */
  delete(spaceId: string, id: string): Promise<boolean>;
  /** Puts a post in a folder, or in none. False if the space has no such post or folder. */
  place(spaceId: string, postId: string, folderId: string | null): Promise<boolean>;
}
