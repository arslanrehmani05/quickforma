/* QuickForma service worker.
 * Goals: make the site installable, make every page you have already opened work offline (the tools run in your browser, so they keep working),
 * and never serve stale pages while online.
 *  - Pages (navigations): network first (4 s), the last good copy as fallback, then /offline.
 *  - /_astro/* (content-hashed JavaScript and CSS): cache first, they never change.
 *  - Same-origin images and fonts, and the Google Fonts files: stale-while-revalidate.
 *  - Never touched: non-GET requests, the Studio (/studio), Sanity, analytics, and anything cross-origin except Google Fonts.
 * Bump VERSION to drop every old cache on the next visit.
 */
const VERSION = 'v3';
const PAGES = `qf-pages-${VERSION}`;
const ASSETS = `qf-assets-${VERSION}`;
const MAX_PAGES = 120;
const MAX_ASSETS = 200;
const PRECACHE = ['/offline', '/branding/icon-192.png', '/branding/icon-512.png', '/favicon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(PAGES).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => ![PAGES, ASSETS].includes(n)).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

const trim = async (name, max) => {
  const cache = await caches.open(name); const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
};
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!sameOrigin && !fonts) return; // analytics, Sanity, everything else: straight to the network
  if (sameOrigin && (url.pathname.startsWith('/studio') || url.pathname.startsWith('/api/'))) return; // the CMS is never cached

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const res = await withTimeout(fetch(req), 4000);
        if (res.ok && res.type === 'basic') { const copy = res.clone(); event.waitUntil(caches.open(PAGES).then((c) => c.put(req, copy)).then(() => trim(PAGES, MAX_PAGES))); }
        return res;
      } catch {
        return (await caches.match(req)) || (await caches.match('/offline')) || Response.error();
      }
    })());
    return;
  }

  if (sameOrigin && url.pathname.startsWith('/_astro/')) {
    event.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); event.waitUntil(caches.open(ASSETS).then((c) => c.put(req, copy)).then(() => trim(ASSETS, MAX_ASSETS))); } return res; })));
    return;
  }

  if (fonts || /\.(?:png|jpe?g|webp|avif|svg|ico|woff2?)$/i.test(url.pathname)) {
    event.respondWith(caches.open(ASSETS).then(async (cache) => {
      const hit = await cache.match(req);
      const net = fetch(req).then((res) => { if (res.ok || res.type === 'opaque') cache.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
  }
});
