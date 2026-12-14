import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { spring } from './motionPresets'
import { ClipboardList, PackageX, X, BellRing, Ban } from 'lucide-react'
import { getToken } from '../api/httpClient'
import { useAppData } from '../context/AppDataContext'
import { playNotificationSound } from '../utils/notificationSound'
import { pushPermission, enablePush as requestPush, syncPushSubscription, subscribeToPush } from '../utils/pushSubscription'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4010/api'
const AUTO_DISMISS_MS = 15000
// Vérification de secours : si le flux temps réel est coupé (mise en veille
// du serveur, réseau mobile…), les nouvelles demandes arrivent quand même.
const POLL_MS = 45000
const PROMPT_SNOOZE_KEY = 'gugp_push_prompt_snooze'
const BASE_TITLE = 'G-UGP - Gestion des stocks et expressions de besoins'

/**
 * Prévient le gestionnaire, sans action du demandeur, qu'une expression de
 * besoin attend sa décision :
 *  - alerte visuelle et sonore dans l'application ;
 *  - mise à jour automatique des listes et des compteurs ;
 *  - nombre de demandes en attente dans le titre de l'onglet et sur l'icône
 *    de l'application installée ;
 *  - notification navigateur (push), même application fermée, si acceptée.
 * Un e-mail est en plus envoyé par l'API à chaque nouvelle demande.
 */
export default function NotificationCenter() {
  const { demandes, loaded, findUser, refreshDemandes, refreshArticles } = useAppData()
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)
  const seenPending = useRef(null)
  const refreshRef = useRef({ refreshDemandes, refreshArticles })
  const [showPrompt, setShowPrompt] = useState(() => {
    try {
      const snoozed = Number(localStorage.getItem(PROMPT_SNOOZE_KEY) || 0)
      return pushPermission() === 'default' && Date.now() > snoozed
    } catch {
      return false
    }
  })

  // Autorisation déjà accordée : on ré-enregistre l'abonnement à chaque
  // ouverture, pour que les alertes hors application ne se perdent jamais.
  useEffect(() => {
    syncPushSubscription().catch((err) => console.error('Synchronisation des notifications impossible :', err))
    const onMessage = (e) => {
      if (e.data?.type === 'push-resubscribe') subscribeToPush().catch(() => {})
    }
    navigator.serviceWorker?.addEventListener('message', onMessage)
    return () => navigator.serviceWorker?.removeEventListener('message', onMessage)
  }, [])

  useEffect(() => {
    refreshRef.current = { refreshDemandes, refreshArticles }
  })

  function pushToast(toast) {
    const id = nextId.current++
    setToasts((prev) => [...prev.slice(-3), { id, ...toast }])
    playNotificationSound()
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), AUTO_DISMISS_MS)
  }

  function dismiss(id) {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  async function enablePush() {
    setShowPrompt(false)
    try {
      await requestPush()
      window.dispatchEvent(new Event('gugp-push-changed'))
    } catch (err) {
      console.error('Abonnement aux notifications push impossible :', err)
    }
  }

  function dismissPrompt() {
    try {
      // L'invite reviendra dans 24 h : sans notifications, le gestionnaire
      // ne serait prévenu que s'il a l'application ouverte (ou par e-mail).
      localStorage.setItem(PROMPT_SNOOZE_KEY, String(Date.now() + 24 * 3600 * 1000))
    } catch {
      /* stockage indisponible : on masque simplement l'invite */
    }
    setShowPrompt(false)
  }

  // Les nouvelles demandes sont détectées à partir des données elles-mêmes :
  // qu'elles arrivent par le flux temps réel ou par la vérification
  // périodique, chaque demande ne déclenche qu'une seule alerte.
  const pending = demandes.filter((d) => d.statut === 'en_attente')
  useEffect(() => {
    if (!loaded) return
    const ids = pending.map((d) => d.id)
    if (seenPending.current === null) {
      seenPending.current = new Set(ids)
      return
    }
    const nouvelles = pending.filter((d) => !seenPending.current.has(d.id))
    ids.forEach((id) => seenPending.current.add(id))
    nouvelles.forEach((d) => {
      const demandeur = findUser(d.demandeurId)
      pushToast({
        icon: ClipboardList,
        title: 'Nouvelle expression de besoin',
        body: [demandeur?.nom, d.numero, d.programmeNom].filter(Boolean).join(' · '),
        href: `/gestion/demandes/${d.id}`,
        action: 'Traiter',
      })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demandes, loaded])

  // Compteur dans le titre de l'onglet et sur l'icône de l'application installée.
  const pendingCount = pending.length
  useEffect(() => {
    document.title = pendingCount > 0 ? `(${pendingCount}) ${BASE_TITLE}` : BASE_TITLE
    try {
      if (pendingCount > 0) navigator.setAppBadge?.(pendingCount)?.catch?.(() => {})
      else navigator.clearAppBadge?.()?.catch?.(() => {})
    } catch {
      /* API de badge non prise en charge */
    }
  }, [pendingCount])

  useEffect(
    () => () => {
      document.title = BASE_TITLE
      try {
        navigator.clearAppBadge?.()?.catch?.(() => {})
      } catch {
        /* rien */
      }
    },
    []
  )

  // Flux temps réel (SSE) : dès qu'une demande est créée, on recharge la liste.
  useEffect(() => {
    const token = getToken()
    if (!token) return

    const source = new EventSource(`${BASE_URL}/notifications/stream?token=${encodeURIComponent(token)}`)
    source.onmessage = (e) => {
      let event
      try {
        event = JSON.parse(e.data)
      } catch {
        return
      }
      if (event.type === 'demande.created') {
        refreshRef.current.refreshDemandes().catch(() => {})
      } else if (event.type === 'demande.cancelled') {
        refreshRef.current.refreshDemandes().catch(() => {})
        pushToast({
          icon: Ban,
          tone: 'danger',
          title: 'Demande annulée',
          body: [event.demandeurNom, event.numero].filter(Boolean).join(' · '),
          href: `/gestion/demandes/${event.demandeId}`,
          action: 'Voir',
        })
      } else if (event.type === 'stock.depleted') {
        refreshRef.current.refreshArticles().catch(() => {})
        pushToast({
          icon: PackageX,
          tone: 'danger',
          title: 'Rupture de stock',
          body: `${event.designation} n'a plus de stock disponible.`,
          href: '/gestion/alertes',
          action: 'Voir',
        })
      }
    }
    return () => source.close()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Vérification périodique + au retour sur l'onglet.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') refreshRef.current.refreshDemandes().catch(() => {})
    }
    const timer = setInterval(refresh, POLL_MS)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('online', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('online', refresh)
    }
  }, [])

  return (
    <div
      className="no-print pointer-events-none fixed inset-x-0 top-[4.5rem] z-[100] flex flex-col items-center gap-2.5 px-3 sm:inset-x-auto sm:right-4 sm:items-end"
      aria-live="polite"
    >
      <AnimatePresence>
      {showPrompt ? (
        <motion.div
          key="prompt"
          layout
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 40 }}
          transition={spring.soft}
          className="pointer-events-auto flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-lg border border-line border-l-[3px] border-l-vert bg-surface px-4 py-3.5 shadow-lift"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-vert-bg text-vert">
            <BellRing size={17} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">Activez les alertes de nouvelles demandes</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Sans cela, vous n'êtes prévenu que lorsque l'application est ouverte. Avec, une notification s'affiche sur votre ordinateur ou téléphone même application fermée.
            </p>
            <div className="mt-2.5 flex gap-2">
              <button onClick={enablePush} className="rounded-md bg-vert px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-vert-2">
                Activer
              </button>
              <button onClick={dismissPrompt} className="rounded-md px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:bg-paper-2 hover:text-ink">
                Plus tard
              </button>
            </div>
          </div>
        </motion.div>
      ) : null}

      {toasts.map(({ id, icon: Icon, tone, title, body, href, action }) => (
        <motion.div
          key={id}
          layout
          role="status"
          initial={{ opacity: 0, x: 60, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 60, transition: { duration: 0.25 } }}
          transition={spring.soft}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={{ left: 0.1, right: 0.8 }}
          onDragEnd={(_, info) => {
            if (info.offset.x > 90) dismiss(id)
          }}
          className="pointer-events-auto relative flex w-full max-w-sm cursor-grab items-start gap-3 overflow-hidden rounded-lg bg-vert-3 px-4 pb-4 pt-3.5 text-white shadow-lift active:cursor-grabbing"
        >
          <div className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${tone === 'danger' ? 'bg-rouge' : 'bg-jaune'}`}>
            <span className={`absolute inset-0 animate-ping rounded-md ${tone === 'danger' ? 'bg-rouge/50' : 'bg-jaune/50'}`} aria-hidden="true" />
            <Icon size={18} className={`relative ${tone === 'danger' ? 'text-white' : 'text-ink'}`} aria-hidden="true" />
          </div>
          <div className="relative min-w-0 flex-1">
            <p className="text-sm font-semibold text-white">{title}</p>
            <p className="mt-0.5 truncate text-xs text-white/70">{body}</p>
            <Link
              to={href}
              onClick={() => dismiss(id)}
              className="mt-2.5 inline-flex items-center rounded-sm bg-jaune px-3 py-1 text-xs font-bold text-ink transition-colors hover:bg-jaune-2"
            >
              {action}
            </Link>
          </div>
          <button
            onClick={() => dismiss(id)}
            className="relative flex h-7 w-7 items-center justify-center rounded text-white/50 hover:bg-white/10 hover:text-white"
            aria-label="Fermer la notification"
          >
            <X size={14} aria-hidden="true" />
          </button>
          {/* Compte à rebours avant fermeture automatique */}
          <motion.span
            aria-hidden="true"
            className="tg-rule absolute inset-x-0 bottom-0 h-[3px] origin-left"
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: AUTO_DISMISS_MS / 1000, ease: 'linear' }}
          />
        </motion.div>
      ))}
      </AnimatePresence>
    </div>
  )
}
