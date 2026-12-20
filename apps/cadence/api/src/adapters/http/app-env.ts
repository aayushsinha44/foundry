import type { Space } from "@cadence/shared";
import type { Container } from "../../container";

export type User = { id: string; name: string; email: string; emailVerified: boolean; image: string | null };

export type AppEnv = { Bindings: Env; Variables: { container: Container; user: User } };

/** Inside a space the person is in. */
export type SpaceEnv = { Bindings: Env; Variables: AppEnv["Variables"] & { space: Space } };
