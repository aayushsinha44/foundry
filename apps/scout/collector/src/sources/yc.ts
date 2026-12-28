import type { Company } from "../company.ts";
import { getJson } from "../get.ts";

export async function yc(): Promise<Company[]> {
  const companies = await getJson<{ name: string; website: string }[]>("https://yc-oss.github.io/api/companies/hiring.json");
  return companies.map(({ name, website }) => ({ name: name.trim(), website: website || undefined, sources: ["yc"] }));
}
