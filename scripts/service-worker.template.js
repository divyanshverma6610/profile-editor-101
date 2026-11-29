// A production build injects a content-versioned list of local assets.
const CACHE = "portraitify-" + __BUILD_VERSION__;
const ASSETS = __ASSET_PATHS__;
const paths = new Set(ASSETS);
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(
    path => new Request(path, { cache: "reload", credentials: "same-origin" })
  ))));
});
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith("portraitify-") && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const {request} = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || !paths.has(url.pathname)) return;
  if (url.pathname === "/" && request.mode !== "navigate") return;
  event.respondWith((async () => {
    const cached = await (await caches.open(CACHE)).match(url.pathname);
    return cached || fetch(request);
  })());
});
