import { motion } from 'motion/react'
import { ease, itemVariants } from './motionPresets'

export function Stagger({ as = 'div', className = '', children, delay = 0, ...props }) {
  const Comp = motion[as]
  return (
    <Comp
      className={className}
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.055, delayChildren: delay } } }}
      {...props}
    >
      {children}
    </Comp>
  )
}

export function Item({ as = 'div', className = '', children, ...props }) {
  const Comp = motion[as]
  return (
    <Comp className={className} variants={itemVariants} {...props}>
      {children}
    </Comp>
  )
}

/**
 * Révélation de texte par masque : chaque ligne monte depuis sous sa ligne de base.
 * lines : tableau de nœuds (une entrée = une ligne).
 */
export function MaskLines({ lines, className = '', lineClassName = '', delay = 0, stagger = 0.09 }) {
  return (
    <span className={className}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em]">
          <motion.span
            className={`block ${lineClassName}`}
            initial={{ y: '105%' }}
            animate={{ y: '0%' }}
            transition={{ duration: 0.95, ease: ease.out, delay: delay + i * stagger }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

/** Filet tricolore qui se dessine de gauche à droite. */
export function FlagRule({ className = 'h-[3px]', delay = 0 }) {
  return (
    <motion.div
      aria-hidden="true"
      className={`tg-rule origin-left ${className}`}
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ duration: 1.1, ease: ease.inOut, delay }}
    />
  )
}
