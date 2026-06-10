/* BLOGHUB Service Worker — 手写极简版（Phase 0）
 *
 * 为什么手写：
 *   - vite-plugin-pwa 0.20.5 在 Node 18 + CJS workbox-build 下有 ESM 兼容问题
 *   - Phase 0 需求极简（只缓存壳与字体），手写更可控
 *
 * 升级路径（Phase 1+）：
 *   - 加入 navigation fallback（navigate 时回 /index.html）
 *   - 加入离线占位页
 *   - 加入 StaleWhileRevalidate
 */

const VERSION = 'v1'
const PRECACHE = `bloghub-precache-${VERSION}`
const RUNTIME = `bloghub-runtime-${VERSION}`

// 预缓存关键资源（应用壳）
// 注意：hash 文件名（assets/index-*.js）每次构建会变，无法静态列出。
// 这里只列固定资源，hash 资源用运行时 cache-first 处理。
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/pwa-192.png',
  '/icons/pwa-maskable-512.png',
  '/icons/favicon-64.png',
  '/icons/apple-touch-icon-180.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(PRECACHE).then((cache) =>
      cache.addAll(PRECACHE_URLS).catch((err) => {
        // 单个文件 404 不阻塞 install
        console.warn('[sw] precache partial fail:', err)
      }),
    ).then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== PRECACHE && k !== RUNTIME)
          .map((k) => caches.delete(k)),
      ),
    ).then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return

  const url = new URL(req.url)

  // Google Fonts 走 CacheFirst（1 年）
  if (/^https:\/\/fonts\.(?:gstatic|googleapis)\.com\//i.test(url.href)) {
    event.respondWith(cacheFirst(req, RUNTIME, 60 * 60 * 24 * 365))
    return
  }

  // 同源：预缓存命中即用
  if (url.origin === self.location.origin) {
    event.respondWith(cacheFirst(req, PRECACHE))
  }
})

async function cacheFirst(req, cacheName, maxAgeSeconds) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(req)
  if (cached) return cached
  try {
    const fresh = await fetch(req)
    if (fresh.ok) cache.put(req, fresh.clone())
    return fresh
  } catch (err) {
    if (cached) return cached
    throw err
  }
}
