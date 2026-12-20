import type { Role, Space } from "@cadence/shared";
import type { answer } from "@foundry/mcp";
import { z } from "zod";
import type { Container } from "../../container";

/** Which space a tool works in. */
export const inSpace = { space: z.string().optional().describe("The space's id, from list_spaces. Without it, the person's first one.") };

/** A tool about one post. */
export const postId = z.object({ ...inSpace, id: z.string().describe("The post's id, from list_posts.") });

/** Answers with what `work` does in the space, if the person is in it with the role it takes, or above. */
export type Within = (
  space: string | undefined,
  least: Role,
  work: (container: Container, spaceId: string, found: Space) => Promise<unknown>,
) => ReturnType<typeof answer>;
