import { authOptions } from "@foundry/auth";
import { betterAuth } from "better-auth";
import type { Db } from "../db/db";
import * as schema from "../db/schema";

type Options = Omit<Parameters<typeof authOptions>[0], "db" | "schema"> & { db: Db };

/** Scout's own sign-in, for everyone. The admin site has its own, see `admin-auth.ts`. */
export const createAuth = (options: Options) => betterAuth(authOptions({ ...options, schema }));
