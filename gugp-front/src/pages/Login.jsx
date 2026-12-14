import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useAnimate } from 'motion/react'
import { Eye, EyeOff, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../components/AuthBackdrop'
import Button from '../components/Button'
import { Stagger, Item } from '../components/motion'

const homeByRole = {
  admin: '/admin/comptes',
  gestionnaire: '/gestion/tableau-de-bord',
  utilisateur: '/app/articles',
}

const points = [
  ['01', 'Stock suivi en temps réel, seuils et alertes.'],
  ['02', 'Expressions de besoin soumises en quelques gestes.'],
  ['03', 'Le gestionnaire est prévenu dès la soumission.'],
]

export default function Login() {
  const { currentUser, loading: sessionLoading, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [formRef, animate] = useAnimate()

  if (sessionLoading) return null
  if (currentUser) {
    return <Navigate to={homeByRole[currentUser.role] || '/connexion'} replace />
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const result = await login(email, password)
    setLoading(false)
    if (!result.ok) {
      setError(result.message)
      animate(formRef.current, { x: [0, -10, 9, -6, 4, 0] }, { duration: 0.45 })
      return
    }
    navigate(homeByRole[result.user.role] || '/connexion', { replace: true })
  }

  return (
    <AuthLayout
      eyebrow="Gestion des stocks · UGP-BOAD"
      title={['Le bien public,', <em key="e" className="font-normal italic text-jaune">géré avec rigueur.</em>]}
      text={
        <ul className="space-y-3 border-t border-white/15 pt-5">
          {points.map(([n, t]) => (
            <li key={n} className="flex gap-4">
              <span className="font-mono text-xs text-jaune/80">{n}</span>
              <span>{t}</span>
            </li>
          ))}
        </ul>
      }
      footer={<>© {new Date().getFullYear()} G-UGP · Accès réservé au personnel habilité</>}
    >
      <Stagger delay={0.45}>
        <Item>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-vert">Espace sécurisé</p>
          <h2 className="mt-2 font-display text-[2.1rem] font-semibold leading-tight tracking-[-0.02em] text-ink">Connexion</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Utilisez les identifiants transmis par votre administrateur.
          </p>
        </Item>

        <form ref={formRef} onSubmit={handleSubmit} className="mt-8 space-y-5">
          <Item>
            <label htmlFor="login-email" className="mb-1.5 block text-[0.8rem] font-semibold text-ink">
              Adresse e-mail
            </label>
            <input
              id="login-email"
              type="email"
              name="email"
              autoComplete="username"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="prenom.nom@ugp-boad.tg"
              className="h-12 w-full rounded-md border border-line bg-surface px-3.5 text-[0.95rem] text-ink placeholder:text-muted/70"
            />
          </Item>

          <Item>
            <label htmlFor="login-password" className="mb-1.5 block text-[0.8rem] font-semibold text-ink">
              Mot de passe
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-12 w-full rounded-md border border-line bg-surface pl-3.5 pr-12 text-[0.95rem] text-ink placeholder:text-muted/70"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded text-muted transition-colors hover:bg-paper-2 hover:text-ink"
              >
                {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
              </button>
            </div>
          </Item>

          <AnimatePresence initial={false}>
            {error ? (
              <motion.p
                role="alert"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden border-l-[3px] border-danger bg-danger-bg px-3.5 py-2.5 text-sm font-medium text-danger"
              >
                {error}
              </motion.p>
            ) : null}
          </AnimatePresence>

          <Item>
            <Button type="submit" variant="vert" size="lg" loading={loading} className="w-full">
              {loading ? 'Connexion…' : 'Se connecter'}
              {!loading ? (
                <ArrowRight size={18} className="transition-transform duration-300 group-hover/btn:translate-x-1" aria-hidden="true" />
              ) : null}
            </Button>
          </Item>
        </form>
      </Stagger>
    </AuthLayout>
  )
}
