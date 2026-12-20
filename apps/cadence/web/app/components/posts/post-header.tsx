import { isLocked, type Post } from "@cadence/shared";
import { BackLink, ConfirmButton } from "@foundry/ui";
import { Trash2 } from "lucide-react";
import { Form, NavLink } from "react-router";

/** The top of a post's pages: its title, deleting it and, once it is out somewhere, its tabs. */
export function PostHeader({ post }: { post: Post }) {
  const page = `/posts/${post.id}`;
  return (
    <>
      <BackLink to="/home" label="Back to posts" />
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold tracking-tight">{post.title}</h1>
          <p className="text-muted">{isLocked(post) ? "It has gone out, so it can no longer change." : "Change anything until it goes out."}</p>
        </div>
        <ConfirmButton
          variant="dangerOutline"
          label="Delete"
          icon={<Trash2 className="size-4" />}
          title="Delete this post?"
          text="Its video, thumbnail and metrics are deleted too. This cannot be undone."
        >
          {(buttons) => (
            <Form method="delete" action={page}>
              {buttons}
            </Form>
          )}
        </ConfirmButton>
      </div>
      {post.targets.some(({ status }) => status === "published") && (
        <nav aria-label="About this post" className="flex gap-6 border-b border-line">
          <Tab to={page} label="Post" />
          <Tab to={`${page}/metrics`} label="Metrics" />
        </nav>
      )}
    </>
  );
}

const Tab = ({ to, label }: { to: string; label: string }) => (
  <NavLink
    to={to}
    end
    replace
    className="-mb-px border-b-2 border-transparent px-1 py-2.5 text-sm font-medium text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-brand aria-[current=page]:border-brand-ink aria-[current=page]:text-brand-ink"
  >
    {label}
  </NavLink>
);
