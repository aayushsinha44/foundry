import type { AdminContainer, Container } from "../../container";

export type User = { id: string; name: string; email: string; emailVerified: boolean };

export type AppEnv = { Bindings: Env; Variables: { container: Container; user: User } };
export type AdminEnv = { Bindings: Env; Variables: { container: AdminContainer; user: User } };
