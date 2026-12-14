import { precacheAndRoute, createHandlerBoundToURL } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { clientsClaim } from 'workbox-core'

precacheAndRoute(self.__WB_MANIFEST)

registerRoute(new NavigationRoute(createHandlerBoundToURL('/index.html'), {
  denylist: [/^\/api\//],
}))

self.skipWaiting()
clientsClaim()


// Notification reçue du serveur : affichée par le système d'exploitation,
// même si aucun onglet de l'application n'est ouvert.
self.addEventListener('push', (event) => {
  if (!event.data) return
  let data
  try {
    data = event.data.json()
  } catch {
    data = { title: 'G-UGP', body: event.data.text() }
  }
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(data.title, {
        body: data.body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-64x64.png',
        tag: data.tag,
        renotify: Boolean(data.tag),
        requireInteraction: Boolean(data.requireInteraction),
        vibrate: [180, 80, 180],
        timestamp: Date.now(),
        data: { url: data.url || '/' },
        actions: data.url ? [{ action: 'open', title: 'Ouvrir' }] : [],
      }),
      self.navigator.setAppBadge ? self.navigator.setAppBadge().catch(() => {}) : null,
    ])
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = new URL(event.notification.data?.url || '/', self.location.origin).href
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Réutilise un onglet déjà ouvert sur l'application, sinon en ouvre un.
      const client = clientList.find((c) => c.url.startsWith(self.location.origin))
      if (client) {
        return client.focus().then((c) => (c && 'navigate' in c ? c.navigate(url) : c))
      }
      return self.clients.openWindow ? self.clients.openWindow(url) : null
    })
  )
})

// Le navigateur peut renouveler l'abonnement : on prévient le serveur.
self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      clientList.forEach((c) => c.postMessage({ type: 'push-resubscribe' }))
    })
  )
})
