import { FeatureGrid } from "@foundry/ui";
import { BadgeCheck, CalendarClock, Globe, Link2, ListFilter, RefreshCw } from "lucide-react";

const features = [
  { icon: <BadgeCheck />, title: "From the company itself", text: "Jobs come from companies' own job boards, never from a recruiter or an ad. You apply on the company's page." },
  { icon: <Globe />, title: "Remote, from where you are", text: "Many remote jobs are only for some countries. Pick yours, and see those open to it, its region or the whole world." },
  { icon: <ListFilter />, title: "Every filter together", text: "Kind of work, level, skill, company and how new it is, with a search over all of it." },
  { icon: <RefreshCw />, title: "Read again all day", text: "Companies that are hiring remotely are read every few hours, and jobs that are gone go away." },
  { icon: <CalendarClock />, title: "Newest first", text: "See what was posted in the last day, and be among the first to apply." },
  { icon: <Link2 />, title: "Keep a search", text: "The address holds your filters. Bookmark it, or send it to a friend." },
];

export const Features = () => <FeatureGrid title="Less searching, more applying" features={features} />;
