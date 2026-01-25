import { defaultCache } from "@serwist/next/worker";
import { installSerwist } from "@serwist/sw";
import { CacheFirst } from "workbox-strategies";

const customRuntimeCaching = [
    {
        matcher: ({ request, url }) => request.destination === 'image' && url.pathname.startsWith('/assets/'),
        handler: new CacheFirst({
            cacheName: 'icon-assets',
            plugins: [
                {
                    cacheWillUpdate: async ({ response }) => {
                        if (response && response.status === 200) {
                            return response;
                        }
                        return null;
                    },
                },
                {
                    cacheDidUpdate: async ({ cacheName }) => {
                    }
                }
            ],
        }),
    },
    ...defaultCache,
];

installSerwist({
    precacheEntries: self.__SW_MANIFEST,
    skipWaiting: true,
    clientsClaim: true,
    navigationPreload: true,
    runtimeCaching: customRuntimeCaching,
});

self.addEventListener('push', (event) => {
    let data;
    try {
        data = event.data.json();
    } catch (e) {
        data = { title: 'FreeNEU', body: event.data.text() };
    }

    const options = {
        body: data.body,
        icon: '/assets/blue_icon.png',
        badge: '/assets/blue_icon.png',
        vibrate: [100, 50, 100],
        data: {
            url: data.url || '/'
        }
    };

    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const url = event.notification.data?.url || '/';

    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
            for (let i = 0; i < windowClients.length; i++) {
                const client = windowClients[i];
                if (client.url === url && 'focus' in client) {
                    return client.focus();
                }
            }
            if (self.clients.openWindow) {
                return self.clients.openWindow(url);
            }
        })
    );
});