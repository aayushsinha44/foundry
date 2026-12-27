import { BackLink, SiteHeader } from "@foundry/ui";
import { useEffect } from "react";
import { LessonPlayer } from "../components/lesson/lesson-player";
import { findLanguage, lessonsOf } from "../content";
import { APP_NAME } from "../lib/app-name";
import { saveLesson } from "../lib/media";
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
        <LessonPlayer key={lesson.id} language={language} lesson={lesson} next={next} />
      </main>
    </>
  );
}
