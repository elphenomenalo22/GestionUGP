import { http } from '../api/httpClient'

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = window.atob(base64)
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)))
}

function sameKey(buffer, expected) {
  if (!buffer) return false
  const a = new Uint8Array(buffer)
  return a.length === expected.length && a.every((v, i) => v === expected[i])
}

export function pushSupported() {
  return Boolean(VAPID_PUBLIC_KEY) && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
}

/** « granted », « denied », « default » ou « unsupported ». */
export function pushPermission() {
  if (!pushSupported()) return 'unsupported'
  return Notification.permission
}

/**
 * Abonne ce navigateur aux notifications push et enregistre l'abonnement
 * côté serveur. Si un ancien abonnement a été créé avec une autre clé VAPID,
 * il est remplacé (sinon le serveur ne pourrait plus rien envoyer).
 */
export async function subscribeToPush() {
  const registration = await navigator.serviceWorker.ready
  const key = urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
  let subscription = await registration.pushManager.getSubscription()
  if (subscription && !sameKey(subscription.options?.applicationServerKey, key)) {
    await subscription.unsubscribe().catch(() => {})
    subscription = null
  }
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })
  }
  await http.post('/notifications/subscribe', { subscription: subscription.toJSON() })
  return subscription
}

/** Demande l'autorisation puis abonne. Renvoie la permission obtenue. */
export async function enablePush() {
  const permission = await Notification.requestPermission()
  if (permission === 'granted') await subscribeToPush()
  return permission
}

/**
 * À chaque ouverture de l'application : si l'autorisation est déjà accordée,
 * on ré-enregistre silencieusement l'abonnement (nouvel appareil, base
 * réinitialisée, abonnement expiré…).
 */
export async function syncPushSubscription() {
  if (pushPermission() !== 'granted') return false
  await subscribeToPush()
  return true
}

export function getPushStatus() {
  return http.get('/notifications/status')
}

export function sendTestPush() {
  return http.post('/notifications/test', {})
}
