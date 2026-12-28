import type { Board } from "@scout/shared/board";

/** D1 takes a statement of 100 KB at most, and a slug takes about 15 bytes. */
const IN_STATEMENT = 2000;

/**
 * SQL that adds the boards the database does not have, due at once. The others stay as they are, so it can run
 * at every deploy. A slug is on a line of its own, which keeps the changes easy to read.
 */
export function boardsSql(boards: Board[]) {
  const statements = [...Map.groupBy(boards, ({ site }) => site)].flatMap(([site, ofSite]) =>
    Array.from({ length: Math.ceil(ofSite.length / IN_STATEMENT) }, (_, i) => {
      const slugs = ofSite.slice(i * IN_STATEMENT, (i + 1) * IN_STATEMENT).map(({ slug }) => JSON.stringify(slug).replaceAll("'", "''"));
      return `INSERT INTO boards (site, slug, next_check_at) SELECT '${site}', value, 0 FROM json_each('[\n${slugs.join(",\n")}\n]') WHERE true ON CONFLICT DO NOTHING;\n`;
    }),
  );
  return `-- Written by the collector (scout-collector:boards). Do not edit.\n${statements.join("\n")}`;
}
