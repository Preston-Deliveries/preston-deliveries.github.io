/* The Contract 1161 app, kept on the phone so it opens with poor or no signal. It looks after its own page and files only, never the old app at old/. Nobody's details are in here: they are read after sign in. */
const C = 'pds-app2-1', OWN = ['./', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'], B = new URL('./', self.location).pathname;
const KEEP = [/^https:\/\/www\.gstatic\.com\/firebasejs\//, /^https:\/\/cdnjs\.cloudflare\.com\//, /^https:\/\/cdn\.jsdelivr\.net\/npm\//, /^https:\/\/fonts\.(googleapis|gstatic)\.com\//];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => Promise.all(OWN.map((u) => c.add(new Request(u, { cache: 'no-cache' })).catch(() => {})))).then(() => self.skipWaiting())); });
/* tidy up: older copies of this app, and the page the old app saved for this address */
self.addEventListener('activate', (e) => { e.waitUntil((async () => { for (const k of await caches.keys()) { if (/^pds-(new|app2)-/.test(k) && k !== C) await caches.delete(k); else if (/^pds-app-/.test(k)) { try { await (await caches.open(k)).delete(new URL('app-page', self.location).href); } catch (x) {} } } await self.clients.claim(); })()); });
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return; const here = u.origin === location.origin, f = here && u.pathname.startsWith(B) ? u.pathname.slice(B.length) : null;
  if (r.mode === 'navigate') { if (f !== '' && f !== 'index.html') return; e.respondWith((async () => { const c = await caches.open(C); try { const n = await Promise.race([fetch(r, { cache: 'no-cache' }), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 6000))]); if (n.ok) c.put('./', n.clone()); return n; } catch (x) { return (await c.match('./')) || Response.error(); } })()); return; }
  if (here && (f === null || f.includes('/'))) return;
  const app = here && /^app-[\w-]+\.json$/.test(f);
  if (app || KEEP.some((k) => k.test(r.url)) || (here && !u.search && /^[\w.-]+\.(png|webmanifest)$/.test(f))) e.respondWith((async () => { const c = await caches.open(C), h = await c.match(r); if (h) return h; const n = await fetch(r); if (n.ok || n.type === 'opaque') { if (app) for (const k of await c.keys()) if (/\/app-[\w-]+\.json/.test(k.url) && k.url.split('app-')[1].split('-')[0] === r.url.split('app-')[1].split('-')[0]) await c.delete(k); c.put(r, n.clone()); } return n; })());
});
/* Phone notifications set up in the old app still show, and open the app when tapped */
self.addEventListener('push', (e) => { let j = {}; try { j = e.data ? e.data.json() : {}; } catch (x) { try { j = { data: { body: e.data.text() } }; } catch (y) {} } const d = j.data || j.notification || j;
  e.waitUntil(self.registration.showNotification(d.title || 'Preston Delivery Service', { body: d.body || '', icon: 'icon-192.png', badge: 'badge-pds.png', tag: d.kind ? 'pds-' + d.kind + '-' + Date.now() : undefined, data: {}, vibrate: [200, 100, 200] })); });
self.addEventListener('notificationclick', (e) => { e.notification.close(); const target = new URL('./', self.registration.scope).href;
  e.waitUntil((async () => { const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); for (const c of all) { if (c.url.startsWith(target) && 'focus' in c) return c.focus(); } if (self.clients.openWindow) return self.clients.openWindow(target); })()); });
