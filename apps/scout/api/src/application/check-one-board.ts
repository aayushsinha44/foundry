import { AppError } from "@foundry/api";
import type { CheckBoard } from "./check-board";
import { TooManyRequests } from "./ports/board-reader";
import type { BoardRepository } from "./ports/board-repository";
import type { SiteRepository } from "./ports/site-repository";

/** Reads one board now, for the admin site. */
export class CheckOneBoard {
  constructor(
    private boards: BoardRepository,
    private sites: SiteRepository,
    private checkBoard: CheckBoard,
  ) {}

  async execute(id: number) {
    const board = await this.boards.find(id);
    if (!board) throw new AppError("not_found", "This board does not exist.");
    try {
      return await this.checkBoard.execute(board, await this.sites.find(board.site));
    } catch (error) {
      if (error instanceof TooManyRequests) throw new AppError("too_many", "The site asked us to slow down. Try again later.");
      throw error;
    }
  }
}
