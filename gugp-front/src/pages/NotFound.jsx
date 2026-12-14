import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft } from 'lucide-react'
import Logo from '../components/Logo'
import { FlagRule, MaskLines } from '../components/motion'
import { ease } from '../components/motionPresets'
import { buttonClasses } from '../components/buttonStyles'

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <FlagRule className="h-1" />
      <div className="flex flex-1 flex-col items-start justify-center px-6 sm:px-16 lg:px-28">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
          <Logo size={40} />
        </motion.div>
        <p className="mt-10 font-mono text-sm text-vert">Erreur 404</p>
        <h1 className="mt-3 max-w-3xl text-5xl font-semibold leading-[1.02] text-ink sm:text-7xl">
          <MaskLines lines={['Cette page', <em key="e" className="font-normal italic text-muted">n’existe pas.</em>]} delay={0.1} />
        </h1>
        <motion.p
          className="mt-6 max-w-md text-[0.95rem] leading-relaxed text-muted"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: ease.out, delay: 0.45 }}
        >
          L’adresse saisie ne correspond à aucun écran de G-UGP. Revenez à la connexion pour retrouver votre espace.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: ease.out, delay: 0.6 }}>
          <Link to="/connexion" className={buttonClasses('vert', 'lg', 'mt-9')}>
            <ArrowLeft size={18} className="transition-transform duration-300 group-hover/btn:-translate-x-1" aria-hidden="true" />
            Revenir à la connexion
          </Link>
        </motion.div>
      </div>
    </div>
  )
}
