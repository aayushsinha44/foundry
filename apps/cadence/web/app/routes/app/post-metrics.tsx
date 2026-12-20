import type { Channel, ChannelMetrics, PostWithVideo } from "@cadence/shared";
import { Alert, EmptyState, SubmitButton } from "@foundry/ui";
import { ChartNoAxesColumn, RefreshCw } from "lucide-react";
import { Form, useSearchParams } from "react-router";
import { ChannelReport } from "../../components/metrics/channel-report";
import { ChannelTabs } from "../../components/metrics/channel-tabs";
import { PostHeader } from "../../components/posts/post-header";
import { change, load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { reloadUnlessSearch } from "../../lib/reload-unless-search";
import { formatTime } from "../../lib/when";
import { apiOf, useCan } from "../../lib/space";
import type { Route } from "./+types/post-metrics";

export const meta: Route.MetaFunction = ({ loaderData }) => titleOf(loaderData ? `Metrics of ${loaderData.post.title}` : "Metrics");

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const api = apiOf(params.spaceId);
  const path = `${api}/posts/${params.postId}`;
  const [post, channels, posted] = await Promise.all([load<PostWithVideo>(path), load<Channel[]>(`${api}/channels`), load<ChannelMetrics[]>(`${path}/metrics`)]);
  return { post, channels, posted };
}

/** Every channel's numbers are here already, so choosing one loads nothing. */
export const shouldRevalidate = reloadUnlessSearch;

/** Asks every platform the post is out on for its numbers now. Nothing else on this page reaches a platform. */
export const clientAction = ({ params }: Route.ClientActionArgs) => change(`${apiOf(params.spaceId)}/posts/${params.postId}/metrics`, { method: "POST" });

/** How a post does, a channel at a time, as it was last read. */
export default function PostMetrics({ loaderData: { post, channels, posted }, actionData }: Route.ComponentProps) {
  const [params] = useSearchParams();
  const canRefresh = useCan()("editor");
  const shown = posted.find(({ channelId }) => channelId === params.get("channel")) ?? posted[0];
  const latest = shown?.days.at(-1);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PostHeader post={post} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ChannelTabs posted={posted} channels={channels} shown={shown} />
        <Form method="post" className="flex items-center gap-3">
          {latest && <span className="text-xs text-muted">Updated {formatTime(latest.readAt)}</span>}
          {canRefresh && (
            <SubmitButton size="small" variant="secondary" icon={<RefreshCw className="size-4" />}>
              Refresh
            </SubmitButton>
          )}
        </Form>
      </div>
      <Alert>{actionData?.error}</Alert>
      {shown && latest ? (
        <ChannelReport key={shown.channelId} report={shown} latest={latest} />
      ) : (
        <EmptyState icon={<ChartNoAxesColumn />} title="No numbers yet" text={canRefresh ? "Press Refresh to ask each platform how this post does." : "They show here once an editor refreshes them."} />
      )}
    </div>
  );
}
