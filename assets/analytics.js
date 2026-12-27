/* Visitor counts with Google Analytics. The ID is "analyticsId" in site/config.json; empty it to switch counting off.
   Loads only on the real address, so previews and tests are not counted. Never sends names, emails or messages. */
(function () {
  'use strict';
  var C = window.IS_CONFIG || {};
  if (!C.ga || location.hostname !== C.host) return;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  /* keep campaign tags and the site search word; drop anything else a link may carry, such as a prefilled message */
  var keep = new URLSearchParams();
  new URLSearchParams(location.search).forEach(function (v, k) { if (/^(utm_[a-z_]+|gclid|gbraid|wbraid|q)$/.test(k) && v.indexOf('@') < 0) keep.append(k, v.slice(0, 200)); });
  var qs = keep.toString();
  gtag('js', new Date());
  gtag('set', { allow_google_signals: false, allow_ad_personalization_signals: false });
  gtag('config', C.ga, { page_location: location.origin + location.pathname + (qs ? '?' + qs : '') });
  var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(C.ga); document.head.appendChild(s);

  function send(name, p) { p = p || {}; p.transport_type = 'beacon'; gtag('event', name, p); }
  /* composedPath also finds links inside the shared header, footer and product bar */
  document.addEventListener('click', function (e) {
    var a = (e.composedPath ? e.composedPath() : []).filter(function (n) { return n && n.tagName === 'A' && n.href; })[0]; if (!a) return;
    if (a.protocol === 'tel:') return send('contact_click', { method: 'phone' });
    if (a.protocol === 'mailto:') return send('contact_click', { method: 'email' });
    if (!/^https?:$/.test(a.protocol)) return;
    var h = a.hostname, sub = h !== C.host && /\.intellisoft-tech\.com$/.test(h), m = h === C.host && a.pathname.match(/^\/live\/([^\/]+)/);
    if (sub || m) send('open_live_product', { product: sub ? h.split('.')[0] : m[1], from_page: location.pathname });
  }, true);
  window.addEventListener('is-sent', function (e) {
    if (e.detail === 'contact') send('generate_lead', { form_page: location.pathname });
    if (e.detail === 'apply') send('job_application', { form_page: location.pathname });
  });
})();
