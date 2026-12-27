import type { ReactNode } from "react";
import { Card } from "./card";

type Props = { title: string; features: { icon: ReactNode; title: string; text: string }[] };

/** What an app does, as small cards, on its landing page. */
export function FeatureGrid({ title, features }: Props) {
  return (
    <section className="space-y-6">
      <h2 className="text-center text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ icon, title, text }) => (
          <Card key={title}>
            <div className="space-y-3">
              <span className="inline-flex rounded-xl bg-brand-soft p-2.5 text-brand-ink [&>svg]:size-5">{icon}</span>
              <h3 className="font-semibold">{title}</h3>
              <p className="text-sm text-pretty text-muted">{text}</p>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
