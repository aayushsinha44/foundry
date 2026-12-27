import { buttonClass, Card, GithubMark } from "@foundry/ui";
import { ArrowUpRight } from "lucide-react";
import { FOUNDRY, foundryApps } from "../profile";
import { ProjectList } from "./project-list";

/** What Foundry is, and the apps that run on it. */
export function FoundryCard() {
  return (
    <Card flush>
      <div className="space-y-5 border-b border-line p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <img src="/foundry.svg" alt="" className="size-12 rounded-xl" />
          <div>
            <h3 className="text-lg font-semibold">Foundry</h3>
            <p className="text-sm text-muted">Apps on Cloudflare, from one repository</p>
          </div>
        </div>
        <p className="max-w-2xl text-pretty">
          Foundry is where I build and run my own apps. Each has its own Workers and pages, and they share building
          blocks such as sign-in, emails, the interface and the infrastructure. All of the code is open, including this site's.
        </p>
        <div className="flex flex-wrap gap-2">
          <a href={FOUNDRY.url} className={buttonClass()}>
            Visit Foundry
            <ArrowUpRight className="size-4" />
          </a>
          <a href={FOUNDRY.source} className={buttonClass({ variant: "secondary" })}>
            <GithubMark />
            Code
          </a>
        </div>
      </div>
      <ProjectList projects={foundryApps} />
    </Card>
  );
}
