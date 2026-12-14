import { motion } from 'motion/react'
import { MaskLines } from './motion'
import { ease } from './motionPresets'

export default function PageHeader({ title, description, actions, eyebrow }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b border-line pb-6">
      <div className="min-w-0">
        {eyebrow ? (
          <motion.p
            className="mb-2 flex items-center gap-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-vert"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: ease.out }}
          >
            <span className="h-px w-6 bg-vert" aria-hidden="true" />
            {eyebrow}
          </motion.p>
        ) : null}
        {title ? (
          <h1 className="text-[1.9rem] leading-[1.1] text-ink sm:text-[2.35rem]">
            <MaskLines lines={[title]} delay={0.05} />
          </h1>
        ) : null}
        {description ? (
          <motion.p
            className="mt-2 max-w-2xl text-[0.92rem] leading-relaxed text-muted"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: ease.out, delay: 0.2 }}
          >
            {description}
          </motion.p>
        ) : null}
      </div>
      {actions ? (
        <motion.div
          className="flex flex-wrap items-center gap-2"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: ease.out, delay: 0.25 }}
        >
          {actions}
        </motion.div>
      ) : null}
    </div>
  )
}
