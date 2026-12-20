import { ChevronDown, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { useSubmit } from "react-router";
import { Avatar } from "./avatar";
import { Menu, MenuAction } from "./menu";

type Props = { user: { name: string; email: string }; children?: ReactNode };

/** The signed-in user's menu: the app's own actions in `children`, then signing out at `/sign-out`. */
export function UserMenu({ user, children }: Props) {
  const submit = useSubmit();
  const signOut = () => submit(null, { method: "post", action: "/sign-out" });

  const trigger = (
    <>
      <Avatar name={user.name} />
      <ChevronDown className="size-4 shrink-0 text-muted" />
    </>
  );
  const header = (
    <>
      <p className="truncate text-sm font-medium">{user.name}</p>
      <p className="truncate text-xs text-muted">{user.email}</p>
    </>
  );

  return (
    <Menu label="Your account" trigger={trigger} header={header}>
      {children}
      <MenuAction>
        {(className) => (
          <button type="button" onClick={signOut} className={className}>
            <LogOut className="size-4 text-muted" />
            Sign out
          </button>
        )}
      </MenuAction>
    </Menu>
  );
}
