import { type Company, nameKey } from "./company.ts";

function hostOf(website?: string) {
  if (!website || !URL.canParse(website)) return;
  return new URL(website).hostname.replace(/^(www|jobs|careers)\./, "");
}

/** Joins entries for the same company: the same website, or the same name unless their websites differ. */
export function merge(entries: Company[]) {
  const companies = new Set<Company>();
  const byHost = new Map<string, Company>();
  const byName = new Map<string, Company>();

  for (const entry of entries) {
    const host = hostOf(entry.website);
    const name = nameKey(entry.name);
    const sameName = byName.get(name);
    const known = (host && byHost.get(host)) || (sameName && !(host && sameName.website) ? sameName : undefined);
    const company = known ?? { ...entry };

    if (known) {
      known.website ??= entry.website;
      known.careersUrl ??= entry.careersUrl;
      known.board ??= entry.board;
      known.sources = [...new Set([...known.sources, ...entry.sources])];
    }
    companies.add(company);
    if (host) byHost.set(host, company);
    if (!byName.has(name)) byName.set(name, company);
  }
  return [...companies].sort((a, b) => a.name.localeCompare(b.name, "en"));
}
