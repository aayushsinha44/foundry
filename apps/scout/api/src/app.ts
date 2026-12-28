import { handleError } from "@foundry/api";
import { Hono } from "hono";
import { adminRoutes } from "./adapters/http/admin-routes";
import { apiRoutes } from "./adapters/http/api-routes";

export const app = new Hono();

app.onError(handleError);
app.get("/health", (c) => c.json({ status: "ok" }));
app.route("/api", apiRoutes);

export const adminApp = new Hono();

adminApp.onError(handleError);
adminApp.route("/api", adminRoutes);
