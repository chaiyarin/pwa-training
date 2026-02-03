const CACHE_NAME = 'my-pwa-cache-v1';
const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/app.js',
    '/style.css'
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
    // console.log('[SW] Fetching', event.request.url);
    
    // Cache-First Strategy for API calls
    if (event.request.url.includes('/api/')) {
        event.respondWith(
            caches.match(event.request)
                .then((cachedResponse) => {
                    if (cachedResponse) {
                        console.log('[SW] Returning cached API response:', event.request.url);
                        return cachedResponse;
                    }
                    
                    // If not in cache, fetch from network and cache it
                    return fetch(event.request)
                        .then((networkResponse) => {
                            // Clone the response because it can only be used once
                            const responseToCache = networkResponse.clone();
                            
                            caches.open(CACHE_NAME)
                                .then((cache) => {
                                    cache.put(event.request, responseToCache);
                                    console.log('[SW] Cached new API response:', event.request.url);
                                });
                            
                            return networkResponse;
                        })
                        .catch((error) => {
                            console.log('[SW] Fetch failed for:', event.request.url, error);
                            throw error;
                        });
                })
        );
    } else {
        // For non-API requests, use cache-first strategy
        event.respondWith(
            caches.match(event.request)
                .then((response) => {
                    // ถ้ามีใน Cache ให้ส่งคืนเลย || ถ้าไม่มี ให้ไปดึงจาก Network
                    return response || fetch(event.request);
                })
        );
    }
});