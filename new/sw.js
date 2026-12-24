/* The new 1161 app, kept on the phone so it opens with poor or no signal. Only looks after /new/. Nobody's details are in here: they are read after sign in. */
const C = 'pds-new-1', OWN = ['./', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];
const KEEP = [/^https:\/\/www\.gstatic\.com\/firebasejs\//, /^https:\/\/cdnjs\.cloudflare\.com\//, /^https:\/\/cdn\.jsdelivr\.net\/npm\//, /^https:\/\/fonts\.(googleapis|gstatic)\.com\//];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => Promise.all(OWN.map((u) => c.add(new Request(u, { cache: 'no-cache' })).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('pds-new-') && k !== C) await caches.delete(k); await self.clients.claim(); })()); });
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return; const here = u.origin === location.origin;
  if (r.mode === 'navigate' && here) { e.respondWith((async () => { const c = await caches.open(C); try { const n = await Promise.race([fetch(r, { cache: 'no-cache' }), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 6000))]); if (n.ok) c.put('./', n.clone()); return n; } catch (x) { return (await c.match('./')) || Response.error(); } })()); return; }
  const app = here && /\/new\/app-[\w-]+\.json$/.test(u.pathname);
  if (app || KEEP.some((k) => k.test(r.url)) || (here && /\/new\/[\w.-]+\.(png|webmanifest)$/.test(u.pathname))) e.respondWith((async () => { const c = await caches.open(C), h = await c.match(r); if (h) return h; const n = await fetch(r); if (n.ok || n.type === 'opaque') { if (app) for (const k of await c.keys()) if (/\/app-[\w-]+\.json/.test(k.url) && k.url.split('app-')[1].split('-')[0] === r.url.split('app-')[1].split('-')[0]) await c.delete(k); c.put(r, n.clone()); } return n; })());
});
