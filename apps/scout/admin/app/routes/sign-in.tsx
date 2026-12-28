import { Alert, Card, GoogleButton, Logo } from "@foundry/ui";
import { getUser } from "@foundry/ui/auth";
import { redirect, useSearchParams } from "react-router";
import { APP_NAME } from "../lib/app-name";

export async function clientLoader() {
  if (await getUser()) throw redirect("/home");
  return null;
}

/** Only for people the owner put in `allowed_emails`. There is nothing to sign up for. */
export default function SignIn() {
  const [params] = useSearchParams();

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col items-center justify-center gap-8 px-4 py-12">
      <Logo name={APP_NAME} />
      <div className="w-full">
        <Card>
          <div className="space-y-5">
            <Alert>{params.has("error") && "You could not be signed in. Only some accounts are allowed here."}</Alert>
            <GoogleButton />
          </div>
        </Card>
      </div>
    </main>
  );
}
