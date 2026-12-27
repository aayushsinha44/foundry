# Agent guide

A monorepo of apps on Cloudflare, with one Terraform project for all of them. Each app is a folder in `apps/` with its own `AGENTS.md`: read it before working on that app. See [README.md](README.md) for the layout and commands.

Keep these files short and current: when the owner states a lasting preference or decision, add it here if it is for every app, and to the app's file if not.

## Working with the owner

- For a new feature or a big choice, recommend an approach with its tradeoffs and agree on it before writing code.
- Say so when a suggestion is not a good fit, and why.
- Ask before committing, pushing, deploying or creating anything in an external account.
- Never ask for secrets in chat. The owner adds them to GitHub or a local file.
- Test changes by running them, and say clearly what was not tested. To test signed-in pages, run the app locally and create a throwaway account with an email and password. Never sign in or create accounts on the live site.

## Code

Non-negotiable: code is simple, concise, modular, layered and DRY, with no big files.

- **Simple and concise:** write the least code that solves the problem. Add nothing until it is needed, and remove what is no longer used.
- **Small files:** one purpose per file. Split a file when it takes on a second one.
- **Layered:** build on common layers and import them, so a change in the common layer reaches everything that uses it.
- **DRY:** look for existing code before writing new code. Follow the pattern already used for the same problem.
- **Libraries:** code used by more than one project, and reusable UI components, go in a package under `packages/`.
- **Tooling:** run tasks through moon and prefer its toolchains and shared tasks over custom scripts.
- **Fast tests:** slow tests are not acceptable. When one is slow or times out, find what makes it slow, then fix it, split it, or replace it with faster ones. Never raise the timeout. API tests use the in-memory database of `@foundry/testing`, not Miniflare's D1.
- TypeScript everywhere. Use current stable versions, and note the reason when pinning an older one.
- Add a dependency, tool or config file only if it earns its place. No Docker: everything runs as local processes.

## Layout

- `apps/<app>/`: everything about one app, including code only its own projects share.
- `packages/`: code any app can use, with no knowledge of an app. Scoped `@foundry/`.
- `infra/`: one Terraform project, with one file per app and `modules/` for what they share.
- An app's moon projects and packages carry its name (`folio-api`, `@folio/api`), so that two apps never clash.

## Stack

- pnpm installs packages, moon runs tasks. Put tasks shared by several projects in `.moon/tasks`. No `package.json` scripts.
- Node version comes from `.nvmrc` (latest LTS).
- moon skips `utility` tasks when `CI` is set. Deploy steps opt in with `moon exec --ignore-ci-checks`.

## Infrastructure

- Terraform creates Cloudflare resources. Wrangler deploys Worker code and owns Worker settings such as the public address and logs, so Terraform ignores them. Keep names in `infra/` and `wrangler.jsonc` the same.
- `infra/zone.tf` protects every hostname on `aayushsinha.me`: rate limit, firewall, HTTPS redirect and security headers. Apps add no rules of their own, as the zone is on the Free plan. Every Worker turns off `workers_dev` and `preview_urls`, which skip the zone.
- Terraform runs only in GitHub Actions, with its state in R2. CI creates that bucket, because Terraform cannot create the place its own state lives. It is `foundry-terraform-state`, shared by every app.
- Change infrastructure and code in separate pull requests, and merge the infrastructure first when code depends on it.
- A pull request that changes `infra/` shows the plan. Read it before merging, because `main` applies it.
- Workflows: `ci.yml` checks everything, `infra.yml` runs only for `infra/`, and each app has a `deploy-<app>.yml` that runs only for what it is built from. When an app gains a new input outside those paths, add it there.
- Never rename or move a resource without a `moved` block, or Terraform destroys it and creates another. Workers and databases have `prevent_destroy`.

## Secrets

- Apps keep their secrets in Cloudflare Secrets Store. The owner creates them in the Cloudflare dashboard. Terraform does not manage them, because it fails when one is deleted and added again by hand.
- The Cloudflare account is shared with other projects. Start every resource name with the app's name (`folio-`) and every secret name with it too (`FOLIO_`). The binding in code has no prefix: `FOLIO_GOOGLE_CLIENT_ID` is `env.GOOGLE_CLIENT_ID`.
- Never put a real value in Terraform, whose state would hold it in plain text, or in this public repository.
- An app's `wrangler.jsonc` maps each secret under `secrets_store_secrets`. Wrangler owns this mapping because each deploy replaces the Worker's bindings. Read one with `await env.NAME.get()`.
- Config that is not sensitive goes under `vars` in `wrangler.jsonc`.
- GitHub holds only what CI needs, in two environments: `production` can change Cloudflare and only `main` can use it, `plan` can only read. Never add a repository secret, because any branch can read those.

## Email

- Every app sends from `hello@aayushsinha.me`, and only from it: never from an app's own subdomain. Set it as `EMAIL_FROM` and the only entry of `allowed_sender_addresses` in the app's `wrangler.jsonc`. The sender's name is the app's.
- Email Routing forwards `hello@` to the owner, and both are set up by hand in the dashboard, see [docs/email.md](docs/email.md). The owner's inbox never goes into this repository.

## MCP servers

An app gives agents its features through an MCP server in its own API Worker, with `@foundry/mcp`, as Cadence does:

- `withMcp` wraps the Worker's `fetch`: `/mcp` for the tools, and OAuth at `/oauth/*` and `/.well-known/*`, with grants in a KV namespace bound as `OAUTH_KV` (`kv_namespaces` in the app's Terraform module).
- The person allows an agent on the app's `/authorize` page: `ConsentScreen` from `@foundry/ui`, with `consentRoutes` at `/api/oauth/authorize` behind the app's sign-in.
- An Agents page, linked from the user menu above Sign out, shows how to connect (`McpSetup`) and the connected agents, which the person can disconnect (`ConnectedAgents`, with `agentRoutes` at `/api/agents`).
- The landing page says so, with `AgentsFeature` from `@foundry/ui`.
- Tools call the app's use cases as that person, so they follow the same rules as the app. The web Worker passes `/mcp`, `/oauth/*` and `/.well-known/*` to the API.

## Public repository

- Anyone can open a pull request, and CI runs its code. Never use `pull_request_target`, `workflow_run` or a self-hosted runner, and never give a job for pull requests a secret that can change something.
- Treat a stranger's branch as untrusted: read the diff before checking it out, installing it or opening it with an agent.
- Pin each action to a commit, with its version in a comment.
- Dependabot proposes updates to actions, packages and the Terraform provider. Merging one deploys or applies it, so read what changed first. For the provider, run the Infra workflow on its branch to see the plan.
