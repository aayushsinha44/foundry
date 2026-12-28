import { filterNames } from "@scout/shared";
import { Button, buttonClass, controlClass, FilterSelect, withParams } from "@foundry/ui";
import { Building2, Search, X } from "lucide-react";
import { Form, Link, useNavigate, useSearchParams } from "react-router";
import { selects } from "../../lib/filter-options";

/** Search and every filter. They are kept in the address, so a search can be saved or sent. */
export function JobFilters() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const set = (changes: Record<string, string | null>) => navigate(withParams(params, changes), { preventScrollReset: true });
  const company = params.get("company");

  return (
    <div className="space-y-3">
      <Form
        role="search"
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          set({ search: String(new FormData(event.currentTarget).get("search")).trim() });
        }}
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-3 left-3 size-4 text-muted" />
          {/* The key empties it when the filters are cleared. */}
          <input
            key={params.get("search")}
            type="search"
            name="search"
            aria-label="Search jobs"
            placeholder="Title, company or skill"
            maxLength={100}
            defaultValue={params.get("search") ?? ""}
            className={`${controlClass} pl-9`}
          />
        </div>
        <Button>Search</Button>
      </Form>
      <div className="flex flex-wrap items-center gap-2">
        {selects.map(({ name, label, all, options }) => (
          <FilterSelect
            key={name}
            label={label}
            options={[{ value: "", label: all }, ...options]}
            value={params.get(name) ?? ""}
            onChange={(event) => set({ [name]: event.target.value, ...(name === "place" && !event.target.value && { unstated: null }) })}
          />
        ))}
        {company && (
          <button type="button" onClick={() => set({ company: null })} aria-label={`Stop showing only ${company}`} className={buttonClass({ variant: "secondary", size: "small" })}>
            <Building2 className="size-4 text-muted" />
            <span className="max-w-40 truncate">{company}</span>
            <X className="size-4 text-muted" />
          </button>
        )}
        {filterNames.some((name) => params.has(name)) && (
          <Link to="/home" preventScrollReset className={buttonClass({ variant: "quiet", size: "small" })}>
            <X className="size-4" />
            Clear
          </Link>
        )}
      </div>
      {params.has("place") && (
        <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            className="size-4 accent-brand"
            checked={params.has("unstated")}
            onChange={(event) => set({ unstated: event.target.checked ? "yes" : null })}
          />
          Also show jobs that only say "Remote", without where
        </label>
      )}
    </div>
  );
}
