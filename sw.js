const CACHE_NAME = 'my-pwa-cache-v1';
const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/app.js',
    'https://plus.unsplash.com/premium_photo-1738779001856-61660b4ebeec?q=80&w=987&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' // ลอง Cache รูปภายนอก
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
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                // ถ้ามีใน Cache ให้ส่งคืนเลย || ถ้าไม่มี ให้ไปดึงจาก Network
                return response || fetch(event.request);
            })
    );
});