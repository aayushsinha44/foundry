import type { PostInput, Target, TargetStatus } from "@cadence/shared";

/** A post on one channel, with what the scheduler needs to post it. */
export type DueTarget = Target & {
  id: string;
  postId: string;
  attempts: number;
  containerId: string | null;
  /** Complete, as only a finished post gets a time. */
  post: Pick<PostInput, "title" | "description" | "tags" | "thumbnailId"> & { madeWithAi: boolean; videoId: string };
};

export type TargetChanges = Partial<{
  status: TargetStatus;
  attempts: number;
  containerId: string | null;
  externalId: string;
  url: string;
  error: string | null;
}>;

/** What publishing reads and changes. Every post is anyone's here, as it runs without a user. */
export interface TargetRepository {
  /**
   * Takes the target if it is still scheduled and due, marking it `posting`, so that a second message for
   * it does nothing. Undefined if it was taken, changed, or is not due yet.
   */
  claim(id: string, now: Date): Promise<DueTarget | undefined>;
  /** The target, if it is still processing on its platform. */
  findProcessing(id: string): Promise<DueTarget | undefined>;
  /** Scheduled targets due by `until`, with when, for the cron to send to the queue. */
  dueBy(until: Date): Promise<{ id: string; publishAt: Date }[]>;
  /** Targets processing that nothing has looked at since `before`, as a check may have been lost. */
  staleProcessing(before: Date): Promise<string[]>;
  update(id: string, changes: TargetChanges): Promise<void>;
  /** Whether the post went out on every channel it was for. */
  allPublished(postId: string): Promise<boolean>;
  /** Targets still posting since before `startedBefore`: their run stopped half-way. */
  stuckPosting(startedBefore: Date): Promise<string[]>;
  /** Fails the target if it is still posting since before `startedBefore`. True if it did. */
  failIfStuck(id: string, startedBefore: Date, error: string): Promise<boolean>;
}
