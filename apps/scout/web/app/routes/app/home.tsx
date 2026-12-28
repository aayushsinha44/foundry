import { type JobPage, filterNames, jobQuerySchema } from "@scout/shared";
import { buttonClass, Card, CursorPages, EmptyState } from "@foundry/ui";
import { load } from "@foundry/ui/api";
import { SearchX } from "lucide-react";
import { Link, useNavigation } from "react-router";
import { JobFilters } from "../../components/jobs/job-filters";
import { JobRow } from "../../components/jobs/job-row";
import { titleOf } from "../../lib/app-name";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => titleOf("Jobs");

/** The address holds the filters and the page, so both can be shared and kept. One that is not valid is left out. */
export function clientLoader({ request }: Route.ClientLoaderArgs) {
  const given = new URL(request.url).searchParams;
  const params = new URLSearchParams();
  for (const name of [...filterNames, "after"] as const) {
    const value = given.get(name);
    if (value && jobQuerySchema.shape[name].safeParse(value).success) params.set(name, value);
  }
  return load<JobPage>(`/api/jobs?${params}`);
}

export default function Home({ loaderData: { jobs, next, count } }: Route.ComponentProps) {
  const isLoading = useNavigation().location?.pathname === "/home";

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Remote software jobs</h1>
        <p className="text-muted" aria-live="polite">
          {count.toLocaleString()} open {count === 1 ? "job" : "jobs"}, newest first
        </p>
      </div>
      <JobFilters />
      <div className={`space-y-4 transition-opacity ${isLoading ? "opacity-50" : ""}`}>
        {jobs.length > 0 ? (
          <>
            <Card flush>
              <ul className="divide-y divide-line">
                {jobs.map((job) => (
                  <JobRow key={job.id} job={job} />
                ))}
              </ul>
            </Card>
            <CursorPages next={next === null ? null : String(next)} />
          </>
        ) : (
          <EmptyState
            icon={<SearchX />}
            title="No jobs match"
            text="Take a filter away, or search for fewer words."
            action={
              <Link to="/home" className={buttonClass({ variant: "secondary" })}>
                Clear all filters
              </Link>
            }
          />
        )}
      </div>
    </div>
  );
}
