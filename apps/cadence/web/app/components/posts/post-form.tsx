import { type Channel, type InstagramSettings, type PostWithVideo, videoProblem, type YoutubeSettings } from "@cadence/shared";
import { Alert, Card, ChoiceField, CreatableField, SubmitButton, TextAreaField, TextField } from "@foundry/ui";
import { AlignLeft, CalendarCheck, CircleCheck, PencilLine, Send, Sparkles, Tags, Type } from "lucide-react";
import { type ReactNode, useContext, useRef, useState } from "react";
import { Form, Link } from "react-router";
import { FileUrl, useSpacePath } from "../../lib/space";
import { useFile } from "../../lib/use-file";
import { useLeaveWarning } from "../../lib/use-leave-warning";
import { InstagramFields } from "./instagram-fields";
import { ChannelSection } from "./channel-section";
import { ThumbnailField } from "./thumbnail-field";
import { type VideoFile, VideoField } from "./video-field";
import { type Choice, choiceOf, WhenField } from "./when-field";
import { answerOf, yesNo } from "./yes-no";
import { YoutubeFields } from "./youtube-fields";

/** `scheduleAt` starts a new post on Schedule at that time, as from a day in the calendar. */
type Props = { post?: PostWithVideo; channels: Channel[]; scheduleAt?: Date; error?: string };

/** The button says what saving does, which the When choice decides. */
const submits: Record<Choice, { label: string; icon: ReactNode }> = {
  draft: { label: "Save draft", icon: <PencilLine className="size-4" /> },
  ready: { label: "Save as ready", icon: <CircleCheck className="size-4" /> },
  now: { label: "Post now", icon: <Send className="size-4" /> },
  schedule: { label: "Schedule post", icon: <CalendarCheck className="size-4" /> },
};

/** Everything about a post: the video once, what is said about it, and each platform's settings. */
export function PostForm({ post, channels, scheduleAt, error }: Props) {
  const [when, setWhen] = useState<Choice>(() => (scheduleAt ? "schedule" : choiceOf(post)));
  const urlOf = useContext(FileUrl);
  const path = useSpacePath();
  const videoRef = useRef<HTMLVideoElement>(null);
  const video = useFile<VideoFile>(post?.video ? { ...post.video, url: urlOf(post.video.id) } : null);
  const thumbnail = useFile(post?.thumbnailId ? { id: post.thumbnailId, url: urlOf(post.thumbnailId) } : null);
  // A new post starts with no channel, so that each one is chosen on purpose. With only one, it is that one.
  const [chosen, setChosen] = useState(
    () => new Set(post ? post.targets.map(({ channelId }) => channelId) : channels.length === 1 ? [channels[0]!.id] : []),
  );
  // A draft needs only its title.
  const required = when !== "draft";
  const uploading = video.progress !== null || thumbnail.progress !== null;
  useLeaveWarning(uploading);

  const ready = video.file && video.progress === null ? video.file : null;
  const choose = (id: string, on: boolean) => {
    const next = new Set(chosen);
    if (on) next.add(id);
    else next.delete(id);
    setChosen(next);
  };
  const settingsOf = (id: string) => post?.targets.find(({ channelId }) => channelId === id)?.settings;

  return (
    <Form method="post" className="space-y-6">
      <Card>
        <div className="space-y-6">
          <VideoField video={video} videoRef={videoRef} />
          <ThumbnailField thumbnail={thumbnail} videoRef={videoRef} hasVideo={ready !== null} />
        </div>
      </Card>
      <Card>
        <div className="space-y-5">
          <TextField
            label="Title"
            icon={<Type />}
            hint="YouTube's title, up to 100 characters. Instagram has no title."
            name="title"
            maxLength={100}
            defaultValue={post?.title}
            required
          />
          <TextAreaField
            label="Description"
            icon={<AlignLeft />}
            hint="YouTube's description, and Instagram's caption unless you write one below."
            name="description"
            maxLength={5000}
            defaultValue={post?.description}
          />
          <CreatableField
            label="Tags"
            icon={<Tags />}
            hint="YouTube's tags, and hashtags on Instagram. Separate them with commas, up to 500 characters in all."
            name="tags"
            options={[]}
            defaultValue={post?.tags}
            multiple
          />
          <ChoiceField
            label="Made or changed with AI?"
            icon={<Sparkles />}
            hint="Say yes if it shows realistic people, places or events that AI made or changed. YouTube and Instagram then label it."
            name="madeWithAi"
            options={yesNo}
            defaultValue={answerOf(post?.madeWithAi)}
            required={required}
          />
        </div>
      </Card>
      <section className="space-y-3">
        <div>
          <h2 className="font-semibold">Where it goes</h2>
          <p className="text-sm text-muted">Choose one or more channels, then each one's settings.</p>
        </div>
        {channels.length === 0 && (
          <p className="text-sm">
            <Link to={path("/channels")} className="font-medium text-brand-ink hover:underline">
              Link a channel
            </Link>{" "}
            before the post is ready. A draft does not need one.
          </p>
        )}
        {channels.map((channel) => (
          <ChannelSection
            key={channel.id}
            channel={channel}
            chosen={chosen.has(channel.id)}
            onChoose={(on) => choose(channel.id, on)}
            problem={ready ? videoProblem(channel.platform, ready) : undefined}
          >
            {channel.platform === "youtube" ? (
              <YoutubeFields prefix={channel.id} settings={(settingsOf(channel.id) as YoutubeSettings) ?? null} video={ready} required={required} />
            ) : (
              <InstagramFields prefix={channel.id} settings={(settingsOf(channel.id) as InstagramSettings) ?? null} />
            )}
          </ChannelSection>
        ))}
      </section>
      <section className="space-y-3">
        <h2 className="font-semibold">When it goes out</h2>
        <Card>
          <WhenField post={post} at={scheduleAt} choice={when} onChoose={setWhen} />
        </Card>
      </section>
      <Alert>{error}</Alert>
      <div className="flex items-center justify-end gap-3">
        {uploading && <p className="text-sm text-muted">Saving waits for the upload to finish.</p>}
        <SubmitButton icon={submits[when].icon} disabled={uploading}>
          {submits[when].label}
        </SubmitButton>
      </div>
    </Form>
  );
}
