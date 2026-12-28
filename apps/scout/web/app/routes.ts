import { index, layout, type RouteConfig, route } from "@react-router/dev/routes";

export default [
  index("routes/landing.tsx"),
  route("sign-in", "routes/sign-in.tsx"),
  route("sign-in/google", "routes/sign-in-google.ts"),
  route("sign-up", "routes/sign-up.tsx"),
  route("sign-out", "routes/sign-out.ts"),
  route("authorize", "routes/authorize.tsx"),
  route("email-confirmed", "routes/email-confirmed.ts"),
  layout("routes/app/layout.tsx", { id: "app" }, [route("home", "routes/app/home.tsx"), route("agents", "routes/app/agents.tsx")]),
] satisfies RouteConfig;
