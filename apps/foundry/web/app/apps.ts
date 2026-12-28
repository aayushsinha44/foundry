/** The repository, where every app's code is. */
export const REPOSITORY = "https://github.com/aayushsinha44/foundry";

export type App = { name: string; tagline: string; url: string; source: string; icon: string; points: string[] };

/** Each app in the repository. Add one here when it goes live. */
export const apps: App[] = [
  {
    name: "Folio",
    tagline: "Track expenses with the people you share them with.",
    url: "https://folio.aayushsinha.me",
    source: `${REPOSITORY}/tree/main/apps/folio`,
    icon: "/apps/folio.svg",
    points: [
      "Books for a home, a trip or a team, with the people in them",
      "Budgets by category, person or tag, with email alerts",
      "Reports of who paid and where it went, and CSV import and export",
    ],
  },
  {
    name: "Cadence",
    tagline: "Post your Shorts and Reels everywhere, on time.",
    url: "https://cadence.aayushsinha.me",
    source: `${REPOSITORY}/tree/main/apps/cadence`,
    icon: "/apps/cadence.svg",
    points: [
      "Upload a video once, for YouTube channels and Instagram accounts",
      "Post now, or schedule it, and see it all in a calendar",
      "Each channel's status and live link, with Try again",
    ],
  },
  {
    name: "Lipi",
    tagline: "Learn a new language, one step at a time.",
    url: "https://lipi.aayushsinha.me",
    source: `${REPOSITORY}/tree/main/apps/lipi`,
    icon: "/apps/lipi.svg",
    points: [
      "The same clear path for each: letters, numbers, words, sentences and grammar",
      "Sounds to hear, photos to see and a short quiz in each lesson",
      "Kannada and Odia today, with more Indian and international languages planned",
    ],
  },
  {
    name: "Scout",
    tagline: "Find remote software jobs, all in one place.",
    url: "https://scout.aayushsinha.me",
    source: `${REPOSITORY}/tree/main/apps/scout`,
    icon: "/apps/scout.svg",
    points: [
      "Read from thousands of companies' own job boards, through the day",
      "Filters for where you live, kind of work, level, skill and more",
      "Works with AI tools, which can search the jobs for you",
    ],
  },
];

/** What the apps are built with. */
export const stack = ["TypeScript", "Cloudflare Workers", "D1", "R2", "Queues", "Terraform", "React Router", "pnpm and moon"];
