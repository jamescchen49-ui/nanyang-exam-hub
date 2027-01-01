/* 南陽國小平板測驗系統 Service Worker — Network-First（網路優先、離線退回快取） */
const CACHE_VERSION = 'nyes-exam-v4.0.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/generator.js',
  './js/gen_math.js',
  './js/gen_chinese.js',
  './js/gen_science.js',
  './js/gen_social.js',
  './js/gen_english.js',
  './js/engine.js',
  './manifest.json',
  './icons/icon.svg',
  './data/registry.js',
  './data/curriculum_map.js',
  './data/g5/s1/chinese_nanyi.js',
  './data/g5/s1/math_kangxuan.js',
  './data/g5/s1/math_hanlin.js',
  './data/g5/s1/science_kangxuan.js',
  './data/g5/s1/social_kangxuan.js',
  './data/g5/s1/english_kangxuan.js',
  './data/g3/s1/chinese_kangxuan.js',
  './data/g3/s1/math_hanlin.js'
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

  // Network-First：優先向網路抓取最新版並寫回快取；離線時退回本地快取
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

        // 帶查詢參數的派卷網址（例如 ?g=5&sem=1&s=chinese&v=nanyi&lock=1）離線時退回 index.html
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
