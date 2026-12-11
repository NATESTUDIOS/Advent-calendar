/* Calendar page logic: renders 25 tiles, locks the future, refreshes at midnight. */
(function () {
  var A = window.Advent;
  var grid = document.getElementById('grid');
  var welcome = document.getElementById('welcome');
  var toastEl = document.getElementById('toast');
  var toastTimer;
  var notifyBtn = document.getElementById('notify');

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 2200);
  }

  function todayInSeason() {
    var now = new Date();
    return now.getFullYear() === A.EDITION && now.getMonth() === 11 ? now.getDate() : 0;
  }

  function render() {
    var open = A.unlocked();
    var today = todayInSeason();
    var focusedBefore = document.activeElement && document.activeElement.dataset
      ? document.activeElement.dataset.n
      : null;
    grid.innerHTML = '';

    A.DAYS.forEach(function (d, i) {
      var isOpen = d.n <= open;
      var el = document.createElement(isOpen ? 'a' : 'button');
      el.className = 'tile f-' + d.f + (isOpen ? '' : ' locked') + (d.n === today && today <= 25 ? ' today' : '');
      el.dataset.s = d.n % 5;
      el.dataset.p = d.n % 3;
      el.dataset.n = d.n;
      el.style.cssText = '--c1:' + d.c[0] + ';--c2:' + d.c[1] + ';--ac:' + d.c[2] + ';--tx:' + d.c[3] +
        ';--rot:' + ((i % 2 ? 1 : -1) * (1 + (i % 3) * 0.6)) + 'deg;--k:' + i;
      el.innerHTML = '<b>' + d.n + '</b><em aria-hidden="true">' + (isOpen ? d.i : '🔒') + '</em>';

      if (isOpen) {
        el.href = A.url(d.n);
        el.setAttribute('aria-label', 'Day ' + d.n + ': ' + d.t);
      } else {
        el.type = 'button';
        el.setAttribute('aria-disabled', 'true');
        el.setAttribute('aria-label', 'Day ' + d.n + ', locked until December ' + d.n);
        el.addEventListener('click', function () {
          el.classList.remove('shake');
          void el.offsetWidth;
          el.classList.add('shake');
          toast('Day ' + d.n + ' opens on December ' + d.n);
          if (navigator.vibrate) navigator.vibrate(30);
        });
      }
      grid.appendChild(el);
    });

    if (focusedBefore) {
      var again = grid.querySelector('[data-n="' + focusedBefore + '"]');
      if (again) again.focus({ preventScroll: true });
    }

    if (open === 0) {
      welcome.textContent = 'The doors open on December 1. Come back soon: something magical is waiting.';
    } else if (open < 25) {
      var left = 25 - open;
      welcome.textContent = 'Welcome! Day ' + open + ' is open today. ' + left + (left === 1 ? ' door' : ' doors') + ' still to go.';
    } else if (today === 25) {
      welcome.textContent = 'Merry Christmas! All 25 doors are open. Enjoy every one.';
    } else {
      welcome.textContent = 'All 25 doors are open. Revisit your favourite day any time.';
    }
  }

  function scheduleMidnight() {
    var now = new Date();
    var next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 2);
    setTimeout(function () { render(); scheduleMidnight(); }, next - now);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) render(); });

  grid.addEventListener('keydown', function (e) {
    var dirs = { ArrowLeft: -1, ArrowUp: -5, ArrowRight: 1, ArrowDown: 5 };
    if (!(e.key in dirs)) return;
    var all = Array.prototype.slice.call(grid.children);
    var idx = all.indexOf(document.activeElement);
    if (idx < 0) return;
    var next = idx + dirs[e.key];
    if (next >= 0 && next < all.length) {
      e.preventDefault();
      all[next].focus();
    }
  });

  (function snow() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var box = document.getElementById('snow');
    var count = innerWidth < 600 ? 26 : 44, html = '';
    for (var i = 0; i < count; i++) {
      var s = (2 + Math.random() * 4).toFixed(1), d = (10 + Math.random() * 10).toFixed(1);
      html += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;--s:' + s + 'px;--d:' + d + 's;--dl:-' + (Math.random() * d).toFixed(1) +
        's;--x:' + (Math.random() * 60 - 30).toFixed(0) + 'px"></i>';
    }
    box.innerHTML = html;
  })();

  var deferred;
  var btn = document.getElementById('install');
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    btn.style.display = 'inline-block';
  });
  btn.addEventListener('click', function () {
    if (!deferred) return;
    deferred.prompt();
    deferred.userChoice.finally(function () { deferred = null; btn.style.display = 'none'; });
  });
  window.addEventListener('appinstalled', function () { btn.style.display = 'none'; });

  function warmCache() {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.ready.then(function (reg) {
      if (!reg.active) return;
      var urls = A.DAYS.filter(function (d) { return d.n <= A.unlocked(); }).map(function (d) { return A.img(d.p, 900); });
      reg.active.postMessage({ type: 'PRECACHE', urls: urls });
    }).catch(function () {});
  }

  /* ---------- local notifications ---------- */
  function initNotify() {
    var N = window.AdventNotify;
    if (!N || !N.supported || !N.supported() || !notifyBtn) return;

    function syncLabel() {
      if (Notification.permission === 'denied') {
        notifyBtn.textContent = 'NOTIFICATIONS BLOCKED';
        notifyBtn.disabled = true;
        return;
      }
      N.isEnabled().then(function (on) {
        notifyBtn.textContent = on ? 'NOTIFICATIONS ON' : 'NOTIFY ME';
      });
    }

    notifyBtn.addEventListener('click', function () {
      if (Notification.permission === 'granted') {
        N.toggle().then(function (on) {
          if (on) N.init();
          syncLabel();
          toast(on ? 'Daily reminder is on' : 'Daily reminder is off');
        });
        return;
      }
      N.requestPermission().then(function (perm) {
        if (perm === 'granted') {
          N.enable().then(function () {
            N.init();
            syncLabel();
            toast('Daily reminder is on');
          });
        } else {
          syncLabel();
          toast('Notifications were not allowed');
        }
      });
    });

    syncLabel();
    N.init();
  }

  render();
  scheduleMidnight();
  A.registerSW();
  initNotify();
  window.addEventListener('load', function () { setTimeout(warmCache, 2500); });
})();