import { BackLink, SiteHeader } from "@foundry/ui";
import { useEffect, useState } from "react";
import { LessonPlayer } from "../components/lesson/lesson-player";
import { ResetButton } from "../components/reset-button";
import { findLanguage, lessonsOf } from "../content";
import { APP_NAME } from "../lib/app-name";
import { saveLesson } from "../lib/media";
import { progressKey } from "../lib/progress";
import type { Route } from "./+types/lesson";
import NotFound from "./not-found";

function find({ language: code, lesson: id }: Route.ComponentProps["params"]) {
  const language = findLanguage(code);
  const lessons = language ? lessonsOf(language) : [];
  const index = lessons.findIndex((lesson) => lesson.id === id);
  return { language, lesson: lessons[index], next: lessons[index + 1] };
}

export const meta: Route.MetaFunction = ({ params }) => {
  const { language, lesson } = find(params);
  return [{ title: lesson ? `${lesson.title}, ${language?.name}: ${APP_NAME}` : APP_NAME }];
};

export default function LessonPage({ params }: Route.ComponentProps) {
  const { language, lesson, next } = find(params);
  /** Goes up with each reset, to start the lesson again. */
  const [resets, setResets] = useState(0);

  useEffect(() => {
    if (language && lesson) saveLesson(language, lesson).catch(() => {}); // Without it, the lesson only needs a connection.
  }, [language, lesson]);

  if (!language || !lesson) return <NotFound />;

  return (
    <>
      <SiteHeader name={APP_NAME} />
      <main className="mx-auto max-w-xl space-y-6 px-4 py-6 sm:px-6 sm:py-10">
        <BackLink to={`/learn/${language.code}`} label={`All ${language.name} lessons`} />
        <h1 className="text-2xl font-semibold tracking-tight">{lesson.title}</h1>
        <LessonPlayer key={`${lesson.id}-${resets}`} language={language} lesson={lesson} next={next} />
        <ResetButton
          lesson={progressKey(language, lesson)}
          label="Reset lesson"
          title="Reset this lesson?"
          text="This clears your result in it and starts it again. It cannot be undone."
          onReset={() => setResets(resets + 1)}
        />
      </main>
    </>
  );
}
