import { AuthForm, AuthPage } from "@foundry/ui";
import { authenticate, keepNext, nextPage } from "@foundry/ui/auth";
import { Link, useSearchParams } from "react-router";
import { APP_NAME, titleOf } from "../lib/app-name";
import type { Route } from "./+types/sign-up";

export const meta: Route.MetaFunction = () => titleOf("Create an account");

export async function clientAction({ request }: Route.ClientActionArgs) {
  const values = Object.fromEntries(await request.formData());
  return authenticate("sign-up/email", { ...values, callbackURL: "/email-confirmed" }, nextPage(request.url));
}

export default function SignUp({ actionData }: Route.ComponentProps) {
  const [params] = useSearchParams();

  return (
    <AuthPage
      name={APP_NAME}
      title="Create your account"
      subtitle="Free, and only needed to look through the jobs."
      error={actionData?.error}
      footer={
        <>
          Already have an account?{" "}
          <Link to={{ pathname: "/sign-in", search: keepNext(params) }} className="font-medium text-brand-ink hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <AuthForm submitLabel="Create account" isNew nameHint="Shown in the app and in its emails." />
    </AuthPage>
  );
}
