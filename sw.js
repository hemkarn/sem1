// Keeps a copy of the page on the phone so it opens without internet.
const CACHE = 'llb-sem-1-93f48a939d';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-full-512.png'];
const usable = r => r.ok && !r.redirected;   // never store a sign-in or error page

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  for (const f of FILES) {
    const r = await fetch(f, { cache: 'reload' });
    if (!usable(r)) throw new Error('could not save ' + f);
    await c.put(f, r);
  }
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (/^(legal-language|llb-sem-1)-/.test(k) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.toLowerCase().endsWith('.pdf')) return;   // PDFs open as themselves
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const saved = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    return saved || fetch(e.request);
  })());
});
