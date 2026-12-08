/* Behaviour of the page: language switch, headline words, floating menu, copy email,
   the globe, and the dot cards. The first language is set by a small inline script in
   <head> (saved choice, else the browser's language) so the page never flashes the other one. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Language ---------------------------------------------------------------- */

  var titles = { vi: 'Phan Danh Đạt, AI Engineer', en: 'Phan Danh Dat, AI Engineer' };
  var toggle = document.querySelector('[data-lang-toggle]');
  var copyLabel = document.querySelector('.copy-label');

  function currentLang() { return root.getAttribute('data-lang') === 'en' ? 'en' : 'vi'; }

  function showLang(lang) {
    root.setAttribute('data-lang', lang);
    root.lang = lang;
    document.title = titles[lang];
    if (toggle) {
      toggle.textContent = lang === 'vi' ? 'EN' : 'VI';
      toggle.setAttribute('aria-label', lang === 'vi' ? 'Read this page in English' : 'Đọc trang này bằng tiếng Việt');
    }
    if (copyLabel) copyLabel.textContent = copyLabel.getAttribute('data-idle-' + lang);
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      var lang = currentLang() === 'vi' ? 'en' : 'vi';
      showLang(lang);
      try { localStorage.setItem('lang', lang); } catch (e) { /* private mode: the choice lasts for this page only */ }
    });
  }
  showLang(currentLang());

  /* Headline: each word fades in; words from data-accent-from on are purple. --- */

  Array.prototype.forEach.call(document.querySelectorAll('h1.reveal'), function (h1) {
    var words = h1.textContent.trim().split(/\s+/);
    var from = parseInt(h1.getAttribute('data-accent-from'), 10);
    h1.setAttribute('aria-label', words.join(' '));
    h1.textContent = '';
    words.forEach(function (word, i) {
      var span = document.createElement('span');
      span.className = 'w' + (i >= from ? ' accent' : '');
      span.style.setProperty('--i', i);
      span.setAttribute('aria-hidden', 'true');
      span.textContent = word;
      h1.appendChild(span);
      if (i < words.length - 1) h1.appendChild(document.createTextNode(' '));
    });
  });

  /* Floating menu: hidden while scrolling down, back when scrolling up. ------ */

  var nav = document.querySelector('.nav');
  var lastY = window.scrollY;
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var y = window.scrollY;
      if (nav) nav.classList.toggle('is-hidden', y > 120 && y > lastY && !nav.contains(document.activeElement));
      lastY = y;
      ticking = false;
    });
  }, { passive: true });

  /* Copy email ---------------------------------------------------------------- */

  var copyButton = document.querySelector('[data-copy-email]');
  var copyStatus = document.querySelector('.copy-status');
  if (copyButton) {
    copyButton.addEventListener('click', function () {
      var email = copyButton.getAttribute('data-copy-email');
      var lang = currentLang();
      function done(ok) {
        if (ok) {
          copyLabel.textContent = copyLabel.getAttribute('data-done-' + lang);
          if (copyStatus) copyStatus.textContent = '';
          window.setTimeout(function () { copyLabel.textContent = copyLabel.getAttribute('data-idle-' + currentLang()); }, 2500);
        } else if (copyStatus) {
          copyStatus.textContent = email;
        }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () { done(true); }, function () { done(false); });
      } else {
        done(false);
      }
    });
  }

  /* Globe: a dotted sphere that turns, with Hanoi marked. --------------------- */

  var globe = document.querySelector('.globe');
  if (globe && globe.getContext) {
    var gctx = globe.getContext('2d');
    var points = [];
    var N = 900;
    for (var k = 0; k < N; k++) {           // even spread of points on a sphere (Fibonacci lattice)
      var yk = 1 - (k / (N - 1)) * 2;
      var rk = Math.sqrt(1 - yk * yk);
      var th = k * Math.PI * (3 - Math.sqrt(5));
      points.push([Math.cos(th) * rk, yk, Math.sin(th) * rk]);
    }
    function fromLatLon(lat, lon) {
      var la = lat * Math.PI / 180, lo = lon * Math.PI / 180;
      return [Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)];
    }
    var hanoi = fromLatLon(21.03, 105.85);
    var others = [fromLatLon(1.35, 103.82), fromLatLon(35.68, 139.69), fromLatLon(37.57, 126.98), fromLatLon(52.52, 13.4), fromLatLon(37.77, -122.42)];
    var angle = -1.2;
    var tilt = 0.32;
    var visible = true;

    function project(p) {
      var c = Math.cos(angle), s = Math.sin(angle);
      var x = p[0] * c - p[2] * s;
      var z = p[0] * s + p[2] * c;
      var y = p[1];
      var ct = Math.cos(tilt), st = Math.sin(tilt);
      var y2 = y * ct - z * st;
      var z2 = y * st + z * ct;
      return [x, y2, z2];
    }
    function slerpArc(a, b, t) {
      var dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      var om = Math.acos(Math.max(-1, Math.min(1, dot)));
      var so = Math.sin(om) || 1;
      var f1 = Math.sin((1 - t) * om) / so, f2 = Math.sin(t * om) / so;
      var lift = 1 + 0.35 * Math.sin(Math.PI * t) * (om / Math.PI);
      return [(a[0] * f1 + b[0] * f2) * lift, (a[1] * f1 + b[1] * f2) * lift, (a[2] * f1 + b[2] * f2) * lift];
    }

    function drawGlobe(time) {
      var W = globe.width, H = globe.height, R = W * 0.42, cx = W / 2, cy = H / 2;
      gctx.clearRect(0, 0, W, H);
      var halo = gctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.25);
      halo.addColorStop(0, 'rgba(62, 70, 180, 0.0)');
      halo.addColorStop(0.75, 'rgba(110, 90, 230, 0.18)');
      halo.addColorStop(1, 'rgba(0, 3, 25, 0)');
      gctx.fillStyle = halo;
      gctx.fillRect(0, 0, W, H);
      var body = gctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
      body.addColorStop(0, '#1b2266');
      body.addColorStop(1, '#070a2c');
      gctx.fillStyle = body;
      gctx.beginPath(); gctx.arc(cx, cy, R, 0, Math.PI * 2); gctx.fill();

      for (var i = 0; i < points.length; i++) {
        var q = project(points[i]);
        if (q[2] < -0.05) continue;
        var a = 0.15 + 0.6 * q[2];
        gctx.fillStyle = 'rgba(190, 200, 255,' + a.toFixed(3) + ')';
        gctx.fillRect(cx + q[0] * R - 1, cy - q[1] * R - 1, 2, 2);
      }

      var t = (time / 2600) % 1;
      others.forEach(function (o, idx) {
        gctx.beginPath();
        var started = false;
        for (var s = 0; s <= 40; s++) {
          var p = project(slerpArc(hanoi, o, s / 40));
          if (p[2] < -0.1) { started = false; continue; }
          var px = cx + p[0] * R, py = cy - p[1] * R;
          if (!started) { gctx.moveTo(px, py); started = true; } else { gctx.lineTo(px, py); }
        }
        gctx.strokeStyle = 'rgba(203, 172, 249, 0.35)';
        gctx.lineWidth = 1.5;
        gctx.stroke();
        var head = project(slerpArc(hanoi, o, (t + idx * 0.2) % 1));
        if (head[2] > -0.1) {
          gctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          gctx.beginPath(); gctx.arc(cx + head[0] * R, cy - head[1] * R, 2.5, 0, Math.PI * 2); gctx.fill();
        }
      });

      var h = project(hanoi);
      if (h[2] > -0.1) {
        var hx = cx + h[0] * R, hy = cy - h[1] * R;
        var pulse = (time / 1600) % 1;
        gctx.strokeStyle = 'rgba(203, 172, 249,' + (1 - pulse).toFixed(3) + ')';
        gctx.lineWidth = 2;
        gctx.beginPath(); gctx.arc(hx, hy, 6 + pulse * 22, 0, Math.PI * 2); gctx.stroke();
        gctx.fillStyle = '#cbacf9';
        gctx.beginPath(); gctx.arc(hx, hy, 5, 0, Math.PI * 2); gctx.fill();
      }
    }

    function loop(time) {
      if (visible) {
        angle += 0.0025;
        if (angle > -0.2) angle = -2.2;      // swing back so Hanoi stays on the visible side
        drawGlobe(time);
      }
      if (!reduceMotion) window.requestAnimationFrame(loop);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; }).observe(globe);
    }
    angle = -1.6;
    if (reduceMotion) drawGlobe(0); else window.requestAnimationFrame(loop);
  }

  /* Cards that fill with flickering dots on hover or focus. ----------------- */

  Array.prototype.forEach.call(document.querySelectorAll('.reveal-card'), function (card) {
    var canvas = card.querySelector('canvas');
    var ctx = canvas.getContext('2d');
    var colors = card.getAttribute('data-colors').split(';').map(function (c) { return c.split(',').map(Number); });
    var running = false, start = 0, cells = [], cols = 0, rows = 0, step = 9, size = 3;
    var levels = [0.3, 0.3, 0.3, 0.5, 0.5, 0.5, 0.8, 0.8, 0.8, 1];

    function setup() {
      var r = card.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(r.width / step);
      rows = Math.ceil(r.height / step);
      cells = [];
      var mx = cols / 2, my = rows / 2;
      for (var y = 0; y < rows; y++) {
        for (var x = 0; x < cols; x++) {
          cells.push({
            x: x, y: y,
            d: Math.hypot(x - mx, y - my) / Math.hypot(mx, my),
            a: levels[(Math.random() * levels.length) | 0],
            c: colors[(Math.random() * colors.length) | 0]
          });
        }
      }
    }

    function frame(time) {
      if (!running) return;
      var r = card.getBoundingClientRect();
      ctx.clearRect(0, 0, r.width, r.height);
      var spread = Math.min(1.2, (time - start) / 700);   // the dots grow out from the middle
      for (var i = 0; i < cells.length; i++) {
        var cell = cells[i];
        if (cell.d > spread) continue;
        if (Math.random() < 0.02) cell.a = levels[(Math.random() * levels.length) | 0];
        ctx.fillStyle = 'rgba(' + cell.c[0] + ',' + cell.c[1] + ',' + cell.c[2] + ',' + (cell.a * 0.9).toFixed(2) + ')';
        ctx.fillRect(cell.x * step, cell.y * step, size, size);
      }
      window.requestAnimationFrame(frame);
    }

    function on() {
      card.classList.add('is-on');
      if (reduceMotion || running) return;
      setup();
      running = true;
      start = performance.now();
      window.requestAnimationFrame(frame);
    }
    function off() {
      card.classList.remove('is-on');
      running = false;
    }

    card.setAttribute('tabindex', '0');
    card.addEventListener('mouseenter', on);
    card.addEventListener('mouseleave', off);
    card.addEventListener('focus', on);
    card.addEventListener('blur', off);
  });
})();
