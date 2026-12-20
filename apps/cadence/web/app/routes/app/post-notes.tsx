import type { Notes, PostWithVideo } from "@cadence/shared";
import { Button } from "@foundry/ui";
import { RichTextField } from "@foundry/ui/rich-text";
import { PostHeader } from "../../components/posts/post-header";
import { callApi, load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { useAutosave } from "../../lib/use-autosave";
import { apiOf, useCan } from "../../lib/space";
import type { Route } from "./+types/post-notes";

export const meta: Route.MetaFunction = ({ loaderData }) => titleOf(loaderData ? `Notes on ${loaderData.post.title}` : "Notes");

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const api = apiOf(params.spaceId);
  const path = `${api}/posts/${params.postId}`;
  const [post, { notes }] = await Promise.all([load<PostWithVideo>(path), load<Notes>(`${path}/notes`)]);
  return { post, notes };
}

/** A post's notes, saved as they are typed. They stay editable once it is out. */
export default function PostNotes({ params: { spaceId }, loaderData: { post, notes } }: Route.ComponentProps) {
  const canEdit = useCan()("editor");
  const { state, change, retry } = useAutosave(async (value, leaving) => {
    const response = await callApi(`${apiOf(spaceId)}/posts/${post.id}/notes`, { method: "PUT", body: { notes: value }, leaving });
    return response.ok;
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PostHeader post={post} />
      <RichTextField
        key={post.id}
        label="Notes"
        placeholder="The idea, a script, shots to film, links…"
        defaultValue={notes}
        onChange={change}
        readOnly={!canEdit}
      />
      <div role="status" className="flex items-center justify-between gap-3 text-xs text-muted">
        <span>Only people in this space see these. They are never posted.</span>
        {!canEdit ? null : state === "failed" ? (
          <span className="flex items-center gap-2 text-danger-ink">
            Not saved
            <Button type="button" size="small" variant="secondary" onClick={retry}>
              Try again
            </Button>
          </span>
        ) : (
          <span>{state === "saved" ? "Saved" : "Saving…"}</span>
        )}
      </div>
    </div>
  );
}
