import type { Post } from "@cadence/shared";
import { Card, Chip } from "@foundry/ui";
import { type ReactNode, useContext } from "react";
import { FileUrl } from "../../lib/space";

/** What a post says, to read once it can no longer change. The video is gone by then: the thumbnail stands for it. */
export function PostDetails({ post }: { post: Post }) {
  const urlOf = useContext(FileUrl);
  return (
    <Card>
      <div className="flex flex-col gap-5 sm:flex-row">
        {post.thumbnailId && (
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
          <Detail label="Made or changed with AI">{post.madeWithAi ? "Yes" : "No"}</Detail>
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
