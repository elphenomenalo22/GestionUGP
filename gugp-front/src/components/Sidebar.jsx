import { NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { LogOut, KeyRound, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Logo from './Logo'
import { initials } from '../utils/format'
import { ease, spring } from './motionPresets'

function NavItem({ to, label, icon: Icon, badge, end, onNavigate, index }) {
  return (
    <motion.li
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: ease.out, delay: 0.1 + index * 0.05 }}
    >
      <NavLink
        to={to}
        end={end}
        onClick={onNavigate}
        className={({ isActive }) =>
          `group relative flex items-center justify-between rounded-md px-3 py-2.5 text-[0.9rem] font-medium transition-colors duration-200 ${
            isActive ? 'text-white' : 'text-white/60 hover:text-white'
          }`
        }
      >
        {({ isActive }) => (
          <>
            {isActive ? (
              <motion.span
                layoutId="nav-active"
                aria-hidden="true"
                className="absolute inset-0 rounded-md bg-white/[0.08]"
                transition={spring.snappy}
              >
                <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r bg-jaune" />
              </motion.span>
            ) : (
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-md transition-colors duration-200 group-hover:bg-white/[0.04]"
              />
            )}
            <span className="relative flex items-center gap-3">
              <Icon
                size={18}
                strokeWidth={isActive ? 2.25 : 1.75}
                className={`transition-[transform,color] duration-300 ease-[var(--ease-spring)] group-hover:scale-110 ${isActive ? 'text-jaune' : ''}`}
                aria-hidden="true"
              />
              {label}
            </span>
            <AnimatePresence>
              {badge ? (
                <motion.span
                  key={badge}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={spring.bouncy}
                  className="relative min-w-5 rounded-sm bg-jaune px-1.5 py-0.5 text-center text-[0.7rem] font-bold leading-none text-ink tabular"
                >
                  {badge}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </>
        )}
      </NavLink>
    </motion.li>
  )
}

export default function Sidebar({ items, roleLabel, isOpen, onClose }) {
  const { currentUser, logout } = useAuth()

  return (
    <>
      <AnimatePresence>
        {isOpen ? (
          <motion.div
            className="fixed inset-0 z-[45] bg-ink-2/55 lg:hidden"
            onClick={onClose}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        ) : null}
      </AnimatePresence>

      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-[16.5rem] shrink-0 flex-col overflow-hidden bg-vert-3 text-white transition-transform duration-500 ease-[var(--ease-out-soft)] lg:relative lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div aria-hidden="true" className="tg-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_40%)]" />

        <div className="relative flex items-center justify-between gap-2.5 px-5 pb-7 pt-6">
          <div className="flex items-center gap-3">
            <Logo size={36} />
            <div>
              <p className="text-[1rem] font-bold leading-none tracking-tight">G-UGP</p>
              <p className="mt-1.5 text-[0.66rem] font-semibold uppercase leading-none tracking-[0.14em] text-white/55">{roleLabel}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded text-white/60 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Fermer le menu"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <p className="relative px-6 pb-2 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-white/35">Navigation</p>
        <nav className="scroll-thin relative flex-1 overflow-y-auto px-3" aria-label="Navigation principale">
          <ul className="space-y-0.5">
            {items.map((item, index) => (
              <NavItem key={item.to} {...item} index={index} onNavigate={onClose} />
            ))}
          </ul>
        </nav>

        <div className="relative border-t border-white/10 p-3">
          {currentUser ? (
            <div className="flex items-center gap-2.5 p-1.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-jaune text-xs font-bold text-ink">
                {initials(currentUser.nom)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{currentUser.nom}</p>
                <p className="truncate text-xs text-white/50">{currentUser.poste}</p>
              </div>
              <NavLink
                to="/mot-de-passe"
                onClick={onClose}
                title="Changer le mot de passe"
                aria-label="Changer le mot de passe"
                className="flex h-8 w-8 items-center justify-center rounded text-white/55 transition-colors hover:bg-white/10 hover:text-white"
              >
                <KeyRound size={15} aria-hidden="true" />
              </NavLink>
              <button
                onClick={() => {
                  logout()
                  onClose()
                }}
                title="Se déconnecter"
                aria-label="Se déconnecter"
                className="flex h-8 w-8 items-center justify-center rounded text-white/55 transition-colors hover:bg-rouge hover:text-white"
              >
                <LogOut size={15} aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>
      </aside>
    </>
  )
}
