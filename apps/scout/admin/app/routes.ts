import { index, layout, type RouteConfig, route } from "@react-router/dev/routes";

export default [
  index("routes/sign-in.tsx"),
  route("sign-in/google", "routes/sign-in-google.ts"),
  route("sign-out", "routes/sign-out.ts"),
  layout("routes/app/layout.tsx", { id: "app" }, [
    route("home", "routes/app/home.tsx", [route("sites/:site", "routes/app/site-settings.tsx")]),
    route("runs", "routes/app/runs.tsx"),
    route("boards", "routes/app/boards.tsx", [route("add", "routes/app/add-boards.tsx")]),
  ]),
] satisfies RouteConfig;
