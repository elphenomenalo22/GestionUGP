const STAR_LOGO = 'M19.20 8.70L21.78 16.65L30.14 16.65L23.38 21.56L25.96 29.50L19.20 24.59L12.44 29.50L15.02 21.56L8.26 16.65L16.62 16.65Z'
const STAR_24 = 'M12.00 1.60L14.47 9.20L22.46 9.20L16.00 13.90L18.47 21.50L12.00 16.80L5.53 21.50L8.00 13.90L1.54 9.20L9.53 9.20Z'

/**
 * Emblème G-UGP : canton rouge à l'étoile blanche sur les bandes
 * vert / jaune du drapeau togolais. Aplats uniquement.
 */
export default function Logo({ size = 34, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <rect width="64" height="64" rx="9" fill="#006A4E" />
      <path d="M0 12.8h64v12.8H0zM0 38.4h64v12.8H0z" fill="#FFCE00" />
      <path d="M9 0h29.4v38.4H0V9a9 9 0 0 1 9-9z" fill="#D21034" />
      <path d={STAR_LOGO} fill="#FFFFFF" />
      <rect x="0.5" y="0.5" width="63" height="63" rx="8.5" fill="none" stroke="#000" strokeOpacity="0.08" />
    </svg>
  )
}

/** Étoile à cinq branches seule (décors, animations). */
export function Star({ className = '', ...props }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} {...props}>
      <path d={STAR_24} fill="currentColor" />
    </svg>
  )
}
