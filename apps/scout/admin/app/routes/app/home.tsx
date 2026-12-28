import { type RunPage, type Site, type SiteOverview, siteNames } from "@scout/shared";
import { Alert, redirectWithFlash } from "@foundry/ui";
import { change } from "@foundry/ui/api";
import { Link, Outlet } from "react-router";
import { RunTable } from "../../components/run-table";
import { SiteCard } from "../../components/site-card";
import { load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => titleOf("Overview");

const SHOWN_RUNS = 9;

export async function clientLoader() {
  const [sites, { runs }] = await Promise.all([load<SiteOverview[]>("/api/sites"), load<RunPage>("/api/runs")]);
  return { sites, runs: runs.slice(0, SHOWN_RUNS) };
}

/** Runs a site now, and waits for it: up to 20 boards, well under a minute. */
export async function clientAction({ request }: Route.ClientActionArgs) {
  const site = (await request.formData()).get("site") as Site;
  const { error } = await change("/api/runs", { body: { site } });
  return error ? { error } : redirectWithFlash("/home", "✅", `${siteNames[site]} was read`);
}

export default function Home({ loaderData: { sites, runs }, actionData }: Route.ComponentProps) {
  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="text-muted">Every 5 minutes, a run reads the boards that are due. Run now reads up to 20 of them.</p>
      </div>
      <Alert>{actionData?.error}</Alert>
      <div className="grid gap-4 md:grid-cols-3">
        {sites.map((site) => (
          <SiteCard key={site.site} site={site} />
        ))}
      </div>
      {runs.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Latest runs</h2>
            <Link to="/runs" className="text-sm font-medium text-brand-ink hover:underline">
              See all
            </Link>
          </div>
          <RunTable runs={runs} />
        </section>
      )}
      <Outlet context={sites} />
    </div>
  );
}
