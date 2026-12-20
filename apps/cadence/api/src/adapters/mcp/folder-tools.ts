import { folderSchema, placeSchema } from "@cadence/shared";
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { inSpace, postId, type Within } from "./in-space";

const folderId = z.string().describe("The folder's id, from list_folders.");

/** Tools for the folders that group a space's posts. A post does not need one. */
export function folderTools(server: McpServer, within: Within) {
  server.registerTool(
    "list_folders",
    {
      description: "The folders that group a space's posts, such as a series, with how many posts each has. A post can be in none. list_posts with `folder` gives one folder's posts.",
      inputSchema: z.object(inSpace),
      annotations: { readOnlyHint: true },
    },
    ({ space }) => within(space, "viewer", ({ manageFolders }, spaceId) => manageFolders.list(spaceId)),
  );

  server.registerTool(
    "create_folder",
    { description: "Makes a folder to group posts in. Put posts in it with move_to_folder, or with `folderId` in create_post.", inputSchema: folderSchema.extend(inSpace) },
    ({ space, name }) => within(space, "editor", ({ manageFolders }, spaceId) => manageFolders.create(spaceId, name)),
  );

  server.registerTool(
    "rename_folder",
    { description: "Gives a folder another name.", inputSchema: folderSchema.extend({ ...inSpace, folderId }), annotations: { idempotentHint: true } },
    ({ space, folderId, name }) =>
      within(space, "editor", async ({ manageFolders }, spaceId) => {
        await manageFolders.rename(spaceId, folderId, name);
        return manageFolders.list(spaceId);
      }),
  );

  server.registerTool(
    "delete_folder",
    { description: "Deletes a folder. Its posts stay, in no folder.", inputSchema: z.object({ ...inSpace, folderId }), annotations: { destructiveHint: true } },
    ({ space, folderId }) =>
      within(space, "editor", async ({ manageFolders }, spaceId) => {
        await manageFolders.delete(spaceId, folderId);
        return manageFolders.list(spaceId);
      }),
  );

  server.registerTool(
    "move_to_folder",
    {
      description: "Puts a post in a folder, from list_folders, or takes it out of its folder with null. Works after the post is out too.",
      inputSchema: postId.extend(placeSchema.shape),
      annotations: { idempotentHint: true },
    },
    ({ space, id, folderId }) =>
      within(space, "editor", async ({ manageFolders, getPost }, spaceId) => {
        await manageFolders.place(spaceId, id, folderId);
        return getPost.execute(spaceId, id);
      }),
  );
}
