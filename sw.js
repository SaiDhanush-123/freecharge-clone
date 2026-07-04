// FreeCharge PWA Service Worker
// Cache name — bump version to force refresh on update
const CACHE_NAME = 'freecharge-v1';

// All assets to pre-cache on install
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './logo1.png',
  './logo2.png',
  './logo3.png',
  './logo_cropped.png',
  './lite_logo_cropped.png',
  './bbps_logo.png',
  './img_lite_circle.png',
  './img_lite_logo_crop.png',
  './img_lite_row.png',
  './img_mt_section.png',
  './img_powered_by_upi.png',
  './mt_icon1.png',
  './mt_icon2.png',
  './mt_icon3.png',
  './mt_icon4.png',
  './mt_icon5.png',
  './mt_icon_box1.png',
  './mt_icon_box2.png',
  './mt_icon_box3.png',
  './mt_icon_box4.png',
  './mt_icon_box_clean1.png',
  './mt_icon_box_clean2.png',
  './mt_icon_box_clean3.png',
  './mt_icon_box_clean4.png',
  './my_bills_header.png',
  './my_bills_header_clean.png',
  './powered_by_upi_clean.png',
  './recharge_row_raw.jpg',
  './upi_lite_clean.png',
  './upi_lite_clean_square.png',
  './upi_logo1.png',
  './upi_logo_clean.png',
  './upi_logo_triangles.png',
  './upi_logo_triangles_large.png',
  './upi_logo_triangles_small.png',
];

// Install: pre-cache all assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Pre-caching assets...');
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

// Activate: clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Fetch: cache-first strategy (works offline)
self.addEventListener('fetch', (event) => {
  // Only handle GET requests
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      // Not in cache — fetch from network and cache it
      return fetch(event.request).then((response) => {
        if (!response || response.status !== 200 || response.type === 'opaque') {
          return response;
        }
        const responseClone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
        return response;
      }).catch(() => {
        // Offline fallback for HTML pages
        if (event.request.headers.get('accept').includes('text/html')) {
          return caches.match('./index.html');
        }
      });
    })
  );
});
