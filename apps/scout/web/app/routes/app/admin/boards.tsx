import { type BoardPage, boardStates, siteNames } from "@scout/shared";
import { Alert, buttonClass, CursorPages, controlClass, EmptyState, redirectWithFlash } from "@foundry/ui";
import { change, load } from "@foundry/ui/api";
import { Building2, Plus } from "lucide-react";
import { Form, Link, Outlet, useSearchParams } from "react-router";
import { BoardTable } from "../../../components/admin/board-table";
import { Filters } from "../../../components/admin/filters";
import { titleOf } from "../../../lib/app-name";
import type { Route } from "./+types/boards";

export const meta: Route.MetaFunction = () => titleOf("Boards, admin");

export const clientLoader = ({ request }: Route.ClientLoaderArgs) => {
  const params = new URL(request.url).searchParams;
  return load<BoardPage>(`/api/admin/boards?${params}`);
};

/** Reads one board now. */
export async function clientAction({ request }: Route.ClientActionArgs) {
  const form = await request.formData();
  const { data, error } = await change<{ failed: boolean; added: number; closed: number }>(`/api/admin/boards/${form.get("id")}/check`, { method: "POST" });
  if (error || data?.failed) return { error: error ?? `${form.get("slug")} could not be read. Its error is below.` };
  const { pathname, search } = new URL(request.url);
  return redirectWithFlash(pathname + search, "✅", `${form.get("slug")}: ${data!.added} new, ${data!.closed} closed`);
}

export default function Boards({ loaderData: { boards, next }, actionData }: Route.ComponentProps) {
  const [params] = useSearchParams();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Boards</h1>
        <Link to="add" className={buttonClass()}>
          <Plus className="size-4" />
          Add boards
        </Link>
      </div>
      <Alert>{actionData?.error}</Alert>
      <div className="flex flex-wrap items-center gap-2">
        <Form className="w-full sm:w-64">
          {["site", "state"].map((name) => params.has(name) && <input key={name} type="hidden" name={name} value={params.get(name)!} />)}
          <input type="search" name="search" aria-label="Find a board" placeholder="Find a company" defaultValue={params.get("search") ?? ""} className={controlClass} />
        </Form>
        <Filters
          filters={[
            { name: "site", label: "Site", all: "All sites", labels: siteNames },
            { name: "state", label: "State", all: "Any state", labels: boardStates },
          ]}
        />
      </div>
      {boards.length > 0 ? <BoardTable boards={boards} /> : <EmptyState icon={<Building2 />} title="No boards here" text="Add some, or change the filters." />}
      <CursorPages next={next === null ? null : String(next)} />
      <Outlet />
    </div>
  );
}
