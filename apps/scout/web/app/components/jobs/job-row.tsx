import { fields, type Job, levels, skills } from "@scout/shared";
import { Chip, withParams } from "@foundry/ui";
import { ExternalLink, MapPin } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { ago } from "../../lib/ago";

const SHOWN_SKILLS = 5;

/** One job. Its title opens the company's own posting, and its company shows only that one's jobs. */
export function JobRow({ job }: { job: Job }) {
  const [params] = useSearchParams();
  const more = job.skills.length - SHOWN_SKILLS;

  return (
    <li className="space-y-2 px-4 py-4 sm:px-5">
      <div className="flex items-start justify-between gap-4">
        <a href={job.url} target="_blank" rel="noopener noreferrer" className="group min-w-0 font-medium text-pretty hover:text-brand-ink hover:underline">
          {job.title}
          <ExternalLink className="ml-1.5 inline size-3.5 text-muted group-hover:text-brand-ink" aria-label="Opens the company's page" />
        </a>
        <time dateTime={new Date(job.postedAt).toISOString()} className="shrink-0 text-xs leading-6 text-muted">
          {ago(job.postedAt)}
        </time>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
        <Link to={withParams(params, { company: job.company })} className="font-medium text-ink hover:underline">
          {job.company}
        </Link>
        <span className="flex min-w-0 items-center gap-1.5">
          <MapPin className="size-3.5 shrink-0" />
          <span className="line-clamp-2">{job.location || "Remote"}</span>
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {job.level !== "unstated" && <Chip tone="brand">{levels[job.level]}</Chip>}
        <Chip tone="brand">{fields[job.field]}</Chip>
        {job.skills.slice(0, SHOWN_SKILLS).map((skill) => (
          <Chip key={skill}>{skills[skill]}</Chip>
        ))}
        {more > 0 && <Chip>+{more}</Chip>}
      </div>
    </li>
  );
}
