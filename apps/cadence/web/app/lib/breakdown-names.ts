import type { BreakdownId } from "@cadence/shared";

/** YouTube's keys that do not read well by themselves. */
const names: Record<string, string> = {
  SHORTS: "Shorts feed",
  SHORTS_FEED: "Shorts feed",
  SHORTS_CONTENT_LINKS: "Links in Shorts",
  SUBSCRIBER: "Home and subscriptions",
  YT_SEARCH: "YouTube search",
  YT_CHANNEL: "Channel pages",
  YT_OTHER_PAGE: "Other YouTube pages",
  YT_OTHER: "Elsewhere on YouTube",
  RELATED_VIDEO: "Suggested videos",
  EXT_URL: "Other websites and apps",
  NO_LINK_OTHER: "Direct or unknown",
  NO_LINK_EMBEDDED: "Embedded in a website",
  END_SCREEN: "End screens",
  SOUND_PAGE: "Sound pages",
  WATCH: "The video's page",
  BROWSE: "Home page",
  SUBSCRIBED: "Subscribers",
  UNSUBSCRIBED: "Not subscribed",
  TV: "TV",
  IOS: "iOS",
  MACINTOSH: "macOS",
  WEBOS: "webOS",
  UNKNOWN_PLATFORM: "Unknown",
  WHATS_APP: "WhatsApp",
  WHATS_APP_BUSINESS: "WhatsApp Business",
  COPY_PASTE: "Copied link",
  user_specified: "Another gender",
  CORE: "YouTube",
  KIDS: "YouTube Kids",
  MUSIC: "YouTube Music",
  GAMING: "YouTube Gaming",
};

const countries = new Intl.DisplayNames(undefined, { type: "region", fallback: "code" });

/** Breakdowns whose keys are already words to read. */
const asTheyAre: BreakdownId[] = ["searches", "hashtags", "related", "websites", "embeds", "cities"];

/** What to call a row: search words, websites and the like as they are, and YouTube's keys in plain words. */
export function nameOfKey(id: BreakdownId, key: string) {
  if (asTheyAre.includes(id)) return key;
  if (id === "countries") return key === "ZZ" ? "Unknown" : countries.of(key) ?? key;
  if (id === "ages") return key.replace("age", "").replace(/-$/, " and over").replace("-", " to ");
  const words = key.replaceAll("_", " ").toLowerCase();
  return names[key] ?? words.charAt(0).toUpperCase() + words.slice(1);
}
