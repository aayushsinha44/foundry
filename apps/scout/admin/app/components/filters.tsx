import { FilterSelect, withParams } from "@foundry/ui";
import { useNavigate, useSearchParams } from "react-router";

type Props = { filters: { name: string; label: string; all: string; labels: Record<string, string> }[] };

/** Selects that narrow a list down, kept in the address. */
export function Filters({ filters }: Props) {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  return filters.map(({ name, label, all, labels }) => (
    <FilterSelect
      key={name}
      label={label}
      options={[{ value: "", label: all }, ...Object.entries(labels).map(([value, label]) => ({ value, label }))]}
      value={params.get(name) ?? ""}
      onChange={(event) => navigate(withParams(params, { [name]: event.target.value }))}
    />
  ));
}
