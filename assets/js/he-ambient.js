/* ==========================================================================
   Habiba Ezzat — Smooth Motion, Scroll Choreography & Interactive Background
   Preserves the original design, content, fonts, and layout completely untouched.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Subtle Ambient Background (Contours + Ripples) ---------- */
  function initBackground() {
    var layer = document.createElement('div');
    layer.className = 'he-bg-layer';
    layer.setAttribute('aria-hidden', 'true');

    var wash = document.createElement('div');
    wash.className = 'he-bg-wash';

    var canvas = document.createElement('canvas');
    canvas.className = 'he-bg-canvas';

    layer.appendChild(wash);
    layer.appendChild(canvas);

    if (document.body.firstChild) {
      document.body.insertBefore(layer, document.body.firstChild);
    } else {
      document.body.appendChild(layer);
    }

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var width = window.innerWidth;
    var height = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    var pointer = {
      x: width * 0.5,
      y: height * 0.45,
      tx: width * 0.5,
      ty: height * 0.45,
      active: false,
    };

    var ripples = [];
    var lastMoveRipple = 0;

    window.addEventListener(
      'pointermove',
      function (e) {
        pointer.tx = e.clientX;
        pointer.ty = e.clientY;
        pointer.active = true;
        var now = performance.now();
        if (now - lastMoveRipple > 340) {
          lastMoveRipple = now;
          ripples.push({ x: e.clientX, y: e.clientY, r: 8, maxR: 120, alpha: 0.16 });
          if (ripples.length > 8) ripples.shift();
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'pointerdown',
      function (e) {
        ripples.push({ x: e.clientX, y: e.clientY, r: 10, maxR: 230, alpha: 0.28 });
        if (ripples.length > 12) ripples.shift();
      },
      { passive: true }
    );

    window.addEventListener('pointerleave', function () {
      pointer.active = false;
    });

    var shapes = [];
    var shapeCount = Math.max(5, Math.min(9, Math.floor(width / 190)));
    for (var s = 0; s < shapeCount; s++) {
      shapes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        w: 84 + Math.random() * 130,
        h: 64 + Math.random() * 100,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.0018,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -0.11 - Math.random() * 0.15,
        radius: 18 + Math.random() * 20,
        filled: s % 2 === 0,
      });
    }

    function drawRoundedRect(x, y, w, h, r) {
      var cr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + cr, y);
      ctx.arcTo(x + w, y, x + w, y + h, cr);
      ctx.arcTo(x + w, y + h, x, y + h, cr);
      ctx.arcTo(x, y + h, x, y, cr);
      ctx.arcTo(x, y, x + w, y, cr);
      ctx.closePath();
    }

    var t = 0;
    var last = performance.now();

    function draw(dt) {
      var isDark = root.getAttribute('data-theme') === 'dark';
      var ink = isDark ? '247,243,240' : '25,25,25';
      var warm = isDark ? '201,167,139' : '122,92,70';
      var ivory = isDark ? '255,248,240' : '255,253,250';

      pointer.x += (pointer.tx - pointer.x) * 0.03 * dt;
      pointer.y += (pointer.ty - pointer.y) * 0.03 * dt;

      ctx.clearRect(0, 0, width, height);

      // Subtle floating translucent geometric frames
      for (var i = 0; i < shapes.length; i++) {
        var sh = shapes[i];
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.rot += sh.vrot * dt;

        if (sh.y < -sh.h - 80) {
          sh.y = height + 80;
          sh.x = Math.random() * width;
        }
        if (sh.x < -sh.w - 80) sh.x = width + 80;
        if (sh.x > width + 80) sh.x = -sh.w - 80;

        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.rot);
        drawRoundedRect(-sh.w / 2, -sh.h / 2, sh.w, sh.h, sh.radius);
        if (sh.filled) {
          ctx.fillStyle = isDark ? 'rgba(' + warm + ',0.035)' : 'rgba(' + ivory + ',0.19)';
          ctx.fill();
        }
        ctx.strokeStyle = isDark ? 'rgba(' + ink + ',0.065)' : 'rgba(' + ink + ',0.05)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }

      // Delicate slow-breathing topographic contour rings
      var ringCenters = [
        {
          cx: width * 0.18 + (pointer.x - width * 0.5) * 0.045 + Math.sin(t * 0.3) * 28,
          cy: height * 0.32 + (pointer.y - height * 0.5) * 0.04 + Math.cos(t * 0.25) * 20,
          rings: 6,
          step: 48,
          seed: 0,
        },
        {
          cx: width * 0.84 + (pointer.x - width * 0.5) * -0.04 + Math.cos(t * 0.28) * 30,
          cy: height * 0.72 + (pointer.y - height * 0.5) * -0.035 + Math.sin(t * 0.24) * 24,
          rings: 5,
          step: 54,
          seed: 2.1,
        },
      ];

      for (var c = 0; c < ringCenters.length; c++) {
        var g = ringCenters[c];
        for (var k = 1; k <= g.rings; k++) {
          ctx.beginPath();
          var baseR = k * g.step + Math.sin(t * 0.5 + k * 0.5 + g.seed) * 8;
          var steps = 68;
          for (var a = 0; a <= steps; a++) {
            var ang = (a / steps) * Math.PI * 2;
            var warp =
              Math.sin(ang * 3 + t * 0.65 + k * 0.45 + g.seed) * (8 + k * 1.6) +
              Math.cos(ang * 2 - t * 0.48 + k * 0.3) * (6 + k * 1.1);
            var rx = g.cx + Math.cos(ang) * (baseR + warp);
            var ry = g.cy + Math.sin(ang) * (baseR + warp) * 0.86;
            if (a === 0) ctx.moveTo(rx, ry);
            else ctx.lineTo(rx, ry);
          }
          ctx.closePath();
          var fade = 1 - k / (g.rings + 2);
          ctx.strokeStyle =
            k % 2 === 0
              ? 'rgba(' + warm + ',' + (fade * (isDark ? 0.16 : 0.15)).toFixed(3) + ')'
              : 'rgba(' + ink + ',' + (fade * (isDark ? 0.09 : 0.075)).toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Soft interactive pointer/click ripples
      for (var p = ripples.length - 1; p >= 0; p--) {
        var rp = ripples[p];
        rp.r += 2.1 * dt;
        var ratio = rp.r / rp.maxR;
        if (ratio >= 1) {
          ripples.splice(p, 1);
          continue;
        }
        var ra = (1 - ratio) * rp.alpha;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(' + warm + ',' + (isDark ? ra * 1.2 : ra).toFixed(3) + ')';
        ctx.lineWidth = 1.15;
        ctx.stroke();
      }
    }

    draw(1);
    if (!prefersReduced) {
      function loop(now) {
        var dt = Math.min(2.2, (now - last) / 16.67);
        last = now;
        t += 0.012 * dt;
        draw(dt);
        requestAnimationFrame(loop);
      }
      requestAnimationFrame(loop);
    }
  }

  /* ---------- 2. Header Scroll Progress Hairline & Elevation ---------- */
  function initScrollChrome() {
    var header = document.querySelector('.site-header');
    if (!header) return;

    var progress = document.createElement('div');
    progress.className = 'he-scroll-progress';
    progress.setAttribute('aria-hidden', 'true');
    header.appendChild(progress);

    var heroPhoto = document.querySelector('.hero__photo');
    var heroSection = document.querySelector('.hero');
    var ticking = false;

    function update() {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      header.classList.toggle('is-scrolled', y > 24);

      var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var pct = Math.min(1, Math.max(0, y / maxScroll));
      progress.style.transform = 'scaleX(' + pct.toFixed(4) + ')';

      // Subtle continuous scroll-linked parallax on hero photo
      if (heroPhoto && heroSection && !prefersReduced && window.innerWidth > 768) {
        var limit = heroSection.offsetHeight + 180;
        if (y <= limit) {
          var shift = Math.min(34, y * 0.065);
          heroPhoto.style.transform = 'translate3d(0,' + shift.toFixed(2) + 'px,0)';
        }
      } else if (heroPhoto) {
        heroPhoto.style.transform = '';
      }
    }

    window.addEventListener(
      'scroll',
      function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
      },
      { passive: true }
    );
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- 3. Orchestrated Hero & Scroll Reveal Choreography ---------- */
  function markReveal(el, delayMs, variant) {
    if (!el || el.hasAttribute('data-he-reveal')) return;
    el.setAttribute('data-he-reveal', variant || 'default');
    if (delayMs > 0) {
      el.style.transitionDelay = delayMs + 'ms';
    }
  }

  function initChoreography() {
    if (prefersReduced) return;

    root.classList.add('he-motion-ready');

    // Hero entrance choreography (home + subpages)
    var heroHello = document.querySelector('.hero__hello, .page-head h1, .cs-head h1, .about-hero h1, .contact h1');
    var heroRole = document.querySelector('.hero__role, .page-head .lede, .cs-head .lede, .contact__lede');
    var heroBody = document.querySelector('.hero__lede');
    var heroActions = document.querySelector('.hero__actions, .about-hero__cta');
    var heroPhoto = document.querySelector('.hero__photo, .about-hero__figure');
    var heroMeta = document.querySelector('.meta');
    var stripItems = document.querySelectorAll('.strip__item');

    if (heroHello) {
      heroHello.classList.add('he-hero-mask');
      heroHello.style.transitionDelay = '40ms';
    }
    if (heroRole) {
      heroRole.classList.add('he-hero-item');
      heroRole.style.transitionDelay = '140ms';
    }
    if (heroBody) {
      heroBody.classList.add('he-hero-item');
      heroBody.style.transitionDelay = '230ms';
    }
    if (heroActions) {
      heroActions.classList.add('he-hero-item');
      heroActions.style.transitionDelay = '310ms';
    }
    if (heroMeta) {
      heroMeta.classList.add('he-hero-item');
      heroMeta.style.transitionDelay = '280ms';
    }
    if (heroPhoto) {
      heroPhoto.classList.add('he-hero-curtain');
      heroPhoto.style.transitionDelay = '120ms';
    }
    Array.prototype.forEach.call(stripItems, function (item, idx) {
      item.classList.add('he-strip-item');
      item.style.transitionDelay = 360 + idx * 55 + 'ms';
    });

    // Subtle section transition hairlines
    var sectionBands = document.querySelectorAll('.section, .band, .strip, .cta');
    Array.prototype.forEach.call(sectionBands, function (sec) {
      sec.classList.add('he-section-line');
    });

    // Tag below-the-fold elements for smooth scroll reveals
    var singleTargets = document.querySelectorAll(
      '.sec-head, .aboutblock__eyebrow, .aboutblock__title, .aboutblock__body, .who, .cta__grid, .soonpanel, .footer__title, .cs-section, .next, .form'
    );
    Array.prototype.forEach.call(singleTargets, function (el) {
      markReveal(el, 0, el.classList.contains('soonpanel') ? 'scale' : 'default');
    });

    // Staggered group reveals
    var groups = [
      { sel: '.grid .card', step: 90, variant: 'scale' },
      { sel: '.skills .skill', step: 75, variant: 'default' },
      { sel: '.steps .step', step: 80, variant: 'default' },
      { sel: '.entries .entry', step: 80, variant: 'subtle' },
      { sel: '.svc-list li', step: 65, variant: 'subtle' },
      { sel: '.svc__list .svc__item', step: 75, variant: 'subtle' },
      { sel: '.tl__list .tl__item', step: 70, variant: 'subtle' },
      { sel: '.phones .phone', step: 85, variant: 'scale' },
      { sel: '.contact__rows .contact__row', step: 70, variant: 'subtle' },
      { sel: '.footer__grid > div', step: 75, variant: 'subtle' },
    ];

    groups.forEach(function (grp) {
      var els = document.querySelectorAll(grp.sel);
      Array.prototype.forEach.call(els, function (el, idx) {
        markReveal(el, Math.min(idx * grp.step, 320), grp.variant);
      });
    });

    // Observe elements entering viewport
    var revealEls = document.querySelectorAll('[data-he-reveal], .he-section-line, .soonpanel');

    function revealElement(el) {
      el.classList.add('is-inview');
      // Clean up inline transition delay after reveal so hover transitions stay snappy
      if (el.hasAttribute('data-he-reveal')) {
        setTimeout(function () {
          el.style.transitionDelay = '';
        }, 1200);
      }
    }

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              revealElement(entry.target);
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );
      Array.prototype.forEach.call(revealEls, function (el) {
        io.observe(el);
      });
    } else {
      Array.prototype.forEach.call(revealEls, revealElement);
    }

    // Safety check: reveal anything already inside viewport on load & fast scroll
    function sweepVisible() {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      Array.prototype.forEach.call(revealEls, function (el) {
        if (el.classList.contains('is-inview')) return;
        var rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.96 && rect.bottom > 0) {
          revealElement(el);
        }
      });
    }

    // On subpages without splash, trigger hero entrance immediately
    if (!isHomePath()) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          root.classList.add('he-hero-entered');
          sweepVisible();
        });
      });
    } else {
      requestAnimationFrame(sweepVisible);
    }

    window.addEventListener('scroll', sweepVisible, { passive: true });
    setTimeout(sweepVisible, 2800);
  }

  /* ---------- 4. Smooth Cross-Page Navigation Fade ---------- */
  function initPageTransitions() {
    if (prefersReduced) return;
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a) return;
      var href = a.getAttribute('href');
      if (
        !href ||
        href.charAt(0) === '#' ||
        href.indexOf('mailto:') === 0 ||
        href.indexOf('tel:') === 0 ||
        href.indexOf('http') === 0 ||
        a.target === '_blank' ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }
      if (/\.html(\#.*)?$/.test(href)) {
        e.preventDefault();
        document.body.classList.add('he-page-leaving');
        setTimeout(function () {
          window.location.href = href;
        }, 190);
      }
    });

    // Ensure browser back/forward cache resets opacity cleanly
    window.addEventListener('pageshow', function () {
      document.body.classList.remove('he-page-leaving');
    });
  }

  /* ---------- 5. Brand Logo Intro Splash (Auto-Dismisses) ---------- */
  function isHomePath() {
    var path = location.pathname;
    return (
      path === '/' ||
      path === '' ||
      /(^|\/)index\.html$/.test(path) ||
      /\/ar\/?$/.test(path)
    );
  }

  function initLogoSplash(onRevealHero) {
    if (!isHomePath()) {
      onRevealHero();
      return;
    }

    var path = location.pathname;
    var assetPrefix = /\/ar(\/|$)/.test(path) ? '../' : '';

    var splash = document.createElement('div');
    splash.className = 'he-splash';
    splash.setAttribute('role', 'status');
    splash.setAttribute('aria-label', 'Habiba Ezzat');

    splash.innerHTML =
      '<div class="he-splash__inner">' +
      '  <div class="he-splash__ring" aria-hidden="true"></div>' +
      '  <div class="he-splash__logo-wrap">' +
      '    <img class="he-splash__logo he-splash__logo--light" src="' +
      assetPrefix +
      'assets/img/lockup.png" alt="Habiba Ezzat">' +
      '    <img class="he-splash__logo he-splash__logo--dark" src="' +
      assetPrefix +
      'assets/img/lockup-inverse.png" alt="Habiba Ezzat">' +
      '  </div>' +
      '  <div class="he-splash__line" aria-hidden="true"></div>' +
      '</div>';

    document.body.appendChild(splash);
    root.style.overflow = 'hidden';

    var dismissed = false;
    var dismissTimer = null;

    function dismiss() {
      if (dismissed) return;
      dismissed = true;
      if (dismissTimer) clearTimeout(dismissTimer);
      splash.classList.add('is-leaving');
      root.style.overflow = '';
      // Kick off hero entrance right as logo lifts away
      setTimeout(onRevealHero, 140);
      setTimeout(function () {
        if (splash.parentNode) splash.parentNode.removeChild(splash);
      }, 860);
    }

    // Allow instant skip by clicking or pressing Escape
    splash.addEventListener('click', dismiss);
    document.addEventListener('keydown', function onKey(e) {
      if (e.key === 'Escape') {
        document.removeEventListener('keydown', onKey);
        dismiss();
      }
    });

    // Display the logo smoothly for the first ~2.4 seconds then fade out
    dismissTimer = setTimeout(dismiss, prefersReduced ? 650 : 2400);
  }

  function start() {
    initBackground();
    initScrollChrome();
    initChoreography();
    initPageTransitions();
    initLogoSplash(function () {
      root.classList.add('he-hero-entered');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
