import kannada from "./kn/credits.json";

export type Credit = { title: string; page: string; author: string; license: string; licenseUrl: string };

/** Who made each photo, by language and item. */
export const credits: Record<string, Record<string, Credit>> = { kn: kannada };
