import { motion } from 'motion/react'
import Logo from './Logo'
import { MaskLines } from './motion'
import { ease } from './motionPresets'
import { orgInfo } from '../data/orgInfo'

const STAR_BIG =
  'M100.0 10.0L121.6 76.3L191.3 76.3L134.9 117.3L156.4 183.7L100.0 142.7L43.6 183.7L65.1 117.3L8.7 76.3L78.4 76.3Z'

/** Drapeau stylisé qui se compose bande par bande. */
function FlagStrip() {
  return (
    <div aria-hidden="true" className="relative h-[30px] w-full overflow-hidden lg:h-[60px]">
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.div
          key={i}
          className={`absolute inset-x-0 h-1/5 origin-left ${i % 2 ? 'bg-jaune' : 'bg-vert'}`}
          style={{ top: `${i * 20}%` }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.2, ease: ease.inOut, delay: 0.25 + i * 0.07 }}
        />
      ))}
      <motion.div
        className="absolute left-0 top-0 flex aspect-square h-3/5 items-center justify-center bg-rouge"
        initial={{ y: '-100%' }}
        animate={{ y: 0 }}
        transition={{ duration: 0.7, ease: ease.out, delay: 1.1 }}
      >
        <motion.svg
          viewBox="0 0 200 200"
          className="h-3/5 w-3/5 text-white"
          initial={{ scale: 0, rotate: -144 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 1.5 }}
        >
          <path d={STAR_BIG} fill="currentColor" />
        </motion.svg>
      </motion.div>
    </div>
  )
}

/** Grande étoile au trait qui se dessine puis tourne lentement. */
function StarDrawing() {
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 200 200"
      className="pointer-events-none absolute -right-40 top-1/2 h-[46rem] w-[46rem] -translate-y-1/2 text-white"
      animate={{ rotate: 360 }}
      transition={{ duration: 240, ease: 'linear', repeat: Infinity }}
    >
      <motion.path
        d={STAR_BIG}
        fill="none"
        stroke="currentColor"
        strokeWidth="0.35"
        strokeOpacity="0.22"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 3.2, ease: ease.inOut, delay: 0.2 }}
      />
      <motion.circle
        cx="100"
        cy="106"
        r="94"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.25"
        strokeOpacity="0.12"
        strokeDasharray="1 2.2"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 3.6, ease: ease.inOut, delay: 0.6 }}
      />
    </motion.svg>
  )
}

/**
 * Mise en page des écrans d'authentification :
 * panneau institutionnel vert à gauche, formulaire sur papier à droite.
 */
export default function AuthLayout({ eyebrow, title, text, children, footer }) {
  return (
    <div className="flex min-h-dvh flex-col bg-paper lg:flex-row">
      {/* ---------- Panneau institutionnel ---------- */}
      <section className="relative isolate flex shrink-0 flex-col overflow-hidden bg-vert-3 text-white lg:min-h-dvh lg:w-[52%]">
        <div aria-hidden="true" className="tg-grid absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <StarDrawing />

        <motion.header
          className="relative flex items-center justify-between gap-4 px-6 pt-6 sm:px-10 sm:pt-8"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: ease.out }}
        >
          <div className="flex items-center gap-3">
            <Logo size={40} />
            <div className="leading-tight">
              <p className="text-[0.95rem] font-bold tracking-tight">G-UGP</p>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-white/60">{orgInfo.republique}</p>
            </div>
          </div>
          <p className="hidden text-[0.7rem] font-medium uppercase tracking-[0.2em] text-jaune/90 sm:block">
            {orgInfo.devise.split('-').join(' · ')}
          </p>
        </motion.header>

        <div className="relative flex flex-1 flex-col justify-center px-6 py-8 sm:px-10 lg:py-0 xl:px-16">
          {eyebrow ? (
            <motion.p
              className="mb-5 flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-jaune"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: ease.out, delay: 0.15 }}
            >
              <span className="h-px w-8 bg-jaune" aria-hidden="true" />
              {eyebrow}
            </motion.p>
          ) : null}
          <h1 className="max-w-xl text-[2.1rem] font-semibold leading-[1.04] sm:text-5xl xl:text-[3.6rem]">
            <MaskLines lines={title} delay={0.2} />
          </h1>
          {text ? (
            <motion.div
              className="mt-6 hidden max-w-md text-[0.95rem] leading-relaxed text-white/70 lg:block"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: ease.out, delay: 0.6 }}
            >
              {text}
            </motion.div>
          ) : null}
        </div>

        <div className="relative px-6 pb-5 sm:px-10 sm:pb-8 xl:px-16">
          <FlagStrip />
          <motion.p
            className="mt-4 hidden text-[0.68rem] uppercase leading-relaxed tracking-[0.14em] text-white/45 lg:block"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.4 }}
          >
            {orgInfo.presidence} · {orgInfo.unite}
          </motion.p>
        </div>
      </section>

      {/* ---------- Formulaire ---------- */}
      <section className="relative flex flex-1 flex-col">
        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
          <motion.div
            className="w-full max-w-[25rem]"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: ease.out, delay: 0.35 }}
          >
            {children}
          </motion.div>
        </div>
        {footer ? <div className="px-5 pb-6 text-center text-xs text-muted sm:px-10">{footer}</div> : null}
      </section>
    </div>
  )
}
