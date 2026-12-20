import { POSTS_PER_PAGE, type PostPage, type PostQuery } from "@cadence/shared";
import type { PostRepository } from "./ports/post-repository";

/** Enough for a month in the calendar, or the board. */
const MOST_AT_ONCE = 1000;

/** A page of the space's posts, newest first, or every post in a range or on the board. */
export class ListPosts {
  constructor(
    private posts: PostRepository,
    private pageSize = POSTS_PER_PAGE,
  ) {}

  async execute(spaceId: string, query: PostQuery): Promise<PostPage> {
    if (query.from || query.to || query.postedSince) {
      return { posts: await this.posts.list(spaceId, { ...query, size: MOST_AT_ONCE }), next: null };
    }

    // One more than fits, to know whether there is a page after this one.
    const posts = await this.posts.list(spaceId, { after: query.after, stages: query.stages, size: this.pageSize + 1 });
    const shown = posts.slice(0, this.pageSize);
    return { posts: shown, next: posts.length > this.pageSize ? shown.at(-1)!.id : null };
  }
}
