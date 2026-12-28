import { authenticate } from "@foundry/ui/auth";
import { redirect } from "react-router";

/** Sends the person to Google. */
export async function clientAction() {
  const result = await authenticate("sign-in/social", { provider: "google", callbackURL: "/home", errorCallbackURL: "/" });
  return result instanceof Response ? result : redirect("/?error=google");
}

export const clientLoader = () => redirect("/");
