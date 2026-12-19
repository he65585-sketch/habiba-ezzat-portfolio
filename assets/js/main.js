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

  /* ---------- one-page nav: highlight the section in view ---------- */
  var navLinks = document.querySelectorAll('.nav__link[data-sec]');
  var secs = [];
  Array.prototype.forEach.call(navLinks, function (a) {
    var el = document.getElementById(a.getAttribute('data-sec'));
    if (el) secs.push({ link: a, el: el });
  });
  if (secs.length) {
    var ticking = false;
    var markCurrent = function () {
      ticking = false;
      var hdrEl = document.querySelector('.site-header');
      var headerH = hdrEl ? hdrEl.getBoundingClientRect().height : 72;
      var y = window.scrollY + headerH + 24;
      var current = secs[0];
      for (var i = 0; i < secs.length; i++) {
        if (secs[i].el.getBoundingClientRect().top + window.scrollY <= y) current = secs[i];
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = secs[secs.length - 1];
      }
      Array.prototype.forEach.call(navLinks, function (a) { a.removeAttribute('aria-current'); });
      current.link.setAttribute('aria-current', 'true');
      navSync();
    };
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      setTimeout(function () { ticking = false; markCurrent(); }, 60);
    }, { passive: true });
    window.addEventListener('resize', markCurrent);
    markCurrent();
  }

  /* ---------- nav pill: edge fades + keep the active item in view ---------- */
  var navPill = document.querySelector('.nav');

  function navFades() {
    if (!navPill) return;
    var max = navPill.scrollWidth - navPill.clientWidth;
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
    if (navPill.scrollWidth - navPill.clientWidth <= 2) return;
    var cur = navPill.querySelector('[aria-current]');
    if (!cur) return;
    var nb = navPill.getBoundingClientRect();
    var cb = cur.getBoundingClientRect();
    var delta = (cb.left + cb.width / 2) - (nb.left + nb.width / 2);
    if (Math.abs(delta) < 2) return;
    navPill.scrollBy({ left: delta, behavior: 'smooth' });
  }

  if (navPill) {
    navPill.addEventListener('scroll', navFades, { passive: true });
    window.addEventListener('resize', function () { navFades(); });
    window.addEventListener('load', navFades);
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
  var logo = el.querySelector('.splash__logo');
  var link = document.querySelector('link[rel="stylesheet"][href*="styles.css"]');
  var done = false;
  var HOLD = 1250;  /* ms the logo stays on screen */
  var CAP = 2000;   /* ms we wait for the logo and the stylesheet */

  function clear(fade) {
    if (done) return;
    done = true;
    document.documentElement.classList.remove('is-splashing');
    if (!fade) { if (el.parentNode) el.parentNode.removeChild(el); return; }
    el.classList.remove('is-in');
    el.classList.add('is-out');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 520);
  }

  function show(staticScreen) {
    if (done) return;
    document.documentElement.classList.add('is-splashing');
    if (staticScreen) el.classList.add('is-static');
    el.classList.add('is-on');
    void el.offsetWidth;
    if (getComputedStyle(el).display === 'none') { clear(false); return; }
    requestAnimationFrame(function () {
      el.classList.add('is-in');
      setTimeout(function () { clear(!staticScreen); }, HOLD);
    });
  }

  var reduce = false;
  try { reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  /* Poll instead of listening for events: the image or the stylesheet may already
     have finished before this script runs, and a missed event would mean no splash. */
  var t0 = Date.now();
  function ready() {
    var logoOk = !!(logo && logo.complete && logo.naturalWidth);
    var cssOk = !!document.getElementById('splash-css') || !!(link && link.sheet);
    return logoOk && cssOk;
  }
  function tick() {
    if (done) return;
    if (ready()) { show(reduce); return; }
    if (Date.now() - t0 > CAP) { clear(false); return; }
    setTimeout(tick, 60);
  }
  if (!logo) { clear(false); return; }
  tick();
})();
