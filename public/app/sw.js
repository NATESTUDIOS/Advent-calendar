/* 25 Days of Christmas — service worker
   · precaches the app shell
   · routes /view (any ?d=) to the cached view.html when offline
   · stale-while-revalidate for same-origin files; runtime cache for Unsplash images + Google Fonts
   Bump VERSION on every release so visitors receive updates. */
const VERSION = 'v1';
const SHELL_CACHE = 'advent-shell-' + VERSION;
const RUNTIME_CACHE = 'advent-runtime-' + VERSION;
const MAX_RUNTIME = 140;

const SHELL = ['./', 'index.html', 'view.html', 'manifest.json', 'js/calendar.js', 'js/view.js', 'data/days.js'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('advent-') && k !== SHELL_CACHE && k !== RUNTIME_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trim(cache) {
  const keys = await cache.keys();
  if (keys.length > MAX_RUNTIME) await Promise.all(keys.slice(0, keys.length - MAX_RUNTIME).map((k) => cache.delete(k)));
}

// Network first, fall back to the cached shell page (works for /view?d=N offline).
async function navigate(request, key) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const res = await fetch(request);
    if (res && res.ok) { cache.put(key, res.clone()); return res; }
    const cached = await cache.match(key);
    return cached || res;
  } catch (err) {
    return (await cache.match(key)) || (await cache.match('index.html')) || Response.error();
  }
}

// Serve cache instantly, refresh in the background.
async function staleWhileRevalidate(request, cacheName, ignoreSearch) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, { ignoreSearch: !!ignoreSearch });
  const refresh = fetch(request)
    .then((res) => {
      if (res && (res.ok || res.type === 'opaque')) { cache.put(request, res.clone()).then(() => trim(cache)); }
      return res;
    })
    .catch(() => null);
  return cached || (await refresh) || Response.error();
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (req.mode === 'navigate' && url.origin === self.location.origin) {
    const path = url.pathname.replace(/\/+$/, '');
    const isView = path.endsWith('/view') || path.endsWith('/view.html');
    event.respondWith(navigate(req, isView ? 'view.html' : 'index.html'));
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith(staleWhileRevalidate(req, SHELL_CACHE, false));
    return;
  }

  // Cross-origin: Unsplash photos, Google Fonts CSS + font files.
  if (/(^|\.)(unsplash\.com|googleapis\.com|gstatic\.com)$/.test(url.hostname)) {
    event.respondWith(staleWhileRevalidate(req, RUNTIME_CACHE, false));
  }
});

// Pages ask the worker to cache photos for every unlocked day.
self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') { self.skipWaiting(); return; }
  if (data.type !== 'PRECACHE' || !Array.isArray(data.urls)) return;
  event.waitUntil(
    caches.open(RUNTIME_CACHE).then(async (cache) => {
      for (const u of data.urls) {
        try {
          if (await cache.match(u)) continue;
          const res = await fetch(u, { mode: 'no-cors' });
          await cache.put(u, res);
        } catch (e) { /* offline or blocked: skip */ }
      }
      await trim(cache);
    })
  );
});
