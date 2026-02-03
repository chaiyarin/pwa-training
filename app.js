// ตรวจสอบว่า Browser รองรับ Service Worker ไหม
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW Registered successfully:', registration.scope);
            })
            .catch(error => {
                console.log('SW Registration failed:', error);
            });
    });
}