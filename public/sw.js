// Keeps only the offline scanner on the device. Signed-in pages and API answers are never cached.
const CACHE = "scanner-v1";
const PAGE = "/offline-scan";

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const page = await fetch(PAGE, { cache: "reload" });
    const html = await page.clone().text();
    await cache.put(PAGE, page);
    const assets = [...new Set(html.match(/\/_next\/static\/[^"'\\\s)]+/g) ?? [])];
    await Promise.all([...assets, "/icons.svg", "/icon.svg"].map((url) => cache.add(url).catch(() => {})));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (event) => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
  await self.clients.claim();
})()));

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== location.origin) return;
  if (event.request.mode === "navigate") {
    // Every page needs the network except the scanner, which is also what you get when there is none.
    event.respondWith(fetch(event.request).then(async (response) => {
      if (url.pathname === PAGE && response.ok) await (await caches.open(CACHE)).put(PAGE, response.clone());
      return response;
    }).catch(async () => (await caches.match(PAGE)) ?? Response.error()));
  } else if (/^\/icons?\.svg$/.test(url.pathname)) {
    event.respondWith(fetch(event.request).catch(async () => (await caches.match(url.pathname)) ?? Response.error()));
  } else if (/^\/(ocr|_next\/static)\//.test(url.pathname)) {
    event.respondWith(caches.match(event.request, { ignoreSearch: true }).then((hit) => hit ?? fetch(event.request).then(async (response) => {
      if (response.ok && (url.pathname.startsWith("/ocr/") || event.request.referrer.endsWith(PAGE))) await (await caches.open(CACHE)).put(event.request, response.clone());
      return response;
    })));
  }
});
