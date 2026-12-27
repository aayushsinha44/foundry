import { defineConfig } from "vitest/config";

/** Without the app's own Vite config, whose React Router plugin is only for building it. */
export default defineConfig({ test: { include: ["test/**/*.test.ts"] } });
