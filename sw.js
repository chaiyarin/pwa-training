const CACHE_NAME = 'my-pwa-cache-v6';
const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/app.js',
    '/style.css',
    '/offline.html',
    '/manifest.json'
];

// 1. Install Event: เก็บไฟล์เข้า Cache
self.addEventListener('install', (event) => {
    console.log('[SW] Installing...');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[SW] Caching app shell');
                return cache.addAll(ASSETS_TO_CACHE);
            })
    );
});

// 2. Activate Event: เคลียร์ Cache เก่า (ถ้ามี)
self.addEventListener('activate', (event) => {
    console.log('[SW] Activating...');
    event.waitUntil(
        caches.keys().then((keyList) => {
            return Promise.all(keyList.map((key) => {
                if (key !== CACHE_NAME) {
                    console.log('[SW] Removing old cache', key);
                    return caches.delete(key);
                }
            }));
        })
    );
});

// 3. Fetch Event: ดักจับ Request และตอบกลับ
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request).then((cacheResponse) => {
            // 1. ถ้าเจอใน Cache (App Shell) ส่งกลับเลย
            if (cacheResponse) return cacheResponse;

            // 2. ถ้าไม่เจอ ลองหาจาก Network
            return fetch(event.request)
                .then((networkResponse) => {
                    // ถ้า Server ตอบกลับมาว่าหาหน้าเว็บไม่เจอ (404)
                    if (networkResponse.status === 404 && event.request.mode === 'navigate') {
                        return caches.match('/offline.html');
                    }
                    return networkResponse;
                })
                .catch(() => {
                    // 3. ถ้าเน็ตพังจริงๆ (Offline)
                    if (event.request.mode === 'navigate') {
                        return caches.match('/offline.html');
                    }
                });
        })
    );
});