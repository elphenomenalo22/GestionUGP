/** Courbes et ressorts partagés : une seule grammaire de mouvement pour toute l'application. */
export const ease = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.87, 0, 0.13, 1],
}

export const spring = {
  snappy: { type: 'spring', stiffness: 520, damping: 38, mass: 0.9 },
  soft: { type: 'spring', stiffness: 260, damping: 30 },
  bouncy: { type: 'spring', stiffness: 600, damping: 18 },
}

/** Conteneur qui déclenche ses enfants <Item> en cascade. */
export const listVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.04 } },
}

export const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: ease.out } },
}
