import list from "./credits.json";

export type Credit = { title: string; page: string; author: string; license: string; licenseUrl: string };

/** Who made each photo, by its name. Languages share photos. */
export const credits: Record<string, Credit> = list;
