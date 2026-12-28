import { betterAuth } from "better-auth";

const SESSION_SECONDS = 7 * 24 * 60 * 60;

type Options = {
  baseURL: string;
  secret: string;
  google: { clientId: string; clientSecret: string };
  isAllowed: (email: string) => Promise<boolean>;
};

/**
 * The admin site's sign-in. Only Google, which proves the address is the person's: with a password, anyone could
 * type the owner's. It keeps no users or sessions: the session is an encrypted cookie, and every request checks
 * the address again (`requireAdmin`). Its key is not Scout's, so a cookie of one is nothing to the other.
 */
export const createAdminAuth = ({ baseURL, secret, google, isAllowed }: Options) =>
  betterAuth({
    baseURL,
    secret: `${secret}:scout-admin`,
    socialProviders: { google: { ...google, prompt: "select_account" } },
    session: { expiresIn: SESSION_SECONDS },
    onAPIError: { errorURL: `${baseURL}/` },
    rateLimit: { enabled: true },
    advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
    databaseHooks: {
      user: { create: { before: async (user) => user.emailVerified && (await isAllowed(user.email)) } },
    },
  });
