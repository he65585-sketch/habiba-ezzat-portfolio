/* Habiba Ezzat — motion layer.
   Ported from the AI Studio build (framer-motion components) with the same
   easing, triggers, timings and spring parameters. Nothing here changes layout,
   copy or colour: it only adds reveal masks, hairline draws, magnetic buttons,
   spotlight surfaces, the ambient background and the splash trace. */
(function () {
  'use strict';

  var root = document.documentElement;
  var EASE = 'cubic-bezier(0.22,1,0.36,1)'; /* EDITORIAL_EASE [0.22, 1, 0.36, 1] */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Reduced motion: leave the page completely static, exactly like the export's
     prefersReduced branches, and never hide anything. */
  if (reduce || !('IntersectionObserver' in window)) {
    root.classList.add('m-off');
    return;
  }
  root.classList.add('m-on');

  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  function all(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }
  function el(tag, cls) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    return n;
  }

  /* ---------- spring, same maths as framer-motion's spring ---------- */
  function spring(cfg, onValue) {
    var x = 0, v = 0, target = 0, raf = 0, last = 0;
    var k = cfg.stiffness, c = cfg.damping, m = cfg.mass || 1;
    function step(t) {
      if (!last) last = t;
      var dt = Math.min((t - last) / 1000, 1 / 30);
      last = t;
      var a = (-k * (x - target) - c * v) / m;
      v += a * dt;
      x += v * dt;
      onValue(x);
      if (Math.abs(v) > 0.05 || Math.abs(x - target) > 0.05) {
        raf = requestAnimationFrame(step);
      } else {
        x = target;
        v = 0;
        onValue(x);
        raf = 0;
        last = 0;
      }
    }
    return {
      set: function (t) {
        target = t;
        if (!raf) { last = 0; raf = requestAnimationFrame(step); }
      }
    };
  }

  /* ---------- scroll reveal (Reveal: opacity 0→1, y 26→0, .72s, once) ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var node = en.target;
      io.unobserve(node);
      var d = node.getAttribute('data-m-delay');
      if (d) node.style.transitionDelay = d + 's';
      node.classList.add('m-in');
    });
  }, { threshold: 0, rootMargin: '0px 0px -1% 0px' });

  function reveal(node, delay) {
    if (node.classList.contains('m-rv') || node.classList.contains('m-head')) return;
    node.classList.add('m-rv');
    if (delay) node.setAttribute('data-m-delay', delay.toFixed(2));
    io.observe(node);
  }

  function mask(node, delay) {
    if (node.classList.contains('m-head')) return;
    if (!node.innerHTML.trim()) return;
    node.innerHTML = '<span class="m-mask"><span class="m-mask__in">' + node.innerHTML + '</span></span>';
    node.classList.add('m-head');
    if (delay) node.setAttribute('data-m-delay', delay.toFixed(2));
    io.observe(node);
  }

  function each(sel, fn) {
    all(sel).forEach(function (node, i) { fn(node, i); });
  }

  /* ---------- headings: masked line reveal ---------- */
  each('.hero__hello, .page-head h1, .cs-head h1, .about-hero h1, .contact h1, .footer__title, .cta h2, .split h2, .next__title', function (n) {
    mask(n, 0);
  });
  each('.sec-head h2', function (n) { mask(n, 0.04); });

  /* ---------- hairline rule draw (DrawLine: scaleX 0→1, .85s, delay .08) ---------- */
  each('.sec-head', function (n) {
    if (n.querySelector('.m-rule')) return;
    n.classList.add('m-rule-host');
    n.appendChild(el('span', 'm-rule'));
    io.observe(n);
  });

  /* ---------- reveals with the export's stagger steps ---------- */
  each('.hero__role', function (n) { reveal(n, 0.05); });
  each('.hero__lede', function (n) { reveal(n, 0.1); });
  each('.hero__actions', function (n) { reveal(n, 0.16); });
  each('.hero__media', function (n) { reveal(n, 0.12); });
  each('.about-hero__cta', function (n) { reveal(n, 0.18); });
  each('.page-head p, .cs-head p', function (n) { reveal(n, 0.12); });
  each('.card', function (n, i) { reveal(n, Math.min(i, 6) * 0.1); });
  each('.ccard', function (n, i) { reveal(n, Math.min(i, 6) * 0.08); });
  each('.entry', function (n, i) { reveal(n, Math.min(i, 6) * 0.08); });
  each('.step', function (n, i) { reveal(n, Math.min(i, 6) * 0.08); });
  each('.svc-list li', function (n, i) { reveal(n, Math.min(i, 8) * 0.06); });
  each('.skill', function (n, i) { reveal(n, Math.min(i, 8) * 0.05); });
  each('.soonrow', function (n, i) { reveal(n, Math.min(i, 6) * 0.08); });
  each('.strip__item', function (n, i) { reveal(n, Math.min(i, 8) * 0.05); });
  each('.footer__grid > div', function (n, i) { reveal(n, i * 0.08); });
  each('.footer__bottom', function (n) { reveal(n, 0.1); });
  each('.contact__row', function (n, i) { reveal(n, Math.min(i, 8) * 0.07); });
  each('.split > *', function (n, i) { reveal(n, Math.min(i, 6) * 0.08); });
  each('.cta > *', function (n, i) { reveal(n, i * 0.1); });
  each('.next', function (n) { reveal(n, 0.06); });

  /* ---------- magnetic pull (strength .22 solid / .16 ghost, spring 260/20/.5) ---------- */
  function magnetic(node, strength) {
    if (!fine) return;
    var tx = 0, ty = 0;
    var sx = spring({ stiffness: 260, damping: 20, mass: 0.5 }, function (v) {
      tx = v; node.style.transform = 'translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0)';
    });
    var sy = spring({ stiffness: 260, damping: 20, mass: 0.5 }, function (v) {
      ty = v; node.style.transform = 'translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0)';
    });
    node.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = node.getBoundingClientRect();
      sx.set((e.clientX - (r.left + r.width / 2)) * strength);
      sy.set((e.clientY - (r.top + r.height / 2)) * strength);
    });
    node.addEventListener('pointerleave', function () { sx.set(0); sy.set(0); });
  }
  each('.btn--solid', function (n) { magnetic(n, 0.22); });
  each('.btn--ghost', function (n) { magnetic(n, 0.16); });

  /* ---------- spotlight surfaces (360px radial, .32s fade) ---------- */
  each('.card, .ccard, .entry, .svc-list li, .soonrow, .strip__item, .contact__row', function (n) {
    n.classList.add('m-spot');
    if (!fine) return;
    n.addEventListener('pointermove', function (e) {
      var r = n.getBoundingClientRect();
      n.style.setProperty('--spot-x', (e.clientX - r.left) + 'px');
      n.style.setProperty('--spot-y', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- ambient background: 3 drifting washes, 2 traced arcs, 4 motes,
                mouse parallax and the cursor glow halo ---------- */
  (function ambient() {
    var layer = el('div', 'm-ambient');
    layer.setAttribute('aria-hidden', 'true');

    function blobWrap(p, cls) {
      var w = el('div', 'm-layer');
      w.setAttribute('data-par', p);
      var b = el('span', 'm-blob ' + cls);
      w.appendChild(b);
      return w;
    }
    layer.appendChild(blobWrap('1', 'm-blob--1'));
    layer.appendChild(blobWrap('2', 'm-blob--2'));
    layer.appendChild(blobWrap('1b', 'm-blob--3'));

    function arcWrap(par, dir, extra) {
      var w = el('div', 'm-layer m-arc-wrap ' + extra);
      w.setAttribute('data-par', par);
      w.innerHTML = '<div class="m-arc-spin ' + dir + '"><svg class="m-arc" viewBox="0 0 600 600" fill="none">' +
        '<circle cx="300" cy="300" r="' + (dir === 'a' ? 250 : 255) + '" stroke="currentColor" stroke-width="1.2"/>' +
        '<circle cx="300" cy="300" r="' + (dir === 'a' ? 195 : 188) + '" stroke="currentColor" stroke-width="1" stroke-dasharray="' + (dir === 'a' ? '8 16' : '5 18') + '"/>' +
        (dir === 'a'
          ? '<circle cx="300" cy="300" r="138" stroke="currentColor" stroke-width="0.85"/><circle cx="300" cy="50" r="4" fill="currentColor"/>'
          : '<circle cx="300" cy="112" r="3.5" fill="currentColor"/>') +
        '</svg></div>';
      return w;
    }
    layer.appendChild(arcWrap('r1', 'a', 'm-arc-wrap--1'));
    layer.appendChild(arcWrap('r2', 'b', 'm-arc-wrap--2'));

    for (var i = 1; i <= 4; i++) {
      layer.appendChild(el('span', 'm-mote m-mote--' + i));
    }

    var glow = el('div', 'm-glow');
    layer.appendChild(glow);

    document.body.insertBefore(layer, document.body.firstChild);

    var px = 0, py = 0, gx = -600, gy = -600, moved = false;
    var parX = spring({ stiffness: 70, damping: 24, mass: 0.8 }, function (v) { px = v; apply(); });
    var parY = spring({ stiffness: 70, damping: 24, mass: 0.8 }, function (v) { py = v; apply(); });
    var glowX = spring({ stiffness: 120, damping: 26, mass: 0.6 }, function (v) { gx = v; applyGlow(); });
    var glowY = spring({ stiffness: 120, damping: 26, mass: 0.6 }, function (v) { gy = v; applyGlow(); });

    var layers = all('.m-layer', layer);

    function apply() {
      layers.forEach(function (n) {
        var p = n.getAttribute('data-par');
        var x = 0, y = 0;
        if (p === '1' || p === '1b') { x = px * 26; y = py * 20; }
        else if (p === '2') { x = -px * 34; y = -py * 24; }
        else if (p === 'r1') { x = px * 18; y = py * 14; }
        else if (p === 'r2') { x = -px * 22; y = -py * 16; }
        if (Math.abs(x - (n._x || 0)) < 0.3 && Math.abs(y - (n._y || 0)) < 0.3) return;
        n._x = x; n._y = y;
        n.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
      });
    }

    function applyGlow() {
      glow.style.transform = 'translate3d(' + (gx - 260).toFixed(1) + 'px,' + (gy - 260).toFixed(1) + 'px,0)';
    }

    if (fine) {
      window.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var nx = (e.clientX / window.innerWidth) * 2 - 1;
        var ny = (e.clientY / window.innerHeight) * 2 - 1;
        parX.set(nx * 1); parY.set(ny * 1);
        glowX.set(e.clientX); glowY.set(e.clientY);
        if (!moved) { moved = true; glow.classList.add('is-on'); }
      }, { passive: true });
      document.addEventListener('mouseleave', function () {
        moved = false;
        glow.classList.remove('is-on');
      });
    }
  })();

  /* ---------- hero parallax: portrait y 0→48 scale 1→1.05, text y 0→-22 ----------
     Offsets are measured outside the scroll frame and the loop only runs while the
     hero is on screen, so scrolling stays on the compositor. */
  (function heroParallax() {
    var hero = document.querySelector('.hero');
    if (!hero) return;
    var media = hero.querySelector('.hero__media');
    var text = hero.querySelector('.hero__text');
    if (!media || !text) return;

    var heroTop = 0, heroH = 1, visible = true, ticking = false;

    function measure() {
      var r = hero.getBoundingClientRect();
      heroTop = r.top + window.scrollY;
      heroH = r.height || 1;
    }

    function frame() {
      ticking = false;
      if (!visible) return;
      var p = Math.min(Math.max((window.scrollY - heroTop) / heroH, 0), 1);
      if (media._p !== undefined && Math.abs(media._p - p) < 0.004) return;
      media._p = p;
      media.style.transform = 'translate3d(0,' + (p * 48).toFixed(2) + 'px,0) scale(' + (1 + p * 0.05).toFixed(4) + ')';
      text.style.transform = 'translate3d(0,' + (p * -22).toFixed(2) + 'px,0)';
    }

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(frame);
    }, { passive: true });
    window.addEventListener('resize', function () { measure(); frame(); });
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure).catch(function () {});
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) frame();
      }, { threshold: 0 }).observe(hero);
    }
    measure();
    frame();
  })();

  /* ---------- splash: hairline trace, logo rise, rule draw (index only) ---------- */
  (function splashTrace() {
    var splash = document.getElementById('splash');
    if (!splash) return;
    var ring = splash.querySelector('.splash__ring');
    if (!ring) return;
    splash.classList.add('m-splash');
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'm-splash__ring');
    svg.setAttribute('viewBox', '0 0 200 200');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML =
      '<circle cx="100" cy="100" r="98.5" stroke="rgba(247,243,240,0.12)" stroke-width="1"/>' +
      '<circle class="m-splash__trace" cx="100" cy="100" r="98.5" stroke="rgba(247,243,240,0.42)" stroke-width="1" stroke-linecap="round"/>';
    ring.appendChild(svg);
  })();

  /* ---------- theme toggle: icon rotate/scale crossfade (.22s) ---------- */
  (function themeIcon() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.classList.add('m-theme');
    btn.addEventListener('click', function () {
      btn.classList.remove('m-spin');
      void btn.offsetWidth;
      btn.classList.add('m-spin');
    });
  })();

  /* ---------- ResilientImg: a broken image fades back instead of showing a hole ---------- */
  each('.card__img, .hero__photo img, .ccard__frame img', function (n) {
    n.addEventListener('error', function () {
      if (n.dataset.fallbackApplied) return;
      n.dataset.fallbackApplied = 'true';
      n.style.opacity = '0.2';
    });
  });
})();
