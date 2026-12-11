/* 25 Days of Christmas — service worker
   · precaches the app shell
   · routes /view (any ?d=) to the cached view.html when offline
   · stale-while-revalidate for same-origin files; runtime cache for Unsplash images + Google Fonts
   · local notifications: message-triggered, periodic background sync, notification click
   Bump VERSION on every release so visitors receive updates. */
const VERSION = 'v2';
const SHELL_CACHE = 'advent-shell-' + VERSION;
const RUNTIME_CACHE = 'advent-runtime-' + VERSION;
const MAX_RUNTIME = 140;

const SHELL = ['./', 'index.html', 'view.html', 'manifest.json', 'js/calendar.js', 'js/view.js', 'js/notify.js', 'data/days.js'];

const NOTIFY_ICON = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 512 512%22%3E%3Crect width=%22512%22 height=%22512%22 fill=%22%230b2a22%22/%3E%3Ccircle cx=%22256%22 cy=%22256%22 r=%22190%22 fill=%22%239b1c2c%22/%3E%3Cpolygon fill=%22%23f4d27a%22 points=%22256,136 285.4,215.5 370.1,218.9 303.6,271.5 326.5,353.1 256,306 185.5,353.1 208.4,271.5 141.9,218.9 226.6,215.5%22/%3E%3C/svg%3E';
const NOTIFY_BADGE = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 96 96%22%3E%3Crect width=%2296%22 height=%2296%22 rx=%2216%22 fill=%22%230b2a22%22/%3E%3Ccircle cx=%2248%22 cy=%2248%22 r=%2230%22 fill=%22%239b1c2c%22/%3E%3C/svg%3E';

/* ============ lifecycle ============ */
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k.startsWith('advent-') && k !== SHELL_CACHE && k !== RUNTIME_CACHE)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

/* ============ fetch strategies ============ */
async function trim(cache) {
  const keys = await cache.keys();
  if (keys.length > MAX_RUNTIME) {
    await Promise.all(keys.slice(0, keys.length - MAX_RUNTIME).map((k) => cache.delete(k)));
  }
}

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

async function staleWhileRevalidate(request, cacheName, ignoreSearch) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, { ignoreSearch: !!ignoreSearch });
  const refresh = fetch(request)
    .then((res) => {
      if (res && (res.ok || res.type === 'opaque')) {
        cache.put(request, res.clone()).then(() => trim(cache));
      }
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

  if (/(^|\.)(unsplash\.com|googleapis\.com|gstatic\.com)$/.test(url.hostname)) {
    event.respondWith(staleWhileRevalidate(req, RUNTIME_CACHE, false));
  }
});

/* ============ messages from pages ============ */
self.addEventListener('message', (event) => {
  const data = event.data || {};

  if (data.type === 'SKIP_WAITING') {
    event.waitUntil(self.skipWaiting());
    return;
  }

  if (data.type === 'SHOW_NOTIFICATION') {
    event.waitUntil(
      self.registration.showNotification(data.title || '25 Days of Christmas', {
        body: data.body || '',
        icon: NOTIFY_ICON,
        badge: NOTIFY_BADGE,
        tag: data.tag || 'advent-day',
        renotify: false,
        data: { url: data.url || './', day: data.day || null }
      })
    );
    return;
  }

  if (data.type === 'PRECACHE' && Array.isArray(data.urls)) {
    event.waitUntil((async () => {
      const cache = await caches.open(RUNTIME_CACHE);
      for (const u of data.urls) {
        try {
          if (await cache.match(u)) continue;
          const res = await fetch(u, { mode: 'no-cors' });
          await cache.put(u, res);
        } catch (e) { /* offline / blocked: skip */ }
      }
      await trim(cache);
    })());
  }
});

/* ============ notification click ============ */
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || './';
  const abs = new URL(target, self.registration.scope).href;

  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if (c.url === abs && 'focus' in c) return c.focus();
    }
    if (self.clients.openWindow) return self.clients.openWindow(abs);
  })());
});

/* ============ periodic background sync (Chrome / Android) ============ */
self.addEventListener('periodicsync', (event) => {
  if (event.tag !== 'advent-daily') return;
  event.waitUntil(maybeNotifyToday());
});

async function maybeNotifyToday() {
  try {
    const db = await idb();
    const meta = await dbGet(db, 'meta', 'settings');
    if (!meta || !meta.enabled) return;

    const now = new Date();
    if (now.getMonth() !== 11) return;      // December only

    const day = now.getDate();
    if (day < 1 || day > 25) return;

    const iso = now.toISOString().slice(0, 10);
    if (meta.lastNotifiedDate === iso) return; // already fired today

    await self.registration.showNotification('Day ' + day + ' of 25 Days of Christmas', {
      body: 'A new Christmas scene is waiting for you. Tap to open.',
      tag: 'advent-day-' + day,
      icon: NOTIFY_ICON,
      badge: NOTIFY_BADGE,
      data: { url: self.registration.scope + 'view.html?d=' + day, day }
    });

    meta.lastNotifiedDate = iso;
    await dbPut(db, 'meta', meta, 'settings');
  } catch (e) { /* best effort */ }
}

/* ============ tiny IndexedDB helpers ============ */
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('advent-db', 1);
    r.onupgradeneeded = () => {
      if (!r.result.objectStoreNames.contains('meta')) r.result.createObjectStore('meta');
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
function dbGet(db, store, key) {
  return new Promise((res, rej) => {
    const tx = db.transaction(store, 'readonly').objectStore(store).get(key);
    tx.onsuccess = () => res(tx.result || null);
    tx.onerror = () => rej(tx.error);
  });
}
function dbPut(db, store, val, key) {
  return new Promise((res, rej) => {
    const tx = db.transaction(store, 'readwrite').objectStore(store).put(val, key);
    tx.onsuccess = () => res();
    tx.onerror = () => rej(tx.error);
  });
}