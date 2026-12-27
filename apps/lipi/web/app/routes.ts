import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/landing.tsx"),
  route("learn", "routes/languages.tsx"),
  route("learn/:language", "routes/learn.tsx"),
  route("learn/:language/:lesson", "routes/lesson.tsx"),
  route("credits", "routes/credits.tsx"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
