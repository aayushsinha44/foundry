import type { Post } from "@cadence/shared";
import { Clapperboard } from "lucide-react";
import { useContext } from "react";
import { FileUrl } from "../../lib/space";

/** A post's thumbnail, or an icon if it has none. Fills what it is in, and grows when its `group` is hovered. */
export function PostThumbnail({ post }: { post: Post }) {
  const urlOf = useContext(FileUrl);
  if (post.thumbnailId) {
    return <img src={urlOf(post.thumbnailId)} alt="" className="size-full object-cover transition-transform group-hover:scale-105" />;
  }
  return (
    <span className="flex size-full items-center justify-center text-muted">
      <Clapperboard className="size-6" />
    </span>
  );
}
