import type { Config } from "@react-router/dev/config";

export default {
  // The server only sends files. Pages are built in the browser, which calls the API for data.
  ssr: false,
  // The browser knows every route from the start, so opening one never waits to look it up.
  routeDiscovery: { mode: "initial" },
} satisfies Config;
