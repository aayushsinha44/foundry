import type { Notes } from "@cadence/shared";
import { AppError } from "@foundry/api";
import type { PostRepository } from "./ports/post-repository";

/** The notes on one of the user's posts, which can change even after it has gone out. */
export class PostNotes {
  constructor(private posts: PostRepository) {}

  async get(userId: string, postId: string): Promise<Notes> {
    const notes = await this.posts.findNotes(userId, postId);
    if (notes === undefined) throw gone();
    return { notes };
  }

  async save(userId: string, postId: string, { notes }: Notes) {
    if (!(await this.posts.saveNotes(userId, postId, notes))) throw gone();
  }
}

const gone = () => new AppError("not_found", "This post no longer exists.");
