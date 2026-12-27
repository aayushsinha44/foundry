import { FeatureGrid } from "@foundry/ui";
import { CalendarClock, ShieldCheck, Smartphone, Sparkles, Upload } from "lucide-react";
import type { ReactNode } from "react";
import { PlatformLogo } from "../platforms/platform-logo";

const features: { icon: ReactNode; title: string; text: string }[] = [
  {
    icon: <Upload />,
    title: "Upload once",
    text: "The video uploads while you write its title, description and tags. Take the thumbnail from any frame, or upload an image.",
  },
  {
    icon: (
      <span className="flex gap-1">
        <PlatformLogo platform="youtube" className="size-5" />
        <PlatformLogo platform="instagram" className="size-5" />
      </span>
    ),
    title: "Every channel you link",
    text: "YouTube channels and professional Instagram accounts, as many as you like. Each has its own settings: visibility, category, caption, feed.",
  },
  {
    icon: <CalendarClock />,
    title: "Now, or right on time",
    text: "Post now and it goes out within a minute. Or pick a time, in your own timezone, and it goes out at that time.",
  },
  {
    icon: <Smartphone />,
    title: "Shorts that are Shorts",
    text: "Checks that a video is upright and up to 3 minutes before posting it as a Short, and asks YouTube for one.",
  },
  {
    icon: <Sparkles />,
    title: "Honest labels",
    text: "Asks every time whether AI made or changed the video, and whether it is made for kids, and tells each platform.",
  },
  {
    icon: <ShieldCheck />,
    title: "Light and private",
    text: "Videos are deleted from storage once they are out everywhere. Access to your channels is encrypted, and the code is public.",
  },
];

export function Features() {
  return <FeatureGrid title="Everything a short video needs" features={features} />;
}
