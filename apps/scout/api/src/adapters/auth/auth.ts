import { authOptions } from "@foundry/auth";
import { betterAuth } from "better-auth";
import type { Db } from "../db/db";
import * as schema from "../db/schema";

type Options = Omit<Parameters<typeof authOptions>[0], "db" | "schema"> & { db: Db };

/** Nobody can take the password off an account, as having one is what keeps it from being an admin's (`isAdmin`). */
export const createAuth = (options: Options) => betterAuth({ ...authOptions({ ...options, schema }), disabledPaths: ["/unlink-account"] });
