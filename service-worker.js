const CACHE_NAME = 'ana-beauty-v1';
let pendingNotifications = 0;
let dailyNotifications = 0;
const MAX_NOTIFICATIONS_PER_DAY = 50;
const FILES_TO_CACHE = [
    './',
    'index.html',
    'styles.css',
    'app.js',
    'manifest.json',
    'icon-192.png',
    'icon-512.png'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(FILES_TO_CACHE))
    );
});

self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                if (response) return response;
                return fetch(event.request).catch(() => {
                    return caches.match('./index.html');
                });
            })
    );
});

// Notificações push com throttle
self.addEventListener('push', (event) => {
    // Adiciona 200ms de delay entre notificações
    setTimeout(() => {
        const data = event.data.json();
        self.registration.showNotification(data.title, {
            body: data.body,
            icon: 'icon-192.png',
            badge: 'icon-192.png',
            vibrate: [200, 100, 200],
            tag: data.tag,
            data: {
                url: data.url || './index.html'
            }
        });
    }, 200);
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then(windowClients => {
            for (const client of windowClients) {
                if (client.url.includes('index.html') || client.url.endsWith('/')) {
                    return client.focus();
                }
            }
            return clients.openWindow('./index.html');
        })
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});