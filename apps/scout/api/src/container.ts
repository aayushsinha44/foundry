import { CloudflareEmailSender } from "@foundry/email";
import { createAdminAuth } from "./adapters/auth/admin-auth";
import { createAuth } from "./adapters/auth/auth";
import { createDb } from "./adapters/db/db";
import { DrizzleAllowedEmailRepository } from "./adapters/db/drizzle-allowed-email-repository";
import { DrizzleBoardRepository } from "./adapters/db/drizzle-board-repository";
import { DrizzleJobRepository } from "./adapters/db/drizzle-job-repository";
import { DrizzleRunRepository } from "./adapters/db/drizzle-run-repository";
import { DrizzleSiteRepository } from "./adapters/db/drizzle-site-repository";
import { welcomeEmail } from "./adapters/email/welcome";
import { SiteBoardReader } from "./adapters/ats/site-board-reader";
import { CheckBoard } from "./application/check-board";
import { CheckOneBoard } from "./application/check-one-board";
import { GetOverview } from "./application/get-overview";
import { ListJobs } from "./application/list-jobs";
import { RunChecks } from "./application/run-checks";

async function secretsOf(env: Env) {
  const [secret, clientId, clientSecret] = await Promise.all([
    env.BETTER_AUTH_SECRET.get(),
    env.GOOGLE_CLIENT_ID.get(),
    env.GOOGLE_CLIENT_SECRET.get(),
  ]);
  return { secret, google: { clientId, clientSecret } };
}

/** What Scout's own site and its agents need. */
export function createJobs(env: Env) {
  const jobs = new DrizzleJobRepository(createDb(env.DB));
  return { jobs, listJobs: new ListJobs(jobs) };
}

/** Builds everything a request to Scout needs. `origin` is the address the user sees. */
export async function createContainer(env: Env, origin: string) {
  const emails = new CloudflareEmailSender(env.EMAIL, env.EMAIL_FROM, "Scout");
  return {
    ...createJobs(env),
    auth: createAuth({
      db: createDb(env.DB),
      baseURL: origin,
      ...(await secretsOf(env)),
      sessionDays: env.SESSION_DAYS,
      // Signing up must work even when the email does not.
      welcome: ({ name, email }, confirmUrl) =>
        welcomeEmail({ appUrl: origin, name, confirmUrl })
          .then((welcome) => emails.send(email, welcome))
          .catch(console.error),
    }),
  };
}

/** Builds what reads the job boards: for the cron, and for the admin site. */
export function createChecks(env: Env) {
  const db = createDb(env.DB);
  const boards = new DrizzleBoardRepository(db);
  const jobs = new DrizzleJobRepository(db);
  const runs = new DrizzleRunRepository(db);
  const sites = new DrizzleSiteRepository(db);
  const checkBoard = new CheckBoard(new SiteBoardReader(), boards, jobs);
  return {
    boards,
    runs,
    sites,
    runChecks: new RunChecks(sites, boards, runs, checkBoard),
    checkOneBoard: new CheckOneBoard(boards, sites, checkBoard),
    getOverview: new GetOverview(sites, boards, jobs, runs),
  };
}

/** Builds everything a request to the admin site needs. */
export async function createAdminContainer(env: Env, origin: string) {
  const allowedEmails = new DrizzleAllowedEmailRepository(createDb(env.DB));
  return {
    ...createChecks(env),
    allowedEmails,
    auth: createAdminAuth({ baseURL: origin, ...(await secretsOf(env)), isAllowed: (email) => allowedEmails.has(email) }),
  };
}

export type Container = Awaited<ReturnType<typeof createContainer>>;
export type AdminContainer = Awaited<ReturnType<typeof createAdminContainer>>;
