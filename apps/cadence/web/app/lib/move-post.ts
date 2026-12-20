import type { IdleState, Post } from "@cadence/shared";
import { change, load } from "./api";

/** Takes a post's time away, if it has one, and keeps it as a draft, ready or set aside. The rest of it stays. */
export async function movePost(id: string, state: IdleState) {
  const path = `/api/posts/${id}`;
  return change(path, { method: "PUT", body: { ...(await load<Post>(path)), when: { type: state } } });
}
