const kept = 'wnbase-offline-1'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  if (url.pathname.startsWith('/api/')) return
  const key = e.request.mode === 'navigate' ? '/' : url.pathname
  e.respondWith(
    (async () => {
      const box = await caches.open(kept)
      const old = await box.match(key)
      if (old && ((await box.match('/on')) || /^\/(clang|katex|monaco)\//.test(key))) return old
      try {
        return await fetch(e.request)
      } catch (err) {
        const copy = old || (await caches.match(key === '/' ? '/index.html' : key))
        if (copy) return copy
        throw err
      }
    })(),
  )
})
