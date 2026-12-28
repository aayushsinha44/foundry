import type { Run } from "@scout/shared";
import { Chip } from "@foundry/ui";
import { LONGEST_RUN } from "../../lib/time";

/** How a run went, in a word. */
export function RunStatus({ run }: { run: Run }) {
  if (run.error) return <Chip tone="danger">Stopped early</Chip>;
  if (run.finishedAt) return run.failed > 0 ? <Chip>Done, {run.failed} failed</Chip> : <Chip tone="brand">Done</Chip>;
  return Date.now() - run.startedAt > LONGEST_RUN ? <Chip tone="danger">Cut off</Chip> : <Chip>Running</Chip>;
}
