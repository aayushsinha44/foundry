import type { PostWithVideo } from "@cadence/shared";
import { Card, Chip, VideoPlayer } from "@foundry/ui";
import { type ReactNode, useContext, useRef } from "react";
import { FileUrl } from "../../lib/space";

/** What a post says, for someone who cannot change it, or nobody can any more. Once it is out, its video is gone, and the thumbnail stands for it. */
export function PostDetails({ post }: { post: PostWithVideo }) {
  const urlOf = useContext(FileUrl);
  const videoRef = useRef<HTMLVideoElement>(null);
  return (
    <Card>
      <div className="flex flex-col gap-5 sm:flex-row">
        {post.video && (
          <div className="w-40 shrink-0">
            <VideoPlayer videoRef={videoRef} src={urlOf(post.video.id)} width={post.video.width ?? 9} height={post.video.height ?? 16} />
          </div>
        )}
        {!post.video && post.thumbnailId && (
          <img src={urlOf(post.thumbnailId)} alt="The thumbnail" className="h-56 w-32 shrink-0 rounded-lg border border-line object-cover" />
        )}
        <dl className="min-w-0 space-y-4 text-sm">
          <Detail label="Title">{post.title}</Detail>
          <Detail label="Description">
            <span className="whitespace-pre-line">{post.description || "None"}</span>
          </Detail>
          <Detail label="Tags">
            {post.tags.length > 0 ? (
              <span className="flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <Chip key={tag}>{tag}</Chip>
                ))}
              </span>
            ) : (
              "None"
            )}
          </Detail>
          <Detail label="Made or changed with AI">{post.madeWithAi === null ? "Not answered yet" : post.madeWithAi ? "Yes" : "No"}</Detail>
        </dl>
      </div>
    </Card>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="break-words">{children}</dd>
    </div>
  );
}
