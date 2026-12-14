import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import { ease } from './motionPresets'

export default function AppShell({ items, roleLabel, alertHref, alertCount, pendingHref, pendingCount, before, actions }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="flex h-dvh">
      {before}
      <Sidebar items={items} roleLabel={roleLabel} isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="scroll-thin relative flex min-w-0 flex-1 flex-col overflow-y-auto">
        {/* Filet tricolore balayant l'écran à chaque changement de page */}
        <motion.div
          key={`rule-${location.pathname}`}
          aria-hidden="true"
          className="tg-rule no-print fixed left-0 right-0 top-0 z-[70] h-[3px] origin-left lg:left-[16.5rem]"
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 1, opacity: [1, 1, 0] }}
          transition={{ scaleX: { duration: 0.7, ease: ease.inOut }, opacity: { duration: 1.1, times: [0, 0.7, 1] } }}
        />
        <Topbar
          title={roleLabel}
          alertHref={alertHref}
          alertCount={alertCount}
          pendingHref={pendingHref}
          pendingCount={pendingCount}
          actions={actions}
          onMenu={() => setMenuOpen(true)}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
          <motion.div
            key={location.pathname}
            className="mx-auto w-full max-w-[1400px]"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: ease.out }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  )
}
