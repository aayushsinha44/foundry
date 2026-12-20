import { Card, Skeleton } from "@foundry/ui";
import type { ReactNode } from "react";

/** Stands in while a page loads, shaped like what it will show, and read as loading. */
function Loading({ children }: { children: ReactNode }) {
  return (
    <div role="status" aria-label="Loading" className="space-y-6">
      {children}
    </div>
  );
}

const Heading = ({ action = true }: { action?: boolean }) => (
  <div className="flex items-center justify-between gap-4">
    <div className="space-y-2">
      <Skeleton className="h-7 w-44" />
      <Skeleton className="h-4 w-32" />
    </div>
    {action && <Skeleton className="h-10 w-28" />}
  </div>
);

/** The Posts page: folders, then upright tiles, three across on a phone. */
export function PostsSkeleton() {
  return (
    <Loading>
      <Heading />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {[1, 2].map((folder) => (
          <Skeleton key={folder} className="h-16 w-full rounded-xl" />
        ))}
      </div>
      <hr className="border-line-strong" />
      <div className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-4 lg:grid-cols-5">
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className="space-y-1.5">
            <Skeleton className="aspect-[9/16] w-full rounded-lg" />
            <Skeleton className="h-3.5 w-4/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
        ))}
      </div>
    </Loading>
  );
}

/** The calendar: a month, a week to a row. */
export function CalendarSkeleton() {
  return (
    <Loading>
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-8 w-32" />
      </div>
      <div className="grid grid-cols-7 overflow-hidden rounded-xl border border-line">
        {Array.from({ length: 35 }, (_, i) => (
          <div key={i} className="min-h-20 border-r border-b border-line p-1.5 [&:nth-child(7n)]:border-r-0">
            <Skeleton className="size-5 rounded-full" />
          </div>
        ))}
      </div>
    </Loading>
  );
}

/** The board: a column for each stage, or one at a time on a phone. */
export function BoardSkeleton() {
  return (
    <Loading>
      <Heading />
      <div className="grid gap-4 md:grid-cols-3">
        {[3, 2, 3].map((cards, column) => (
          <div key={column} className={`space-y-2 rounded-xl bg-subtle p-2 ${column > 0 ? "hidden md:block" : ""}`}>
            {Array.from({ length: cards }, (_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-lg" />
            ))}
          </div>
        ))}
      </div>
    </Loading>
  );
}

/** The Channels page: a card for each platform, with its channels. */
export function ChannelsSkeleton() {
  return (
    <div className="mx-auto max-w-2xl">
      <Loading>
        <Heading action={false} />
        {[2, 1].map((rows, card) => (
          <Card key={card} flush>
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div className="flex items-center gap-3">
                <Skeleton className="size-9 rounded-xl" />
                <Skeleton className="h-4 w-28" />
              </div>
              <Skeleton className="h-8 w-28" />
            </div>
            {Array.from({ length: rows }, (_, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3">
                <Skeleton className="size-9 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
              </div>
            ))}
          </Card>
        ))}
      </Loading>
    </div>
  );
}

/** The Settings page: the space's name, then deleting it. */
export function SettingsSkeleton() {
  return (
    <div className="mx-auto max-w-2xl">
      <Loading>
        <Heading action={false} />
        <Card>
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-28" />
          </div>
        </Card>
        <Card>
          <Skeleton className="h-10 w-full" />
        </Card>
      </Loading>
    </div>
  );
}

/** The Agents page: the setup steps, then the connected agents. */
export function AgentsSkeleton() {
  return (
    <div className="mx-auto max-w-2xl">
      <Loading>
        <Heading action={false} />
        <Card>
          <div className="space-y-5">
            <Skeleton className="h-5 w-40" />
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex gap-3">
                <Skeleton className="size-6 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-9 w-full" />
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card flush>
          <div className="border-b border-line px-5 py-4">
            <Skeleton className="h-5 w-36" />
          </div>
          <div className="flex items-center gap-3 px-5 py-3">
            <Skeleton className="size-9 rounded-full" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-1/4" />
            </div>
          </div>
        </Card>
      </Loading>
    </div>
  );
}

/** A post's page: its video, then its details, as the form or what went out. */
export function PostSkeleton() {
  return (
    <div className="mx-auto max-w-2xl">
      <Loading>
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-8 w-2/3" />
        <Card>
          <div className="space-y-4">
            <Skeleton className="mx-auto aspect-[9/16] h-72 rounded-lg" />
            <Skeleton className="h-10 w-full" />
          </div>
        </Card>
        <Card>
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </Card>
      </Loading>
    </div>
  );
}

/** A post's Metrics tab: its tabs, then the numbers and a chart. */
export function MetricsSkeleton() {
  return (
    <div className="mx-auto max-w-2xl">
      <Loading>
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-10 w-48" />
        {[1, 2].map((card) => (
          <Card key={card}>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[1, 2, 3, 4].map((tile) => (
                  <Skeleton key={tile} className="h-12 w-full" />
                ))}
              </div>
              <Skeleton className="h-24 w-full" />
            </div>
          </Card>
        ))}
      </Loading>
    </div>
  );
}

/** A post's Notes tab: its tabs, then the page to write on. */
export function NotesSkeleton() {
  return (
    <div className="mx-auto max-w-2xl">
      <Loading>
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </Loading>
    </div>
  );
}

/** The landing page: its title, words and button, beside an example. */
export function LandingSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-24">
      <Loading>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-5">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-4/5" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-10 w-72" />
          </div>
          <Skeleton className="h-72 w-full rounded-xl" />
        </div>
      </Loading>
    </div>
  );
}

/** Signing in and up: a card in the middle. */
export function AuthSkeleton() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-8 px-4">
      <Loading>
        <Skeleton className="mx-auto h-8 w-32" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </Loading>
    </div>
  );
}

/** Which page an address is, for its loading outline. Pages inside another, such as a calendar day, are that page. */
export function pageOf(path: string) {
  const [, first = "", , inside] = path.replace(/^\/s\/[^/]+/, "").split("/");
  if (first === "") return "landing";
  if (first === "sign-in" || first === "sign-up") return "auth";
  if (first === "posts" && (inside === "metrics" || inside === "notes")) return inside;
  if (first === "home" || first === "calendar" || first === "board" || first === "channels" || first === "settings" || first === "posts" || first === "agents") return first;
  return "other";
}

/** The outline of a signed-in page. */
export function SkeletonFor({ path }: { path: string }) {
  const page = pageOf(path);
  if (page === "calendar") return <CalendarSkeleton />;
  if (page === "board") return <BoardSkeleton />;
  if (page === "settings") return <SettingsSkeleton />;
  if (page === "channels") return <ChannelsSkeleton />;
  if (page === "agents") return <AgentsSkeleton />;
  if (page === "posts") return <PostSkeleton />;
  if (page === "metrics") return <MetricsSkeleton />;
  if (page === "notes") return <NotesSkeleton />;
  return <PostsSkeleton />;
}
