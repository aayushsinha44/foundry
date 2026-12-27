import type { Item, Language } from "../../content/types";
import type { Face as FaceName } from "../../lib/quiz";
import { Photo } from "../photo";
import { SoundButton } from "../sound-button";

/** An item shown in one way, in a question or as an answer to it. */
export function Face({ face, language, item }: { face: FaceName; language: Language; item: Item }) {
  if (face === "sound") return <SoundButton language={language} item={item} />;
  if (face === "photo") return <Photo language={language} item={item} />;
  return <span lang={face === "text" ? language.code : undefined}>{item[face]}</span>;
}
