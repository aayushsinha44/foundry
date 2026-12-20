import { AuthForm, AuthPage } from "@foundry/ui";
import { Link, useSearchParams } from "react-router";
import { LegalLinks } from "../components/legal-links";
import { APP_NAME, titleOf } from "../lib/app-name";
import { authenticate, keepNext, nextPage } from "../lib/auth";
import type { Route } from "./+types/sign-up";

export const meta: Route.MetaFunction = () => titleOf("Create an account");

export async function clientAction({ request }: Route.ClientActionArgs) {
  const values = Object.fromEntries(await request.formData());
  return authenticate("sign-up/email", { ...values, callbackURL: "/email-confirmed" }, nextPage(request.url));
}

export default function SignUp({ actionData }: Route.ComponentProps) {
  return (
    <AuthPage
      name={APP_NAME}
      title="Create your account"
      subtitle="A personal project: read the terms first."
      error={actionData?.error}
      footer={
        <span className="space-y-3">
          <span className="block">
            Already have an account?{" "}
            <Link to={{ pathname: "/sign-in", search: keepNext(useSearchParams()[0]) }} className="font-medium text-brand-ink hover:underline">
              Sign in
            </Link>
          </span>
          <span className="block text-xs">
            By creating an account you agree to the <LegalLinks />.
          </span>
        </span>
      }
    >
      <AuthForm submitLabel="Create account" isNew nameHint="Shown in the app and in its emails." />
    </AuthPage>
  );
}
