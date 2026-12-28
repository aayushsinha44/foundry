import { PageSkeleton, SiteHeader, UserMenu, useOpening } from "@foundry/ui";
import type { User } from "@foundry/ui/auth";
import { Outlet } from "react-router";
import { AdminNav } from "../../components/admin-nav";
import { load } from "../../lib/api";
import { APP_NAME } from "../../lib/app-name";
import type { Route } from "./+types/layout";

/** Every route inside this layout needs a person who is allowed. */
export const clientLoader = () => load<User>("/api/me");

// The person does not change while the app is open.
export const shouldRevalidate = () => false;

/** "/home/sites/lever" is the page "/home", with a modal over it. */
const pageOf = (path: string) => path.split("/")[1];

export default function AppLayout({ loaderData: user }: Route.ComponentProps) {
  const opening = useOpening(pageOf);

  return (
    <>
      <SiteHeader name={APP_NAME} home="/home" nav={<AdminNav />}>
        <UserMenu user={user} />
      </SiteHeader>
      <main className="mx-auto max-w-5xl px-4 pt-4 pb-8 sm:px-6 sm:py-10">
        <AdminNav onPhone />
        {opening ? <PageSkeleton /> : <Outlet />}
      </main>
    </>
  );
}
