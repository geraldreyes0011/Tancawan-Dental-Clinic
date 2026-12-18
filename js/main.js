(function () {
  'use strict';
  var CLINIC_EMAIL = 'archtancawan@yahoo.com';
  var MESSENGER = 'https://m.me/tancawandentalclinic';

  var header = document.querySelector('.site-header');
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('menuToggle');

  /* Sticky header shadow + mobile menu position */
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  function placeMenu() {
    var bottom = header.getBoundingClientRect().bottom;
    nav.style.maxHeight = window.innerWidth <= 960 ? (window.innerHeight - bottom) + 'px' : '';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', placeMenu);
  onScroll();

  function setMenu(open) {
    placeMenu();
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.sr').textContent = open ? 'Close menu' : 'Open menu';
  }
  toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  });

  /* Active nav link */
  var links = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));
  var sectionIds = ['about', 'services', 'gallery', 'contact'];
  function markActive() {
    var current = 'top';
    var line = window.innerHeight * 0.35;
    sectionIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= line) current = id;
    });
    links.forEach(function (a) { a.classList.toggle('is-active', a.dataset.nav === current); });
  }
  window.addEventListener('scroll', markActive, { passive: true });
  markActive();

  /* Reveal on scroll */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Services tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.svc__list [role="tab"]'));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
    if (window.innerWidth <= 960) tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var k = e.key, n = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (k === 'ArrowUp' || k === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (k === 'Home') n = tabs[0];
      if (k === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });

  /* Gallery lightbox */
  var items = Array.prototype.slice.call(document.querySelectorAll('.gal__item'));
  var lb = document.getElementById('lightbox');
  var lbImg = lb.querySelector('img');
  var lbCap = lb.querySelector('figcaption');
  var idx = 0, lastFocus = null;
  function show(i) {
    idx = (i + items.length) % items.length;
    var img = items[idx].querySelector('img');
    lbImg.src = img.src; lbImg.alt = img.alt;
    lbCap.textContent = items[idx].dataset.cap || '';
  }
  function openLb(i) { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.lightbox__close').focus(); }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  items.forEach(function (b, i) { b.addEventListener('click', function () { openLb(i); }); });
  lb.querySelector('.lightbox__close').addEventListener('click', closeLb);
  lb.querySelector('.lightbox__prev').addEventListener('click', function () { show(idx - 1); });
  lb.querySelector('.lightbox__next').addEventListener('click', function () { show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
    if (e.key === 'Tab') { // keep focus inside the dialog
      var f = lb.querySelectorAll('button'); var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* Appointment form */
  var form = document.getElementById('bookForm');
  var status = document.getElementById('formStatus');
  var dateIn = document.getElementById('f-date');
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  dateIn.min = ymd(new Date());
  var via = 'email';
  form.querySelectorAll('[data-via]').forEach(function (b) { b.addEventListener('click', function () { via = b.dataset.via; }); });

  function setErr(id, msg) {
    var el = document.getElementById('e-' + id);
    var input = document.getElementById('f-' + id);
    el.textContent = msg || '';
    input.closest('.field').classList.toggle('has-error', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) input.setAttribute('aria-describedby', 'e-' + id); else input.removeAttribute('aria-describedby');
  }
  function validate() {
    var ok = true, first = null;
    function check(id, msg) { setErr(id, msg); if (msg) { ok = false; first = first || document.getElementById('f-' + id); } }
    var v = function (id) { return document.getElementById('f-' + id).value.trim(); };
    check('name', v('name').length < 2 ? 'Please enter your name.' : '');
    var digits = v('phone').replace(/\D/g, '');
    check('phone', !/^(09\d{9}|639\d{9}|0?32\d{7})$/.test(digits) ? 'Enter a valid number, e.g. 0917 123 4567.' : '');
    check('email', v('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email')) ? 'That email address doesn\'t look right.' : '');
    check('service', !v('service') ? 'Please choose a reason for your visit.' : '');
    var dmsg = '';
    if (!v('date')) dmsg = 'Please pick a preferred date.';
    else if (v('date') < dateIn.min) dmsg = 'Please choose today or a later date.';
    check('date', dmsg);
    if (first) first.focus();
    return ok;
  }
  ['name', 'phone', 'email', 'service', 'date'].forEach(function (id) {
    document.getElementById('f-' + id).addEventListener('input', function () { setErr(id, ''); });
  });

  function buildMessage() {
    var g = function (id) { return document.getElementById('f-' + id).value.trim(); };
    var d = new Date(g('date') + 'T00:00:00');
    var dateText = d.toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    var lines = [
      'Hello Tancawan Dental Clinic! I would like to request an appointment.',
      '',
      'Name: ' + g('name'),
      'Mobile: ' + g('phone'),
      g('email') ? 'Email: ' + g('email') : null,
      'Reason for visit: ' + g('service'),
      'Preferred date: ' + dateText,
      'Preferred time: ' + form.querySelector('input[name="time"]:checked').value,
      g('msg') ? 'Message: ' + g('msg') : null,
      '',
      'Thank you!'
    ];
    return { text: lines.filter(function (l) { return l !== null; }).join('\n'), sunday: d.getDay() === 0 };
  }
  function say(msg, cls) { status.textContent = msg; status.className = 'form-status ' + (cls || ''); }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) { say('Please check the highlighted fields.', 'bad'); return; }
    var m = buildMessage();
    var sundayNote = m.sunday ? ' Sundays are by appointment only, so the clinic will confirm if that day is available.' : '';
    if (via === 'messenger') {
      var done = function () {
        say('Your request is copied. Paste it into the Messenger chat that just opened and send it.' + sundayNote, 'ok');
      };
      var win = window.open(MESSENGER, '_blank');
      if (win) { try { win.opener = null; } catch (err) { /* ignore */ } }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(m.text).then(done, function () { fallbackCopy(m.text); done(); });
      } else { fallbackCopy(m.text); done(); }
      if (!win) say('Your request is copied. Open m.me/tancawandentalclinic, paste it in the chat and send.' + sundayNote, 'ok');
    } else {
      var href = 'mailto:' + CLINIC_EMAIL + '?subject=' + encodeURIComponent('Appointment request – ' + document.getElementById('f-name').value.trim()) + '&body=' + encodeURIComponent(m.text);
      window.location.href = href;
      say('Your email app should open with the request filled in. Press send to deliver it to the clinic.' + sundayNote + ' No email app? Use “Copy & open Messenger” or call (032) 256 2256.', 'ok');
    }
  });
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (err) { /* ignore */ }
    document.body.removeChild(ta);
  }

  document.getElementById('year').textContent = new Date().getFullYear();
})();
