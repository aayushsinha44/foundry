import { buttonClass, Example, GoogleButton, SiteHeader, Steps } from "@foundry/ui";
import { Link, redirect } from "react-router";
import { Features } from "../components/landing/features";
import { LegalLinks } from "../components/legal-links";
import { pictureUrl, samplePosts } from "../components/landing/sample";
import { SampleQueue } from "../components/landing/sample-queue";
import { Showcase } from "../components/landing/showcase";
import { steps } from "../components/landing/steps";
import { FileUrl } from "../lib/space";
import { SiteFooter } from "../components/site-footer";
import { APP_NAME } from "../lib/app-name";
import { getUser } from "../lib/auth";
import type { Route } from "./+types/landing";

export const meta: Route.MetaFunction = () => [
  { title: `${APP_NAME}: post your Shorts and Reels, now or on time` },
  {
    name: "description",
    content:
      "Plan ideas in folders, upload a video once, and post it to your YouTube channels and Instagram accounts now or at a time. See it in a calendar and a board, see how each post does, and work on it with your team. Works with AI tools through MCP.",
  },
];

export async function clientLoader() {
  if (await getUser()) throw redirect("/home");
  return null;
}

export default function Landing() {
  const posts = samplePosts();

  return (
    <FileUrl value={pictureUrl}>
      <SiteHeader name={APP_NAME}>
        <Link to="/sign-in" className={buttonClass({ variant: "secondary" })}>
          Sign in
        </Link>
      </SiteHeader>
      <main className="mx-auto max-w-5xl space-y-24 px-4 py-14 sm:px-6 sm:py-24">
        <section className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-6">
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Your Shorts and Reels, posted everywhere, on time
            </h1>
            <p className="max-w-lg text-lg text-pretty text-muted">
              Plan your ideas, upload a video once, and choose your YouTube channels and Instagram
              accounts. Post it now, or pick a time, and {APP_NAME} posts it, then shows you how it
              does. Do it alone or with your team, here or from the AI tool you like.
            </p>
            <div className="max-w-xs space-y-3">
              <GoogleButton />
              <Link to="/sign-up" className={`${buttonClass({ variant: "quiet" })} w-full`}>
                Or create an account with email
              </Link>
            </div>
            <p className="text-xs text-muted">
              By continuing you agree to the <LegalLinks />.
            </p>
          </div>
          <Example>
            <SampleQueue posts={posts} />
          </Example>
        </section>
        <Steps steps={steps} />
        <Showcase posts={posts} />
        <Features />
        <section className="flex flex-col items-center gap-4 rounded-2xl bg-brand-soft px-6 py-12 text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-balance">Your next post, ready in a minute</h2>
          <p className="max-w-md text-pretty text-muted">
            Add it to your phone's home screen, and it opens like an app. A personal project, free to use. Want your data to stay yours? The code is public, so you can run your own.
          </p>
          <div className="w-full max-w-xs">
            <GoogleButton />
          </div>
        </section>
      </main>
      <SiteFooter />
    </FileUrl>
  );
}
