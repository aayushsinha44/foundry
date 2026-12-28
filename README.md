# Foundry

A home for my apps on Cloudflare. They live in one repository, share their building blocks, and have their infrastructure managed by one Terraform project.

## Apps

| App | What it does | Live at |
|---|---|---|
| [Folio](apps/folio/README.md) | Track expenses with the people you share them with, set budgets and see where the money goes | [folio.aayushsinha.me](https://folio.aayushsinha.me) |
| [Cadence](apps/cadence/README.md) | Schedule Reels and Shorts, and have them posted to YouTube and Instagram | [cadence.aayushsinha.me](https://cadence.aayushsinha.me) |
| [Lipi](apps/lipi/README.md) | A structured way to learn languages, Indian and international, one step at a time | [lipi.aayushsinha.me](https://lipi.aayushsinha.me) |
| [Scout](apps/scout/README.md) | Find remote software jobs from companies' own job boards | [scout.aayushsinha.me](https://scout.aayushsinha.me) |
| [Personal site](apps/personal/README.md) | The owner's own site | [aayushsinha.me](https://aayushsinha.me) |
| [Foundry page](apps/foundry/README.md) | The front page of this repository, with its apps | [foundry.aayushsinha.me](https://foundry.aayushsinha.me) |

## What is in here

| Path | What it is |
|---|---|
| `apps/<app>` | Everything about one app: its Workers, shared code and docs |
| `packages/ui` | React components any app can use (`@foundry/ui`) |
| `packages/auth` | What every app's sign-in shares: Better Auth's options and tables (`@foundry/auth`) |
| `packages/email` | The frame and sender of every app's emails (`@foundry/email`) |
| `packages/api` | What every API shares: errors the user can be told about (`@foundry/api`) |
| `packages/validation` | Checking form values with a schema (`@foundry/validation`) |
| `packages/mcp` | An MCP server for agents, who sign in through the browser with OAuth (`@foundry/mcp`) |
| `packages/testing` | An in-memory stand-in for D1, for fast API tests (`@foundry/testing`) |
| `infra` | Terraform: what each app needs in Cloudflare |
| `docs` | One-time setup for the repository, and email for every app |
| `.github` | Checks, the Terraform pipeline and one deploy per app |

**Built with** TypeScript, Cloudflare Workers, D1 and R2, Terraform, [pnpm](https://pnpm.io) and [moon](https://moonrepo.dev).

## Set up

You need [nvm](https://github.com/nvm-sh/nvm) and [pnpm](https://pnpm.io/installation).

```bash
nvm install
pnpm install
```

Then follow the app's README to run it.

## Tasks

pnpm installs packages, moon runs tasks. Tasks shared by several projects are in `.moon/tasks`, the rest in each project's `moon.yml`. Projects carry their app's name, such as `folio-api`.

| Command | Does |
|---|---|
| `pnpm moon run :typecheck :test :build` | Checks everything, skipping what has not changed |
| `pnpm moon run infra:validate` | Checks the Terraform files. Needs Terraform installed |

## Delivery

GitHub Actions does the work:

| Workflow | Runs when | Does |
|---|---|---|
| CI | Anything changes | Checks everything |
| Infra | `infra/` changes | Shows the Terraform plan on a pull request, applies it on `main` |
| Deploy Folio | Folio or something it is built from changes on `main` | Checks, migrates the database, deploys the API and the web app |
| Deploy Cadence | The same, for Cadence | The same |
| Deploy Lipi | The same, for Lipi | Checks and deploys the app |
| Deploy Scout | The same, for Scout | Checks, migrates the database, deploys the API and the web app |
| Deploy Foundry | The same, for the Foundry page | Checks and deploys the page |
| Deploy Personal | The same, for the personal site | Checks and deploys the site |

Change infrastructure and code in separate pull requests. When code needs something new in Cloudflare, merge the infrastructure first and wait for it to apply: the workflows do not wait for each other.

Terraform creates the resources and Wrangler deploys the code. Terraform runs only in GitHub Actions, with its state in the `foundry-terraform-state` R2 bucket.

To set this up in a Cloudflare account of your own, follow [docs/cloudflare-setup.md](docs/cloudflare-setup.md) once, then each app's setup.

## Adding an app

1. In one pull request, add `infra/<app>.tf`, using `modules/app`. Start its Cloudflare resources and secrets with its name.
2. In the next, put its projects in `apps/<app>/`, each with `id: "<app>-<project>"` in its `moon.yml`, and add its `README.md` and `AGENTS.md`.
3. Copy `.github/workflows/deploy-folio.yml` to `deploy-<app>.yml` and change the names and paths.
