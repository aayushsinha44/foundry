import { buttonClass } from "@foundry/ui";
import { Link } from "react-router";
import { APP_NAME } from "../lib/app-name";

export const meta = () => [{ title: `Page not found: ${APP_NAME}` }];

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md space-y-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <Link to="/" className={buttonClass()}>
        Go to {APP_NAME}
      </Link>
    </main>
  );
}
