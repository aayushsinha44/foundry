import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  // In production the web Worker passes these on to the API Worker: its API, and the MCP server with its sign-in.
  server: {
    proxy: Object.fromEntries(["/api", "/mcp", "/oauth", "/.well-known"].map((path) => [path, { target: "http://localhost:8789" }])),
  },
});
