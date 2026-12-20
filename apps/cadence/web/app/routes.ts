import { index, layout, type RouteConfig, route } from "@react-router/dev/routes";

export default [
  index("routes/landing.tsx"),
  route("sign-in", "routes/sign-in.tsx"),
  route("sign-in/google", "routes/sign-in-google.ts"),
  route("sign-up", "routes/sign-up.tsx"),
  route("sign-out", "routes/sign-out.ts"),
  route("authorize", "routes/authorize.tsx"),
  route("email-confirmed", "routes/email-confirmed.ts"),
  route("terms", "routes/terms.tsx"),
  route("privacy", "routes/privacy.tsx"),
  layout("routes/app/layout.tsx", { id: "app" }, [
    route("home", "routes/app/home.tsx", [route("new", "routes/app/new-draft.tsx", { id: "home-new" })]),
    route("calendar", "routes/app/calendar.tsx", { id: "calendar" }, [route(":day", "routes/app/calendar-day.tsx")]),
    route("board", "routes/app/board.tsx", [route("new", "routes/app/new-draft.tsx", { id: "board-new" })]),
    route("channels", "routes/app/channels.tsx"),
    route("agents", "routes/app/agents.tsx"),
    route("posts/new", "routes/app/new-post.tsx"),
    route("posts/:postId", "routes/app/edit-post.tsx"),
    route("posts/:postId/notes", "routes/app/post-notes.tsx"),
    route("posts/:postId/metrics", "routes/app/post-metrics.tsx"),
  ]),
] satisfies RouteConfig;
