import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { BellRing, BellOff, CircleCheck, Send, TriangleAlert, LoaderCircle } from 'lucide-react'
import { pushPermission, enablePush, getPushStatus, sendTestPush, syncPushSubscription } from '../utils/pushSubscription'
import { ease } from './motionPresets'

const isIos = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent)

const dotByState = {
  granted: 'bg-ok',
  default: 'bg-jaune',
  denied: 'bg-rouge',
  unsupported: 'bg-rouge',
}

/**
 * État des alertes hors application (notifications push) pour le gestionnaire :
 * activation, aide si elles sont bloquées, et envoi d'une notification de test.
 */
export default function PushControl() {
  const [open, setOpen] = useState(false)
  const [permission, setPermission] = useState(pushPermission)
  const [server, setServer] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)
  const rootRef = useRef(null)

  async function refresh() {
    setPermission(pushPermission())
    try {
      setServer(await getPushStatus())
    } catch {
      setServer(null)
    }
  }

  useEffect(() => {
    const onChange = () => refresh()
    window.addEventListener('gugp-push-changed', onChange)
    return () => window.removeEventListener('gugp-push-changed', onChange)
  }, [])

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  function toggle() {
    if (!open) {
      setMessage(null)
      refresh()
    }
    setOpen((v) => !v)
  }

  async function activate() {
    setBusy(true)
    setMessage(null)
    try {
      const result = await enablePush()
      setPermission(result)
      if (result === 'granted') setMessage({ tone: 'ok', text: 'Alertes activées sur cet appareil.' })
      await refresh()
    } catch (err) {
      setMessage({ tone: 'danger', text: err.message || "L'activation a échoué." })
    } finally {
      setBusy(false)
    }
  }

  async function test() {
    setBusy(true)
    setMessage(null)
    try {
      await syncPushSubscription()
      const r = await sendTestPush()
      setMessage(
        r.sent > 0
          ? { tone: 'ok', text: `Notification envoyée sur ${r.sent} appareil${r.sent > 1 ? 's' : ''}. Elle doit apparaître dans quelques secondes.` }
          : { tone: 'danger', text: "Aucun appareil n'a pu être joint. Désactivez puis réactivez les notifications du site." }
      )
      await refresh()
    } catch (err) {
      setMessage({ tone: 'danger', text: err.message || "Le test n'a pas pu être envoyé." })
    } finally {
      setBusy(false)
    }
  }

  const Icon = permission === 'granted' ? BellRing : BellOff
  const label =
    permission === 'granted' ? 'Alertes activées' : permission === 'default' ? 'Alertes à activer' : 'Alertes bloquées'

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-label={`${label} : paramètres des notifications`}
        title={label}
        className={`relative flex h-10 items-center gap-2 rounded-md border px-2.5 text-sm font-semibold transition-colors ${
          permission === 'granted'
            ? 'border-line bg-surface text-muted hover:border-ink/30 hover:text-ink'
            : 'border-rouge/40 bg-danger-bg text-danger hover:border-rouge'
        }`}
      >
        <Icon size={17} aria-hidden="true" />
        <span className="hidden xl:inline">{permission === 'granted' ? 'Alertes' : 'Activer les alertes'}</span>
        <span className={`absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full ring-2 ring-paper ${dotByState[permission]}`} aria-hidden="true" />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            role="dialog"
            aria-label="Alertes de nouvelles demandes"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.22, ease: ease.out }}
            className="fixed inset-x-3 top-[4.25rem] z-[90] origin-top-right overflow-hidden rounded-lg border border-line bg-surface shadow-lift sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-[22rem]"
          >
            <div className="tg-rule h-[3px]" aria-hidden="true" />
            <div className="p-4">
              <p className="text-sm font-bold text-ink">Alertes de nouvelles demandes</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Chaque expression de besoin soumise vous est signalée immédiatement, même si l'application est fermée.
              </p>

              <ul className="mt-3 space-y-2 text-[0.8rem]">
                <li className="flex items-start gap-2">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dotByState[permission]}`} aria-hidden="true" />
                  <span className="text-ink">
                    {permission === 'granted' && 'Notifications autorisées sur cet appareil.'}
                    {permission === 'default' && "Notifications pas encore autorisées sur cet appareil."}
                    {permission === 'denied' && 'Notifications bloquées pour ce site dans le navigateur.'}
                    {permission === 'unsupported' &&
                      (isIos
                        ? "Sur iPhone/iPad, installez d'abord l'application : Partager → « Sur l'écran d'accueil », puis ouvrez-la depuis l'icône."
                        : 'Ce navigateur ne prend pas en charge les notifications.')}
                  </span>
                </li>
                {server ? (
                  <li className="flex items-start gap-2">
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${server.pushConfigured && server.subscriptions > 0 ? 'bg-ok' : 'bg-rouge'}`} aria-hidden="true" />
                    <span className="text-ink">
                      {!server.pushConfigured
                        ? "Serveur : clés de notification manquantes (à configurer sur Render)."
                        : `${server.subscriptions} appareil${server.subscriptions > 1 ? 's' : ''} enregistré${server.subscriptions > 1 ? 's' : ''} pour vous.`}
                    </span>
                  </li>
                ) : null}
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-ok" aria-hidden="true" />
                  <span className="text-ink">Un e-mail vous est aussi envoyé à chaque nouvelle demande.</span>
                </li>
              </ul>

              {permission === 'denied' ? (
                <p className="mt-3 border-l-[3px] border-jaune-2 bg-jaune-bg px-3 py-2 text-xs leading-relaxed text-ink">
                  Cliquez sur le cadenas à gauche de l'adresse du site → <strong>Notifications</strong> → <strong>Autoriser</strong>, puis rechargez la page.
                </p>
              ) : null}

              <AnimatePresence>
                {message ? (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    role="status"
                    className={`mt-3 flex items-start gap-1.5 overflow-hidden px-3 py-2 text-xs font-medium ${
                      message.tone === 'ok' ? 'bg-ok-bg text-ok' : 'bg-danger-bg text-danger'
                    }`}
                  >
                    {message.tone === 'ok' ? <CircleCheck size={14} className="mt-px shrink-0" /> : <TriangleAlert size={14} className="mt-px shrink-0" />}
                    {message.text}
                  </motion.p>
                ) : null}
              </AnimatePresence>

              <div className="mt-4 flex gap-2">
                {permission === 'default' ? (
                  <button
                    type="button"
                    onClick={activate}
                    disabled={busy}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-md bg-vert px-3 text-sm font-semibold text-white transition-colors hover:bg-vert-2 disabled:opacity-60"
                  >
                    {busy ? <LoaderCircle size={15} className="animate-spin" /> : <BellRing size={15} />} Activer les alertes
                  </button>
                ) : null}
                {permission === 'granted' ? (
                  <button
                    type="button"
                    onClick={test}
                    disabled={busy}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-md border border-line bg-surface px-3 text-sm font-semibold text-ink transition-colors hover:border-vert hover:text-vert disabled:opacity-60"
                  >
                    {busy ? <LoaderCircle size={15} className="animate-spin" /> : <Send size={15} />} Envoyer une notification de test
                  </button>
                ) : null}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
