// Bump this version whenever a cached asset changes.
const version = 'wnbase-public-flight-v4'
const assets = [
  '/index.html',
  '/app.js',
  '/flight.js',
  '/profile.js',
  '/problems.js',
  '/style.css',
  '/rating.json',
  '/practice.json',
  '/mark.svg',
]
const pages = [
  '/',
  ...Array.from({ length: 30 }, (_, i) => '/problem/' + String(i + 3).padStart(3, '0')),
  '/problem/000',
  '/problem/001',
  '/problem/002',
  '/problems',
  '/submit',
  '/submissions',
  '/status',
  '/profile',
  '/vscode',
]
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version)
      await cache.addAll(
        assets.map((path) => new Request(path, { cache: 'reload', credentials: 'omit' })),
      )
      await self.skipWaiting()
    })(),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith('wnbase-public-') && key !== version) await caches.delete(key)
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  const path =
    request.mode === 'navigate' && pages.includes(url.pathname) ? '/index.html' : url.pathname
  if (!assets.includes(path)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(version)
      return (await cache.match(path)) || fetch(request)
    })(),
  )
})
