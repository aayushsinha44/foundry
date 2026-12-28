import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/adapters/db/schema/index.ts",
  casing: "snake_case",
  out: "./migrations",
});
