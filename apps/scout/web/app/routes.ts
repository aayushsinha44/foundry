import { index, layout, type RouteConfig, route } from "@react-router/dev/routes";

export default [
  index("routes/landing.tsx"),
  route("sign-in", "routes/sign-in.tsx"),
  route("sign-in/google", "routes/sign-in-google.ts"),
  route("sign-up", "routes/sign-up.tsx"),
  route("sign-out", "routes/sign-out.ts"),
  route("authorize", "routes/authorize.tsx"),
  route("email-confirmed", "routes/email-confirmed.ts"),
  layout("routes/app/layout.tsx", { id: "app" }, [
    route("home", "routes/app/home.tsx"),
    route("agents", "routes/app/agents.tsx"),
    // Only for admins, which the API checks on every call.
    layout("routes/app/admin/layout.tsx", { id: "admin" }, [
      route("admin", "routes/app/admin/overview.tsx", [route("sites/:site", "routes/app/admin/site-settings.tsx")]),
      route("admin/runs", "routes/app/admin/runs.tsx"),
      route("admin/boards", "routes/app/admin/boards.tsx", [route("add", "routes/app/admin/add-boards.tsx")]),
    ]),
  ]),
] satisfies RouteConfig;
