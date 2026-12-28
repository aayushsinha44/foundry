import { type Run, siteNames } from "@scout/shared";
import { Card } from "@foundry/ui";
import { fromNow, seconds } from "../../lib/time";
import { RunStatus } from "./run-status";

const headings = ["Started", "Site", "Status", "Boards", "New", "Closed", "Took"];

export function RunTable({ runs }: { runs: Run[] }) {
  return (
    <Card flush>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap tabular-nums">
          <thead className="text-xs text-muted">
            <tr>
              {headings.map((heading) => (
                <th key={heading} className="px-4 py-3 font-medium">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line border-t border-line">
            {runs.map((run) => (
              <tr key={run.id}>
                <td className="px-4 py-3" title={new Date(run.startedAt).toLocaleString()}>
                  {fromNow(run.startedAt)}
                  {run.trigger === "manual" && <span className="text-muted">, by hand</span>}
                </td>
                <td className="px-4 py-3">{siteNames[run.site]}</td>
                <td className="px-4 py-3">
                  <RunStatus run={run} />
                  {run.error && <p className="mt-1 max-w-xs text-xs text-pretty whitespace-normal text-danger-ink">{run.error}</p>}
                </td>
                <td className="px-4 py-3">{run.boards}</td>
                <td className="px-4 py-3">{run.added}</td>
                <td className="px-4 py-3">{run.closed}</td>
                <td className="px-4 py-3">{run.finishedAt ? seconds(run.startedAt, run.finishedAt) : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
