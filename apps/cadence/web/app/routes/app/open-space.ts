import type { Space } from "@cadence/shared";
import { redirect } from "react-router";
import { load } from "../../lib/api";
import { lastSpace, pathIn } from "../../lib/space";
import type { Route } from "./+types/open-space";

/** A page without its space, such as after signing in or from an old link, opens in the space last used. */
export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const { pathname, search } = new URL(request.url);
  throw redirect(pathIn(lastSpace(await load<Space[]>("/api/spaces")).id, pathname) + search);
}
