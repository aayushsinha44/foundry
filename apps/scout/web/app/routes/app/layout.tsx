import { AgentsLink, MenuAction, PageSkeleton, SiteHeader, UserMenu, useOpening } from "@foundry/ui";
import { getUser, type User } from "@foundry/ui/auth";
import { Gauge } from "lucide-react";
import { Link, Outlet, redirect, useNavigation } from "react-router";
import { JobsSkeleton } from "../../components/jobs-skeleton";
import { SiteFooter } from "../../components/site-footer";
import { APP_NAME } from "../../lib/app-name";
import type { Route } from "./+types/layout";

/** "/admin/boards/add" is the page "/admin/boards", with a modal over it. */
const pageOf = (path: string) => path.replace(/\/(sites\/[^/]+|add)$/, "");

/** Every route inside this layout needs a signed-in user. */
export async function clientLoader() {
  const user = await getUser<User & { isAdmin: boolean }>();
  if (!user) throw redirect("/sign-in");
  return { user };
}

// The user does not change while the app is open.
export const shouldRevalidate = () => false;

export default function AppLayout({ loaderData: { user } }: Route.ComponentProps) {
  // Going to another page shows its outline at once, until its data arrives.
  const opening = useOpening(pageOf);
  const next = useNavigation().location?.pathname;

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader name={APP_NAME} home="/home">
        <UserMenu user={user}>
          {user.isAdmin && (
            <MenuAction>
              {(className) => (
                <Link to="/admin" className={className}>
                  <Gauge className="size-4 text-muted" />
                  Admin
                </Link>
              )}
            </MenuAction>
          )}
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
