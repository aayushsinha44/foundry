import type { Item, Language } from "../content/types";
import { photoUrl } from "../lib/media";

/** `alt` is left empty in a quiz, where it would give the answer away. */
export function Photo({ language, item, alt = "" }: { language: Language; item: Item; alt?: string }) {
  return <img src={photoUrl(language, item)} alt={alt} width={480} height={480} className="aspect-square w-full rounded-xl object-cover" />;
}
