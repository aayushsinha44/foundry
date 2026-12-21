import type { Folder, IdleState, PlatformId, Post, TargetStatus } from "@cadence/shared";

type Sample = {
  title: string;
  /** A picture in public/landing. None for an idea that has no video yet. */
  picture?: string;
  /** Days from today it goes out, at `time`. None for one without a time, whose stage is `state`. */
  day?: number;
  time?: number;
  state?: IdleState;
  folder?: keyof typeof folderNames;
  /** Views on each channel it went out on. */
  views?: number;
  channels: Partial<Record<PlatformId, TargetStatus>>;
};

const folderNames = { recipes: "Recipes", trips: "Weekend trips", home: "Home and desk" };

const both = (status: TargetStatus) => ({ youtube: status, instagram: status });

const samples: Sample[] = [
  { title: "Ideas for spring", state: "draft", channels: {} },
  { title: "Pasta, three ways", state: "draft", folder: "recipes", channels: {} },
  { title: "Questions you asked me", picture: "sunrise", channels: both("draft") },
  { title: "Lunch in ten minutes", picture: "bowl", folder: "recipes", channels: { youtube: "draft" } },
  { title: "Three tips for better light", picture: "lamp", day: 0, time: 0, folder: "home", channels: { instagram: "processing" } },
  { title: "Morning routine in 30 seconds", picture: "sunrise", day: 1, time: 18, channels: both("scheduled") },
  { title: "Behind the scenes", picture: "camera", day: 3, time: 19.5, channels: { youtube: "scheduled" } },
  { title: "Five-minute pasta", picture: "bowl", day: 6, time: 12, folder: "recipes", channels: both("scheduled") },
  { title: "A walk by the sea", picture: "sea", day: 9, time: 18, folder: "trips", channels: { instagram: "scheduled" } },
  { title: "My desk setup", picture: "lamp", day: -1, time: 18, views: 6240, folder: "home", channels: both("published") },
  { title: "Soup for a cold day", picture: "bowl", day: -3, time: 9, views: 2310, folder: "recipes", channels: { youtube: "published" } },
  { title: "Plants that forgive you", picture: "plant", day: -5, time: 18, views: 9870, channels: both("published") },
  { title: "What is in my bag", picture: "camera", day: -8, time: 18, views: 15400, channels: both("published") },
  { title: "Sunday by the water", picture: "sea", day: -11, time: 10, views: 4120, folder: "trips", channels: { instagram: "published" } },
];

function timeOf({ day, time = 0 }: Sample) {
  if (day === undefined) return null;
  const at = new Date();
  if (day !== 0) {
    at.setDate(at.getDate() + day);
    at.setHours(Math.floor(time), (time % 1) * 60, 0, 0);
  }
  return at.toISOString();
}

/** Made-up posts for the landing page, around today, so that its examples are the app's own components. */
export const samplePosts = (): Post[] =>
  samples.map((sample) => ({
    id: sample.title,
    videoId: "",
    thumbnailId: sample.picture ?? null,
    title: sample.title,
    description: "",
    tags: [],
    madeWithAi: false,
    createdAt: new Date().toISOString(),
    publishAt: timeOf(sample),
    state: sample.state ?? "ready",
    folderId: sample.folder ?? null,
    targets: Object.entries(sample.channels).map(
      ([platform, status]) =>
        ({ channelId: platform, platform, settings: {}, status, url: null, error: null, views: sample.views ?? null }) as Post["targets"][number],
    ),
  }));

/** The folders the made-up posts are in. */
export const sampleFolders = (): Folder[] =>
  Object.entries(folderNames).map(([id, name]) => ({ id, name, posts: samples.filter(({ folder }) => folder === id).length }));

export const pictureUrl = (name: string) => `/landing/${name}.svg`;
