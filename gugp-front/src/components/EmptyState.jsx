import { motion } from 'motion/react'
import { ease } from './motionPresets'

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <motion.div
      className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-ink/20 bg-surface/60 px-6 py-16 text-center"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: ease.out }}
    >
      {Icon ? (
        <motion.div
          className="relative mb-1 flex h-14 w-14 items-center justify-center rounded-md bg-vert-bg text-vert"
          initial={{ scale: 0.6, rotate: -8 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 16, delay: 0.1 }}
        >
          <Icon size={24} strokeWidth={1.75} aria-hidden="true" />
          <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-sm bg-jaune" aria-hidden="true" />
        </motion.div>
      ) : null}
      <div>
        <p className="text-base font-bold tracking-[-0.01em] text-ink">{title}</p>
        {description ? <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-muted">{description}</p> : null}
      </div>
      {action ? <div className="mt-2">{action}</div> : null}
    </motion.div>
  )
}
