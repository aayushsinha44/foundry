import type { Folder } from "@cadence/shared";
import { useRouteLoaderData } from "react-router";
import { pathIn } from "./space";

/** The space's folders, which its layout loads once for every page in it. */
export const useFolders = () => (useRouteLoaderData("space") as Folder[] | undefined) ?? [];

/** Where the posts of a folder are listed, or with none, those in no folder. */
export const folderPage = (spaceId: string | undefined, folderId: string | null) => pathIn(spaceId, folderId ? `/home?folder=${folderId}` : "/home");

/** What posts in no folder are called. */
export const UNSORTED_LABEL = "Unsorted";

/** Folders to choose from in a form, where an empty value is none. */
export const folderOptions = (folders: Folder[]) => [{ value: "", label: UNSORTED_LABEL }, ...folders.map(({ id, name }) => ({ value: id, label: name }))];
