import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "cloudflare:workers": new URL("test/cloudflare-workers.ts", import.meta.url).pathname } },
  // Files share their modules, as importing them again took most of the time. So a file must undo what it stubs.
  test: {
    isolate: false,
    setupFiles: ["@foundry/testing/cheap-passwords", "test/no-network.ts"],
    server: { deps: { inline: ["@cloudflare/workers-oauth-provider"] } },
  },
});
