import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { BellRing, Menu, ClipboardList } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { initials } from '../utils/format'
import { spring } from './motionPresets'

function greeting() {
  const h = new Date().getHours()
  if (h < 5 || h >= 18) return 'Bonsoir'
  return 'Bonjour'
}

/** Compteur dont le chiffre glisse verticalement quand il change. */
function RollingCount({ value }) {
  return (
    <span className="relative inline-flex h-5 min-w-[1ch] overflow-hidden tabular">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: '100%' }}
          animate={{ y: '0%' }}
          exit={{ y: '-100%' }}
          transition={spring.snappy}
          className="block leading-5"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export default function Topbar({ title, alertHref, alertCount, pendingHref, pendingCount, actions, onMenu }) {
  const { currentUser } = useAuth()
  const prenom = currentUser?.nom?.split(' ')[0]
  const todayRaw = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const today = todayRaw.charAt(0).toUpperCase() + todayRaw.slice(1)

  return (
    <header className="no-print glass sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line px-4 sm:px-6 lg:px-10">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onMenu}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-ink transition-transform active:scale-95 lg:hidden"
          aria-label="Ouvrir le menu"
        >
          <Menu size={19} aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <p className="truncate text-[0.9rem] font-semibold text-ink">
            {greeting()}
            {prenom ? `, ${prenom}` : ''}
          </p>
          <p className="truncate text-xs text-muted">
            <span className="hidden sm:inline">{title} · </span>
            {today}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {actions}
        {pendingHref ? (
          <Link
            to={pendingHref}
            className={`group relative flex h-10 items-center gap-2 rounded-md border px-3 text-sm font-semibold transition-colors ${
              pendingCount
                ? 'border-jaune-2 bg-jaune text-ink hover:bg-jaune-2'
                : 'border-line bg-surface text-muted hover:border-ink/30 hover:text-ink'
            }`}
            title="Demandes en attente"
            aria-label={pendingCount ? `${pendingCount} demande${pendingCount > 1 ? 's' : ''} en attente` : 'Aucune demande en attente'}
          >
            <span className="relative flex">
              {pendingCount ? <span className="absolute -right-0.5 -top-0.5 h-2 w-2 animate-ping rounded-full bg-rouge" aria-hidden="true" /> : null}
              {pendingCount ? <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-rouge" aria-hidden="true" /> : null}
              <ClipboardList size={17} aria-hidden="true" />
            </span>
            <RollingCount value={pendingCount || 0} />
            <span className="hidden md:inline">en attente</span>
          </Link>
        ) : null}
        {alertHref ? (
          <Link
            to={alertHref}
            className="group relative flex h-10 w-10 items-center justify-center rounded-md border border-line bg-surface text-muted transition-colors hover:border-ink/30 hover:text-ink"
            title="Alertes stock"
            aria-label={alertCount ? `Alertes stock : ${alertCount}` : 'Alertes stock'}
          >
            <BellRing size={18} className="origin-top transition-transform duration-300 group-hover:rotate-[14deg]" aria-hidden="true" />
            <AnimatePresence>
              {alertCount ? (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={spring.bouncy}
                  className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-sm bg-rouge px-1 text-[0.65rem] font-bold text-white ring-2 ring-paper"
                >
                  {alertCount}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </Link>
        ) : null}
        {currentUser ? (
          <div
            className="hidden h-10 w-10 items-center justify-center rounded-md bg-vert-3 text-xs font-bold text-jaune sm:flex"
            title={currentUser.nom}
            aria-hidden="true"
          >
            {initials(currentUser.nom)}
          </div>
        ) : null}
      </div>
    </header>
  )
}
