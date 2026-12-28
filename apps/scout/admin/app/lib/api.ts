import { load as loadFrom } from "@foundry/ui/api";

/** Loads data for a page. The first page is the sign-in one here. */
export const load = <T>(path: string) => loadFrom<T>(path, "/");
