import { AppError } from "@foundry/api";
import type { FolderRepository } from "./ports/folder-repository";

/** A space's folders, and which one a post is in. That can change after the post is out, as it never goes to a platform. */
export class ManageFolders {
  constructor(private folders: FolderRepository) {}

  list(spaceId: string) {
    return this.folders.list(spaceId);
  }

  /** Stops when the space has no such folder. */
  async check(spaceId: string, id: string) {
    if (!(await this.folders.list(spaceId)).some((folder) => folder.id === id)) throw gone();
  }

  async create(spaceId: string, name: string) {
    await this.checkName(spaceId, name);
    const id = crypto.randomUUID();
    await this.folders.create(spaceId, id, name);
    return { id };
  }

  async rename(spaceId: string, id: string, name: string) {
    await this.checkName(spaceId, name, id);
    if (!(await this.folders.rename(spaceId, id, name))) throw gone();
  }

  async delete(spaceId: string, id: string) {
    if (!(await this.folders.delete(spaceId, id))) throw gone();
  }

  async place(spaceId: string, postId: string, folderId: string | null) {
    if (!(await this.folders.place(spaceId, postId, folderId))) throw new AppError("not_found", "This post or folder no longer exists.");
  }

  /** Two folders with one name could not be told apart. */
  private async checkName(spaceId: string, name: string, except?: string) {
    const same = (await this.folders.list(spaceId)).some((folder) => folder.id !== except && folder.name.toLowerCase() === name.toLowerCase());
    if (same) throw new AppError("conflict", `There is already a folder called ${name}.`);
  }
}

const gone = () => new AppError("not_found", "This folder no longer exists.");
