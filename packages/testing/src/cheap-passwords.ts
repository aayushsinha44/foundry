import crypto from "node:crypto";
import { syncBuiltinESMExports } from "node:module";

/**
 * A Vitest setup file. Passwords are hashed to be slow to guess, which made each sign-up in a test slow too.
 * Here they are hashed the same way, with the least work.
 */
const scrypt = crypto.scrypt;
const cheap = (password: string, salt: string, length: number, options: crypto.ScryptOptions, done: (failure: Error | null, key: Buffer) => void) =>
  scrypt(password, salt, length, { ...options, N: 2 }, done);

crypto.scrypt = cheap as unknown as typeof scrypt;
syncBuiltinESMExports();
