// A production build injects a content-versioned list of local assets.
const CACHE = "portraitify-" + __BUILD_VERSION__;
const ASSETS = __ASSET_PATHS__;
const paths = new Set(ASSETS);
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(
    path => new Request(path, { cache: "reload", credentials: "same-origin" })
  ))).then(() => self.skipWaiting()));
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
  // Never pin returning visitors to the HTML from the first install.
  // Keep the precached page paired with its own bundles for offline use.
  if (url.pathname === "/") {
    if (request.mode !== "navigate") return;
    event.respondWith((async () => {
      let response;
      try {
        response = await fetch(request, { cache: "no-cache" });
        if (response.status < 500) return response;
      } catch {
        // Offline. Try the last completely installed build below.
      }
      const fallback = await (await caches.open(CACHE)).match("/");
      return fallback || response || Response.error();
    })());
    return;
  }
  event.respondWith((async () => {
    const cached = await (await caches.open(CACHE)).match(url.pathname);
    return cached || fetch(request);
  })());
});
