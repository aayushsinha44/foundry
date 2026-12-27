import type { Item } from "../content/types";
import { photoUrl } from "../lib/media";

/** `alt` is left empty in a quiz, where it would give the answer away. */
export function Photo({ item, alt = "" }: { item: Item; alt?: string }) {
  return <img src={photoUrl(item)} alt={alt} width={480} height={480} className="aspect-square w-full rounded-xl object-cover" />;
}
