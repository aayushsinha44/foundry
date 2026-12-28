import type { Board } from "@scout/shared";
import type { Posting } from "../../domain/posting";

/** The site asked us to slow down, so the run stops there. */
export class TooManyRequests extends Error {
  constructor() {
    super("The site asked us to slow down (429)");
  }
}

export interface BoardReader {
  /** Every open job of a board, or nothing if the site does not have the board. */
  read(board: Board): Promise<Posting[] | undefined>;
  /** The posting with its description, asking the site for it when `read` did not give one. */
  describe(board: Board, posting: Posting): Promise<Posting>;
}
