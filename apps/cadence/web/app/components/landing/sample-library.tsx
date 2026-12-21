import type { Post } from "@cadence/shared";
import { UNSORTED_LABEL } from "../../lib/folders";
import { FolderGrid } from "../folders/folder-grid";
import { PostGrid } from "../posts/post-tile";
import { StageFilter } from "../posts/stage-filter";
import { sampleFolders } from "./sample";

/** Posts as the app's home shows them: the folders, then the first posts in none, with the stage filter. */
export function SampleLibrary({ posts }: { posts: Post[] }) {
  return (
    <div className="space-y-6">
      <FolderGrid folders={sampleFolders()} />
      <hr className="border-line-strong" />
      <h2 className="font-semibold">{UNSORTED_LABEL}</h2>
      <StageFilter />
      <PostGrid posts={posts.filter(({ folderId }) => !folderId).slice(0, 5)} channels={[]} />
    </div>
  );
}
