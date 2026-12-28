import { AgentsFeature, buttonClass, type ChatLine, Example, GoogleButton, SiteHeader } from "@foundry/ui";
import { getUser } from "@foundry/ui/auth";
import { Link, redirect } from "react-router";
import { Features } from "../components/landing/features";
import { SampleJobs } from "../components/landing/sample-jobs";
import { SiteFooter } from "../components/site-footer";
import { APP_NAME } from "../lib/app-name";
import type { Route } from "./+types/landing";

export const meta: Route.MetaFunction = () => [
  { title: `${APP_NAME}: remote software jobs, from companies' own job boards` },
  {
    name: "description",
    content: "Remote software engineer jobs from thousands of companies' own job boards, in one place. Filter by where you live, kind of work, level and skill. Works with AI tools through MCP.",
  },
];

/** The jobs are those of the other example, in sample-jobs.tsx. */
const chat: ChatLine[] = [
  { from: "person", text: "Any new senior backend jobs I can do from India?" },
  { from: "agent", used: ["search_jobs"], text: "One from today: Senior Backend Engineer, Payments at Paper Kite. It asks for Go and Kafka." },
  { from: "person", text: "Is it still open?" },
  { from: "agent", used: ["get_job"], text: "Yes. Here is the link to apply." },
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
        <section className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-6">
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Remote software jobs, all in one place</h1>
            <p className="max-w-lg text-lg text-pretty text-muted">
              {APP_NAME} reads thousands of companies' own job boards through the day, and keeps the remote
              software jobs. Say where you live and what you do, and see the ones you can apply to.
            </p>
            <div className="max-w-xs space-y-3">
              <GoogleButton />
              <Link to="/sign-up" className={`${buttonClass({ variant: "quiet" })} w-full`}>
                Or create an account with email
              </Link>
            </div>
          </div>
          <Example>
            <SampleJobs />
          </Example>
        </section>
        <Features />
        <AgentsFeature name={APP_NAME} can="find jobs that suit you and compare them" chat={chat} />
      </main>
      <SiteFooter />
    </>
  );
}
