import { mayWrite, type Post, type Role } from "@cadence/shared";
import { AppError } from "@foundry/api";

/** Stops someone whose role cannot change this post, or give one a time. */
export function checkMayWrite(role: Role, post?: Pick<Post, "publishAt">) {
  if (mayWrite(role, post)) return;
  throw new AppError("forbidden", mayWrite(role) ? "Only a publisher or an owner can schedule, post, or change a post that has a time." : "You can look at this space, but not change it.");
}
