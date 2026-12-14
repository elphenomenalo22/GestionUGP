const variants = {
  /* Encre : action forte neutre */
  primary:
    'bg-ink text-white border border-ink hover:bg-ink-3 before:bg-jaune',
  /* Vert drapeau : action principale */
  vert:
    'bg-vert text-white border border-vert-2 hover:bg-vert-2 before:bg-jaune',
  secondary: 'bg-surface text-ink border border-line hover:border-ink/40 before:bg-vert',
  ghost: 'bg-transparent text-ink border border-transparent hover:bg-paper-2 before:hidden',
  danger: 'bg-surface text-danger border border-danger/30 hover:bg-danger-bg hover:border-danger/60 before:bg-danger',
}

const sizes = {
  sm: 'h-8 px-3 text-[0.8rem] gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-[0.95rem] gap-2.5',
}

/*
 * Le pseudo-élément ::before dessine un filet qui se déploie sous le bouton
 * au survol (rappel du liseré du drapeau).
 */
const base =
  'group/btn relative isolate inline-flex select-none items-center justify-center overflow-hidden whitespace-nowrap rounded-md font-semibold tracking-[-0.005em] transition-[background-color,border-color,color,transform] duration-200 ease-[var(--ease-out-soft)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 before:absolute before:inset-x-0 before:bottom-0 before:h-[2px] before:origin-left before:scale-x-0 before:transition-transform before:duration-300 before:ease-[var(--ease-out-soft)] hover:before:scale-x-100'

/** Classes d'un bouton, à appliquer à un <Link> pour lui donner l'apparence d'un bouton. */
export function buttonClasses(variant = 'secondary', size = 'md', className = '') {
  return `${base} ${variants[variant] || variants.secondary} ${sizes[size]} ${className}`
}
