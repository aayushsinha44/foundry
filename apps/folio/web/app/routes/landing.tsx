import { buttonClass, SiteHeader } from "@foundry/ui";
import { Link, redirect } from "react-router";
import { Extras } from "../components/landing/extras";
import { Features } from "../components/landing/features";
import { Hero, SignUpLink } from "../components/landing/hero";
import { getUser } from "../lib/auth";
import { APP_NAME } from "../lib/app-name";
import type { Route } from "./+types/landing";

export const meta: Route.MetaFunction = () => [
  { title: `${APP_NAME}: shared expenses, budgets and reports` },
  {
    name: "description",
    content: "Track expenses with the people you share them with, see where the money goes, set budgets, and get an email before you overspend. Works with AI tools through MCP.",
  },
];

export async function clientLoader() {
  if (await getUser()) throw redirect("/home");
  return null;
}

export default function Landing() {
  return (
    <>
      <SiteHeader name={APP_NAME}>
        <Link to="/sign-in" className={buttonClass({ variant: "secondary" })}>
          Sign in
        </Link>
      </SiteHeader>
      <main className="mx-auto max-w-5xl space-y-24 px-4 py-14 sm:px-6 sm:py-24">
        <Hero />
        <Features />
        <Extras />
        <section className="flex flex-col items-center gap-5 rounded-2xl bg-brand-soft px-6 py-12 text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-balance">
            Start with this month's expenses
          </h2>
          <p className="text-muted">Create a book, add what you spent today, and go from there.</p>
          <SignUpLink />
        </section>
      </main>
      <footer className="border-t border-line">
        <p className="mx-auto max-w-5xl px-4 py-8 text-sm text-muted sm:px-6">
          Also from the maker of {APP_NAME}:{" "}
          <a href="https://scout.aayushsinha.me" className="hover:text-ink hover:underline">
            Scout, for remote software jobs
          </a>
        </p>
      </footer>
    </>
  );
}
