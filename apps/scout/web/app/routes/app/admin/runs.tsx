import { type RunPage, siteNames } from "@scout/shared";
import { CursorPages, EmptyState } from "@foundry/ui";
import { load } from "@foundry/ui/api";
import { Timer } from "lucide-react";
import { Filters } from "../../../components/admin/filters";
import { RunTable } from "../../../components/admin/run-table";
import { titleOf } from "../../../lib/app-name";
import type { Route } from "./+types/runs";

export const meta: Route.MetaFunction = () => titleOf("Runs, admin");

export const clientLoader = ({ request }: Route.ClientLoaderArgs) => load<RunPage>(`/api/admin/runs${new URL(request.url).search}`);

export default function Runs({ loaderData: { runs, next } }: Route.ComponentProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Runs</h1>
        <Filters filters={[{ name: "site", label: "Site", all: "All sites", labels: siteNames }]} />
      </div>
      {runs.length > 0 ? <RunTable runs={runs} /> : <EmptyState icon={<Timer />} title="No runs yet" text="They are kept for 14 days." />}
      <CursorPages next={next === null ? null : String(next)} />
    </div>
  );
}
