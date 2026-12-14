import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import {
  ChevronRight,
  Boxes,
  TriangleAlert,
  Clock3,
  CircleCheck,
  XCircle,
  ArrowUpFromLine,
  ArrowRight,
  ArrowUpRight,
  CircleCheckBig,
  Inbox,
} from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { stockLevel, stockLevelConfig } from '../../utils/status'
import { formatDate, formatNumber, uniteLabel } from '../../utils/format'
import { useCountUp } from '../../utils/useCountUp'
import StatusPill from '../../components/StatusPill'
import StockGauge from '../../components/StockGauge'
import { motion } from 'motion/react'
import { MaskLines } from '../../components/motion'
import { ease, listVariants, itemVariants } from '../../components/motionPresets'
import { buttonClasses } from '../../components/buttonStyles'

const monthLabels = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']

const tones = {
  ink: 'bg-ink',
  danger: 'bg-danger',
  warn: 'bg-jaune',
  ok: 'bg-ok',
  vert: 'bg-vert',
}

function StatCard({ label, value, suffix, href, icon: Icon, tone }) {
  const animated = useCountUp(value)
  return (
    <motion.li variants={itemVariants} className="relative bg-surface">
      <Link
        to={href}
        className="group relative flex h-full flex-col justify-between gap-6 p-4 transition-colors duration-300 hover:bg-paper sm:p-5"
      >
        <motion.span
          aria-hidden="true"
          className={`absolute left-0 top-0 h-[3px] w-10 origin-left ${tones[tone]} transition-[width] duration-500 ease-[var(--ease-out-soft)] group-hover:w-full`}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.8, ease: ease.out, delay: 0.3 }}
        />
        <div className="flex items-start justify-between gap-2 text-muted">
          <p className="text-[0.72rem] font-semibold uppercase leading-snug tracking-[0.08em]">{label}</p>
          <Icon size={17} strokeWidth={1.75} className="shrink-0 transition-[transform,color] duration-300 group-hover:-translate-y-0.5 group-hover:text-ink" aria-hidden="true" />
        </div>
        <p className="flex items-end justify-between font-display text-[2.4rem] font-semibold leading-none tracking-[-0.03em] text-ink tabular">
          <span>
            {formatNumber(animated)}
            {suffix ? <span className="ml-1 font-sans text-xs font-medium tracking-normal text-muted">{suffix}</span> : null}
          </span>
          <ArrowUpRight
            size={18}
            className="mb-1 text-vert opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
            aria-hidden="true"
          />
        </p>
      </Link>
    </motion.li>
  )
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-md border border-line bg-surface px-3 py-2 text-xs shadow-lift">
      <p className="mb-1 font-semibold text-ink">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center gap-2 text-muted">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} aria-hidden="true" />
          {p.name} : <span className="font-semibold tabular text-ink">{formatNumber(p.value)}</span>
        </p>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const { articles, demandes, mouvements, findUser } = useAppData()

  const stockTotal = articles.reduce((sum, a) => sum + a.stock, 0)
  const actifs = articles.filter((a) => a.statut === 'disponible')
  const articlesCritiques = actifs.filter((a) => stockLevel(a.stock, a.seuil) === 'critique')
  const alertes = actifs
    .filter((a) => stockLevel(a.stock, a.seuil) !== 'normal')
    .sort((a, b) => a.stock / Math.max(a.seuil, 1) - b.stock / Math.max(b.seuil, 1))
  const enAttente = demandes.filter((d) => d.statut === 'en_attente').sort((a, b) => (a.date < b.date ? 1 : -1))
  const approuvees = demandes.filter((d) => d.statut === 'approuvee')
  const rejetees = demandes.filter((d) => d.statut === 'rejetee')

  const now = new Date()
  const sortiesCeMois = mouvements
    .filter((m) => {
      const d = new Date(m.date)
      return m.type === 'sortie' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    })
    .reduce((sum, m) => sum + m.quantite, 0)

  const stats = [
    { label: 'Unités en stock', value: stockTotal, href: '/gestion/articles', icon: Boxes, tone: 'ink' },
    { label: 'Articles en seuil critique', value: articlesCritiques.length, href: '/gestion/alertes', icon: TriangleAlert, tone: 'danger' },
    { label: 'Demandes en attente', value: enAttente.length, href: '/gestion/demandes?statut=en_attente', icon: Clock3, tone: 'warn' },
    { label: 'Demandes approuvées', value: approuvees.length, href: '/gestion/demandes?statut=approuvee', icon: CircleCheck, tone: 'ok' },
    { label: 'Demandes rejetées', value: rejetees.length, href: '/gestion/demandes?statut=rejetee', icon: XCircle, tone: 'danger' },
    { label: 'Unités sorties ce mois-ci', value: sortiesCeMois, href: '/gestion/historique?onglet=sorties&periode=mois', icon: ArrowUpFromLine, tone: 'vert' },
  ]

  const chartData = useMemo(() => {
    const byMonth = {}
    mouvements.forEach((m) => {
      const d = new Date(m.date)
      const key = `${d.getFullYear()}-${d.getMonth()}`
      if (!byMonth[key]) byMonth[key] = { key, label: monthLabels[d.getMonth()], entrees: 0, sorties: 0, order: d.getFullYear() * 12 + d.getMonth() }
      byMonth[key][m.type === 'entree' ? 'entrees' : 'sorties'] += m.quantite
    })
    return Object.values(byMonth).sort((a, b) => a.order - b.order)
  }, [mouvements])

  return (
    <div>
      {/* ---------- Bandeau ---------- */}
      <section className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 border-b border-line pb-8">
        <div className="min-w-0 max-w-3xl">
          <motion.p
            className="mb-3 flex items-center gap-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-vert"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: ease.out }}
          >
            <span className="h-px w-6 bg-vert" aria-hidden="true" />
            Tableau de bord · {formatDate(new Date().toISOString())}
          </motion.p>
          <h1 className="text-[2.2rem] leading-[1.05] text-ink sm:text-5xl">
            {enAttente.length > 0 ? (
              <MaskLines
                lines={[
                  <>
                    <span className="relative inline-block">
                      <span className="relative z-10">{enAttente.length} demande{enAttente.length > 1 ? 's' : ''}</span>
                      <motion.span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-[0.08em] -z-0 h-[0.32em] origin-left bg-jaune"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.8, ease: ease.inOut, delay: 0.7 }}
                      />
                    </span>
                  </>,
                  <em key="e" className="font-normal italic text-muted">
                    attend{enAttente.length > 1 ? 'ent' : ''} votre décision.
                  </em>,
                ]}
              />
            ) : (
              <MaskLines lines={['Tout est à jour.', <em key="e" className="font-normal italic text-muted">Aucune demande en attente.</em>]} />
            )}
          </h1>
          <motion.p
            className="mt-4 flex items-center gap-2 text-[0.92rem] text-muted"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <span className={`h-2 w-2 rounded-full ${alertes.length > 0 ? 'bg-danger' : 'bg-ok'}`} aria-hidden="true" />
            {alertes.length > 0
              ? `${alertes.length} article${alertes.length > 1 ? 's sont' : ' est'} sous le seuil minimum. Pensez au réapprovisionnement.`
              : 'Tous les articles sont à un niveau de stock normal.'}
          </motion.p>
        </div>
        {enAttente.length > 0 ? (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: ease.out, delay: 0.55 }}>
            <Link to="/gestion/demandes?statut=en_attente" className={buttonClasses('vert', 'lg')}>
              Traiter les demandes
              <ArrowRight size={18} className="transition-transform duration-300 group-hover/btn:translate-x-1" aria-hidden="true" />
            </Link>
          </motion.div>
        ) : null}
      </section>

      {/* ---------- Indicateurs ---------- */}
      <motion.ul
        className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3 xl:grid-cols-6"
        initial="hidden"
        animate="show"
        variants={listVariants}
      >
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </motion.ul>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5 [&>section]:[animation-delay:120ms]">
        {/* ---------- Graphique ---------- */}
        <section className="animate-fade-up rounded-lg border border-line bg-surface p-5 shadow-soft lg:col-span-3 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">Mouvements de stock</h2>
              <p className="text-xs text-muted">Entrées et sorties par mois</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted">
              <span className="flex items-center gap-1.5"><span className="h-[3px] w-4 bg-vert" aria-hidden="true" /> Entrées</span>
              <span className="flex items-center gap-1.5"><span className="h-[3px] w-4 bg-jaune-2" aria-hidden="true" /> Sorties</span>
            </div>
          </div>
          {chartData.length === 0 ? (
            <div className="flex h-[240px] flex-col items-center justify-center gap-2 text-center">
              <Inbox size={22} className="text-muted" aria-hidden="true" />
              <p className="text-sm text-muted">Aucun mouvement enregistré pour le moment.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240} minHeight={240}>
              <AreaChart data={chartData} margin={{ left: -18, right: 8, top: 4 }}>
                <CartesianGrid stroke="#e2e0d7" strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#5a6761' }} axisLine={false} tickLine={false} dy={6} />
                <YAxis tick={{ fontSize: 11, fill: '#5a6761' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#0f1d17', strokeOpacity: 0.12, strokeWidth: 1 }} />
                <Area type="linear" dataKey="entrees" name="Entrées" stroke="#006a4e" strokeWidth={2} fill="#006a4e" fillOpacity={0.07} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }} animationDuration={1400} animationEasing="ease-out" />
                <Area type="linear" dataKey="sorties" name="Sorties" stroke="#b38900" strokeWidth={2} fill="#ffce00" fillOpacity={0.12} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }} animationDuration={1400} animationEasing="ease-out" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </section>

        {/* ---------- Demandes en attente ---------- */}
        <section className="animate-fade-up rounded-lg border border-line bg-surface p-5 shadow-soft lg:col-span-2 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">Demandes en attente</h2>
            <Link to="/gestion/demandes" className="flex items-center gap-0.5 text-xs font-semibold text-vert hover:text-vert-2">
              Tout voir <ChevronRight size={14} aria-hidden="true" />
            </Link>
          </div>
          {enAttente.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-10 text-center">
              <CircleCheckBig size={26} className="text-ok" aria-hidden="true" />
              <p className="text-sm text-muted">Aucune demande en attente.</p>
            </div>
          ) : (
            <ul className="stagger space-y-2">
              {enAttente.slice(0, 5).map((d) => {
                const demandeur = findUser(d.demandeurId)
                return (
                  <li key={d.id}>
                    <Link
                      to={`/gestion/demandes/${d.id}`}
                      className="group flex items-center gap-3 rounded-md border border-line px-3 py-2.5 transition-all duration-200 hover:border-vert/40 hover:bg-vert-bg/40"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-warn-bg text-warn">
                        <Clock3 size={16} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ink">{demandeur?.nom || d.numero}</span>
                        <span className="block truncate text-xs text-muted">
                          <span className="font-mono">{d.numero}</span> · {formatDate(d.date)} · {d.lignes.length} article{d.lignes.length > 1 ? 's' : ''}
                        </span>
                      </span>
                      <ChevronRight size={16} className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      {/* ---------- Alertes ---------- */}
      <section className="animate-fade-up mt-6 rounded-lg [animation-delay:200ms] border border-line bg-surface p-5 shadow-soft sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">Articles en alerte de seuil</h2>
          <Link to="/gestion/alertes" className="flex items-center gap-0.5 text-xs font-semibold text-vert hover:text-vert-2">
            Voir toutes les alertes <ChevronRight size={14} aria-hidden="true" />
          </Link>
        </div>
        {alertes.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <CircleCheckBig size={26} className="text-ok" aria-hidden="true" />
            <p className="text-sm text-muted">Tous les articles sont à un niveau normal.</p>
          </div>
        ) : (
          <ul className="stagger grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {alertes.slice(0, 6).map((a) => {
              const level = stockLevel(a.stock, a.seuil)
              return (
                <li key={a.id}>
                  <Link
                    to={`/gestion/articles/${a.id}`}
                    className="block rounded-md border border-line p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="min-w-0 truncate text-sm font-semibold text-ink">{a.designation}</p>
                      <StatusPill config={stockLevelConfig[level]} size="sm" />
                    </div>
                    <p className="mt-1 text-xs tabular text-muted">
                      <span className="font-semibold text-ink">{a.stock}</span> / seuil {a.seuil} {uniteLabel(a.seuil, a.unite)}
                    </p>
                    <StockGauge stock={a.stock} seuil={a.seuil} className="mt-2.5" />
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
