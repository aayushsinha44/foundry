# Cadence

**Upload a video once, pick a time, and it is posted to YouTube and Instagram for you.**

Cadence plans and schedules Reels and Shorts, on your own or with other people. It runs at [cadence.aayushsinha.me](https://cadence.aayushsinha.me). It is a personal project: anyone who wants privacy should run their own copy.

## What you can do

- **Ideas:** start a post with only a title. Its notes hold the script, shots and checklists, save as you type, and are never posted.
- **Posts:** upload a video once, with a thumbnail, title, description and tags. Choose the YouTube channels and Instagram accounts it goes to, each with its own settings.
- **Scheduling:** post now, or at a time in your own timezone. Each channel shows its live link, or why it failed, with a way to try again.
- **Board and calendar:** what is ready, waiting and posted, and what goes out on each day.
- **Folders:** group posts that belong together, such as a series. A post does not need one.
- **Metrics:** press Refresh on a post that is out to read its numbers from each platform: views, watch time, reactions and, on YouTube, where people stop watching, how they found it and who they are. Each day you refresh is kept.
- **Spaces:** keep each brand's channels, posts and people apart, and switch between them.
- **People:** invite others to a space by link or email, with a [role](#roles).
- **AI tools:** [agents](#agents) can do most of this for you.
- **On your phone:** add it to your home screen, and it opens like an app. It needs a connection.
- **Sign in** with Google, or with an email and password.

It does not edit videos, post to other platforms, or read metrics by itself.

## From idea to posted

| Stage | What it means |
|---|---|
| **Draft** | An idea. Only its title is needed |
| **Ready** | Has everything but a time: a video, a channel, and answers about AI and, for YouTube, kids |
| **Scheduled** | Has a time, and goes out by itself |
| **Posted** | Out on every channel. Its video is deleted from storage, and its thumbnail, notes and metrics stay |

A draft that has everything can be scheduled or posted at once. One for later can be **set aside**, out of the way, and brought back.

## Roles

| | Viewer | Editor | Publisher | Owner |
|---|:-:|:-:|:-:|:-:|
| See posts, notes, the calendar and metrics | ✓ | ✓ | ✓ | ✓ |
| Write drafts, notes and ready posts, sort them in folders, refresh metrics | | ✓ | ✓ | ✓ |
| Schedule, post, try again, and change or delete a post that has a time or went out | | | ✓ | ✓ |
| Link channels, manage people, rename or delete the space | | | | ✓ |

An invite's link works once, for 7 days.

## How it works

```
Browser or agent ──▶ web Worker ──/api/*, /mcp──▶ API Worker ──▶ D1 database
                     (app files)                  │
                                                  ├──▶ KV (agents' sign-in)
                                                  ├──▶ R2 bucket (videos until posted, thumbnails)
                                                  ├──▶ Queue ──▶ YouTube and Instagram (a cron every 30 minutes queues what is due)
                                                  ├──▶ YouTube and Instagram (metrics, when you press Refresh)
                                                  └──▶ Cloudflare Email Service (welcome, invites, a channel to link again)
```

A second cron, at 9:00 in India, checks that every linked channel still works, and emails its space's owner when one does not.

| Path | What it is |
|---|---|
| `api` | API Worker: Hono, Drizzle, D1, Better Auth, React Email |
| `web` | The app: React, React Router, Tailwind, and Tiptap for notes |
| `shared` | What the API and web share: the platforms, what each takes, the post's rules, and the roles |
| `docs` | One-time setup: Cloudflare, email, Google, YouTube and Instagram |

## Agents

Any tool that takes a remote MCP server, such as Claude, can work in Cadence at `https://cadence.aayushsinha.me/mcp`. In Claude Code:

```bash
claude mcp add --transport http cadence https://cadence.aayushsinha.me/mcp
```

The browser opens to sign in to Cadence and allow it. The Agents page, in the menu under your picture, has the steps for other tools, and the agents you connected, which you can disconnect.

| For | Tools |
|---|---|
| Spaces and channels | `list_spaces`, `list_channels` |
| Posts | `list_posts`, `get_post`, `create_post`, `update_post`, `reschedule_post`, `retry_post`, `delete_post` |
| Folders | `list_folders`, `create_folder`, `rename_folder`, `delete_folder`, `move_to_folder` |
| Notes | `get_notes`, `write_notes` |
| Metrics | `get_metrics`, `refresh_metrics` |
| Files | `start_upload`, `finish_upload` |

An agent has the role of the person who allowed it, so an editor's agent cannot post. It works in the person's first space unless it is told another. Linking channels, inviting people and managing spaces are only in the app.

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
