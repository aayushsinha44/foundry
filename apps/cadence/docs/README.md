# Cadence setup

Do these once, by hand, in this order. Everything else is created by Terraform and deployed by GitHub Actions.

| Step | Needed for | Guide |
|---|---|---|
| 1. Cloudflare secrets | Deploying at all | [cloudflare.md](cloudflare.md) |
| 2. Google sign-in, with Folio's client | Signing in | [google-login.md](google-login.md) |
| 3. Sending email from `aayushsinha.me`, shared by every app | Welcome emails, invites and warnings | [docs/email.md](../../../docs/email.md) |
| 4. YouTube, in its own Google project | Posting to YouTube | [youtube.md](youtube.md) |
| 5. Instagram, with a Meta app | Posting to Instagram | [instagram.md](instagram.md) |

Steps 4 and 5 can wait until you want to post. The YouTube audit is only for more quota, see [its guide](youtube.md).

Never paste a key or secret into a chat or commit it. They go into Cloudflare Secrets Store, and a copy into your password manager.
