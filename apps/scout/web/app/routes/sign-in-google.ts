import { redirect } from "react-router";
import { authenticate, nextPage } from "@foundry/ui/auth";
import type { Route } from "./+types/sign-in-google";

/** Sends the user to Google. */
export async function clientAction({ request }: Route.ClientActionArgs) {
  const body = { provider: "google", callbackURL: nextPage(request.url), errorCallbackURL: "/sign-in" };
  const result = await authenticate("sign-in/social", body);
  return result instanceof Response ? result : redirect("/sign-in?error=google");
}

export const clientLoader = () => redirect("/sign-in");
