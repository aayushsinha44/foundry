import { buttonClass, Chip, GithubMark, SiteHeader } from "@foundry/ui";
import { apps, REPOSITORY, stack } from "../apps";
import { AppCard } from "../components/app-card";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [
  { title: "Foundry: apps on Cloudflare, from one repository" },
  { name: "description", content: "Folio, Cadence, Lipi and Scout, built and run on Cloudflare from one open repository." },
];

/** The repository's front page: what it is, its apps, and where the code is. */
export default function Home() {
  return (
    <>
      <SiteHeader name="Foundry">
        <a href={REPOSITORY} className={buttonClass({ variant: "secondary" })}>
          <GithubMark />
          GitHub
        </a>
      </SiteHeader>
      <main className="mx-auto max-w-5xl space-y-16 px-4 py-14 sm:px-6 sm:py-20">
        <section className="max-w-2xl space-y-5">
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Apps on Cloudflare, from one repository</h1>
          <p className="text-lg text-pretty text-muted">
            Foundry is where I build and run my apps. Each has its own Workers and pages, and they share the
            building blocks, such as sign-in, emails, the interface and the infrastructure. All of it is open.
          </p>
          <a href={REPOSITORY} className={buttonClass()}>
            <GithubMark />
            See the code on GitHub
          </a>
        </section>
        <section className="space-y-5">
          <h2 className="text-2xl font-semibold tracking-tight">The apps</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {apps.map((app) => (
              <AppCard key={app.name} app={app} />
            ))}
          </div>
        </section>
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">Built with</h2>
          <div className="flex flex-wrap gap-2">
            {stack.map((name) => (
              <Chip key={name}>{name}</Chip>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:justify-between sm:px-6">
          <p>Personal projects, free to use. Run your own copy from the code.</p>
          <a href={REPOSITORY} className="hover:text-ink hover:underline">
            github.com/aayushsinha44/foundry
          </a>
        </div>
      </footer>
    </>
  );
}
