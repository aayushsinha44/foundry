import { AgentsLink, PageSkeleton, SiteHeader, UserMenu, useOpening } from "@foundry/ui";
import { getUser } from "@foundry/ui/auth";
import { Outlet, redirect, useNavigation } from "react-router";
import { JobsSkeleton } from "../../components/jobs-skeleton";
import { SiteFooter } from "../../components/site-footer";
import { APP_NAME } from "../../lib/app-name";
import type { Route } from "./+types/layout";

/** Every route inside this layout needs a signed-in user. */
export async function clientLoader() {
  const user = await getUser();
  if (!user) throw redirect("/sign-in");
  return { user };
}

// The user does not change while the app is open.
export const shouldRevalidate = () => false;

export default function AppLayout({ loaderData: { user } }: Route.ComponentProps) {
  // Going to another page shows its outline at once, until its data arrives.
  const opening = useOpening();
  const next = useNavigation().location?.pathname;

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader name={APP_NAME} home="/home">
        <UserMenu user={user}>
          <AgentsLink />
        </UserMenu>
      </SiteHeader>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {!opening ? <Outlet /> : next === "/home" ? <JobsSkeleton /> : <PageSkeleton />}
      </main>
      <SiteFooter />
    </div>
  );
}
