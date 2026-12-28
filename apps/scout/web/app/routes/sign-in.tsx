import { AuthForm, AuthPage, Emoji } from "@foundry/ui";
import { Link, redirect, useSearchParams } from "react-router";
import { APP_NAME, titleOf } from "../lib/app-name";
import { authenticate, getUser, keepNext, nextPage } from "@foundry/ui/auth";
import type { Route } from "./+types/sign-in";

export const meta: Route.MetaFunction = () => titleOf("Sign in");

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  if (await getUser()) throw redirect(nextPage(request.url));
  return null;
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  return authenticate("sign-in/email", Object.fromEntries(await request.formData()), nextPage(request.url));
}

const googleError = (code: string | null) => {
  if (!code) return undefined;
  if (code === "account_not_linked") return "This email already has a password. Sign in with it instead.";
  return "Google sign-in did not work. Please try again.";
};

export default function SignIn({ actionData }: Route.ComponentProps) {
  const [params] = useSearchParams();
  const next = keepNext(params);

  return (
    <AuthPage
      name={APP_NAME}
      title={
        <>
          Welcome back <Emoji wave>👋</Emoji>
        </>
      }
      subtitle="Sign in to look through the jobs."
      error={actionData?.error ?? googleError(params.get("error"))}
      footer={
        <>
          New here?{" "}
          <Link to={{ pathname: "/sign-up", search: next }} className="font-medium text-brand-ink hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <AuthForm submitLabel="Sign in" />
    </AuthPage>
  );
}
