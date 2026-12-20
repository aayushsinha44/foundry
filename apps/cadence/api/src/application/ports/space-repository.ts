import type { Space } from "@cadence/shared";

export interface SpaceRepository {
  /** The spaces the person is in, their first one first, then by age. */
  listFor(userId: string): Promise<Space[]>;
  /** Undefined if the person is not in it. */
  findFor(userId: string, id: string): Promise<Space | undefined>;
  /** Makes a space, with the person as its owner. Does nothing if it is there already. */
  create(id: string, name: string, userId: string): Promise<void>;
  /** Named after the person. Asking twice at once makes one. */
  createFirst(userId: string): Promise<void>;
  rename(id: string, name: string): Promise<void>;
  /** Whether a post is going out to a channel right now. */
  isPosting(id: string): Promise<boolean>;
  /** Deletes the space with every row in it. Its files are deleted before, as their keys are in those rows. */
  delete(id: string): Promise<void>;
}
