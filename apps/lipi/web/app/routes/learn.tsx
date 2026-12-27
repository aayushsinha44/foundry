import { BackLink, Chip, SiteHeader } from "@foundry/ui";
import { findLanguage, lessonsOf } from "../content";
import { stages } from "../content/stages";
import { LessonCard } from "../components/lesson-card";
import { ProgressSummary } from "../components/progress-summary";
import { ResetButton } from "../components/reset-button";
import { APP_NAME } from "../lib/app-name";
import { progressKey, useProgress } from "../lib/progress";
import type { Route } from "./+types/learn";
import NotFound from "./not-found";

export const meta: Route.MetaFunction = ({ params }) => [
  { title: `Learn ${findLanguage(params.language)?.name ?? "a language"}: ${APP_NAME}` },
];

/** Every lesson of a language, by stage, with what is done and what is next. */
export default function Learn({ params }: Route.ComponentProps) {
  const progress = useProgress();
  const language = findLanguage(params.language);
  if (!language) return <NotFound />;

  const next = lessonsOf(language).find((lesson) => !progress[progressKey(language, lesson)]?.passedAt);

  return (
    <>
      <SiteHeader name={APP_NAME} />
      <main className="mx-auto max-w-5xl space-y-12 px-4 py-8 sm:px-6 sm:py-10">
        <div className="space-y-6">
          <BackLink to="/learn" label="All languages" />
          <ProgressSummary language={language} next={next} />
        </div>
        {stages.map((stage) => (
          <section key={stage.id} className="space-y-6">
            <div className="space-y-1">
              <h2 className="flex items-center gap-3 text-2xl font-semibold tracking-tight">
                {stage.name}
                <Chip>{language.units[stage.id] ? stage.level : "Coming later"}</Chip>
              </h2>
              <p className="text-muted">{stage.text}</p>
            </div>
            {language.units[stage.id]?.map((unit) => (
              <div key={unit.title} className="space-y-3">
                <h3 className="font-semibold">{unit.title}</h3>
                <p className="text-sm text-muted">{unit.text}</p>
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {unit.lessons.map((lesson) => (
                    <LessonCard key={lesson.id} language={language} lesson={lesson} isNext={lesson === next} />
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ))}
        <ResetButton
          label="Reset everything"
          title="Reset everything?"
          text="This clears your results in every lesson on this device. It cannot be undone."
        />
      </main>
    </>
  );
}
