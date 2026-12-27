import crypto from "node:crypto";
import { syncBuiltinESMExports } from "node:module";

/**
 * A Vitest setup file. Passwords are hashed to be slow to guess, which made each sign-up in a test slow too.
 * Here they are hashed the same way, with the least work.
 */
const scrypt = crypto.scrypt;
crypto.scrypt = ((password: string, salt: string, length: number, options: crypto.ScryptOptions, done: Parameters<typeof scrypt>[3]) =>
  scrypt(password, salt, length, { ...options, N: 2 }, done)) as typeof scrypt;
syncBuiltinESMExports();
