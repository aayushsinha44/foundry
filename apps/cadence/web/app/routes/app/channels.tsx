import { type Channel, platformIds } from "@cadence/shared";
import { Alert, redirectWithFlash } from "@foundry/ui";
import { useSearchParams } from "react-router";
import { PlatformChannels } from "../../components/channels/platform-channels";
import { change, load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { apiOf, pathIn, useCan } from "../../lib/space";
import type { Route } from "./+types/channels";

export const meta: Route.MetaFunction = () => titleOf("Channels");

export const clientLoader = ({ params }: Route.ClientLoaderArgs) => load<Channel[]>(`${apiOf(params.spaceId)}/channels`);

/** DELETE unlinks a channel. */
export async function clientAction({ request, params }: Route.ClientActionArgs) {
  const form = await request.formData();
  const { error } = await change(`${apiOf(params.spaceId)}/channels/${form.get("channelId")}`, { method: "DELETE" });
  return error ? { error } : redirectWithFlash(pathIn(params.spaceId, "/channels"), "🔌", `${form.get("name")} is unlinked`);
}

/** The accounts posts can go to, a platform at a time. */
export default function Channels({ loaderData: channels, actionData }: Route.ComponentProps) {
  const [params] = useSearchParams();
  const isOwner = useCan()("owner");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Channels</h1>
        <p className="text-muted">The accounts your posts can go to. {isOwner ? "Link each one once." : "An owner links them."}</p>
      </div>
      <Alert>{actionData?.error ?? params.get("error") ?? undefined}</Alert>
      {platformIds.map((platform) => (
        <PlatformChannels key={platform} platform={platform} channels={channels.filter((channel) => channel.platform === platform)} />
      ))}
    </div>
  );
}
