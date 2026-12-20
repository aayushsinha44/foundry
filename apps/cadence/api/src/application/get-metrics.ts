import { AppError } from "@foundry/api";
import type { MetricsRepository } from "./ports/metrics-repository";
import type { PostRepository } from "./ports/post-repository";

/** How one of the user's posts does on each channel it is out on, day by day. */
export class GetMetrics {
  constructor(
    private posts: PostRepository,
    private metrics: MetricsRepository,
  ) {}

  async execute(userId: string, postId: string) {
    if (!(await this.posts.find(userId, postId))) throw new AppError("not_found", "This post no longer exists.");
    return this.metrics.history(userId, postId);
  }
}
