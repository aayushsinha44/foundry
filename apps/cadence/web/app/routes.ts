import { index, layout, type RouteConfig, route } from "@react-router/dev/routes";

export default [
  index("routes/landing.tsx"),
  route("sign-in", "routes/sign-in.tsx"),
  route("sign-in/google", "routes/sign-in-google.ts"),
  route("sign-up", "routes/sign-up.tsx"),
  route("sign-out", "routes/sign-out.ts"),
  route("authorize", "routes/authorize.tsx"),
  route("join/:token", "routes/join.tsx"),
  route("email-confirmed", "routes/email-confirmed.ts"),
  route("terms", "routes/terms.tsx"),
  route("privacy", "routes/privacy.tsx"),
  layout("routes/app/layout.tsx", { id: "app" }, [
    // Pages without a space open in the one last used.
    ...["home", "calendar", "board", "channels", "posts"].map((page) => route(`${page}/*`, "routes/app/open-space.ts", { id: `open-${page}` })),
    route("agents", "routes/app/agents.tsx"),
    route("spaces/new", "routes/app/new-space.tsx"),
    route("s/:spaceId", "routes/app/space.tsx", { id: "space" }, [
      route("home", "routes/app/home.tsx", [
        route("new", "routes/app/new-draft.tsx", { id: "home-new" }),
        route("folders/new", "routes/app/folder.tsx", { id: "new-folder" }),
        route("folders/:folderId", "routes/app/folder.tsx"),
      ]),
      route("calendar", "routes/app/calendar.tsx", { id: "calendar" }, [route(":day", "routes/app/calendar-day.tsx")]),
      route("board", "routes/app/board.tsx", [route("new", "routes/app/new-draft.tsx", { id: "board-new" })]),
      route("channels", "routes/app/channels.tsx"),
      route("settings", "routes/app/settings.tsx", [route("invite", "routes/app/invite.tsx")]),
      route("posts/new", "routes/app/new-post.tsx"),
      route("posts/:postId", "routes/app/edit-post.tsx"),
      route("posts/:postId/notes", "routes/app/post-notes.tsx"),
      route("posts/:postId/metrics", "routes/app/post-metrics.tsx"),
    ]),
  ]),
] satisfies RouteConfig;
