import { shortProblem, type YoutubeSettings, youtubeCategories, youtubePrivacy } from "@cadence/shared";
import { CheckField, ChoiceField, SelectField } from "@foundry/ui";
import { Baby, BellRing, Eye, Shapes, Smartphone } from "lucide-react";
import { answerOf, yesNo } from "./yes-no";
import type { VideoFile } from "./video-field";

/** `prefix` is the channel's id, so that each channel keeps its own settings. A draft is not `required` to answer. */
type Props = { prefix: string; settings: YoutubeSettings | null; video: VideoFile | null; required: boolean };

export function YoutubeFields({ prefix, settings, video, required }: Props) {
  const notShort = video ? shortProblem(video) : undefined;

  return (
    <div className="space-y-5">
      <CheckField
        key={notShort ? "not-short" : "short"}
        label="Post as a Short"
        icon={<Smartphone />}
        hint={notShort ?? "Adds #Shorts to the description, which asks YouTube to show it as a Short."}
        name={`${prefix}.short`}
        defaultChecked={!notShort && (settings?.short ?? true)}
        disabled={!!notShort}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Visibility"
          icon={<Eye />}
          hint="Unlisted videos are only seen by people with the link."
          name={`${prefix}.privacy`}
          options={youtubePrivacy}
          defaultValue={settings?.privacy ?? "public"}
        />
        <SelectField
          label="Category"
          icon={<Shapes />}
          hint="Helps YouTube suggest the video to the right people."
          name={`${prefix}.categoryId`}
          options={youtubeCategories}
          defaultValue={settings?.categoryId ?? "22"}
        />
      </div>
      <ChoiceField
        label="Made for kids?"
        icon={<Baby />}
        hint="YouTube asks every video, for children's privacy law. Made for kids turns off comments and personalised ads."
        name={`${prefix}.madeForKids`}
        options={yesNo}
        defaultValue={answerOf(settings?.madeForKids)}
        required={required}
      />
      <CheckField
        label="Tell subscribers"
        icon={<BellRing />}
        hint="Sends your subscribers a notification when it is posted."
        name={`${prefix}.notifySubscribers`}
        defaultChecked={settings?.notifySubscribers ?? true}
      />
    </div>
  );
}
