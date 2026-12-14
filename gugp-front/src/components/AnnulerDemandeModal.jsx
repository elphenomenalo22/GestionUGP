import { useState } from 'react'
import { Ban, TriangleAlert } from 'lucide-react'
import Modal from './Modal'
import Button from './Button'
import { useAppData } from '../context/AppDataContext'

/**
 * Confirmation d'annulation d'une demande en attente, par son auteur.
 * Le motif est facultatif ; il est transmis au gestionnaire.
 */
export default function AnnulerDemandeModal({ demande, onClose, onCancelled }) {
  const { annulerDemande } = useAppData()
  const [motif, setMotif] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function close() {
    if (busy) return
    setMotif('')
    setError('')
    onClose()
  }

  async function confirm() {
    setBusy(true)
    setError('')
    try {
      await annulerDemande(demande.id, motif.trim())
      setMotif('')
      onCancelled?.()
      onClose()
    } catch (err) {
      setError(err.message || "La demande n'a pas pu être annulée.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open={!!demande} onClose={close} title="Annuler cette demande ?">
      <p className="text-sm leading-relaxed text-muted">
        La demande <span className="font-mono text-ink">{demande?.numero}</span> sera retirée de la file du gestionnaire.
        Cette action est définitive ; vous pourrez toujours soumettre une nouvelle demande.
      </p>

      <label htmlFor="motif-annulation" className="mb-1.5 mt-4 block text-[0.8rem] font-semibold text-ink">
        Raison de l'annulation <span className="font-normal text-muted">(facultatif)</span>
      </label>
      <textarea
        id="motif-annulation"
        value={motif}
        onChange={(e) => setMotif(e.target.value)}
        maxLength={500}
        rows={3}
        placeholder="Ex. besoin couvert autrement, erreur de quantité…"
        className="w-full resize-none rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted"
      />

      {error ? (
        <p role="alert" className="mt-3 flex items-start gap-1.5 border-l-[3px] border-danger bg-danger-bg px-3 py-2 text-xs font-medium text-danger">
          <TriangleAlert size={14} className="mt-px shrink-0" aria-hidden="true" /> {error}
        </p>
      ) : null}

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={close} disabled={busy}>
          Garder la demande
        </Button>
        <Button variant="danger" icon={Ban} loading={busy} onClick={confirm}>
          {busy ? 'Annulation…' : 'Annuler la demande'}
        </Button>
      </div>
    </Modal>
  )
}
