(function () {
  'use strict';
  /* ---------- service calls ---------- */
  var C = window.IS_CONFIG || {}, dec = function (k) { try { return k ? atob(k.split('').reverse().join('')) : ''; } catch (e) { return ''; } };
  var OFFLINE = 'Online submissions are not available right now. Please email info@intellisoft-tech.com or call 703-942-9358.';
  function api(fn, data, token) {
    var url = dec(C.k);
    if (!url) return Promise.reject(new Error(OFFLINE));
    var ctl = window.AbortController ? new AbortController() : null, t = ctl && setTimeout(function () { ctl.abort(); }, 60000);
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: fn, data: data || {}, token: token }), redirect: 'follow', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json(); })
      .catch(function () { throw new Error('We could not reach the server. Please try again, or email info@intellisoft-tech.com.'); })
      .then(function (r) { clearTimeout(t); if (!r || !r.ok) { var e = new Error((r && r.error) || OFFLINE); e.code = r && r.code; throw e; } return r.data; });
  }
  /* tells analytics.js that a form was saved; carries only the form's name */
  function sent(fn) { try { window.dispatchEvent(new CustomEvent('is-sent', { detail: fn })); } catch (e) {} }
  window.IS = { api: api, app: function (n) { return dec((C.apps || {})[n]); } };

  /* ---------- forms inside the page content ----------
     These pages post to one address and wait for an "intellisoft-contact-result" message.
     The post is sent through api() instead, so visitors only see success when it was really saved. */
  var EP = '/__site_api__', native = HTMLFormElement.prototype.submit;
  HTMLFormElement.prototype.submit = function () {
    var form = this;
    if ((form.getAttribute('action') || '').slice(-EP.length) !== EP) return native.call(form);
    var d = { page: location.pathname };
    new FormData(form).forEach(function (v, k) { if (typeof v === 'string') d[k] = d[k] ? d[k] + ', ' + v : v; });
    var tell = function (ok, message) {
      window.dispatchEvent(new MessageEvent('message', { data: { type: 'intellisoft-contact-result', ok: ok, success: ok, message: message }, origin: location.origin, source: window }));
    };
    api('contact', d).then(function (r) { sent('contact'); tell(true, r.message); }, function (e) { tell(false, e.message); });
  };

  /* ---------- header ---------- */
  function header() {
    document.querySelectorAll('is-header,is-footer,is-sub,is-live').forEach(function (h) {       // browsers without declarative shadow DOM
      var t = h.querySelector('template'); if (t && !h.shadowRoot) { h.attachShadow({ mode: 'open' }).appendChild(t.content); t.remove(); }
    });
    var h = document.querySelector('is-header'); if (!h || !h.shadowRoot) return;
    var r = h.shadowRoot, wrap = r.querySelector('.wrap'), items = [].slice.call(r.querySelectorAll('.menu>li')), bg = r.querySelector('.burger');
    function shut(x) { items.forEach(function (li) { if (li !== x) { li.classList.remove('open'); var b = li.querySelector('.tg'); if (b) b.setAttribute('aria-expanded', 'false'); } }); }
    items.forEach(function (li) {
      var b = li.querySelector('.tg'); if (!b) return;
      b.addEventListener('click', function () { var o = !li.classList.contains('open'); shut(li); li.classList.toggle('open', o); b.setAttribute('aria-expanded', o); });
    });
    /* phone menu: one place opens and closes it, and holds the page still meanwhile */
    var line = bg.querySelector('path'), bars = line && line.getAttribute('d'), wide = window.matchMedia ? matchMedia('(min-width:1181px)') : null;
    function menu(o) {
      if (o === wrap.classList.contains('dopen')) return;
      wrap.classList.toggle('dopen', o); bg.setAttribute('aria-expanded', o); bg.setAttribute('aria-label', o ? 'Close menu' : 'Menu');
      if (line) line.setAttribute('d', o ? 'M5 5l14 14M19 5L5 19' : bars);
      document.documentElement.style.overflow = o ? 'hidden' : '';
    }
    bg.addEventListener('click', function () { menu(!wrap.classList.contains('dopen')); });
    wrap.addEventListener('click', function (e) { if (e.target === wrap || (e.target.closest && e.target.closest('.drawer a'))) menu(false); });
    if (wide && wide.addEventListener) wide.addEventListener('change', function (e) { if (e.matches) menu(false); });
    window.addEventListener('pageshow', function (e) { if (e.persisted) menu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { shut(); if (wrap.classList.contains('dopen')) { menu(false); bg.focus(); } } });
    document.addEventListener('click', function (e) { if (e.composedPath().indexOf(h) < 0) { shut(); menu(false); } });
    var here = location.pathname.replace(/\/?$/, '/');
    r.querySelectorAll('a[href]').forEach(function (a) { var p = a.getAttribute('href'); if (p === here || (a.dataset.top && p !== '/' && here.indexOf(p) === 0) || (a.dataset.top && p === '/' && here.indexOf('/home/') === 0)) a.setAttribute('aria-current', 'page'); });
  }

  /* ---------- banner ---------- */
  function banner(b) {
    if (!b || !b.text) return; var key = 'is-banner-' + b.id;
    try { if (sessionStorage.getItem(key)) return; } catch (e) {}
    var d = document.createElement('div'); d.className = 'is-banner'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Announcement'); d.appendChild(document.createTextNode(b.text));
    if (/^(https?:\/\/|\/(?!\/))/.test(b.link || '')) { var a = document.createElement('a'); a.href = b.link; a.textContent = b.linkText || 'Learn more'; d.appendChild(a); }
    var x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', 'Dismiss announcement'); x.textContent = '×'; x.onclick = function () { d.remove(); try { sessionStorage.setItem(key, 1); } catch (e) {} }; d.appendChild(x);
    document.body.insertBefore(d, document.body.firstChild);
  }

  /* ---------- jobs page: follow the openings kept in the admin console ---------- */
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function card(j) {
    var li = function (a) { return (a || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join(''); }, ap = '/apply/?job=' + encodeURIComponent(j.id), a = document.createElement('article');
    a.className = 'job-card' + (j.federal ? ' federal-job' : ''); a.dataset.job = j.id; a.dataset.location = j.location; a.dataset.type = j.type; a.dataset.search = [j.title, j.id, j.location, j.summary].concat(j.qualifications || []).join(' ').toLowerCase();
    a.innerHTML = '<div class="job-top"><div><div class="job-number">' + (j.federal ? 'FEDERAL OPPORTUNITY · ' : 'JOB #') + esc(j.id) + '</div><h3>' + esc(j.title) + '</h3><div class="meta">' + ((j.meta && j.meta.length ? j.meta : [j.location, j.type]).map(function (m) { return '<span>' + esc(m) + '</span>'; }).join('')) + '</div></div><a class="apply-btn" href="' + ap + '">Apply now</a></div><p class="summary">' + esc(j.summary) + '</p><details><summary>View full job details <span>+</span></summary><div class="details-grid"><div class="detail-col"><h4>Key responsibilities</h4><ul>' + li(j.responsibilities) + '</ul></div><div class="detail-col"><h4>Qualifications</h4><ul>' + li(j.qualifications) + '</ul></div></div><div class="job-apply"><div><strong>Interested in this role?</strong></div><div class="job-apply-actions"><a href="' + ap + '">Online application</a></div></div></details>';
    return a;
  }
  function jobsPage() {
    if (!window.isJobsRefresh) return;
    api('jobs').then(function (list) {
      var cards = [].slice.call(document.querySelectorAll('.job-card[data-job]')); if (!cards.length) return;
      var byId = {}, box = cards[0].parentNode; list.forEach(function (j) { byId[j.id] = j; });
      var n = 0; cards.forEach(function (c) { var j = byId[c.dataset.job]; if (!j) c.remove(); else { n++; if (j.edited) c.replaceWith(card(j)); delete byId[c.dataset.job]; } });
      var add = list.filter(function (j) { return byId[j.id]; });
      add.reverse().forEach(function (j) { box.insertBefore(card(j), box.firstChild); });
      if (add.length || n !== cards.length) { var s = document.querySelector('.stat strong'); if (s && /^\d+$/.test(s.textContent)) { s.textContent = list.length; if (s.nextElementSibling) s.nextElementSibling.textContent = 'open career listings'; } }
      window.isJobsRefresh();
    }, function () {});
  }

  /* ---------- images hosted elsewhere can disappear: hide the broken-image icon ---------- */
  document.addEventListener('error', function (e) { if (e.target && e.target.tagName === 'IMG') e.target.classList.add('is-broken'); }, true);

  /* ---------- native forms: IS.form(form, fn, build) ---------- */
  window.IS.form = function (f, fn, build, done) {
    var st = f.querySelector('.st'), b = f.querySelector('button[type=submit]'), label = b.textContent;
    f.noValidate = true;
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var first = null;
      [].forEach.call(f.elements, function (el) {
        if (!el.name || el.type === 'hidden') return; var box = f.querySelector('#' + el.id + '-e'), ok = el.checkValidity(); if (!box) return;
        el.setAttribute('aria-invalid', !ok); el.setAttribute('aria-describedby', el.id + '-e');
        box.textContent = ok ? '' : el.validity.valueMissing ? (el.type === 'checkbox' ? 'Please tick this box to continue.' : 'This field is required.') : el.validity.typeMismatch ? 'Enter a valid ' + (el.type === 'email' ? 'email address.' : 'web address, starting with https://') : el.validationMessage;
        if (!ok && !first) first = el;
      });
      if (first) { st.className = 'st bad'; st.textContent = 'Please correct the marked fields.'; first.focus(); return; }
      b.disabled = true; b.textContent = 'Sending…'; st.className = 'st'; st.textContent = '';
      Promise.resolve().then(function () { return build(f); }).then(function (d) { d.page = location.pathname; return api(fn, d); }).then(function (r) { sent(fn); done(r); }, function (err) { st.className = 'st bad'; st.textContent = err.message; }).then(function () { b.disabled = false; b.textContent = label; });
    });
  };
  function init() { header(); jobsPage(); if (document.querySelector('is-header') && dec(C.k)) { var KEY = 'is-pub', c = null; try { c = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {} if (c && Date.now() - c.t < 3e5) banner(c.b); else api('banner').then(function (b) { try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), b: b })); } catch (e) {} banner(b); }, function () {}); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
