// Aptarnavimo scenarijus: visi programos failai įrašomi įdiegiant, vėliau imami iš atmintinės.
const TALPYKLA = 'avp-__VERSIJA__';
const FAILAI = __FAILAI__;
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(TALPYKLA).then((c) => c.addAll(FAILAI.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('message', (e) => { if (e.data === 'atnaujinti') self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('avp-') && n !== TALPYKLA).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(TALPYKLA).then(async (c) => {
    const rasta = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true, ignoreVary: true });
    return rasta || fetch(e.request);
  }));
});
