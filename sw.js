/* 南陽國小平板測驗系統 Service Worker — Network-First（網路優先、離線退回快取） */
const CACHE_VERSION = 'nyes-exam-v1.0.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/engine.js',
  './manifest.json',
  './icons/icon.svg',
  './data/registry.js',
  './data/g3/chinese.js',
  './data/g3/math.js',
  './data/g3/science.js',
  './data/g3/social.js',
  './data/g3/english.js',
  './data/g4/chinese.js',
  './data/g4/math.js',
  './data/g4/science.js',
  './data/g4/social.js',
  './data/g4/english.js',
  './data/g5/chinese.js',
  './data/g5/math.js',
  './data/g5/science.js',
  './data/g5/social.js',
  './data/g5/english.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_VERSION)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-First：優先向網路抓取最新版並更新快取；離線或失敗時退回快取
  event.respondWith(
    fetch(req)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200 && networkRes.type === 'basic') {
          const clone = networkRes.clone();
          caches.open(CACHE_VERSION).then((cache) => {
            cache.put(req, clone).catch(() => {});
          });
        }
        return networkRes;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        if (cached) return cached;

        // 帶查詢參數的派卷網址（例如 ?g=3&s=math&lock=1）離線時退回 index.html
        if (req.mode === 'navigate') {
          const fallbackIndex = await caches.match('./index.html');
          if (fallbackIndex) return fallbackIndex;
          const fallbackRoot = await caches.match('./');
          if (fallbackRoot) return fallbackRoot;
        }

        return new Response('目前處於離線狀態，且此資源尚未快取。', {
          status: 503,
          statusText: 'Offline',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      })
  );
});
