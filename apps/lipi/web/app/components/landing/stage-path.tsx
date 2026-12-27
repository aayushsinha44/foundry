import { Card, Chip } from "@foundry/ui";
import { Sprout, TreeDeciduous, Trees } from "lucide-react";
import type { ReactNode } from "react";
import { languages } from "../../content";
import { stages } from "../../content/stages";
import type { StageId } from "../../content/types";

const icons: Record<StageId, ReactNode> = { seedling: <Sprout />, sapling: <TreeDeciduous />, banyan: <Trees /> };

/** Which languages have a stage so far. */
function readyIn(stage: StageId) {
  const ready = languages.filter((language) => language.units[stage]);
  return ready.length ? `Ready in ${ready.map(({ name }) => name).join(" and ")}.` : "Coming later.";
}

/** The three stages, and where each is ready. */
export function StagePath() {
  return (
    <section className="space-y-6">
      <h2 className="text-center text-2xl font-semibold tracking-tight text-balance sm:text-3xl">Grow from the first letter</h2>
      <ol className="grid gap-4 lg:grid-cols-3">
        {stages.map((stage) => (
          <li key={stage.id}>
            <Card>
              <div className="space-y-3">
                <span className="inline-flex rounded-xl bg-brand-soft p-2.5 text-brand-ink [&>svg]:size-6">{icons[stage.id]}</span>
                <h3 className="flex items-center gap-2 text-lg font-semibold">
                  {stage.name}
                  <Chip>{stage.level}</Chip>
                </h3>
                <p className="text-sm text-pretty text-muted">{stage.text}</p>
                <p className="text-sm font-medium">{readyIn(stage.id)}</p>
              </div>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  );
}
