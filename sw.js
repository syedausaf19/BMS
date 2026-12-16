// BMS service worker v26: versioned static assets (js/css with ?v=, images,
// fonts) cache-first so repeat browsing does not wait on the network; HTML and
// everything else network-first with cache fallback. Old caches are deleted on
// activate and open pages reload once so the new version is what the customer sees.
const CACHE = "bms-v26";
self.addEventListener("install", (e) => { self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => {
    const hadOld = keys.some((k) => k !== CACHE);
    return Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
      .then(() => self.clients.claim())
      .then(() => { if (hadOld) return self.clients.matchAll({ type: "window" })
        .then((cs) => cs.forEach((c) => c.navigate(c.url))); });
  }));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  const isStatic = url.pathname !== "/sw.js" &&
    (/\.(png|jpg|jpeg|gif|svg|webp|ico|woff2?)$/.test(url.pathname) ||
     (/\.(js|css)$/.test(url.pathname) && /[?&]v=/.test(url.search)));
  if (isStatic) {
    e.respondWith(caches.open(CACHE).then((cache) =>
      cache.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
        if (res.ok) cache.put(e.request, res.clone());
        return res;
      }))));
    return;
  }
  e.respondWith(fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone();
      caches.open(CACHE).then((cache) => cache.put(e.request, copy)).catch(() => {}); }
    return res;
  }).catch(() => caches.match(e.request).then((hit) => hit || caches.match("/index.html"))));
});
