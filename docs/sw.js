const prefix = '60seconds-' + self.registration.scope
const cacheName = prefix + '-1.2.0'
const files = [
  './',
  './index.html',
  './game.js',
  './icon.png',
  './manifest.webmanifest',
]
async function refresh() {
  const cache = await caches.open(cacheName)
  await cache.addAll(
    files.map(
      (path) =>
        new Request(new URL(path, self.registration.scope), {
          cache: 'no-store',
        }),
    ),
  )
}
self.oninstall = (e) => e.waitUntil(refresh().then(() => self.skipWaiting()))
self.onactivate = (e) =>
  e.waitUntil(
    (async () => {
      await self.clients.claim()
      await caches.delete(prefix + '-1.1.0')
    })(),
  )
self.onmessage = (e) => {
  if (e.data === 'refresh')
    e.waitUntil(
      refresh().then(
        () => e.ports[0].postMessage(true),
        () => e.ports[0].postMessage(false),
      ),
    )
}
self.onfetch = (e) => {
  if (e.request.method === 'GET')
    e.respondWith(
      caches
        .open(cacheName)
        .then(
          async (c) =>
            (await c.match(e.request, { ignoreSearch: true })) ||
            fetch(e.request),
        ),
    )
}
