import { buttonClass } from "@foundry/ui";
import { Volume2 } from "lucide-react";
import type { Item, Language } from "../content/types";
import { audioUrl, play } from "../lib/media";

export function SoundButton({ language, item }: { language: Language; item: Item }) {
  return (
    <button type="button" onClick={() => play(audioUrl(language, item))} className={buttonClass({ variant: "secondary" })}>
      <Volume2 className="size-5" />
      Listen
    </button>
  );
}
