import { type SiteOverview, siteNames } from "@scout/shared";
import { buttonClass, Card, Chip, SubmitButton } from "@foundry/ui";
import { Play, Settings } from "lucide-react";
import { Form, Link } from "react-router";
import { fromNow } from "../../lib/time";
import { RunStatus } from "./run-status";

/** One job site: its numbers, its last run, and what can be done about it. */
export function SiteCard({ site }: { site: SiteOverview }) {
  const { lastRun } = site;
  const numbers: [label: string, value: number][] = [
    ["Open jobs", site.openJobs],
    ["New in a day", site.newJobs],
    ["Boards", site.boards],
    ["Live", site.live],
    ["Waiting now", site.due],
    ["Failing", site.failing],
    ["Gone", site.missing],
  ];

  return (
    <Card>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold">{siteNames[site.site]}</h2>
          <Chip tone={site.enabled ? "brand" : "danger"}>{site.enabled ? "On" : "Off"}</Chip>
        </div>
        <dl className="space-y-1.5 text-sm">
          {numbers.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3">
              <dt className="text-muted">{label}</dt>
              <dd className="font-medium tabular-nums">{value.toLocaleString()}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-center gap-2 text-sm text-muted">
          {lastRun ? (
            <>
              <RunStatus run={lastRun} /> {fromNow(lastRun.startedAt)}
            </>
          ) : (
            "Has not run yet"
          )}
        </div>
        <div className="flex gap-2">
          <Form method="post">
            <input type="hidden" name="site" value={site.site} />
            <SubmitButton size="small" icon={<Play className="size-4" />}>
              Run now
            </SubmitButton>
          </Form>
          <Link to={`sites/${site.site}`} className={buttonClass({ variant: "secondary", size: "small" })}>
            <Settings className="size-4" />
            Settings
          </Link>
        </div>
      </div>
    </Card>
  );
}
