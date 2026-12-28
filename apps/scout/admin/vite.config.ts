import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  // To this app's own Worker, as only it can reach the API's way in for the admin site.
  server: { proxy: { "/api": { target: "http://localhost:8790" } } },
});
