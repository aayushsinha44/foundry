import { ListChecks, Smartphone, UserRoundX } from "lucide-react";

/** How it works, in three steps. */
export const steps = [
  { title: "Look and listen", text: "See each letter, word or sentence, hear it, and read how it sounds in Latin letters." },
  { title: "Take a short quiz", text: "Match sounds, letters, photos and meanings, a question for each thing you learned." },
  { title: "Keep going", text: "Lipi remembers what you have done, and shows you the next lesson." },
];

export const features = [
  { icon: <UserRoundX />, title: "No account", text: "Open it and start. Your progress is kept on your device, and nowhere else." },
  {
    icon: <Smartphone />,
    title: "On your phone, and offline",
    text: "Add it to your home screen, and it opens like an app. Lessons you have opened work without a connection.",
  },
  { icon: <ListChecks />, title: "A clear order", text: "Letters and numbers, then words, sentences and grammar. You always know what comes next, and nothing is locked." },
];
