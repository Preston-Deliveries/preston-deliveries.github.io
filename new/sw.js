/* The app moved to the main address. This takes the test copy's saved files off the phone and steps aside. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => { try { await self.registration.unregister(); } catch (x) {} try { const cs = await self.clients.matchAll({ type: 'window' }); cs.forEach((c) => { try { c.navigate(c.url); } catch (x) {} }); } catch (x) {} })()));
