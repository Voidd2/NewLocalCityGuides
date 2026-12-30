// Only the public pedestrian graph belongs in Cache Storage. Authenticated
// pages, trial content, films and locale redirects must never be replayed.
const CACHE = "ylcg-cws-v7-network";
const GRAPH = "/routing/leiden.json";
self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter(key => key.startsWith("ylcg-") && key !== CACHE).map(key => caches.delete(key)));
    } catch { /* Some private browsing modes do not expose Cache Storage. */ }
    await self.clients.claim();
  })());
});

function offlinePage(path) {
  const language = path.split("/")[1];
  const locale = ["en", "de"].includes(language) ? language : "nl";
  const [title, body, retry] = {
    nl: ["Je bent offline", "Zodra je weer verbinding hebt, kun je deze pagina opnieuw openen.", "Opnieuw proberen"],
    en: ["You’re offline", "When you’re back online, try opening this page again.", "Try again"],
    de: ["Du bist offline", "Öffne diese Seite erneut, sobald du wieder Empfang hast.", "Erneut versuchen"],
  }[locale];
  const html = '<!doctype html><html lang="' + locale + '"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + title + ' · CityWalkStories</title><style>body{background:#faf9f5;color:#103530;font:1.1rem/1.5 system-ui;margin:12vh auto;max-width:28rem;padding:1.4rem}h1{font:600 2.3rem Georgia}a{display:inline-block;background:#103530;color:white;padding:.8rem 1.4rem;border-radius:2rem}</style>' +
    '<main><strong>CityWalkStories</strong><h1>' + title + '</h1><p>' + body + '</p><a href="">' + retry + '</a></main></html>';
  return new Response(html, { status: 503, headers: {
    "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex",
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
  } });
}

async function walkingGraph(request, event) {
  let cache, cached;
  try {
    cache = await caches.open(CACHE);
    cached = await cache.match(request);
  } catch { /* Fetch still works without storage. */ }

  // Serve the last usable graph immediately, then revalidate via HTTP.
  const update = fetch(request).then(response => {
    if (cache && response.status === 200 && !response.redirected &&
        /application\/json/i.test(response.headers.get("content-type") || "") &&
        !/private|no-store/i.test(response.headers.get("cache-control") || "")) {
      event.waitUntil(cache.put(request, response.clone()).catch(() => {}));
    }
    return response;
  });
  if (!cached) return update;
  event.waitUntil(update.then(() => {}, () => {}));
  return cached;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/") || request.headers.has("Range")) return;
  if (request.headers.has("RSC") || url.searchParams.has("_rsc")) return;
  if (url.pathname === GRAPH && !url.search && !request.headers.has("Authorization")) {
    event.respondWith(walkingGraph(request, event));
  } else if (request.mode === "navigate" && (url.pathname === "/" || /^\/(nl|de|en)(\/|$)/.test(url.pathname))) {
    event.respondWith(fetch(request).catch(() => offlinePage(url.pathname)));
  }
});
