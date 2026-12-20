import type { SpaceRepository } from "./ports/space-repository";

/** The spaces a person is in. Someone in none, such as after signing up, gets their first one here. */
export class ListSpaces {
  constructor(private spaces: SpaceRepository) {}

  async execute(userId: string) {
    const found = await this.spaces.listFor(userId);
    if (found.length > 0) return found;
    await this.spaces.createFirst(userId);
    return this.spaces.listFor(userId);
  }
}
