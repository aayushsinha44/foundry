# Scout

**Remote software jobs from companies' own job boards, in one place.**

Scout reads the public job boards of about 12,000 companies through the day, keeps the remote software jobs, and lets you filter them. It runs at [scout.aayushsinha.me](https://scout.aayushsinha.me).

## What you can do

- **Filter** by where you work from, kind of work, level, skill, company, how new it is and where it is listed, all together, with a search over titles, companies, places and skills.
- **Apply** on the company's own page: a job's title opens it.
- **Keep a search:** the address holds the filters, so it can be bookmarked or sent.
- **AI tools:** [agents](#agents) can search for you.
- **Sign in** with Google, or with an email and password.

## How it works

```
Browser or agent ──▶ web Worker ──/api/*, /mcp──▶ API Worker ──▶ D1 database
                     (app files)                  │  ▲
                                                  │  └── a cron every 5 minutes
                                                  └──▶ Greenhouse, Ashby and Lever's public APIs
```

Every board has a time when it is due. Each run takes the most overdue ones, up to a limit for each site, so new boards need no other change.

| A board | Is read again after |
|---|---|
| With remote software jobs | 6 hours |
| Without any | A day |
| That is gone | A week |
| That failed | An hour, and nothing on it closes |

| Path | What it is |
|---|---|
| `api` | API Worker: Hono, Drizzle, D1, Better Auth. Also the cron |
| `web` | The app: React, React Router, Tailwind. Its admin pages show how the runs are doing, run them, change their settings and add boards |
| `shared` | What the others share: filters, places, skills and types |
| `collector` | Scripts for the owner's computer that find companies' boards |
| `docs` | [One-time setup](docs/setup.md) |

## Agents

Any tool that takes a remote MCP server can use `https://scout.aayushsinha.me/mcp`. In Claude Code:

```bash
claude mcp add --transport http scout https://scout.aayushsinha.me/mcp
```

Its tools only read: `search_jobs`, `get_job` and `list_filters`.

## Run locally

After [setting up the repository](../../README.md#set-up), from anywhere in it:

```bash
pnpm moon run scout-api:local-secrets   # first time only, and not if Folio's was run in this folder
pnpm moon run scout-web:dev
```

Open http://localhost:5178 and create an account with any email and password. To run the cron once, open http://localhost:8789/__scheduled.

The admin pages are only for accounts that sign in with Google, which does not work locally. To see them, make the account you created one:

```bash
cd apps/scout/api
pnpm wrangler d1 execute DB --local --command "UPDATE users SET email_verified = 1; UPDATE accounts SET provider_id = 'google'; INSERT OR IGNORE INTO allowed_emails SELECT email FROM users"
```

## Tasks

| Command | Does |
|---|---|
| `pnpm moon run scout-api:test` | Runs the API tests, on a temporary database |
| `pnpm moon run scout-api:db-generate` | Creates a migration after a change to the database schema |
| `pnpm moon run scout-collector:companies` | Collects companies' names, from the sources below |
| `pnpm moon run scout-collector:boards` | Collects their job boards into `api/boards.sql`, in under a minute. Each deploy adds the new ones |
| `pnpm moon run scout-api:db-boards` | Adds them to the local database |

| Source | What it gives |
|---|---|
| [Common Crawl](https://commoncrawl.org) | Every job board address it saw. The crawls are fixed in `collect-boards.ts`, so the result is always the same. Add newer ones there |
| [remote-jobs](https://github.com/remoteintech/remote-jobs) | Companies that hire remotely |
| [Y Combinator](https://github.com/yc-oss/api) | Its companies that are hiring |
| Hacker News | Companies in the last six "Who is hiring?" threads |

The rules for changing the app, and the decisions behind it, are in [AGENTS.md](AGENTS.md).
