/* Daily view: validates the date (blocks future days), renders the composition, wires navigation + share. */
(function () {
  var A = window.Advent;
  var raw = new URLSearchParams(location.search).get('d');
  var n = /^\d{1,2}$/.test(raw || '') ? parseInt(raw, 10) : 0;
  var open = A.unlocked();

  // Gate: invalid, or still locked (typed URL, shared link, history) → back to the calendar.
  if (n < 1 || n > 25 || n > open) { location.replace('home'); return; }

  var d = A.DAYS[n - 1];
  var scene = document.getElementById('scene');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = innerWidth < 600;
  var R = Math.random;

  /* ---------- decorative effects ---------- */
  function particles(cls, count, mk) {
    var out = '';
    for (var i = 0; i < count; i++) out += '<i class="' + cls + '" style="' + mk(i) + '"></i>';
    return out;
  }
  function pct() { return (R() * 100).toFixed(1) + '%'; }

  var FX = {
    snow: function () {
      return particles('snow', small ? 30 : 52, function () {
        var dur = 9 + R() * 9;
        return 'left:' + pct() +
          ';--s:' + (2 + R() * 4).toFixed(1) + 'px' +
          ';--d:' + dur.toFixed(1) + 's' +
          ';--dl:-' + (R() * dur).toFixed(1) + 's' +
          ';--x:' + (R() * 80 - 40).toFixed(0) + 'px';
      });
    },
    stars: function () {
      return particles('star', small ? 28 : 48, function () {
        return 'left:' + pct() +
          ';top:' + (R() * 62).toFixed(1) + '%' +
          ';--s:' + (1.5 + R() * 3).toFixed(1) + 'px' +
          ';--d:' + (2 + R() * 3).toFixed(1) + 's' +
          ';--dl:-' + (R() * 4).toFixed(1) + 's';
      });
    },
    embers: function () {
      return particles('ember', small ? 16 : 28, function () {
        var dur = 6 + R() * 6;
        return 'left:' + pct() +
          ';--s:' + (2 + R() * 3).toFixed(1) + 'px' +
          ';--d:' + dur.toFixed(1) + 's' +
          ';--dl:-' + (R() * dur).toFixed(1) + 's' +
          ';--x:' + (R() * 90 - 45).toFixed(0) + 'px';
      });
    },
    bokeh: function () {
      return particles('bokeh', small ? 8 : 14, function () {
        return 'left:' + pct() +
          ';top:' + pct() +
          ';--s:' + (50 + R() * 110).toFixed(0) + 'px' +
          ';--d:' + (7 + R() * 7).toFixed(1) + 's' +
          ';--dl:-' + (R() * 7).toFixed(1) + 's' +
          ';--x:' + (R() * 50 - 25).toFixed(0) + 'px';
      });
    },
    lights: function () {
      var cols = [d.c[2], '#ff5470', '#7cf0a9', '#ffd166', '#6ec1ff'], b = '';
      for (var i = 0; i < 13; i++) {
        var x = 14 + i * 31, y = 14 + (i % 2 ? 22 : 8);
        b += '<circle cx="' + x + '" cy="' + y + '" r="5.5" fill="' + cols[i % 5] +
          '" style="animation-delay:-' + (i * 0.37).toFixed(2) + 's"/>';
      }
      return '<svg class="garland" viewBox="0 0 400 64" preserveAspectRatio="none" aria-hidden="true">' +
        '<path d="M-5 6 Q16 38 36 18 T98 18 T160 18 T222 18 T284 18 T346 18 T410 18" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>' +
        b + '</svg>';
    }
  };

  /* ---------- hanging ornaments (inline SVG) ---------- */
  var ac = 'var(--ac)', c2 = 'var(--c2)';
  var ORN = {
    bauble:
      '<circle cx="50" cy="62" r="28" fill="' + c2 + '" stroke="' + ac + '" stroke-width="3"/>' +
      '<rect x="42" y="30" width="16" height="9" rx="2" fill="' + ac + '"/>' +
      '<path d="M34 56a18 18 0 0 1 12-14" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/>',
    star:
      '<polygon points="50,28 59,52 85,53 64,69 71,94 50,80 29,94 36,69 15,53 41,52" fill="' + ac + '" stroke="#fff" stroke-opacity=".6" stroke-width="1.5" stroke-linejoin="round"/>',
    tree:
      '<polygon points="50,28 68,56 58,56 76,80 24,80 42,56 32,56" fill="' + c2 + '" stroke="' + ac + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<rect x="45" y="80" width="10" height="10" fill="' + ac + '"/>' +
      '<circle cx="50" cy="26" r="4" fill="' + ac + '"/>',
    candle:
      '<rect x="40" y="52" width="20" height="42" rx="3" fill="#fff4e0"/>' +
      '<path d="M50 26c9 10 8 20 0 24-8-4-9-14 0-24z" fill="' + ac + '"/>' +
      '<rect x="36" y="90" width="28" height="5" rx="2" fill="' + ac + '"/>',
    holly:
      '<path d="M50 62c-14-22-34-16-30 0 4 12 22 12 30 0zM50 62c14-22 34-16 30 0-4 12-22 12-30 0z" fill="' + c2 + '" stroke="' + ac + '" stroke-width="2.5"/>' +
      '<circle cx="50" cy="66" r="6" fill="#ff4d5e"/>' +
      '<circle cx="43" cy="72" r="5" fill="#ff4d5e"/>' +
      '<circle cx="57" cy="72" r="5" fill="#ff4d5e"/>'
  };

  /* ---------- compose ---------- */
  scene.dataset.l = d.l;
  scene.classList.add('f-' + d.f);
  var s = scene.style;
  s.setProperty('--c1', d.c[0]);
  s.setProperty('--c2', d.c[1]);
  s.setProperty('--ac', d.c[2]);
  s.setProperty('--tx', d.c[3]);
  document.title = d.h + ' · Day ' + n + ' · 25 Days of Christmas';
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', d.c[0]);

  var prev = n > 1 ? A.url(n - 1) : null;
  var next = n < 25 && n + 1 <= open ? A.url(n + 1) : null;
  var ico = {
    l: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    r: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    h: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>',
    s: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/></svg>'
  };

  var fx = d.d.map(function (k) { return FX[k](); }).join('');
  scene.innerHTML =
    '<img class="photo" alt="" decoding="async" fetchpriority="high" src="' + A.img(d.p, 900) + '">' +
    '<div class="veil"></div>' +
    (reduce ? '' : '<div class="fx" aria-hidden="true">' + fx + '</div>') +
    '<svg class="orn" viewBox="0 0 100 100" aria-hidden="true">' +
      '<line x1="50" y1="0" x2="50" y2="30" stroke="' + ac + '" stroke-width="2"/>' + ORN[d.o] +
    '</svg>' +
    '<div class="stage">' +
      '<div class="date">' +
        '<div class="d-num">' + n + '</div>' +
        '<div class="d-mon">December</div>' +
        '<div class="theme">' + d.t.toUpperCase() + '</div>' +
      '</div>' +
      '<div class="copy">' +
        '<h1 class="head">' + d.h + '</h1>' +
        '<blockquote class="quote">' + d.q + '</blockquote>' +
      '</div>' +
    '</div>' +
    '<nav class="bar" aria-label="Day navigation">' +
      '<a id="prev" ' + (prev ? 'href="' + prev + '"' : 'aria-disabled="true"') + ' aria-label="Previous day">' + ico.l + '</a>' +
      '<a href="home" aria-label="Back to calendar">' + ico.h + '</a>' +
      '<button id="share" type="button" aria-label="Share this day">' + ico.s + '</button>' +
      '<a id="next" ' + (next ? 'href="' + next + '"' : 'aria-disabled="true"') + ' aria-label="Next day">' + ico.r + '</a>' +
    '</nav>';

  var photo = scene.querySelector('.photo');
  photo.addEventListener('load', function () { photo.classList.add('on'); });
  photo.addEventListener('error', function () { photo.remove(); });

  /* ---------- navigation: tap, swipe, keyboard ---------- */
  function go(href) {
    if (!href) return;
    scene.classList.add('leaving');
    setTimeout(function () { location.href = href; }, reduce ? 0 : 240);
  }
  scene.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('#prev,#next');
    if (a && a.getAttribute('href')) { e.preventDefault(); go(a.getAttribute('href')); }
  });
  var x0 = null, y0 = 0, t0 = 0;
  document.addEventListener('touchstart', function (e) {
    x0 = e.touches[0].clientX;
    y0 = e.touches[0].clientY;
    t0 = e.timeStamp;
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    var dy = e.changedTouches[0].clientY - y0;
    var dt = e.timeStamp - t0;
    x0 = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6 && dt < 700) {
      go(dx > 0 ? prev : next);
    }
  }, { passive: true });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') go(prev);
    else if (e.key === 'ArrowRight') go(next);
    else if (e.key === 'Escape') go('home');
  });

  /* ---------- share ---------- */
  var toastEl = document.getElementById('toast'), tt;
  function toast(m) {
    toastEl.textContent = m;
    toastEl.classList.add('on');
    clearTimeout(tt);
    tt = setTimeout(function () { toastEl.classList.remove('on'); }, 2200);
  }
  document.getElementById('share').addEventListener('click', function () {
    var url = new URL(A.url(n), location.href).href;
    var text = '\u201C' + d.q + '\u201D Day ' + n + ' of 25 Days of Christmas.';
    if (navigator.share) {
      navigator.share({ title: d.h, text: text, url: url }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text + ' ' + url)
        .then(function () { toast('Link copied'); }, function () { toast('Copy this page address to share'); });
    } else {
      toast('Copy this page address to share');
    }
  });

  /* ---------- warm neighbours for instant, offline-friendly paging ---------- */
  setTimeout(function () {
    [n - 1, n + 1].forEach(function (k) {
      if (k >= 1 && k <= 25 && k <= open) {
        var im = new Image();
        im.src = A.img(A.DAYS[k - 1].p, 900);
      }
    });
  }, 2500);

  A.registerSW();
  if (window.AdventNotify) window.AdventNotify.init();
})();