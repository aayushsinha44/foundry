# Cadence

**Upload a video once, pick a time, and it is posted to YouTube and Instagram for you.**

Cadence schedules Reels and Shorts. It runs at [cadence.aayushsinha.me](https://cadence.aayushsinha.me). So far it has the landing page, sign-in with Google or an email and password, a welcome email, its terms and privacy policy, spaces, each with its own channels, posts and people, invited with a role, linking YouTube channels and Instagram accounts, and posts, grouped in folders: start with an idea that has only a title and notes, then upload a video once with a thumbnail, title, description and tags, choose which channels it goes to, each with its own settings, and post it now or at a time. It goes out through a queue within seconds of its time, shows each channel's live link, and a Metrics tab with everything the platform says about how the post does there, and deletes the video from storage once it is out everywhere. It is a personal project: anyone who wants privacy should run their own copy.

## How it works

```
Browser or agent ──▶ web Worker ──/api/*, /mcp──▶ API Worker ──▶ D1 database
                     (app files)                  │
                                                  ├──▶ KV (agents' sign-in)
                                                  ├──▶ R2 bucket (videos until posted, thumbnails)
                                                  ├──▶ Queue ──▶ YouTube and Instagram (a cron every 30 minutes queues what is due)
                                                  └──▶ Cloudflare Email Service
```

| Path | What it is |
|---|---|
| `api` | API Worker: Hono, Drizzle, D1, Better Auth, React Email |
| `web` | The app: React, React Router, Tailwind |
| `shared` | What the API and web share: the platforms, what each takes, and the post's rules |
| `docs` | One-time setup: Cloudflare, email, Google, YouTube and Instagram |

## Agents

Agents can see the calendar and create, change, move and delete posts, and read how they do, through Cadence's MCP server. The Agents page, in the menu under your picture, has the steps and the agents you connected, which you can disconnect. In short: add `https://cadence.aayushsinha.me/mcp` to an MCP client, such as Claude or Claude Code (`claude mcp add --transport http cadence https://cadence.aayushsinha.me/mcp`). The browser opens to sign in to Cadence and allow it.

## Run locally

After [setting up the repository](../../README.md#set-up), from anywhere in it:

```bash
pnpm moon run cadence-api:local-secrets   # first time only
pnpm moon run cadence-web:dev
```

Open http://localhost:5174 and create an account with any email and password. It runs next to Folio, which uses ports 5173 and 8787. Google sign-in does not work locally, because the local secrets are placeholders.

## Tasks

| Command | Does |
|---|---|
| `pnpm moon run cadence-api:test` | Runs the API tests, on a temporary database |
| `pnpm moon run cadence-api:email-preview` | Shows the emails in the browser, on port 3002 |
| `pnpm moon run cadence-api:db-generate` | Creates a migration after a change to the database schema |
| `pnpm moon run cadence-api:dev` | Runs the API alone, on port 8788. `cadence-web:dev` already starts it |

## Deploy

A change to Cadence merged into `main` is deployed by GitHub Actions. Before the first deploy, follow the [setup guides](docs/README.md).

The rules for changing the app, and the decisions behind it, are in [AGENTS.md](AGENTS.md).
