// Activate only after the complete new shell has passed integrity checks.
const root = self.registration.scope;
const prefix = "kalkulus:" + root + ":";
const cacheName = prefix + version;
const packCache = prefix + "packs";
const packUrls = new Set(Object.keys(content).filter(f => f.startsWith("packs/")).map(f => new URL(f, root).href));
const url = file => new URL(file, root).href;
const entries = new Map(Object.entries({ ...shell, ...content }).map(([file, hash]) => [url(file), hash]));

async function cached(href, background = false) {
  const cache = await caches.open(packUrls.has(href) ? packCache : cacheName);
  const hit = await cache.match(href);
  if (hit) return hit;
  const response = await fetch(href === url("index.html") ? root : href, {
    integrity: entries.get(href), cache: "no-cache", credentials: "omit", redirect: "error",
    priority: background ? "low" : "auto",
  });
  if (!response.ok) throw new Error("Asset unavailable");
  try { await cache.put(href, response.clone()); }
  catch (e) { if (background) throw e; }
  return response;
}
async function fill(files, concurrency) {
  const remaining = files[Symbol.iterator]();
  await Promise.all(Array.from({ length: concurrency }, async () => {
    for (const file of remaining) await cached(url(file), true);
  }));
}
self.addEventListener("install", event => event.waitUntil(fill(Object.keys(shell), 6).then(() => self.skipWaiting())));
self.addEventListener("activate", event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith(prefix) && key !== cacheName) {
    if (key !== packCache || !packUrls.size) await caches.delete(key);
    else {
      const cache = await caches.open(key);
      for (const request of await cache.keys()) if (!packUrls.has(request.url)) await cache.delete(request);
    }
  }
  await self.clients.claim();
})()));
self.addEventListener("fetch", event => {
  const r = event.request;
  if (r.method !== "GET" || !r.url.startsWith(root)) return;
  const path = r.url.slice(root.length).split("?")[0];
  if (path === "api" || path.startsWith("api/")) return;
  const href = r.mode === "navigate" && (!path || path === "index.html") ? url("index.html") : r.url;
  if (entries.has(href)) event.respondWith(cached(href));
});
let warming;
self.addEventListener("message", event => {
  if (event.data !== "warm") return;
  warming ??= fill(Object.keys(content), 2).catch(() => { warming = undefined; });
  event.waitUntil(warming);
});
