# Scout

Remote software jobs from companies' own job boards, at https://scout.aayushsinha.me. See [README.md](README.md) for what it does and its commands, and the [root guide](../../AGENTS.md) for the rules every app follows. It is built like Folio: [Folio's guide](../folio/AGENTS.md) has the API's layers, the web app and the design rules. This file has only what differs.

## Decisions

- **Deterministic:** rules and public APIs, no language model and no guessed addresses. What a job is about is worked out in `api/src/domain`, from its title, place and description. The description itself is not stored.
- Read jobs from job sites' public APIs, not from the HTML of company sites. Each site is one file in `api/src/adapters/ats`. Follow its `robots.txt`: Lever asks for a second between requests.
- **Runs:** each board has `next_check_at`, and a run claims the most overdue. A site has at most one run at a time (`RunRepository.start`). A site that answers 429 stops its run.
- **The same job** is one with the same board and site id. A job that is gone is closed, never deleted, and opens again if it comes back. A failed read closes nothing, and a board that is gone or suddenly empty closes its jobs only the second time.
- **Greenhouse's list** is read without descriptions, which would not fit in a Worker's memory for a large company. They are asked for new jobs only, 40 for a board at a time.
- **Paging** is by the id of the last job (`?after=`), in the order of posting date, then id.
- **Place** filters include what is open to the country's region and worldwide. Jobs that only say "Remote" have no place, and show only when asked for.
- **Search** is SQLite's FTS5 (`jobs_search`), kept the same as `jobs` by triggers. D1 cannot export a database with it: see `api/migrations/0001_search_and_sites.sql`.
- One role posted once for each country is that many jobs. They are not grouped.

## Admin site

- At https://admin.scout.aayushsinha.me, for the owner only. No public page links to it or names it, and it asks search engines to stay away. Its address is still not a secret, as this repository is public: what protects it is `allowed_emails`.
- **Google only, never a password:** anyone can type the owner's address, and only Google proves it. It keeps no users or sessions. Every request checks `allowed_emails`, which the owner edits by hand in the Cloudflare dashboard.
- Its routes are behind the API's own entrypoint, `Admin`, which only its Worker is bound to. Never add one to `apiRoutes`.

## Sign-in

Folio's Google client and secrets, with Scout's own users, as Cadence does. The admin site's cookies have a key of their own, made from the same secret.
