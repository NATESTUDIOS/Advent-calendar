/* Local notifications helper.
   - Requests permission on user gesture only
   - Registers a Periodic Background Sync when supported (Chrome/Android)
   - Falls back to a foreground timer + visibilitychange on iOS / Firefox
   - Never raises more than one notification per day (persisted in IndexedDB
     so the SW and page share state) */
(function () {
  var DB_NAME = 'advent-db', STORE = 'meta', KEY = 'settings';

  /* ---------- IndexedDB (shared with sw.js) ---------- */
  function openDB() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = function () {
        if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE);
      };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function dbGet(db) {
    return new Promise(function (res, rej) {
      var tx = db.transaction(STORE, 'readonly').objectStore(STORE).get(KEY);
      tx.onsuccess = function () { res(tx.result || {}); };
      tx.onerror = function () { rej(tx.error); };
    });
  }
  function dbPut(db, val) {
    return new Promise(function (res, rej) {
      var tx = db.transaction(STORE, 'readwrite').objectStore(STORE).put(val, KEY);
      tx.onsuccess = function () { res(); };
      tx.onerror = function () { rej(tx.error); };
    });
  }

  /* ---------- helpers ---------- */
  function todayISO() { return new Date().toISOString().slice(0, 10); }
  function isDecember() { return new Date().getMonth() === 11; }
  function today() { return new Date().getDate(); }

  function supported() {
    return ('Notification' in window) && ('serviceWorker' in navigator);
  }

  /* ---------- public API ---------- */
  var AdventNotify = {
    supported: supported,
    isGranted: function () {
      return supported() && Notification.permission === 'granted';
    },

    requestPermission: function () {
      if (!supported()) return Promise.resolve('unsupported');
      return Notification.requestPermission();
    },

    init: function () {
      if (!supported() || Notification.permission !== 'granted') return;

      // 1. Register periodic background sync if available.
      if ('serviceWorker' in navigator && 'periodicSync' in window) {
        navigator.serviceWorker.ready.then(function (reg) {
          if (!reg.periodicSync) return;
          reg.periodicSync
            .register('advent-daily', { minInterval: 12 * 60 * 60 * 1000 })
            .catch(function () { /* best effort */ });
        }).catch(function () {});
      }

      // 2. Foreground fallback (iOS / Firefox / any browser without periodic sync).
      scheduleForeground();
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) maybeFireForeground();
      });
    },

    toggle: function () {
      return openDB().then(function (db) {
        return dbGet(db).then(function (meta) {
          meta = meta || {};
          meta.enabled = !meta.enabled;
          return dbPut(db, meta).then(function () { return meta.enabled; });
        });
      });
    },

    isEnabled: function () {
      return openDB().then(function (db) {
        return dbGet(db).then(function (m) { return !!(m && m.enabled); });
      });
    },

    /* Called from a fresh permission grant so we don't have to double-toggle. */
    enable: function () {
      return openDB().then(function (db) {
        return dbGet(db).then(function (meta) {
          meta = meta || {};
          meta.enabled = true;
          return dbPut(db, meta).then(function () { return true; });
        });
      });
    }
  };

  /* ---------- foreground scheduling ---------- */
  function scheduleForeground() {
    var now = new Date();
    // Fire around 09:00 local tomorrow
    var next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 0, 2);
    var ms = next - now;
    if (ms < 0) ms = 60 * 1000;
    setTimeout(function () {
      maybeFireForeground();
      scheduleForeground();
    }, ms);
  }

  function maybeFireForeground() {
    if (Notification.permission !== 'granted') return;
    if (!isDecember()) return;
    var day = today();
    if (day < 1 || day > 25) return;

    openDB()
      .then(function (db) {
        return dbGet(db).then(function (meta) { return [db, meta || {}]; });
      })
      .then(function (pair) {
        var db = pair[0], meta = pair[1];
        if (!meta.enabled) return;
        if (meta.lastNotifiedDate === todayISO()) return;

        var url = 'view.html?d=' + day;
        var payload = {
          type: 'SHOW_NOTIFICATION',
          title: 'Day ' + day + ' of 25 Days of Christmas',
          body: 'A new Christmas scene is waiting for you. Tap to open.',
          tag: 'advent-day-' + day,
          url: url,
          day: day
        };

        return navigator.serviceWorker.ready.then(function (reg) {
          if (reg.active) reg.active.postMessage(payload);
          else reg.showNotification(payload.title, {
            body: payload.body, tag: payload.tag, data: { url: url, day: day }
          });

          meta.lastNotifiedDate = todayISO();
          return dbPut(db, meta);
        });
      })
      .catch(function () { /* best effort */ });
  }

  window.AdventNotify = AdventNotify;
})();