import { useState } from 'react'
import { Link, useParams, Navigate } from 'react-router-dom'
import { FileCheck2, ArrowLeft, MessageSquareWarning, Ban } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useAppData } from '../../context/AppDataContext'
import { demandeStatusConfig } from '../../utils/status'
import { formatDate, uniteLabel } from '../../utils/format'
import StatusPill from '../../components/StatusPill'
import { buttonClasses } from '../../components/buttonStyles'
import Button from '../../components/Button'
import AnnulerDemandeModal from '../../components/AnnulerDemandeModal'

export default function DemandeDetail() {
  const { id } = useParams()
  const { currentUser } = useAuth()
  const { demandes, loaded, findArticle } = useAppData()
  const demande = demandes.find((d) => d.id === id)
  const [cancelOpen, setCancelOpen] = useState(false)

  if (!demande && !loaded) return null
  if (!demande || demande.demandeurId !== currentUser.id) {
    return <Navigate to="/app/mes-demandes" replace />
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/app/mes-demandes" className="group mb-5 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-medium text-muted shadow-soft transition-colors hover:text-ink">
        <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-0.5" aria-hidden="true" /> Mes demandes
      </Link>

      <div className="rounded-lg border border-line bg-surface shadow-soft p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
          <div>
            <p className="font-mono text-xs text-muted">{demande.numero}</p>
            <h1 className="mt-0.5 text-lg font-semibold text-ink">Expression de besoin</h1>
            <p className="mt-1 text-sm text-muted">Soumise le {formatDate(demande.date)}</p>
          </div>
          <StatusPill config={demandeStatusConfig[demande.statut]} />
        </div>

        <div className="mt-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th scope="col" className="py-2">Article</th>
                <th scope="col" className="py-2">Quantité</th>
              </tr>
            </thead>
            <tbody className="stagger-rows">
              {demande.lignes.map((ligne) => {
                const article = findArticle(ligne.articleId)
                return (
                  <tr key={ligne.articleId} className="border-t border-line">
                    <td className="py-2 text-ink">{article?.designation || 'Article supprimé'}</td>
                    <td className="py-2 tabular text-muted">
                      {ligne.quantite} {article ? uniteLabel(ligne.quantite, article.unite) : ''}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {demande.motif ? (
          <div className="mt-4 rounded-md bg-paper px-4 py-3">
            <p className="text-xs font-medium text-muted">Motif</p>
            <p className="mt-0.5 text-sm text-ink">{demande.motif}</p>
          </div>
        ) : null}

        {demande.statut === 'en_attente' ? (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <p className="text-xs leading-relaxed text-muted">
              En attente de traitement par le gestionnaire. Vous pouvez encore l'annuler.
            </p>
            <Button variant="danger" size="sm" icon={Ban} onClick={() => setCancelOpen(true)}>
              Annuler la demande
            </Button>
          </div>
        ) : null}

        {demande.statut === 'annulee' ? (
          <div className="mt-4 flex gap-2.5 rounded-md bg-paper-2 px-4 py-3">
            <Ban size={16} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-muted">Annulée le {formatDate(demande.dateTraitement)}</p>
              {demande.motifAnnulation ? <p className="mt-0.5 text-sm text-ink">{demande.motifAnnulation}</p> : null}
            </div>
          </div>
        ) : null}

        {demande.statut === 'rejetee' ? (
          <div className="mt-4 flex gap-2.5 rounded-md bg-danger-bg px-4 py-3">
            <MessageSquareWarning size={16} className="mt-0.5 shrink-0 text-danger" />
            <div>
              <p className="text-xs font-medium text-danger">Motif du rejet</p>
              <p className="mt-0.5 text-sm text-ink">{demande.motifRejet}</p>
            </div>
          </div>
        ) : null}

        {demande.statut === 'approuvee' ? (
          <div className="mt-5 flex items-center justify-between rounded-md border border-vert/30 bg-vert-bg/50 px-4 py-3.5">
            <div>
              <p className="text-sm font-medium text-ink">Bon {demande.bonNumero}</p>
              <p className="text-xs text-muted">Validé le {formatDate(demande.dateTraitement)}</p>
            </div>
            <Link to={`/bon/${demande.id}`} target="_blank" className={buttonClasses('vert', 'sm')}>
              <FileCheck2 size={14} aria-hidden="true" /> Voir le bon
            </Link>
          </div>
        ) : null}
      </div>

      <AnnulerDemandeModal demande={cancelOpen ? demande : null} onClose={() => setCancelOpen(false)} />
    </div>
  )
}
