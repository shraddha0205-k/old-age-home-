// public/sw.js - Service Worker for persistent OS-level SOS notifications
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('message', (event) => {
  const data = event.data || {};

  if (data.type === 'TRIGGER_SOS_NOTIFICATION') {
    const alert = data.alert || {};
    const title = `SOS EMERGENCY: ${alert.residentName || 'Resident'}`;
    const options = {
      body: `${alert.type || 'Medical Emergency'} in ${alert.room || 'Campus'}. Immediate staff response required.`,
      icon: '/favicon.svg',
      badge: '/favicon.svg',
      tag: 'eldercare-sos-alert',
      renotify: true,
      requireInteraction: true,
      silent: false,
      vibrate: [500, 200, 500, 200, 500, 200, 500],
      data: { url: '/admin/dashboard?tab=emergency' },
      actions: [
        { action: 'open', title: 'Open Emergency Panel' },
        { action: 'dismiss', title: 'Acknowledge' },
      ],
    };

    event.waitUntil(self.registration.showNotification(title, options));
  }

  if (data.type === 'CLEAR_SOS_NOTIFICATION') {
    event.waitUntil(
      self.registration.getNotifications({ tag: 'eldercare-sos-alert' }).then((list) => {
        list.forEach((n) => n.close());
      })
    );
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action === 'dismiss') return;

  const targetUrl = event.notification.data?.url || '/admin/dashboard?tab=emergency';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
