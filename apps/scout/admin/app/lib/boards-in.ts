import { type Board, boardOf, IMPORT_SIZE, importSchema, uniqueBoards } from "@scout/shared";

/** The boards in the collector's `boards.json`, or in links on lines of their own. Nothing if there are none. */
export function boardsIn(text: string): Board[] {
  try {
    const { data } = importSchema.shape.boards.element.array().safeParse(JSON.parse(text));
    return data ? uniqueBoards(data) : [];
  } catch {
    return uniqueBoards(text.split(/\s+/).flatMap((link) => boardOf(link) ?? []));
  }
}

/** In parts that the API takes. */
export const partsOf = (boards: Board[]) =>
  Array.from({ length: Math.ceil(boards.length / IMPORT_SIZE) }, (_, i) => boards.slice(i * IMPORT_SIZE, (i + 1) * IMPORT_SIZE));
