/** Where to find me. */
export const GITHUB = "https://github.com/aayushsinha44";
export const LINKEDIN = "https://www.linkedin.com/in/aayushsinha44/";
export const EMAIL = "hello@aayushsinha.me";

export const FOUNDRY = { url: "https://foundry.aayushsinha.me", source: `${GITHUB}/foundry` };

export type Project = { name: string; about: string; url: string };

/** The apps that run on Foundry. */
export const foundryApps: Project[] = [
  {
    name: "Folio",
    about: "Track expenses with the people you share them with, set budgets and see where the money goes.",
    url: "https://folio.aayushsinha.me",
  },
  {
    name: "Cadence",
    about: "Upload a Short or Reel once, and have it posted to YouTube and Instagram on time.",
    url: "https://cadence.aayushsinha.me",
  },
  {
    name: "Lipi",
    about: "A structured way to learn languages, Indian and international, from the first letter to full sentences.",
    url: "https://lipi.aayushsinha.me",
  },
  {
    name: "Scout",
    about: "Find remote software jobs from thousands of companies' own job boards, in one place.",
    url: "https://scout.aayushsinha.me",
  },
];
