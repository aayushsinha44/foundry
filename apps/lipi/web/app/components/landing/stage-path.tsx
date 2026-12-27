import { Card, Chip } from "@foundry/ui";
import { Sprout, TreeDeciduous, Trees } from "lucide-react";
import type { ReactNode } from "react";
import { stages } from "../../content/stages";
import type { Language, StageId } from "../../content/types";

const icons: Record<StageId, ReactNode> = { seedling: <Sprout />, sapling: <TreeDeciduous />, banyan: <Trees /> };

/** The three stages, and which of them a language has. */
export function StagePath({ language }: { language: Language }) {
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
                  <Chip>{language.units[stage.id] ? stage.level : "Coming later"}</Chip>
                </h3>
                <p className="text-sm text-pretty text-muted">{stage.text}</p>
              </div>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  );
}
