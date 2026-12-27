import { buttonClass, FeatureGrid, SiteHeader, Steps } from "@foundry/ui";
import { Link } from "react-router";
import { LanguageSection } from "../components/landing/language-section";
import { LetterPad } from "../components/landing/letter-pad";
import { StagePath } from "../components/landing/stage-path";
import { features, steps } from "../components/landing/text";
import { WordCards } from "../components/landing/word-cards";
import { SiteFooter } from "../components/site-footer";
import { languages } from "../content";
import { APP_NAME } from "../lib/app-name";
import type { Route } from "./+types/landing";

/** The language of the examples. */
const example = languages[0]!;
const START = "/learn";

export const meta: Route.MetaFunction = () => [
  { title: `${APP_NAME}: learn a language step by step` },
  {
    name: "description",
    content: "A structured way to learn a language: its letters and numbers, words with photos, sentences and grammar. Kannada and Odia are ready, and more Indian and international languages are planned. Free, with no account.",
  },
];

export default function Landing() {
  return (
    <>
      <SiteHeader name={APP_NAME}>
        <Link to={START} className={buttonClass()}>
          Start
        </Link>
      </SiteHeader>
      <main className="mx-auto max-w-5xl space-y-24 px-4 py-14 sm:px-6 sm:py-24">
        <section className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-6">
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Learn a new language, one step at a time
            </h1>
            <p className="max-w-lg text-lg text-pretty text-muted">
              {APP_NAME} gives every language the same clear path: its letters and numbers, then your first words, sentences and
              grammar, in short lessons you can hear.
            </p>
            <Link to={START} className={buttonClass()}>
              Start learning
            </Link>
            <p className="text-sm text-muted">Free, with no account.</p>
          </div>
          <LetterPad language={example} />
        </section>
        <Steps steps={steps} />
        <WordCards language={example} />
        <StagePath language={example} />
        <LanguageSection />
        <FeatureGrid title="Made to be easy to come back to" features={features} />
        <section className="flex flex-col items-center gap-4 rounded-2xl bg-brand-soft px-6 py-12 text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-balance">Your first letters are waiting</h2>
          <Link to={START} className={buttonClass()}>
            Start learning
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
