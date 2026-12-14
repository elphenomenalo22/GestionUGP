import { useEffect, useId, useRef, useSyncExternalStore } from 'react'
import { AnimatePresence, motion, useDragControls } from 'motion/react'
import { X } from 'lucide-react'
import { ease } from './motionPresets'

const mobileQuery = '(max-width: 639px)'
function subscribe(cb) {
  const mq = window.matchMedia(mobileQuery)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const getIsMobile = () => window.matchMedia(mobileQuery).matches

export default function Modal({ open, onClose, title, children, width = 'max-w-md' }) {
  const titleId = useId()
  const panelRef = useRef(null)
  const onCloseRef = useRef(onClose)
  const isMobile = useSyncExternalStore(subscribe, getIsMobile, () => false)
  const dragControls = useDragControls()
  const startDrag = (e) => {
    if (isMobile) dragControls.start(e)
  }

  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement
    const onKey = (e) => {
      if (e.key === 'Escape') onCloseRef.current()
    }
    window.addEventListener('keydown', onKey)
    // Place le focus dans la fenêtre si aucun champ n'a pris l'autofocus.
    const t = setTimeout(() => {
      if (panelRef.current && !panelRef.current.contains(document.activeElement)) {
        panelRef.current.focus()
      }
    }, 0)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', onKey)
      if (previous && typeof previous.focus === 'function') previous.focus()
    }
  }, [open])

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:px-4">
          <motion.button
            aria-label="Fermer"
            tabIndex={-1}
            className="absolute inset-0 cursor-default bg-ink-2/50"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className={`relative max-h-[90dvh] w-full ${width} overflow-y-auto rounded-t-xl border-t-4 border-vert bg-surface shadow-lift outline-none sm:rounded-lg`}
            initial={isMobile ? { y: '100%' } : { opacity: 0, y: 18, scale: 0.97 }}
            animate={isMobile ? { y: 0 } : { opacity: 1, y: 0, scale: 1 }}
            exit={isMobile ? { y: '100%' } : { opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: isMobile ? 0.45 : 0.35, ease: ease.out }}
            drag={isMobile ? 'y' : false}
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 600) onClose()
            }}
          >
            {isMobile ? (
              <div className="flex touch-none justify-center pt-2" aria-hidden="true" onPointerDown={startDrag}>
                <span className="h-1 w-10 rounded-full bg-paper-2" />
              </div>
            ) : null}
            <div
              className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface px-5 py-4 max-sm:touch-none"
              onPointerDown={startDrag}
            >
              <h2 id={titleId} className="font-display text-[1.25rem] font-semibold tracking-[-0.01em] text-ink">
                {title}
              </h2>
              <button
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded text-muted transition-[color,background-color,transform] duration-300 hover:rotate-90 hover:bg-paper-2 hover:text-ink"
                aria-label="Fermer la fenêtre"
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>
            <div className="px-5 py-5">{children}</div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  )
}
