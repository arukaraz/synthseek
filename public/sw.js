const OFFLINE_CACHE = "synthseek-offline-v1";
const OFFLINE_CACHE_PREFIX = "synthseek-offline-";
const OFFLINE_URL = "/offline";
const API_PREFIX = "/api/";
const UNREACHABLE_ORIGIN_STATUSES = new Set([502, 503, 504, 520, 521, 522, 523, 524, 530]);

function cacheOfflinePage() {
  return caches.open(OFFLINE_CACHE).then((cache) => cache.add(new Request(OFFLINE_URL, { cache: "reload" })));
}

function isAppNavigation(request) {
  if (request.mode !== "navigate") return false;
  const url = new URL(request.url);
  return url.origin === self.location.origin && !url.pathname.startsWith(API_PREFIX);
}

async function offlineResponse() {
  const cache = await caches.open(OFFLINE_CACHE);
  const cached = await cache.match(OFFLINE_URL);
  return cached ?? Response.error();
}

async function answerNavigation(event) {
  try {
    const preloaded = await event.preloadResponse;
    const response = preloaded ?? (await fetch(event.request));
    if (UNREACHABLE_ORIGIN_STATUSES.has(response.status)) return offlineResponse();
    event.waitUntil(cacheOfflinePage().catch(() => undefined));
    return response;
  } catch {
    return offlineResponse();
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(cacheOfflinePage());
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith(OFFLINE_CACHE_PREFIX) && name !== OFFLINE_CACHE)
          .map((name) => caches.delete(name))
      );
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  if (!isAppNavigation(event.request)) return;
  event.respondWith(answerNavigation(event));
});
