import { useState } from 'react'
import { Navigate, useNavigate, Link } from 'react-router-dom'
import { Eye, EyeOff, KeyRound, ArrowLeft } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../components/AuthBackdrop'
import Button from '../components/Button'

const homeByRole = {
  admin: '/admin/comptes',
  gestionnaire: '/gestion/tableau-de-bord',
  utilisateur: '/app/articles',
}

export default function ChangePassword() {
  const { currentUser, loading: sessionLoading, changePassword } = useAuth()
  const navigate = useNavigate()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (sessionLoading) return null
  if (!currentUser) return <Navigate to="/connexion" replace />

  const forced = currentUser.mustChangePassword

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (newPassword.length < 8) {
      setError('Le nouveau mot de passe doit contenir au moins 8 caractères.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('La confirmation ne correspond pas au nouveau mot de passe.')
      return
    }
    setLoading(true)
    try {
      const user = await changePassword(currentPassword, newPassword)
      navigate(homeByRole[user.role] || '/connexion', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Sécurité du compte"
      title={['Un accès personnel,', <em key="e" className="font-normal italic text-jaune">bien protégé.</em>]}
      text="Choisissez un mot de passe d'au moins 8 caractères, que vous n'utilisez nulle part ailleurs."
    >
        {!forced ? (
          <Link
            to={homeByRole[currentUser.role] || '/connexion'}
            className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft size={15} aria-hidden="true" /> Retour à l'application
          </Link>
        ) : null}
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-vert">
          {forced ? 'Première connexion' : 'Mon compte'}
        </p>
        <h2 className="mt-2 font-display text-[2rem] font-semibold leading-tight tracking-[-0.02em] text-ink">Changer de mot de passe</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {forced
            ? 'Pour des raisons de sécurité, vous devez choisir un nouveau mot de passe avant de continuer.'
            : 'Choisissez un nouveau mot de passe pour votre compte.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label htmlFor="pwd-current" className="mb-1.5 block text-[0.8rem] font-semibold text-ink">Mot de passe actuel</label>
            <input
              id="pwd-current"
              type={showPasswords ? 'text' : 'password'}
              autoComplete="current-password"
              required
              autoFocus
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full h-12 rounded-md border border-line bg-surface px-3.5 text-[0.95rem] text-ink"
            />
          </div>

          <div>
            <label htmlFor="pwd-new" className="mb-1.5 block text-[0.8rem] font-semibold text-ink">Nouveau mot de passe</label>
            <div className="relative">
              <input
                id="pwd-new"
                type={showPasswords ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full h-12 rounded-md border border-line bg-surface px-3.5 pr-10 text-[0.95rem] text-ink"
              />
              <button
                type="button"
                onClick={() => setShowPasswords((v) => !v)}
                aria-label={showPasswords ? 'Masquer les mots de passe' : 'Afficher les mots de passe'}
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition-colors hover:bg-paper-2 hover:text-ink"
              >
                {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="pwd-confirm" className="mb-1.5 block text-[0.8rem] font-semibold text-ink">Confirmer le nouveau mot de passe</label>
            <input
              id="pwd-confirm"
              type={showPasswords ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full h-12 rounded-md border border-line bg-surface px-3.5 text-[0.95rem] text-ink"
            />
          </div>

          {error ? (
            <p role="alert" className="animate-scale-in border-l-[3px] border-danger bg-danger-bg px-3.5 py-2.5 text-sm font-medium text-danger">{error}</p>
          ) : null}

          <Button type="submit" variant="vert" size="lg" icon={KeyRound} loading={loading} className="!mt-6 w-full">
            {loading ? 'Enregistrement…' : 'Changer le mot de passe'}
          </Button>
        </form>
    </AuthLayout>
  )
}
