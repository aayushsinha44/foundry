/*
 * Opens the app without a connection. scripts/finish-build.ts puts VERSION and FILES above this at build time.
 * The app's own files are saved up front, and each lesson's media when it is opened, see lib/media.ts.
 */
const APP_CACHE = `lipi-app-${VERSION}`;
const MEDIA_CACHE = "lipi-media";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(APP_CACHE).then((cache) => cache.addAll(FILES)));
});

self.addEventListener("activate", (event) => {
  const isOld = (name) => name.startsWith("lipi-") && name !== APP_CACHE && name !== MEDIA_CACHE;
  event.waitUntil(caches.keys().then((names) => Promise.all(names.filter(isOld).map((name) => caches.delete(name)))));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method === "GET" && new URL(request.url).origin === location.origin) event.respondWith(answer(request));
});

/** Pages come from the network first, to be current. Everything else never changes under its name. */
async function answer(request) {
  const saved = await caches.match(request, { ignoreSearch: true });
  if (request.mode === "navigate") return fetch(request).catch(() => saved ?? Response.error());
  if (!saved) return fetch(request);
  return request.headers.has("range") ? slice(saved, request.headers.get("range")) : saved;
}

/** Safari plays a sound only when it gets the part it asked for. */
async function slice(response, range) {
  const blob = await response.blob();
  const [, from, to] = /bytes=(\d+)-(\d*)/.exec(range) ?? [null, "0", ""];
  const end = to ? Math.min(Number(to), blob.size - 1) : blob.size - 1;
  return new Response(blob.slice(Number(from), end + 1), {
    status: 206,
    headers: { "content-type": blob.type, "content-range": `bytes ${from}-${end}/${blob.size}`, "accept-ranges": "bytes" },
  });
}
