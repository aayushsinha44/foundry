import { redirectWithFlash } from "@foundry/ui";
import { redirect } from "react-router";
import type { Route } from "./+types/email-confirmed";

/** Where the link in the welcome email ends up. */
export function clientLoader({ request }: Route.ClientLoaderArgs) {
  const failed = new URL(request.url).searchParams.has("error");
  return failed ? redirect("/home") : redirectWithFlash("/home", "🎉", "Your email is confirmed");
}
