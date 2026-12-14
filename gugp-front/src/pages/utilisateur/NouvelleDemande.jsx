import { forwardRef, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Search,
  Send,
  PackageX,
  PackageSearch,
  ShoppingBag,
  Check,
  Plus,
  Trash2,
  X,
  ChevronUp,
  TriangleAlert,
  FolderKanban,
  BellRing,
  MousePointerClick,
} from 'lucide-react'
import { uniteLabel } from '../../utils/format'
import { useAuth } from '../../context/AuthContext'
import { useAppData } from '../../context/AppDataContext'
import { stockLevel, stockLevelConfig } from '../../utils/status'
import PageHeader from '../../components/PageHeader'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import QuantityStepper from '../../components/QuantityStepper'
import StockGauge from '../../components/StockGauge'
import EmptyState from '../../components/EmptyState'
import { ease, spring } from '../../components/motionPresets'

function normalize(s) {
  return (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}

function plural(n, word) {
  return `${n} ${word}${n > 1 ? 's' : ''}`
}

/* ------------------------------------------------------------------ */
/* Carte article                                                       */
/* ------------------------------------------------------------------ */

/** Chiffre qui glisse verticalement à chaque changement. */
function Rolling({ value, className = '' }) {
  return (
    <span className={`relative inline-flex overflow-hidden tabular ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          className="block"
          initial={{ y: '-100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={spring.snappy}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

const ArticleCard = forwardRef(function ArticleCard({ article, quantite, onAdd, onChange, onRemove }, ref) {
  const inCart = quantite > 0
  const rupture = article.stock <= 0
  const level = stockLevel(article.stock, article.seuil)
  const cfg = stockLevelConfig[level]

  return (
    <motion.li
      ref={ref}
      layout="position"
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: rupture ? 0.55 : 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
      transition={{ duration: 0.45, ease: ease.out, layout: spring.soft }}
      whileTap={rupture ? undefined : { scale: 0.985 }}
      className={`group relative flex flex-col overflow-hidden rounded-lg border bg-surface p-4 transition-[border-color,background-color,box-shadow] duration-300 ${
        rupture
          ? 'border-line'
          : inCart
            ? 'border-vert bg-vert-bg/40'
            : 'border-line hover:border-ink/30 hover:shadow-lift'
      }`}
    >
      {/* Filet vert qui se déploie quand l'article est dans la demande */}
      <motion.span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-[3px] origin-top bg-vert"
        initial={false}
        animate={{ scaleY: inCart ? 1 : 0 }}
        transition={{ duration: 0.4, ease: ease.out }}
      />

      {/* Le bouton principal couvre toute la carte (::after) : un clic n'importe où ajoute 1. */}
      <button
        type="button"
        disabled={rupture || (inCart && quantite >= article.stock)}
        onClick={onAdd}
        aria-label={
          rupture
            ? `${article.designation} : rupture de stock`
            : inCart
              ? `Ajouter une unité de ${article.designation} (${quantite} dans la demande)`
              : `Ajouter ${article.designation} à la demande`
        }
        className="text-left outline-none after:absolute after:inset-0 after:rounded-lg after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-vert disabled:cursor-not-allowed"
      >
        <span className="flex items-start justify-between gap-2">
          <span className="truncate text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-muted">
            {article.categorie}
          </span>
          <AnimatePresence initial={false} mode="popLayout">
            {inCart ? (
              <motion.span
                key="qty"
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0 }}
                transition={spring.bouncy}
                className="flex h-6 min-w-6 items-center justify-center gap-0.5 rounded-sm bg-vert px-1.5 text-xs font-bold text-white"
                aria-hidden="true"
              >
                <Check size={12} strokeWidth={3} /> <Rolling value={quantite} />
              </motion.span>
            ) : (
              <motion.span key="dot" exit={{ scale: 0 }} className={`mt-1 h-2 w-2 shrink-0 rounded-full ${cfg.dot}`} aria-hidden="true" />
            )}
          </AnimatePresence>
        </span>
        <span className="mt-3 line-clamp-2 block min-h-[2.6rem] text-[0.98rem] font-semibold leading-snug tracking-[-0.01em] text-ink">
          {article.designation}
        </span>
        <span className="mt-1 block font-mono text-[0.7rem] text-muted">{article.reference}</span>
      </button>

      <StockGauge stock={article.stock} seuil={article.seuil} className="mt-4" />

      <div className="mt-3 flex min-h-10 items-center justify-between gap-2">
        <p className="min-w-0 text-xs text-muted">
          {rupture ? (
            <span className="font-semibold text-danger">Rupture de stock</span>
          ) : (
            <>
              <span className={`font-bold tabular ${cfg.color}`}>{article.stock}</span> {uniteLabel(article.stock, article.unite)} dispo.
            </>
          )}
        </p>

        <AnimatePresence initial={false} mode="popLayout">
          {inCart ? (
            <motion.div
              key="stepper"
              className="relative z-10"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.3, ease: ease.out }}
            >
              <QuantityStepper
                size="sm"
                value={quantite}
                max={article.stock}
                label={article.designation}
                onChange={onChange}
                onDecrementBelowMin={onRemove}
              />
            </motion.div>
          ) : !rupture ? (
            <motion.span
              key="add"
              aria-hidden="true"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              className="inline-flex h-8 items-center gap-1 overflow-hidden rounded-md border border-ink/15 px-3 text-xs font-semibold text-ink transition-[background-color,border-color,color] duration-300 group-hover:border-vert group-hover:bg-vert group-hover:text-white"
            >
              <Plus size={14} strokeWidth={2.75} className="transition-transform duration-300 group-hover:rotate-90" /> Ajouter
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.li>
  )
})

/* ------------------------------------------------------------------ */
/* Trajectoire « vers le panier »                                      */
/* ------------------------------------------------------------------ */

function FlyLayer({ flights, onDone }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-[80]" aria-hidden="true">
      <AnimatePresence>
        {flights.map((f) => {
          const midX = (f.from.x + f.to.x) / 2
          const midY = Math.min(f.from.y, f.to.y) - 120
          return (
            <motion.span
              key={f.id}
              className="absolute left-0 top-0 flex h-7 min-w-7 items-center justify-center rounded-sm bg-vert px-1.5 text-xs font-bold text-white shadow-lift"
              initial={{ x: f.from.x - 14, y: f.from.y - 14, scale: 0.6, opacity: 0 }}
              animate={{
                x: [f.from.x - 14, midX - 14, f.to.x - 14],
                y: [f.from.y - 14, midY - 14, f.to.y - 14],
                scale: [0.6, 1.15, 0.5],
                opacity: [0, 1, 0.9],
                rotate: [0, -12, 0],
              }}
              transition={{ duration: 0.75, ease: [0.45, 0, 0.2, 1], times: [0, 0.45, 1] }}
              onAnimationComplete={() => onDone(f.id)}
            >
              +1
            </motion.span>
          )
        })}
      </AnimatePresence>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Panier de la demande                                                */
/* ------------------------------------------------------------------ */

function CartPanel({ lignes, findArticle, onChange, onRemove, onClear, motif, setMotif, onSubmit, submitting, error, onClose, iconRef, bump }) {
  const totalUnites = lignes.reduce((s, l) => s + l.quantite, 0)

  return (
    <div className="flex max-h-full flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-3">
          <motion.div
            ref={iconRef}
            key={bump}
            className="relative flex h-10 w-10 items-center justify-center rounded-md bg-vert-3 text-jaune"
            animate={bump ? { scale: [1, 1.18, 0.94, 1], rotate: [0, -6, 4, 0] } : {}}
            transition={{ duration: 0.5, ease: ease.out }}
          >
            <ShoppingBag size={18} aria-hidden="true" />
            <AnimatePresence>
              {lignes.length > 0 ? (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={spring.bouncy}
                  className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-sm bg-rouge px-1 text-[0.68rem] font-bold text-white ring-2 ring-surface"
                >
                  <Rolling value={lignes.length} />
                </motion.span>
              ) : null}
            </AnimatePresence>
          </motion.div>
          <div>
            <h2 className="text-lg font-bold leading-tight tracking-[-0.015em] text-ink">Ma demande</h2>
            <p className="text-xs text-muted">
              {lignes.length === 0 ? (
                'Aucun article'
              ) : (
                <>
                  <Rolling value={lignes.length} /> article{lignes.length > 1 ? 's' : ''} · <Rolling value={totalUnites} /> unité
                  {totalUnites > 1 ? 's' : ''}
                </>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {lignes.length > 0 ? (
            <button
              type="button"
              onClick={onClear}
              className="rounded-lg px-2 py-1 text-xs font-medium text-muted transition-colors hover:bg-danger-bg hover:text-danger"
            >
              Tout retirer
            </button>
          ) : null}
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-paper-2 hover:text-ink"
              aria-label="Fermer ma demande"
            >
              <X size={18} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-3 py-3">
        {lignes.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-10 text-center">
            <motion.div
              className="mb-3 flex h-14 w-14 items-center justify-center rounded-md border border-dashed border-vert/50 bg-vert-bg text-vert"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <MousePointerClick size={22} aria-hidden="true" />
            </motion.div>
            <p className="text-sm font-semibold text-ink">Votre demande est vide</p>
            <p className="mt-1 max-w-[16rem] text-xs text-muted">
              Touchez une carte article pour l'ajouter. Chaque nouveau clic ajoute une unité.
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            <AnimatePresence initial={false}>
            {lignes.map((ligne) => {
              const article = findArticle(ligne.articleId)
              if (!article) return null
              const depasse = ligne.quantite > article.stock
              return (
                <motion.li
                  key={ligne.articleId}
                  layout
                  initial={{ opacity: 0, x: 28, height: 0 }}
                  animate={{ opacity: 1, x: 0, height: 'auto' }}
                  exit={{ opacity: 0, x: -28, height: 0, marginTop: 0, transition: { duration: 0.28, ease: ease.out } }}
                  transition={{ duration: 0.4, ease: ease.out, layout: spring.soft }}
                  className={`overflow-hidden rounded-md border px-3 py-2.5 ${depasse ? 'border-danger/40 bg-danger-bg/50' : 'border-line bg-paper/60'}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-sm font-medium leading-snug text-ink">{article.designation}</p>
                      <p className="mt-0.5 text-[0.7rem] text-muted">
                        {article.stock} {uniteLabel(article.stock, article.unite)} disponibles
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(ligne.articleId)}
                      className="-mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-danger-bg hover:text-danger"
                      aria-label={`Retirer ${article.designation}`}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <QuantityStepper
                      size="sm"
                      value={ligne.quantite}
                      max={article.stock}
                      label={article.designation}
                      onChange={(v) => onChange(ligne.articleId, v)}
                      onDecrementBelowMin={() => onRemove(ligne.articleId)}
                    />
                    <span className="text-xs text-muted">{uniteLabel(ligne.quantite, article.unite)}</span>
                  </div>
                  {depasse ? (
                    <p className="mt-1.5 flex items-center gap-1 text-[0.7rem] font-medium text-danger">
                      <TriangleAlert size={12} aria-hidden="true" /> Quantité supérieure au stock
                    </p>
                  ) : null}
                </motion.li>
              )
            })}
            </AnimatePresence>
          </ul>
        )}
      </div>

      <div className="space-y-3 border-t border-line bg-paper/50 px-5 py-4">
        <div>
          <label htmlFor="motif-demande" className="mb-1.5 block text-xs font-medium text-muted">
            Motif ou justification <span className="font-normal">(facultatif)</span>
          </label>
          <textarea
            id="motif-demande"
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
            rows={2}
            placeholder="Ex. fournitures pour l'atelier de la semaine prochaine"
            className="w-full resize-none rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted"
          />
        </div>
        {error ? (
          <p role="alert" className="flex items-start gap-1.5 border-l-[3px] border-danger bg-danger-bg px-3 py-2 text-xs font-medium text-danger">
            <TriangleAlert size={14} className="mt-px shrink-0" aria-hidden="true" /> {error}
          </p>
        ) : null}
        <Button
          variant="vert"
          size="lg"
          icon={Send}
          loading={submitting}
          disabled={lignes.length === 0}
          onClick={onSubmit}
          className="w-full"
        >
          {submitting ? 'Envoi en cours…' : 'Soumettre au gestionnaire'}
        </Button>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function NouvelleDemande() {
  const { currentUser } = useAuth()
  const { articles, programmes, addDemande, findArticle } = useAppData()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const searchRef = useRef(null)
  const preselectDone = useRef(false)

  const [choixProgramme, setProgrammeId] = useState('')
  // Par défaut : le premier programme (les programmes se chargent après l'authentification).
  const programmeId = choixProgramme || programmes[0]?.id || ''
  const [query, setQuery] = useState('')
  const [categorie, setCategorie] = useState('all')
  const [lignes, setLignes] = useState([])
  const [motif, setMotif] = useState('')
  const [stockIssues, setStockIssues] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [cartOpen, setCartOpen] = useState(false)
  const [pendingProgramme, setPendingProgramme] = useState(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [announce, setAnnounce] = useState('')
  const [flights, setFlights] = useState([])
  const [bump, setBump] = useState(0)
  const deskIconRef = useRef(null)
  const mobileIconRef = useRef(null)
  const flightId = useRef(0)

  // Article présélectionné depuis le catalogue (?article=…), appliqué une fois les articles chargés.
  useEffect(() => {
    if (preselectDone.current) return
    const preselect = searchParams.get('article')
    if (!preselect) {
      preselectDone.current = true
      return
    }
    const article = findArticle(preselect)
    if (!article) return
    preselectDone.current = true
    setProgrammeId(article.programmeId)
    if (article.stock > 0) {
      setLignes((prev) => (prev.some((l) => l.articleId === preselect) ? prev : [...prev, { articleId: preselect, quantite: 1 }]))
    }
  }, [articles, findArticle, searchParams])

  // Raccourci « / » pour aller à la recherche.
  useEffect(() => {
    function onKey(e) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey) return
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      e.preventDefault()
      searchRef.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const disponibles = useMemo(
    () => articles.filter((a) => a.statut === 'disponible' && a.programmeId === programmeId),
    [articles, programmeId]
  )

  const categories = useMemo(() => {
    const counts = new Map()
    disponibles.forEach((a) => counts.set(a.categorie, (counts.get(a.categorie) || 0) + 1))
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0], 'fr'))
  }, [disponibles])

  const visibles = useMemo(() => {
    const q = normalize(query.trim())
    return disponibles
      .filter((a) => categorie === 'all' || a.categorie === categorie)
      .filter((a) => !q || normalize(a.designation).includes(q) || normalize(a.reference).includes(q))
      .sort((a, b) => {
        const ruptureA = a.stock <= 0 ? 1 : 0
        const ruptureB = b.stock <= 0 ? 1 : 0
        if (ruptureA !== ruptureB) return ruptureA - ruptureB
        return a.designation.localeCompare(b.designation, 'fr')
      })
  }, [disponibles, query, categorie])

  const qtyById = useMemo(() => new Map(lignes.map((l) => [l.articleId, l.quantite])), [lignes])
  const totalUnites = lignes.reduce((s, l) => s + l.quantite, 0)

  function launchFlight(event) {
    if (!event?.currentTarget || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const target = [deskIconRef.current, mobileIconRef.current].find((el) => el && el.getClientRects().length > 0)
    const card = event.currentTarget.closest('li')
    if (!target || !card) return
    const from = card.getBoundingClientRect()
    const to = target.getBoundingClientRect()
    const id = ++flightId.current
    setFlights((f) => [
      ...f,
      {
        id,
        from: { x: from.right - 32, y: from.top + 26 },
        to: { x: to.left + to.width / 2, y: to.top + to.height / 2 },
      },
    ])
  }

  function landFlight(id) {
    setFlights((f) => f.filter((x) => x.id !== id))
    setBump((b) => b + 1)
  }

  function addOne(article, event) {
    if (article.stock <= 0) return
    const current = qtyById.get(article.id) || 0
    if (current < article.stock) launchFlight(event)
    setSubmitError('')
    setLignes((prev) => {
      const existing = prev.find((l) => l.articleId === article.id)
      if (existing) {
        return prev.map((l) => (l.articleId === article.id ? { ...l, quantite: Math.min(article.stock, l.quantite + 1) } : l))
      }
      return [...prev, { articleId: article.id, quantite: 1 }]
    })
    setAnnounce(`${article.designation} : ${Math.min(article.stock, current + 1)} dans la demande`)
  }

  function setQuantite(id, quantite) {
    setLignes((prev) => prev.map((l) => (l.articleId === id ? { ...l, quantite } : l)))
  }

  function removeLigne(id) {
    const article = findArticle(id)
    setLignes((prev) => prev.filter((l) => l.articleId !== id))
    if (article) setAnnounce(`${article.designation} retiré de la demande`)
  }

  function requestProgrammeChange(id) {
    if (id === programmeId) return
    if (lignes.length > 0) setPendingProgramme(id)
    else applyProgrammeChange(id)
  }

  function applyProgrammeChange(id) {
    setProgrammeId(id)
    setLignes([])
    setCategorie('all')
    setPendingProgramme(null)
  }

  function onSearchKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault()
      const first = visibles.find((a) => a.stock > 0)
      if (first) addOne(first)
    } else if (e.key === 'Escape') {
      setQuery('')
    }
  }

  async function handleSubmit() {
    if (lignes.length === 0 || submitting) return
    setSubmitError('')

    const issues = lignes
      .map((l) => ({ ligne: l, article: findArticle(l.articleId) }))
      .filter(({ ligne, article }) => article && ligne.quantite > article.stock)
    if (issues.length > 0) {
      setStockIssues(issues)
      return
    }

    // Récapitulatif à valider avant l'envoi définitif.
    setCartOpen(false)
    setConfirmOpen(true)
  }

  async function confirmSubmit() {
    if (submitting) return
    setSubmitting(true)
    setSubmitError('')
    try {
      const demande = await addDemande({ demandeurId: currentUser.id, lignes, motif })
      setConfirmOpen(false)
      navigate(`/app/mes-demandes/${demande.id}`)
    } catch (err) {
      setSubmitError(err.message || "La demande n'a pas pu être envoyée. Réessayez.")
      setSubmitting(false)
    }
  }

  const programmeCourant = programmes.find((p) => p.id === programmeId)

  const cartProps = {
    lignes,
    findArticle,
    onChange: setQuantite,
    onRemove: removeLigne,
    onClear: () => setLignes([]),
    motif,
    setMotif,
    onSubmit: handleSubmit,
    submitting,
    error: submitError,
  }

  if (programmes.length === 0) {
    return (
      <div>
        <PageHeader eyebrow="Expression de besoin" title="Nouvelle demande" />
        <EmptyState
          icon={FolderKanban}
          title="Aucun programme rattaché"
          description="Vous n'êtes rattaché à aucun programme. Contactez un administrateur pour pouvoir soumettre une expression de besoin."
        />
      </div>
    )
  }

  return (
    <div className="pb-24 lg:pb-0">
      <p className="sr-only" aria-live="polite">{announce}</p>

      <PageHeader
        eyebrow="Expression de besoin"
        title="Composez votre demande"
        description="Touchez un article pour l'ajouter, ajustez les quantités, puis soumettez. Astuce : tapez « / » pour rechercher et Entrée pour ajouter le premier résultat."
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
        {/* ---------- Colonne articles ---------- */}
        <section aria-label="Choix des articles" className="min-w-0">
          {programmes.length > 1 ? (
            <div className="animate-fade-up mb-4">
              <p className="mb-2 text-xs font-medium text-muted">Programme</p>
              <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Programme">
                {programmes.map((p) => {
                  const active = p.id === programmeId
                  return (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => requestProgrammeChange(p.id)}
                      className={`relative flex shrink-0 items-center gap-2 rounded-md border px-3.5 py-2 text-sm font-medium transition-colors duration-200 ${
                        active ? 'border-vert-3 text-white' : 'border-line bg-surface text-muted hover:border-ink/25 hover:text-ink'
                      }`}
                    >
                      {active ? (
                        <motion.span layoutId="programme-pill" className="absolute inset-0 rounded-[5px] bg-vert-3" transition={spring.snappy} aria-hidden="true" />
                      ) : null}
                      <FolderKanban size={15} className={`relative ${active ? 'text-jaune' : ''}`} aria-hidden="true" />
                      <span className="relative">{p.nom}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          ) : null}

          {/* Recherche */}
          <div className="animate-fade-up sticky top-16 z-20 -mx-1 mb-4 px-1 pt-1">
            <div className="relative">
              <Search size={18} className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onSearchKeyDown}
                aria-label="Rechercher un article"
                placeholder="Rechercher un article par nom ou référence…"
                className="h-12 w-full rounded-md border border-line bg-surface pl-11 pr-12 text-[0.95rem] text-ink shadow-soft placeholder:text-muted"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    searchRef.current?.focus()
                  }}
                  className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-paper-2 text-muted hover:text-ink"
                  aria-label="Effacer la recherche"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-3.5 top-1/2 hidden -translate-y-1/2 rounded-md border border-line bg-paper px-1.5 py-0.5 font-mono text-[0.7rem] text-muted sm:block">
                  /
                </kbd>
              )}
            </div>
          </div>

          {/* Catégories */}
          {categories.length > 1 ? (
            <LayoutGroup id="categories"><div className="no-scrollbar animate-fade-up -mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Catégories">
              {[['all', disponibles.length], ...categories].map(([cat, count]) => {
                const active = categorie === cat
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategorie(cat)}
                    className={`relative flex shrink-0 items-center gap-1.5 rounded-sm border px-3 py-1.5 text-[0.8rem] font-semibold transition-colors duration-200 ${
                      active ? 'border-vert text-white' : 'border-line bg-surface text-muted hover:border-ink/25 hover:text-ink'
                    }`}
                  >
                    {active ? (
                      <motion.span layoutId="categorie-pill" className="absolute inset-0 bg-vert" transition={spring.snappy} aria-hidden="true" />
                    ) : null}
                    <span className="relative">{cat === 'all' ? 'Tout' : cat}</span>
                    <span className={`relative tabular text-[0.7rem] ${active ? 'text-white/75' : 'text-muted/70'}`}>{count}</span>
                  </button>
                )
              })}
            </div></LayoutGroup>
          ) : null}

          {/* Grille */}
          {disponibles.length === 0 ? (
            <EmptyState
              icon={PackageX}
              title="Aucun article disponible"
              description="Ce programme ne contient encore aucun article disponible. Rapprochez-vous de votre gestionnaire."
            />
          ) : visibles.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title={query ? `Aucun résultat pour « ${query} »` : 'Aucun article dans cette catégorie'}
              description="Essayez un autre mot-clé ou affichez toutes les catégories."
              action={
                <Button
                  size="sm"
                  onClick={() => {
                    setQuery('')
                    setCategorie('all')
                  }}
                >
                  Réinitialiser les filtres
                </Button>
              }
            />
          ) : (
            <ul className="relative grid grid-cols-1 gap-3.5 sm:grid-cols-2 2xl:grid-cols-3" aria-label="Articles disponibles">
              <AnimatePresence mode="popLayout" initial={false}>
              {visibles.map((a) => (
                <ArticleCard
                  key={a.id}
                  article={a}
                  quantite={qtyById.get(a.id) || 0}
                  onAdd={(e) => addOne(a, e)}
                  onChange={(v) => setQuantite(a.id, v)}
                  onRemove={() => removeLigne(a.id)}
                />
              ))}
              </AnimatePresence>
            </ul>
          )}
        </section>

        {/* ---------- Panier (bureau) ---------- */}
        <aside
          aria-label="Ma demande"
          className="animate-fade-up sticky top-20 hidden max-h-[calc(100dvh-6.5rem)] overflow-hidden rounded-lg border border-line bg-surface shadow-lift lg:flex lg:flex-col"
        >
          <div className="tg-rule h-[3px] shrink-0" aria-hidden="true" />
          <CartPanel {...cartProps} iconRef={deskIconRef} bump={bump} />
        </aside>
      </div>

      {/* ---------- Barre panier (mobile) ---------- */}
      <AnimatePresence>
        {lignes.length > 0 && !cartOpen ? (
          <motion.div
            className="fixed inset-x-3 bottom-3 z-40 lg:hidden"
            initial={{ y: 120 }}
            animate={{ y: 0 }}
            exit={{ y: 120 }}
            transition={spring.soft}
          >
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="flex w-full items-center justify-between gap-3 overflow-hidden rounded-lg bg-vert-3 px-4 py-3 text-left text-white shadow-lift transition-transform active:scale-[0.98]"
            >
              <span className="flex items-center gap-3">
                <motion.span
                  ref={mobileIconRef}
                  key={bump}
                  animate={bump ? { scale: [1, 1.2, 0.94, 1] } : {}}
                  transition={{ duration: 0.45 }}
                  className="relative flex h-10 w-10 items-center justify-center rounded-md bg-white/10 text-jaune"
                >
                  <ShoppingBag size={18} aria-hidden="true" />
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-sm bg-rouge px-1 text-[0.68rem] font-bold text-white">
                    <Rolling value={lignes.length} />
                  </span>
                </motion.span>
                <span>
                  <span className="block text-sm font-semibold">Voir ma demande</span>
                  <span className="block text-xs text-white/60">
                    {plural(lignes.length, 'article')} · {plural(totalUnites, 'unité')}
                  </span>
                </span>
              </span>
              <ChevronUp size={20} className="text-jaune" aria-hidden="true" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ---------- Tiroir panier (mobile) ---------- */}
      <AnimatePresence>
        {cartOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Ma demande">
            <motion.div
              className="absolute inset-0 bg-ink-2/55"
              onClick={() => setCartOpen(false)}
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col overflow-hidden rounded-t-xl border-t-4 border-vert bg-surface shadow-lift"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.45, ease: ease.out }}
            >
              <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-paper-2" aria-hidden="true" />
              <CartPanel {...cartProps} onClose={() => setCartOpen(false)} bump={bump} />
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>

      <FlyLayer flights={flights} onDone={landFlight} />

      {/* ---------- Changement de programme ---------- */}
      <Modal open={!!pendingProgramme} onClose={() => setPendingProgramme(null)} title="Changer de programme ?">
        <p className="text-sm text-muted">
          Une demande ne peut porter que sur les articles d'un seul programme. Les{' '}
          <span className="font-semibold text-ink">{plural(lignes.length, 'article')}</span> déjà choisis seront retirés.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setPendingProgramme(null)}>Annuler</Button>
          <Button variant="primary" onClick={() => applyProgrammeChange(pendingProgramme)}>Changer de programme</Button>
        </div>
      </Modal>

      {/* ---------- Confirmation d'envoi ---------- */}
      <Modal
        open={confirmOpen}
        onClose={() => {
          if (!submitting) setConfirmOpen(false)
        }}
        title="Confirmer l'envoi de la demande"
        width="max-w-lg"
      >
        <p className="text-sm leading-relaxed text-muted">
          Vérifiez votre expression de besoin. Une fois envoyée, elle ne peut plus être modifiée.
        </p>

        <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line text-sm">
          <div className="bg-paper px-3 py-2.5">
            <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-muted">Programme</dt>
            <dd className="mt-0.5 font-semibold text-ink">{programmeCourant?.nom || '-'}</dd>
          </div>
          <div className="bg-paper px-3 py-2.5">
            <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-muted">Total</dt>
            <dd className="mt-0.5 font-semibold text-ink tabular">
              {plural(lignes.length, 'article')} · {plural(totalUnites, 'unité')}
            </dd>
          </div>
        </dl>

        <ul className="scroll-thin mt-3 max-h-56 divide-y divide-line overflow-y-auto rounded-md border border-line">
          {lignes.map((l, i) => {
            const article = findArticle(l.articleId)
            if (!article) return null
            return (
              <motion.li
                key={l.articleId}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, ease: ease.out, delay: 0.1 + i * 0.04 }}
                className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium text-ink">{article.designation}</span>
                  <span className="block font-mono text-[0.7rem] text-muted">{article.reference}</span>
                </span>
                <span className="shrink-0 font-semibold tabular text-ink">
                  {l.quantite} <span className="font-normal text-muted">{uniteLabel(l.quantite, article.unite)}</span>
                </span>
              </motion.li>
            )
          })}
        </ul>

        {motif.trim() ? (
          <div className="mt-3 border-l-[3px] border-line pl-3 text-sm">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-muted">Motif</p>
            <p className="mt-0.5 text-ink">{motif}</p>
          </div>
        ) : null}

        <p className="mt-4 flex items-start gap-2 bg-vert-bg px-3 py-2.5 text-xs leading-relaxed text-vert-2">
          <BellRing size={15} className="mt-px shrink-0" aria-hidden="true" />
          Le gestionnaire du programme sera alerté immédiatement (notification et e-mail). Vous n'avez pas besoin de le prévenir.
        </p>

        {submitError ? (
          <p role="alert" className="mt-3 flex items-start gap-1.5 border-l-[3px] border-danger bg-danger-bg px-3 py-2 text-xs font-medium text-danger">
            <TriangleAlert size={14} className="mt-px shrink-0" aria-hidden="true" /> {submitError}
          </p>
        ) : null}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={() => setConfirmOpen(false)} disabled={submitting}>
            Revenir à la demande
          </Button>
          <Button variant="vert" icon={Send} loading={submitting} onClick={confirmSubmit} autoFocus>
            {submitting ? 'Envoi en cours…' : "Confirmer l'envoi"}
          </Button>
        </div>
      </Modal>

      {/* ---------- Stock insuffisant ---------- */}
      <Modal open={!!stockIssues} onClose={() => setStockIssues(null)} title="Stock insuffisant">
        <div className="flex gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-danger-bg text-danger">
            <PackageX size={20} aria-hidden="true" />
          </div>
          <p className="text-sm text-muted">
            La quantité demandée dépasse le stock disponible pour {stockIssues?.length > 1 ? 'ces articles' : 'cet article'}.
            Retirez-{stockIssues?.length > 1 ? 'les' : 'le'} ou diminuez la quantité avant de soumettre.
          </p>
        </div>
        <ul className="mt-4 space-y-2">
          {stockIssues?.map(({ ligne, article }) => (
            <li key={ligne.articleId} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-danger/30 bg-danger-bg px-3 py-2 text-sm">
              <span className="font-medium text-ink">{article.designation}</span>
              <span className="tabular text-danger">
                {ligne.quantite} demandé{ligne.quantite > 1 ? 's' : ''} / {article.stock} {uniteLabel(article.stock, article.unite)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex justify-end">
          <Button variant="vert" onClick={() => setStockIssues(null)}>Compris</Button>
        </div>
      </Modal>
    </div>
  )
}
