# Setting up Scout

The repository's own [Cloudflare setup](../../../docs/cloudflare-setup.md) and [Folio's sign-in](../../folio/docs/google-login.md) must be done first. Scout uses Folio's Google client and secrets, so it needs no new ones.

The account must be on **Workers Paid**: each cron run makes more requests, and takes more CPU time, than the free plan allows.

## 1. Create the resources

1. Merge `infra/scout.tf`. Its workflow creates two Workers, the database `scout-db` and the KV namespace `scout-oauth`.
2. Copy the id in `scout_kv_namespace_ids`, from the end of the Infra workflow's log, to `kv_namespaces` in [api/wrangler.jsonc](../api/wrangler.jsonc). It is not secret.

## 2. Allow the address in Google

In the [Google Cloud console](https://console.cloud.google.com/auth/clients), pick the `folio` project and the client `folio-web`. Under **Authorized redirect URIs**, add this, and keep the others:

```
https://scout.aayushsinha.me/api/auth/callback/google
```

The Google screen will say **Folio**, as the name comes from Folio's project.

## 3. Deploy, then allow yourself in

1. Merge the code. **Deploy Scout** creates the tables and publishes both Workers.
2. In the Cloudflare dashboard, open **Storage & databases → D1 → scout-db → Console**, and run this with your Google address:

   ```sql
   INSERT INTO allowed_emails (email) VALUES ('you@example.com');
   ```

3. Sign in to Scout **with Google**, and open **Admin** in the menu under your picture. Deleting the row locks that person out at once.

If Admin is not there, look for an account with your address that has a password: `SELECT provider_id FROM accounts JOIN users ON users.id = user_id WHERE email = 'you@example.com'`. One with `credential` is never an admin's, as anyone could have made it. Delete that user and its rows in `accounts` and `sessions`, then sign in with Google again.

## New companies

The deploy has added the job boards in [api/boards.sql](../api/boards.sql), and the cron starts within 5 minutes. Its first pass over every board takes about nine hours.

Every month or so, look for new companies: add newer crawls to `collector/src/collect-boards.ts`, run `pnpm moon run scout-collector:companies` and `pnpm moon run scout-collector:boards`, and merge the change to `boards.sql`. Its deploy adds the new boards, and leaves the others as they are. Single ones can be added in Admin, under Boards.
