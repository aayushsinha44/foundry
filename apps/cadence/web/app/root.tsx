import { FlashMessage, ProgressBar, Skeleton, themeScript } from "@foundry/ui";
import type { ReactNode } from "react";
import {
  isRouteErrorResponse,
  Links,
  type LinksFunction,
  Meta,
  type MetaFunction,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import { AgentsSkeleton, AuthSkeleton, BoardSkeleton, CalendarSkeleton, ChannelsSkeleton, LandingSkeleton, MetricsSkeleton, NotesSkeleton, PostSkeleton, PostsSkeleton, SettingsSkeleton } from "./components/skeletons";
import { APP_NAME } from "./lib/app-name";
import { pageScript } from "./lib/page-script";
import type { Route } from "./+types/root";
import "./app.css";

export const links: LinksFunction = () => [
  { rel: "manifest", href: "/manifest.webmanifest" },
  { rel: "icon", href: "/icons/icon.svg", type: "image/svg+xml" },
  { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png" },
];

/** Pages give their own title. */
export const meta: MetaFunction = () => [{ title: APP_NAME }];

export function Layout({ children }: { children: ReactNode }) {
  return (
    // The theme script may add `data-theme` before React starts.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: pageScript }} />
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#0f766e" />
        <meta name="apple-mobile-web-app-title" content={APP_NAME} />
        <Meta />
        <Links />
      </head>
      <body className="bg-canvas font-sans text-ink antialiased">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

/** Shows only on the page `pageScript` named on <html>. */
const on = {
  landing: "hidden [html[data-page=landing]_&]:block",
  auth: "hidden [html[data-page=auth]_&]:block",
  home: "hidden [html[data-page=home]_&]:block",
  calendar: "hidden [html[data-page=calendar]_&]:block",
  board: "hidden [html[data-page=board]_&]:block",
  channels: "hidden [html[data-page=channels]_&]:block",
  settings: "hidden [html[data-page=settings]_&]:block",
  posts: "hidden [html[data-page=posts]_&]:block",
  metrics: "hidden [html[data-page=metrics]_&]:block",
  notes: "hidden [html[data-page=notes]_&]:block",
  agents: "hidden [html[data-page=agents]_&]:block",
  signedIn:
    "hidden [html[data-page=home]_&]:block [html[data-page=calendar]_&]:block [html[data-page=board]_&]:block [html[data-page=channels]_&]:block [html[data-page=settings]_&]:block [html[data-page=posts]_&]:block [html[data-page=metrics]_&]:block [html[data-page=notes]_&]:block [html[data-page=agents]_&]:block [html[data-page=other]_&]:block",
};

/**
 * Shown while the first page loads, before the app runs: the outline of the page being opened. This HTML is
 * built once for every address, so `pageScript` names the page, and CSS shows its outline.
 */
export function HydrateFallback() {
  return (
    <>
      <div className={on.landing}>
        <HeaderSkeleton />
        <LandingSkeleton />
      </div>
      <div className={on.auth}>
        <AuthSkeleton />
      </div>
      <div className={on.signedIn}>
        <HeaderSkeleton />
        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <div className={on.home}>
            <PostsSkeleton />
          </div>
          <div className={on.calendar}>
            <CalendarSkeleton />
          </div>
          <div className={on.board}>
            <BoardSkeleton />
          </div>
          <div className={on.channels}>
            <ChannelsSkeleton />
          </div>
          <div className={on.settings}>
            <SettingsSkeleton />
          </div>
          <div className={on.posts}>
            <PostSkeleton />
          </div>
          <div className={on.metrics}>
            <MetricsSkeleton />
          </div>
          <div className={on.notes}>
            <NotesSkeleton />
          </div>
          <div className={on.agents}>
            <AgentsSkeleton />
          </div>
        </main>
      </div>
    </>
  );
}

function HeaderSkeleton() {
  return (
    <div className="border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="size-9 rounded-full" />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <ProgressBar />
      <FlashMessage />
      <Outlet />
    </>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <main className="mx-auto max-w-md space-y-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">{notFound ? "Page not found" : "Something went wrong"}</h1>
      <a href="/home" className="font-medium text-brand-ink hover:underline">
        Go to your posts
      </a>
    </main>
  );
}
