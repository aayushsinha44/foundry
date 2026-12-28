import { handleError } from "@foundry/api";
import { Hono } from "hono";
import { apiRoutes } from "./adapters/http/api-routes";

export const app = new Hono();

app.onError(handleError);
app.get("/health", (c) => c.json({ status: "ok" }));
app.route("/api", apiRoutes);
