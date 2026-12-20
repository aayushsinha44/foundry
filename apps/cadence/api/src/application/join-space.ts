import { AppError } from "@foundry/api";
import type { PeopleRepository } from "./ports/people-repository";
import type { SpaceRepository } from "./ports/space-repository";

/** Opens an invite, and joins its space with it. */
export class JoinSpace {
  constructor(
    private people: PeopleRepository,
    private spaces: SpaceRepository,
  ) {}

  async preview(token: string) {
    const invite = await this.people.findInvite(token, new Date());
    if (!invite) throw gone();
    return invite;
  }

  async execute(token: string, userId: string) {
    const { spaceId } = await this.preview(token);
    if (await this.spaces.findFor(userId, spaceId)) {
      throw new AppError("conflict", "You are already in this space. This invite is for someone else.");
    }
    if (!(await this.people.join(token, userId, new Date()))) throw gone();
    return { id: spaceId };
  }
}

const gone = () => new AppError("not_found", "This invite was already used, turned off, or has expired. Ask for a new one.");
