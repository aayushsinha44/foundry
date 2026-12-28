import { FlashMessage, ProgressBar, themeScript } from "@foundry/ui";
import type { ReactNode } from "react";
import { Links, type LinksFunction, Meta, type MetaFunction, Outlet, Scripts, ScrollRestoration } from "react-router";
import { APP_NAME } from "./lib/app-name";
import "./app.css";

export const links: LinksFunction = () => [{ rel: "icon", href: "/icons/icon.svg", type: "image/svg+xml" }];

export const meta: MetaFunction = () => [{ title: APP_NAME }];

export function Layout({ children }: { children: ReactNode }) {
  return (
    // The theme script may add `data-theme` before React starts.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex, nofollow" />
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

export const HydrateFallback = () => null;

export default function App() {
  return (
    <>
      <ProgressBar />
      <FlashMessage />
      <Outlet />
    </>
  );
}

export function ErrorBoundary() {
  return (
    <main className="mx-auto max-w-md space-y-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <a href="/" className="font-medium text-brand-ink hover:underline">
        Start again
      </a>
    </main>
  );
}
