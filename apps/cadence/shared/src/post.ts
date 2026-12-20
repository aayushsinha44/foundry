import { z } from "zod";
import type { Media } from "./media";
import { type IdleState, whenSchema } from "./schedule";
import { allows, type Role } from "./space";
import { stages } from "./stage";
import { captionProblem, defaultCaption, youtubeCategories, youtubePrivacy, youtubeTagsLength } from "./platforms";

const noAngles = (text: string) => !/[<>]/.test(text);
const angles = "YouTube does not allow < or >";

/** A yes or no that must be given before a post is ready. Null until then. */
const answer = z.boolean().nullable().default(null);

export const youtubeSettingsSchema = z.object({
  privacy: z.enum(youtubePrivacy.map(({ value }) => value) as ["public", "unlisted", "private"]),
  categoryId: z.enum(youtubeCategories.map(({ value }) => value) as [string, ...string[]], "Choose a category"),
  /** Required by YouTube, for children's privacy law. Instagram has no such setting. */
  madeForKids: answer,
  notifySubscribers: z.boolean(),
  /** Asks YouTube to show it as a Short: only for upright or square videos of up to 3 minutes. */
  short: z.boolean(),
});

export const instagramSettingsSchema = z.object({
  /** Empty for the default: the description, then the tags as hashtags. */
  caption: z.string().trim(),
  shareToFeed: z.boolean(),
});

/** A post on one channel. The API checks that the channel is the user's, and on this platform. */
export const targetSchema = z.discriminatedUnion("platform", [
  z.object({ channelId: z.string().min(1), platform: z.literal("youtube"), settings: youtubeSettingsSchema }),
  z.object({ channelId: z.string().min(1), platform: z.literal("instagram"), settings: instagramSettingsSchema }),
]);

const listed = new Intl.ListFormat("en");

/** Whether a post saved this way may miss things, as an idea does. */
export const isUnfinished = (when: string) => when === "draft" || when === "aside";

type Needed = { videoId: string | null; madeWithAi: boolean | null; targets: z.infer<typeof targetSchema>[] };

/** What a post must have before it is ready, or goes out, and does not. */
const missingFrom = ({ videoId, madeWithAi, targets }: Needed) => [
  ...(videoId ? [] : ["a video that has finished uploading"]),
  ...(madeWithAi === null ? ["an answer about AI"] : []),
  ...(targets.length > 0 ? [] : ["a channel"]),
  ...(targets.some((target) => target.platform === "youtube" && target.settings.madeForKids === null) ? ["an answer about kids"] : []),
];

/** Everything about a post. A draft needs only its title, and the rest once it is ready or goes out. */
export const postSchema = z
  .object({
    videoId: z.string().min(1).nullable().default(null),
    thumbnailId: z.string().min(1).nullable().default(null),
    title: z.string().trim().min(1, "Enter a title").max(100, "Use 100 characters or fewer").refine(noAngles, angles),
    description: z.string().trim().max(5000, "Use 5,000 characters or fewer").refine(noAngles, angles).default(""),
    tags: z
      .array(z.string().trim().min(2, "Use tags of 2 characters or more").max(100, "Use tags of 100 characters or fewer"))
      .refine((tags) => youtubeTagsLength(tags) <= 500, "Tags add up to more than YouTube's 500 characters")
      .default([]),
    /** Shown as a label on both platforms. */
    madeWithAi: answer,
    when: whenSchema,
    /** The channels it goes to, each with its platform's settings. */
    targets: z
      .array(targetSchema)
      .refine((targets) => new Set(targets.map(({ channelId }) => channelId)).size === targets.length, "Choose each channel once")
      .default([]),
  })
  .superRefine((post, context) => {
    if (isUnfinished(post.when.type)) return;
    const missing = missingFrom(post);
    if (missing.length > 0) context.addIssue({ code: "custom", message: `It still needs ${listed.format(missing)}.` });
    for (const target of post.targets) {
      const problem = target.platform === "instagram" && captionProblem(captionOf(post, target.settings));
      if (problem) context.addIssue({ code: "custom", message: problem, path: ["targets"] });
    }
  });

export type PostInput = z.infer<typeof postSchema>;
export type YoutubeSettings = z.infer<typeof youtubeSettingsSchema>;
export type InstagramSettings = z.infer<typeof instagramSettingsSchema>;
export type Target = z.infer<typeof targetSchema>;

/** Where a post is on one channel. It is posted once, and cannot change while or after it is. */
export const targetStatuses = ["draft", "scheduled", "posting", "processing", "published", "failed"] as const;
export type TargetStatus = (typeof targetStatuses)[number];

/** A post on one channel, with how far it got: its live address and latest views once published, or why it failed. */
export type TargetState = Target & { status: TargetStatus; url: string | null; error: string | null; views: number | null };

export type Post = Omit<PostInput, "when" | "targets"> & {
  id: string;
  createdAt: string;
  /** When it goes out. Null until it has a time, and `state` then says how far it is. */
  publishAt: string | null;
  state: IdleState;
  /** Null in no folder. Changed apart from the post, so saving one leaves it. */
  folderId: string | null;
  targets: TargetState[];
};

/** A post that has started going out on a channel can no longer change. */
export const isLocked = (post: Pick<Post, "targets">) =>
  post.targets.some(({ status }) => status === "posting" || status === "processing" || status === "published");

/** Whether a role can change or delete a post: one that has a time, or went out, takes a publisher. */
export const mayWrite = (role: Role, post?: Pick<Post, "publishAt">) => allows(role, post?.publishAt ? "publisher" : "editor");

/** Posts on a page of the home grid. */
export const POSTS_PER_PAGE = 30;

/**
 * Which posts to list: a page after the post with the id `after`, newest first, or every post that goes out
 * between `from` and `to`, for the calendar, or for the board every post that is not out everywhere yet and
 * those that went out from `postedSince` on. `stages` keeps only posts in those, such as "draft,posted".
 * Without it, those set aside are left out. `folder` keeps those in one folder, or in none with "unsorted".
 */
export const postQuerySchema = z.object({
  folder: z.string().min(1).optional(),
  after: z.string().optional(),
  from: z.iso.datetime({ offset: true }).optional(),
  to: z.iso.datetime({ offset: true }).optional(),
  postedSince: z.iso.datetime({ offset: true }).optional(),
  stages: z
    .string()
    .refine((value) => value.split(",").every((stage) => (stages as readonly string[]).includes(stage)), `Use ${stages.join(", ")}`)
    .optional(),
});

export type PostQuery = z.infer<typeof postQuerySchema>;

/** A page of posts. `next` is the id of the last one, to ask for the page after it, or null on the last page. */
export type PostPage = { posts: Post[]; next: string | null };

/** A post with what is known about its video, for editing it. No video once it is out on every channel. */
export type PostWithVideo = Post & { video: Media | null };

/** The caption that goes to an Instagram channel. */
export const captionOf = ({ description, tags }: Pick<PostInput, "description" | "tags">, settings: InstagramSettings) =>
  settings.caption || defaultCaption(description, tags);
