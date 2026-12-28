import { countries, fields, levels, placeName, postedWithin, regions, siteNames, skills } from "@scout/shared";

const optionsOf = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));
const byLabel = (a: { label: string }, b: { label: string }) => a.label.localeCompare(b.label, "en");

const countryNames = Object.fromEntries((Object.keys(countries) as (keyof typeof countries)[]).map((code) => [code, placeName(code)]));

/** The filters that are a choice from a list, by their name in the address. */
export const selects = [
  { name: "place", label: "Where you work from", all: "Anywhere", options: [...optionsOf(regions), ...optionsOf(countryNames).sort(byLabel)] },
  { name: "field", label: "Kind of work", all: "All kinds", options: optionsOf(fields) },
  { name: "level", label: "Level", all: "All levels", options: optionsOf(levels) },
  { name: "skill", label: "Skill", all: "All skills", options: optionsOf(skills).sort(byLabel) },
  { name: "posted", label: "Posted", all: "Any time", options: optionsOf(postedWithin) },
  { name: "site", label: "Listed on", all: "All job boards", options: optionsOf(siteNames) },
];
