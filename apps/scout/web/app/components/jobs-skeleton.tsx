import { Card, Skeleton } from "@foundry/ui";

/** Stands in for the jobs page while it loads: its title, filters and a few jobs. */
export function JobsSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-7 w-44" />
        <Skeleton className="h-4 w-32" />
      </div>
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-9 w-3/4" />
      <Card flush>
        <div className="divide-y divide-line">
          {[1, 2, 3, 4, 5, 6].map((row) => (
            <div key={row} className="space-y-2.5 px-5 py-4">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3.5 w-1/3" />
              <Skeleton className="h-5 w-2/3" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
