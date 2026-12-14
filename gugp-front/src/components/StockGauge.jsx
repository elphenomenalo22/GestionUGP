import { motion } from 'motion/react'
import { stockLevel } from '../utils/status'
import { ease } from './motionPresets'

const barColor = {
  critique: 'bg-danger',
  faible: 'bg-warn',
  normal: 'bg-ok',
}

/**
 * Petite jauge horizontale du stock par rapport au seuil.
 * La barre est pleine à 3× le seuil (ou dès qu'il y a du stock si aucun seuil).
 * Un trait vertical marque le seuil.
 */
export default function StockGauge({ stock, seuil, className = '' }) {
  const level = stockLevel(stock, seuil)
  const ref = seuil > 0 ? seuil * 3 : Math.max(stock, 1)
  const pct = stock <= 0 ? 0 : Math.max(4, Math.min(100, (stock / ref) * 100))
  return (
    <div className={`relative h-1.5 w-full bg-paper-2 ${className}`} aria-hidden="true">
      <motion.div
        className={`h-full ${barColor[level]}`}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 1, ease: ease.out, delay: 0.15 }}
      />
      {seuil > 0 ? <span className="absolute -top-0.5 -bottom-0.5 left-1/3 w-px bg-ink/40" /> : null}
    </div>
  )
}
