import { useEffect } from "react";

/** Makes the app open without a connection, see app/service-worker.js. Only the built app has one. */
export function useServiceWorker() {
  useEffect(() => {
    if (import.meta.env.PROD) navigator.serviceWorker?.register("/service-worker.js").catch(() => {});
  }, []);
}
