import type { Folder } from "@cadence/shared";
import { useRouteLoaderData } from "react-router";

/** The space's folders, which its layout loads once for every page in it. */
export const useFolders = () => (useRouteLoaderData("space") as Folder[] | undefined) ?? [];

/** What posts in no folder are called. */
export const UNSORTED_LABEL = "Unsorted";

/** Folders to choose from in a form, where an empty value is none. */
export const folderOptions = (folders: Folder[]) => [{ value: "", label: UNSORTED_LABEL }, ...folders.map(({ id, name }) => ({ value: id, label: name }))];
