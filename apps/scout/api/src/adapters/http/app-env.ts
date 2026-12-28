import type { Checks, Container } from "../../container";

export type User = { id: string; name: string; email: string; emailVerified: boolean };

export type AppEnv = { Bindings: Env; Variables: { container: Container; user: User } };
/** For the admin routes, after `requireAdmin`. */
export type AdminEnv = AppEnv & { Variables: { checks: Checks } };
