/* Habiba Ezzat — portfolio interactions
   theme toggle, mobile menu, work filters, contact form */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- theme ---------- */
  var themeBtn = document.getElementById('theme-toggle');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem('he-theme', theme); } catch (e) {}
    if (themeBtn) {
      var dark = theme === 'dark';
      themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      var label = dark ? themeBtn.getAttribute('data-label-to-light') : themeBtn.getAttribute('data-label-to-dark');
      if (label) themeBtn.setAttribute('aria-label', label);
      if (label) themeBtn.setAttribute('title', label);
    }
  }

  if (themeBtn) {
    applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
    themeBtn.addEventListener('click', function () {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------- mobile menu ---------- */
  var menuBtn = document.getElementById('menu-btn');
  var mobileNav = document.getElementById('mobile-nav');

  function closeMenu() {
    if (!menuBtn || !mobileNav) return;
    menuBtn.setAttribute('aria-expanded', 'false');
    mobileNav.classList.remove('is-open');
    document.body.classList.remove('menu-open');
  }

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', function () {
      var open = menuBtn.getAttribute('aria-expanded') === 'true';
      if (open) { closeMenu(); return; }
      menuBtn.setAttribute('aria-expanded', 'true');
      mobileNav.classList.add('is-open');
      document.body.classList.add('menu-open');
    });
    mobileNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  /* ---------- work filters ---------- */
  var filterBtns = document.querySelectorAll('[data-filter]');
  if (filterBtns.length) {
    var cards = document.querySelectorAll('[data-cat]');
    var countEl = document.getElementById('work-count');
    var countTemplate = countEl ? countEl.getAttribute('data-template') : '';

    function applyFilter(cat) {
      var shown = 0;
      Array.prototype.forEach.call(cards, function (card) {
        var match = cat === 'all' || card.getAttribute('data-cat') === cat;
        card.classList.toggle('is-hidden', !match);
        if (match) shown++;
      });
      if (countEl && countTemplate) countEl.textContent = countTemplate.replace('{n}', shown);
    }

    Array.prototype.forEach.call(filterBtns, function (btn) {
      btn.addEventListener('click', function () {
        Array.prototype.forEach.call(filterBtns, function (b) { b.setAttribute('aria-pressed', 'false'); });
        btn.setAttribute('aria-pressed', 'true');
        applyFilter(btn.getAttribute('data-filter'));
      });
    });
    applyFilter('all');
  }

  /* ---------- contact form: opens the email app with everything filled in ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('form-status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var name = (data.get('name') || '').toString().trim();
      var email = (data.get('email') || '').toString().trim();
      var project = (data.get('project') || '').toString().trim();
      var message = (data.get('message') || '').toString().trim();
      var subject = (project ? project + ' — ' : '') + (name || 'Project enquiry');
      var body = message + '\n\n—\n' + name + (email ? '\n' + email : '');
      var href = 'mailto:habiba.ezzat.ui@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      window.location.href = href;
      if (status) {
        status.classList.add('is-shown');
        status.textContent = status.getAttribute('data-message') || '';
      }
    });
  }

  /* ---------- land on the right section when arriving with a #hash ---------- */
  if (location.hash.length > 1) {
    var landOnHash = function () {
      var el = document.getElementById(location.hash.slice(1));
      if (!el) return;
      var hdr = document.querySelector('.site-header');
      var headerH = hdr ? hdr.getBoundingClientRect().height : 72;
      var top = el.getBoundingClientRect().top + window.scrollY - headerH - 16;
      window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
      if (typeof markCurrent === 'function') markCurrent();
    };
    window.addEventListener('load', landOnHash);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(landOnHash).catch(function () {});
    }
    setTimeout(landOnHash, 400);
  }

  /* ---------- current year ---------- */
  var yearEls = document.querySelectorAll('[data-year]');
  Array.prototype.forEach.call(yearEls, function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- sticky header height, kept exact, so sections land clear of it ---------- */
  var headerEl = document.querySelector('.site-header');

  var headerH = 72;

  function syncHeaderHeight() {
    if (!headerEl) return;
    var h = Math.round(headerEl.getBoundingClientRect().height);
    if (h > 0) { headerH = h; root.style.setProperty('--header-h-live', h + 'px'); }
  }

  function headerOffset() {
    return headerH + 16;
  }

  syncHeaderHeight();
  window.addEventListener('load', syncHeaderHeight);
  window.addEventListener('resize', syncHeaderHeight);
  window.addEventListener('orientationchange', syncHeaderHeight);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncHeaderHeight).catch(function () {});
  }
  setTimeout(syncHeaderHeight, 400);

  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* one steady glide, so a nav tap does not feel like it is crawling through the page */
  function glideTo(target) {
    var maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    var endY = Math.max(0, Math.min(maxY, target));
    var startY = window.scrollY;
    var dist = endY - startY;
    if (reduceMotion || Math.abs(dist) < 4) {
      window.scrollTo(0, endY);
      return;
    }
    var dur = Math.min(680, Math.max(300, Math.abs(dist) * 0.35));
    var prevBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    var t0 = null;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      window.scrollTo(0, startY + dist * e);
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        window.scrollTo(0, endY);
        root.style.scrollBehavior = prevBehavior;
      }
    }
    requestAnimationFrame(step);
  }

  /* ---------- same-page links: whole section below the header, never half under it ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) {
    if (a.classList.contains('skip')) return;
    a.addEventListener('click', function (ev) {
      var href = a.getAttribute('href') || '';
      var hash = href.slice(1);
      if (!hash || hash === 'top') {
        ev.preventDefault();
        glideTo(0);
        return;
      }
      var el = document.getElementById(hash);
      if (!el) return;
      ev.preventDefault();
      syncHeaderHeight();
      glideTo(el.getBoundingClientRect().top + window.scrollY - headerOffset());
      if (history.replaceState) history.replaceState(null, '', '#' + hash);
      closeMenu();
    });
  });

  /* ---------- one-page nav: highlight the section in view ---------- */
  var navLinks = document.querySelectorAll('.nav__link[data-sec]');
  var secs = [];
  Array.prototype.forEach.call(navLinks, function (a) {
    var el = document.getElementById(a.getAttribute('data-sec'));
    if (el) secs.push({ link: a, el: el });
  });
  if (secs.length) {
    var activeLink = null;
    var secTops = [];
    var docMax = 0;

    /* Section offsets are measured once, and again only when layout changes.
       Nothing here reads layout inside a scroll frame. */
    function measureSections() {
      secTops = secs.map(function (s) { return s.el.getBoundingClientRect().top + window.scrollY; });
      docMax = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    }

    function paintCurrent() {
      var y = window.scrollY + headerOffset() + 24;
      var idx = 0;
      for (var i = 0; i < secTops.length; i++) { if (secTops[i] <= y) idx = i; }
      if (window.scrollY >= docMax - 4) idx = secTops.length - 1;
      var link = secs[idx].link;
      if (link === activeLink) return;
      if (activeLink) activeLink.removeAttribute('aria-current');
      link.setAttribute('aria-current', 'true');
      activeLink = link;
      navSync();
    }

    var spyTick = false;
    window.addEventListener('scroll', function () {
      if (spyTick) return;
      spyTick = true;
      requestAnimationFrame(function () { spyTick = false; paintCurrent(); });
    }, { passive: true });
    window.addEventListener('resize', function () { measureSections(); paintCurrent(); });
    window.addEventListener('load', function () { measureSections(); paintCurrent(); });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { measureSections(); paintCurrent(); }).catch(function () {});
    }
    setTimeout(function () { measureSections(); paintCurrent(); }, 400);
    measureSections();
    paintCurrent();
  }

  /* ---------- nav pill: edge fades + keep the active item in view ---------- */
  var navPill = document.querySelector('.nav');

  var navMax = 0;

  function measureNav() {
    if (!navPill) return;
    navMax = navPill.scrollWidth - navPill.clientWidth;
  }

  function navFades() {
    if (!navPill) return;
    var max = navMax;
    if (max <= 2) {
      navPill.classList.remove('is-scrollable');
      navPill.style.removeProperty('--fl');
      navPill.style.removeProperty('--fr');
      return;
    }
    navPill.classList.add('is-scrollable');
    var pos = Math.abs(navPill.scrollLeft);
    var atStart = pos <= 2;
    var atEnd = pos >= max - 2;
    var rtl = (root.getAttribute('dir') === 'rtl') || root.lang === 'ar';
    var f = Math.max(44, Math.min(78, Math.round(navPill.clientWidth * 0.17)));
    var left = rtl ? (atEnd ? 0 : f) : (atStart ? 0 : f);
    var right = rtl ? (atStart ? 0 : f) : (atEnd ? 0 : f);
    navPill.style.setProperty('--fl', left + 'px');
    navPill.style.setProperty('--fr', right + 'px');
  }

  function navSync() {
    if (!navPill) return;
    navFades();
    if (navMax <= 2) return;
    var cur = navPill.querySelector('[aria-current]');
    if (!cur) return;
    var nb = navPill.getBoundingClientRect();
    var cb = cur.getBoundingClientRect();
    /* only nudge the pill when the active item is about to leave the visible band,
       so ordinary scrolling never drags it around */
    if (cb.left >= nb.left + 28 && cb.right <= nb.right - 28) return;
    var delta = (cb.left + cb.width / 2) - (nb.left + nb.width / 2);
    navPill.scrollBy({ left: delta, behavior: 'smooth' });
  }

  if (navPill) {
    navPill.addEventListener('scroll', navFades, { passive: true });
    window.addEventListener('resize', function () { measureNav(); navFades(); });
    window.addEventListener('load', function () { measureNav(); navFades(); });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { measureNav(); navFades(); }).catch(function () {});
    }
    setTimeout(function () { measureNav(); navFades(); }, 400);
    measureNav();
    navFades();
    navSync();
  }

  /* ---------- certificate lightbox ---------- */
  var lbTriggers = document.querySelectorAll('[data-lightbox]');
  if (lbTriggers.length) {
    var isAr = root.lang === 'ar';
    var lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.hidden = true;
    var lbImg = document.createElement('img');
    lbImg.className = 'lightbox__img';
    lbImg.alt = '';
    var lbClose = document.createElement('button');
    lbClose.className = 'lightbox__close';
    lbClose.type = 'button';
    lbClose.setAttribute('aria-label', isAr ? 'إغلاق' : 'Close');
    lbClose.innerHTML = '&times;';
    lb.appendChild(lbImg);
    lb.appendChild(lbClose);
    document.body.appendChild(lb);

    var lastFocus = null;

    function openLightbox(btn) {
      var inner = btn.querySelector('img');
      lastFocus = btn;
      lbImg.src = btn.getAttribute('data-lightbox');
      lbImg.alt = inner ? inner.alt : '';
      lb.hidden = false;
      void lb.offsetWidth;
      lb.classList.add('is-open');
      root.style.overflow = 'hidden';
      lbClose.focus();
    }

    function closeLightbox() {
      lb.classList.remove('is-open');
      root.style.overflow = '';
      window.setTimeout(function () { lb.hidden = true; lbImg.removeAttribute('src'); }, 220);
      if (lastFocus) lastFocus.focus();
    }

    Array.prototype.forEach.call(lbTriggers, function (btn) {
      btn.addEventListener('click', function () { openLightbox(btn); });
    });
    lbClose.addEventListener('click', closeLightbox);
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !lb.hidden) closeLightbox();
    });
  }

  /* ---------- language switch keeps the section ---------- */
  var langLink = document.querySelector('.lang');
  if (langLink) {
    langLink.addEventListener('click', function () {
      try { localStorage.setItem('he-lang', langLink.getAttribute('data-lang')); } catch (e) {}
      var hash = location.hash;
      if (hash && langLink.getAttribute('href').indexOf('#') === -1) {
        langLink.setAttribute('href', langLink.getAttribute('href').split('#')[0] + hash);
      }
    });
  }
  try {
    var wantLang = localStorage.getItem('he-lang');
    var path = location.pathname;
    var isHome = /(^|\/)index\.html$/.test(path) || /\/$/.test(path) || path === '';
    if (wantLang && isHome && wantLang !== root.lang) {
      var target = null;
      if (wantLang === 'ar' && root.lang !== 'ar') target = 'ar/index.html';
      if (wantLang === 'en' && root.lang === 'ar') target = '../index.html';
      if (target) location.replace(target + (location.hash || ''));
    }
  } catch (e) {}

})();

/* ---------- intro splash (home page only) ---------- */
(function () {
  'use strict';
  var el = document.getElementById('splash');
  if (!el) return;
  var HOLD = 1250; /* ms the logo stays on screen once it is actually painted */
  var logo = el.querySelector('.splash__logo');
  var done = false;

  function clear(fade) {
    if (done) return;
    done = true;
    document.documentElement.classList.remove('is-splashing');
    if (!fade) { if (el.parentNode) el.parentNode.removeChild(el); return; }
    el.classList.add('is-out');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 520);
  }

  var reduce = false;
  try { reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  /* The overlay is already painted by the inline CSS that ships in the head, so it is
     on screen from the first frame. Hold it only once the logo itself has decoded,
     otherwise the first thing on a phone is a dark screen with an empty ring. */
  function whenLogoReady(cb) {
    if (!logo) return cb();
    var fired = false;
    function go() { if (fired) return; fired = true; cb(); }
    function decoded() {
      if (logo.decode) { logo.decode().then(go).catch(go); } else { go(); }
    }
    if (logo.complete && logo.naturalWidth) { decoded(); return; }
    logo.addEventListener('load', decoded, { once: true });
    logo.addEventListener('error', go, { once: true });
    setTimeout(go, 1200);
  }

  whenLogoReady(function () {
    document.documentElement.classList.add('is-splashing');
    el.classList.add('is-ready');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        setTimeout(function () { clear(!reduce); }, HOLD);
      });
    });
  });
})();
