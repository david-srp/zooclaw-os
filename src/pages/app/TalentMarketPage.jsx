import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  Star,
  Download,
  Sparkles,
  Check,
  CheckCircle2,
  MessageSquare,
  Eye,
  Plug,
  Layers,
  FileText,
  ArrowRight,
  ShieldCheck,
  Filter,
  X,
  Briefcase,
  Receipt,
  Users,
} from 'lucide-react'
import { AGENTS } from '../../lib/agents.js'
import { MARKET_EXTRA, MARKET_CATEGORIES, ACCOUNT } from '../../lib/data.js'
import { PLANS, planById, money } from '../../lib/pricing.js'
import {
  Button,
  Card,
  Divider,
  Eyebrow,
  Emph,
  Pill,
  TagMono,
  Input,
  Select,
  KPI,
  EmptyState,
  cn,
} from '../../components/ui.jsx'
import { useOverlay } from '../../components/overlay.jsx'

/* ------------------------------------------------------------------ helpers */

// Map each market entry to a category bucket used by the filter chips.
const CATEGORY_BY_ID = {
  'product-trend': 'Sourcing & Selection',
  'listing-optimizer': 'Listing & Content',
  'ads-performance': 'Advertising',
  'social-content': 'Listing & Content',
  'support-review': 'Customer & Reviews',
  'business-report': 'Operations & Finance',
  'inventory-logistics': 'Operations & Finance',
  'pricing-strategist': 'Operations & Finance',
  compliance: 'Customer & Reviews',
  influencer: 'Advertising',
}

// Synthetic enrichment for MARKET_EXTRA entries (which carry a thinner shape than AGENTS).
const EXTRA_DETAIL = {
  'inventory-logistics': {
    bio: 'Cargo forecasts demand per SKU, predicts stock-outs before they hurt rank, and drafts replenishment POs sized to your lead times.',
    skills: ['Demand Forecast', 'Stock-out Risk', 'Replenishment PO', 'Lead-time Watch'],
    deliverables: ['Weekly Replenishment Plan', 'Stock-out Risk Board', 'Inbound FBA Schedule'],
  },
  'pricing-strategist': {
    bio: 'Vera watches the Buy Box minute-by-minute, models price elasticity, and proposes guarded repricing moves that protect margin.',
    skills: ['Buy Box Watch', 'Price Elasticity', 'Guarded Repricing', 'Competitor Pricing'],
    deliverables: ['Buy Box Defense Report', 'Repricing Playbook', 'Margin Guardrails'],
  },
  compliance: {
    bio: 'Cole monitors marketplace policy changes and account-health signals, flagging risks to listings and accounts before suspensions hit.',
    skills: ['Policy Watch', 'Account Health', 'Listing Compliance', 'Appeal Drafts'],
    deliverables: ['Account Health Digest', 'Policy Change Brief', 'Suspension Appeal Draft'],
  },
  influencer: {
    bio: 'Remy sources on-brand creators, runs outreach, and tracks affiliate ROI so every collaboration earns its keep.',
    skills: ['Creator Sourcing', 'Outreach Sequences', 'Affiliate ROI', 'Brief Builder'],
    deliverables: ['Creator Shortlist', 'Outreach Pack', 'Affiliate ROI Report'],
  },
}

// Build a normalized market record from either an AGENT (hired) or MARKET_EXTRA (not hired).
function buildMarketList() {
  const hired = AGENTS.map((a) => ({
    id: a.id,
    name: a.name,
    role: a.role,
    short: a.short,
    bio: a.bio,
    render: a.render,
    poster: a.poster || a.render,
    card: a.card || a.render,
    platforms: a.platforms,
    skills: a.skills,
    connectors: a.connectors,
    deliverables: a.deliverables,
    rating: a.rating,
    installs: a.installs,
    price: 300,
    hired: true,
    status: a.status,
    realAgent: true,
  }))
  const extra = MARKET_EXTRA.map((m) => {
    const d = EXTRA_DETAIL[m.id] || {}
    return {
      id: m.id,
      name: m.name,
      role: m.role,
      short: m.short,
      bio: d.bio || m.short,
      render: m.render,
      poster: m.poster || m.render,
      card: m.card || m.render,
      platforms: m.platforms,
      skills: d.skills || [],
      connectors: m.connectors || [],
      deliverables: d.deliverables || [],
      rating: m.rating,
      installs: m.installs,
      price: m.price || 300,
      hired: false,
      status: 'offline',
      realAgent: false,
    }
  })
  return [...hired, ...extra]
}

const SORTS = [
  { value: 'popular', label: 'Most installed' },
  { value: 'rating', label: 'Top rated' },
  { value: 'price-low', label: 'Price ↑' },
  { value: 'price-high', label: 'Price ↓' },
]

function installsToNum(s) {
  const n = parseFloat(s)
  return /k/i.test(s) ? n * 1000 : n
}

function Stars({ rating, size = 12 }) {
  const full = Math.round(rating)
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={size}
          className={i < full ? 'fill-amber-400 text-amber-400' : 'fill-zc-line text-zc-line'}
        />
      ))}
    </span>
  )
}

/* ------------------------------------------------------------------ page */

export default function TalentMarketPage() {
  const { openDrawer, openModal, toast } = useOverlay()

  const baseList = useMemo(buildMarketList, [])
  // hiredSet tracks live "hired" state so newly-hired add-ons flip card actions.
  const [hiredSet, setHiredSet] = useState(() => new Set(baseList.filter((m) => m.hired).map((m) => m.id)))
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [hiredOnly, setHiredOnly] = useState(false)
  const [sort, setSort] = useState('popular')

  const list = useMemo(() => baseList.map((m) => ({ ...m, hired: hiredSet.has(m.id) })), [baseList, hiredSet])

  const plan = planById(ACCOUNT.plan) || PLANS[1]

  const doHire = (m) => {
    setHiredSet((prev) => {
      const next = new Set(prev)
      next.add(m.id)
      return next
    })
    toast({ title: `Hired ${m.name}`, desc: `${m.role} added to your ${plan.name} plan`, tone: 'success' })
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let out = list.filter((m) => {
      if (hiredOnly && !m.hired) return false
      if (category !== 'All' && CATEGORY_BY_ID[m.id] !== category) return false
      if (q) {
        const hay = `${m.name} ${m.role} ${m.short} ${(m.skills || []).join(' ')} ${(m.platforms || []).join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    out = [...out].sort((a, b) => {
      if (sort === 'rating') return b.rating - a.rating
      if (sort === 'price-low') return a.price - b.price
      if (sort === 'price-high') return b.price - a.price
      return installsToNum(b.installs) - installsToNum(a.installs)
    })
    return out
  }, [list, query, category, hiredOnly, sort])

  const hiredCount = list.filter((m) => m.hired).length
  const availCount = list.length - hiredCount
  const monthlySpend = list.filter((m) => m.hired).reduce((s, m) => s + m.price, 0)

  /* --------------------------------------------------------- confirm-hire modal */
  const openHireConfirm = (m, afterClose) => {
    const prorated = Math.round(m.price * 0.6)
    openModal({
      title: `Hire ${m.name}`,
      subtitle: `${m.role} · add-on to your ${plan.name} plan`,
      size: 'md',
      render: () => (
        <div className="px-6 py-5">
          <div className="flex items-center gap-4">
            <span className="relative block h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-zc-ink ring-1 ring-zc-line">
              <img src={m.render} alt={m.name} className="h-full w-full object-cover" />
            </span>
            <div className="min-w-0">
              <p className="text-[15px] font-semibold tracking-tight text-zc-text">{m.name}</p>
              <p className="text-[13px] text-zc-text-2">{m.role}</p>
              <div className="mt-1 flex items-center gap-2 text-[12px] text-zc-text-3">
                <Stars rating={m.rating} />
                <span className="font-medium text-zc-text-2">{m.rating}</span>
                <span>·</span>
                <span>{m.installs} installs</span>
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-zc-line bg-zc-canvas/60 p-4">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-zc-text-2">Add-on price</span>
              <span className="font-semibold text-zc-text">{money(m.price)}/mo</span>
            </div>
            <Divider className="my-3" />
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-zc-text-2">Prorated this cycle</span>
              <span className="font-semibold text-zc-text">{money(prorated)}</span>
            </div>
            <p className="mt-3 text-[12px] leading-relaxed text-zc-text-3">
              {m.name} will be added to your <span className="font-medium text-zc-text-2">{plan.name}</span> plan as an
              add-on at <span className="font-medium text-zc-text-2">{money(m.price)}/mo</span>, prorated to your billing
              cycle. Renews monthly with your plan.
            </p>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-lg bg-zc-red-50 px-3 py-2.5 text-[12px] text-zc-red">
            <ShieldCheck size={15} className="mt-0.5 shrink-0" />
            <span>
              New employees start in <strong>review-first</strong> mode — every deliverable waits for your approval until
              you trust them.
            </span>
          </div>
        </div>
      ),
      footer: (close) => (
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12.5px] text-zc-text-3">Billed to {ACCOUNT.org}</span>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button
              variant="red"
              icon={Check}
              onClick={() => {
                doHire(m)
                close()
                afterClose?.()
              }}
            >
              Confirm — {money(m.price)}/mo
            </Button>
          </div>
        </div>
      ),
    })
  }

  /* --------------------------------------------------------- "add to a plan" modal */
  const openAddToPlan = (m) => {
    openModal({
      title: 'Add to a plan',
      subtitle: `Choose where ${m.name} should live`,
      size: 'lg',
      render: (close) => <AddToPlanBody m={m} onPick={close} toast={toast} />,
    })
  }

  /* --------------------------------------------------------- detail drawer */
  const openDetail = (m) => {
    openDrawer({
      title: m.name,
      subtitle: m.role,
      width: 'lg',
      render: () => (
        <EmployeeDetail
          m={m}
          plan={plan}
          onCompare={() => openCapabilityCompare(m)}
          onConnector={(c) => openConnectorInfo(c, m)}
          onDeliverable={(d) => openDeliverablePreview(d, m)}
        />
      ),
      footer: (close) =>
        m.hired ? (
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-emerald-600">
              <CheckCircle2 size={14} /> Hired · on your {plan.name} plan
            </span>
            {m.realAgent ? (
              <Button as={Link} to={`/app/chat/${m.id}`} variant="primary" icon={MessageSquare} onClick={close}>
                Open chat
              </Button>
            ) : (
              <Button
                variant="primary"
                icon={MessageSquare}
                onClick={() => {
                  close()
                  toast({ title: `Opening ${m.name}`, tone: 'info' })
                }}
              >
                Open chat
              </Button>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <Button
              variant="secondary"
              icon={Layers}
              onClick={() => {
                close()
                openAddToPlan(m)
              }}
            >
              Add to a plan
            </Button>
            <Button variant="red" icon={Check} onClick={() => openHireConfirm(m, close)}>
              Hire — {money(m.price)}/mo
            </Button>
          </div>
        ),
    })
  }

  /* --------------------------------------------------------- capability compare modal */
  const openCapabilityCompare = (m) => {
    const peers = list.filter((x) => CATEGORY_BY_ID[x.id] === CATEGORY_BY_ID[m.id] && x.id !== m.id).slice(0, 2)
    const cohort = [m, ...peers]
    openModal({
      title: 'Compare specialists',
      subtitle: CATEGORY_BY_ID[m.id],
      size: 'xl',
      render: () => (
        <div className="px-6 py-5">
          <div className="grid gap-3 sm:grid-cols-3">
            {cohort.map((c) => (
              <Card key={c.id} className="overflow-hidden">
                <div className="relative aspect-[4/3] bg-zc-ink">
                  <img src={c.render} alt={c.name} className="h-full w-full object-cover" />
                  {c.id === m.id && (
                    <span className="absolute left-2 top-2 rounded-full bg-zc-red px-2 py-0.5 text-[10px] font-semibold text-white">
                      Viewing
                    </span>
                  )}
                </div>
                <div className="p-3.5">
                  <p className="text-[13.5px] font-semibold tracking-tight text-zc-text">{c.name}</p>
                  <p className="text-[12px] text-zc-text-2">{c.role}</p>
                  <div className="mt-2 flex items-center gap-1.5 text-[11.5px] text-zc-text-3">
                    <Stars rating={c.rating} size={11} />
                    <span className="font-medium text-zc-text-2">{c.rating}</span>
                  </div>
                  <Divider className="my-3" />
                  <dl className="space-y-1.5 text-[12px]">
                    <Row label="Price" value={`${money(c.price)}/mo`} />
                    <Row label="Installs" value={c.installs} />
                    <Row label="Skills" value={`${c.skills.length}`} />
                    <Row
                      label="Status"
                      value={c.hired ? 'Hired' : 'Available'}
                      valueClass={c.hired ? 'text-emerald-600' : 'text-zc-text-2'}
                    />
                  </dl>
                </div>
              </Card>
            ))}
          </div>
        </div>
      ),
    })
  }

  /* --------------------------------------------------------- connector info modal */
  const openConnectorInfo = (c, m) => {
    openModal({
      title: c,
      subtitle: `Required connector for ${m.name}`,
      size: 'sm',
      render: () => (
        <div className="px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-zc-ink text-[15px] font-semibold text-white">
              {c.slice(0, 1)}
            </span>
            <div>
              <p className="text-[14px] font-semibold tracking-tight text-zc-text">{c}</p>
              <p className="text-[12.5px] text-zc-text-2">OAuth · read & write scope</p>
            </div>
          </div>
          <p className="mt-4 text-[13px] leading-relaxed text-zc-text-2">
            {m.name} needs <span className="font-medium text-zc-text">{c}</span> to work. If it isn't connected yet,
            you'll be prompted to authorize it after hiring.
          </p>
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-zc-canvas px-3 py-2.5 text-[12px] text-zc-text-2">
            <Plug size={14} className="text-zc-text-3" />
            Manage in Connectors → Customize
          </div>
        </div>
      ),
      footer: (close) => (
        <div className="flex justify-end">
          <Button as={Link} to="/app/customize" variant="secondary" icon={Plug} onClick={close}>
            Open Connectors
          </Button>
        </div>
      ),
    })
  }

  /* --------------------------------------------------------- deliverable preview modal */
  const openDeliverablePreview = (d, m) => {
    openModal({
      title: d,
      subtitle: `Sample deliverable from ${m.name}`,
      size: 'md',
      render: () => (
        <div className="px-6 py-5">
          <div className="rounded-xl border border-zc-line bg-zc-canvas/40 p-5">
            <div className="flex items-center gap-2 text-zc-text-3">
              <FileText size={16} />
              <span className="font-mono text-[11px] uppercase tracking-wide">Preview</span>
            </div>
            <h4 className="mt-2 text-[16px] font-semibold tracking-tight text-zc-text">{d}</h4>
            <p className="mt-1 text-[12.5px] text-zc-text-2">
              Auto-generated · {m.name} · {ACCOUNT.org}
            </p>
            <Divider className="my-4" />
            <div className="space-y-2.5">
              {[
                'Executive summary with the 3 moves that matter',
                'Evidence table — every claim backed by source data',
                'Recommended next actions, ranked by impact',
              ].map((line, i) => (
                <div key={i} className="flex items-start gap-2 text-[13px] text-zc-text-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-zc-red" />
                  {line}
                </div>
              ))}
            </div>
          </div>
          <p className="mt-4 text-[12px] text-zc-text-3">
            Real deliverables land in your Library and can be exported to Docs, Sheets, or Slides.
          </p>
        </div>
      ),
      footer: (close) => (
        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            icon={Download}
            onClick={() => {
              toast({ title: 'Sample downloaded', desc: d, tone: 'success' })
              close()
            }}
          >
            Download sample
          </Button>
          <Button variant="primary" onClick={close}>
            Close
          </Button>
        </div>
      ),
    })
  }

  /* --------------------------------------------------------- become-a-specialist modal */
  const openCreatorProgram = () => {
    openModal({
      title: 'Specialist Creator Program',
      subtitle: 'Publish your own digital employee to the Talent Market',
      size: 'md',
      render: () => (
        <div className="px-6 py-5">
          <p className="text-[13.5px] leading-relaxed text-zc-text-2">
            Built a workflow that consistently wins? Package it as a specialist and let other operators hire it. You set
            the price; ZooClaw handles hosting, billing, and updates.
          </p>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
            {[
              { k: 'Revenue share', v: '70%' },
              { k: 'Avg. price', v: '$320/mo' },
              { k: 'Time to publish', v: '~2 wks' },
            ].map((s) => (
              <div key={s.k} className="rounded-xl border border-zc-line bg-zc-canvas/50 px-3 py-3">
                <KPI label={s.k} value={s.v} />
              </div>
            ))}
          </div>
        </div>
      ),
      footer: (close) => (
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={close}>
            Maybe later
          </Button>
          <Button
            variant="red"
            icon={ArrowRight}
            onClick={() => {
              toast({ title: 'Request sent', desc: 'Our team will reach out shortly', tone: 'success' })
              close()
            }}
          >
            Request access
          </Button>
        </div>
      ),
    })
  }

  /* --------------------------------------------------------- manage hired roster drawer */
  const openManageRoster = () => {
    const hiredList = list.filter((m) => m.hired)
    openDrawer({
      title: 'Your hired team',
      subtitle: `${hiredList.length} digital employees · ${money(monthlySpend)}/mo`,
      width: 'md',
      render: () => (
        <div className="divide-y divide-zc-line">
          {hiredList.length === 0 ? (
            <EmptyState icon={Users} title="No employees yet" body="Hire a specialist to build your team." />
          ) : (
            hiredList.map((m) => (
              <div key={m.id} className="flex items-center gap-3 px-6 py-3.5">
                <span className="relative block h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-zc-ink ring-1 ring-zc-line">
                  <img src={m.render} alt={m.name} className="h-full w-full object-cover" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold tracking-tight text-zc-text">{m.name}</p>
                  <p className="truncate text-[12px] text-zc-text-2">{m.role}</p>
                </div>
                <span className="text-[12.5px] font-medium text-zc-text-2">{money(m.price)}/mo</span>
                {m.realAgent ? (
                  <Button as={Link} to={`/app/chat/${m.id}`} variant="ghost" size="sm" icon={MessageSquare} />
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={MessageSquare}
                    onClick={() => toast({ title: `Opening ${m.name}`, tone: 'info' })}
                  />
                )}
              </div>
            ))
          )}
        </div>
      ),
      footer: (close) => (
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12.5px] text-zc-text-3">Manage billing in your plan</span>
          <Button as={Link} to="/app/billing" variant="secondary" icon={Receipt} onClick={close}>
            View billing
          </Button>
        </div>
      ),
    })
  }

  return (
    <div className="mx-auto max-w-wide px-6 py-7 sm:px-8">
      {/* ----------------------------------------------------------- header */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Eyebrow className="mb-2">Talent Market</Eyebrow>
          <h1 className="text-[28px] font-semibold tracking-tight text-zc-text">
            Hire specialist <Emph>digital employees</Emph>
          </h1>
          <p className="mt-1.5 max-w-xl text-[13.5px] text-zc-text-2">
            An App Store for your store. Browse vetted specialists, preview their work, and add them to your plan in one
            click.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" icon={Sparkles} onClick={openCreatorProgram}>
            Become a creator
          </Button>
          <Button variant="secondary" icon={Users} onClick={openManageRoster}>
            Your team ({hiredCount})
          </Button>
        </div>
      </div>

      {/* ----------------------------------------------------------- stat strip */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          icon={Briefcase}
          label="In market"
          value={list.length}
          sub="specialists"
          onClick={() => {
            setHiredOnly(false)
            setCategory('All')
            setQuery('')
          }}
        />
        <StatCard
          icon={CheckCircle2}
          label="Hired"
          value={hiredCount}
          sub="on your plan"
          onClick={() => setHiredOnly(true)}
          active={hiredOnly}
        />
        <StatCard icon={Plug} label="Available" value={availCount} sub="ready to hire" onClick={() => setHiredOnly(false)} />
        <StatCard
          icon={Receipt}
          label="Monthly spend"
          value={money(monthlySpend)}
          sub={`${plan.name} plan`}
          onClick={openManageRoster}
        />
      </div>

      {/* ----------------------------------------------------------- controls */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* search — stays prominent, flex-1 */}
        <div className="relative w-full flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zc-text-3" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, role, skill, or platform…"
            className="pl-9 pr-9"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-zc-text-3 hover:text-zc-text"
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* single Sort dropdown + compact Hired toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <Select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort specialists"
            className="w-40"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                Sort: {s.label}
              </option>
            ))}
          </Select>
          <button
            type="button"
            role="switch"
            aria-checked={hiredOnly}
            aria-label="Show hired only"
            onClick={() => setHiredOnly((v) => !v)}
            className={cn(
              'inline-flex h-9.5 shrink-0 items-center gap-2 rounded-lg border px-3 text-[12.5px] font-medium transition-colors',
              hiredOnly
                ? 'border-zc-red bg-zc-red-50/50 text-zc-red'
                : 'border-zc-line bg-zc-paper text-zc-text-2 hover:bg-zc-canvas hover:text-zc-text',
            )}
          >
            <CheckCircle2 size={14} className={hiredOnly ? 'text-zc-red' : 'text-zc-text-3'} />
            Hired only
          </button>
        </div>
      </div>

      {/* category chips — single row, horizontal scroll (no wrap) */}
      <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Filter size={13} className="mr-1 shrink-0 text-zc-text-3" />
        {MARKET_CATEGORIES.map((c) => {
          const active = category === c
          const count = c === 'All' ? list.length : list.filter((m) => CATEGORY_BY_ID[m.id] === c).length
          return (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[12.5px] font-medium transition-colors',
                active
                  ? 'border-zc-red bg-zc-red text-white'
                  : 'border-zc-line bg-zc-paper text-zc-text-2 hover:bg-zc-canvas hover:text-zc-text',
              )}
            >
              {c}
              <span className={cn('text-[11px]', active ? 'text-white/70' : 'text-zc-text-3')}>{count}</span>
            </button>
          )
        })}
      </div>

      <Divider className="mt-5" />

      {/* ----------------------------------------------------------- grid */}
      <div className="mt-6">
        {filtered.length === 0 ? (
          <Card className="py-2">
            <EmptyState
              icon={Search}
              title="No specialists match"
              body="Try a different search, switch category, or turn off the Hired-only filter."
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setQuery('')
                    setCategory('All')
                    setHiredOnly(false)
                  }}
                >
                  Reset filters
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((m) => (
              <MarketCard
                key={m.id}
                m={m}
                onOpen={() => openDetail(m)}
                onHire={() => openHireConfirm(m)}
                onChat={m.realAgent ? null : () => toast({ title: `Opening ${m.name}`, tone: 'info' })}
              />
            ))}
          </div>
        )}
      </div>

      {/* ----------------------------------------------------------- creator banner */}
      <div className="mt-8 overflow-hidden rounded-2xl border border-zc-line bg-zc-ink">
        <div className="grid items-center gap-6 p-6 sm:p-8 md:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="zc-eyebrow mb-2 text-white/45">Specialist Creator Program</div>
            <h3 className="text-[22px] font-semibold tracking-tight text-white">
              Built a winning workflow? <span className="font-serif italic text-zc-red">Publish it.</span>
            </h3>
            <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-white/60">
              Turn your playbook into a hireable digital employee. Keep 70% of revenue — we handle hosting, billing, and
              updates.
            </p>
            <div className="mt-5 flex gap-2">
              <Button variant="red" icon={ArrowRight} onClick={openCreatorProgram}>
                Apply to publish
              </Button>
              <Button variant="dark" onClick={() => toast({ title: 'Guide opened', desc: 'Creator docs in a new tab', tone: 'info' })}>
                Read the guide
              </Button>
            </div>
          </div>
          <div className="relative hidden aspect-[16/10] overflow-hidden rounded-xl ring-1 ring-white/10 md:block">
            <img src="/agents/module-deliverables.png" alt="" className="h-full w-full object-cover" />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ subcomponents */

function Row({ label, value, valueClass }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-zc-text-3">{label}</dt>
      <dd className={cn('font-medium text-zc-text', valueClass)}>{value}</dd>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, sub, onClick, active }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'group flex items-center gap-3 rounded-xl border bg-zc-paper px-4 py-3 text-left shadow-card transition-colors',
        active ? 'border-zc-red/40 ring-1 ring-zc-red/20' : 'border-zc-line hover:border-zc-line-strong',
      )}
    >
      <span
        className={cn(
          'grid h-9 w-9 shrink-0 place-items-center rounded-lg',
          active ? 'bg-zc-red-50 text-zc-red' : 'bg-zc-canvas-2 text-zc-text-2',
        )}
      >
        <Icon size={16} />
      </span>
      <div className="min-w-0">
        <div className="text-[18px] font-semibold tracking-tight text-zc-text">{value}</div>
        <div className="truncate text-[11.5px] text-zc-text-3">
          {label} · {sub}
        </div>
      </div>
    </button>
  )
}

function MarketCard({ m, onOpen, onHire, onChat }) {
  return (
    <Card hover className="group flex flex-col overflow-hidden">
      {/* horizontal name-card image */}
      <button
        onClick={onOpen}
        className="relative block aspect-[3/2] w-full overflow-hidden bg-zc-ink text-left ring-1 ring-zc-line"
      >
        <img
          src={m.card}
          alt={m.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-zc-ink/92 via-zc-ink/40 to-transparent" />
        <span className="absolute right-3 top-3">
          {m.hired ? (
            <TagMono tone="emerald"><Check size={10} /> Hired</TagMono>
          ) : (
            <TagMono tone="glass">Available</TagMono>
          )}
        </span>
        <div className="absolute inset-y-0 right-0 flex w-[60%] flex-col justify-center p-4 text-right">
          <p className="text-[16px] font-bold tracking-tight text-white">{m.name}</p>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wide text-white/55">{m.role}</p>
          <div className="mt-2 flex flex-wrap justify-end gap-1">
            {m.platforms.slice(0, 3).map((p) => (
              <span key={p} className="rounded-full bg-white/12 px-1.5 py-0.5 text-[9.5px] font-medium text-white/85 backdrop-blur-sm">
                {p}
              </span>
            ))}
          </div>
        </div>
      </button>

      {/* body */}
      <div className="flex flex-1 flex-col p-4">
        <p className="line-clamp-2 text-[12.5px] leading-relaxed text-zc-text-2">{m.short}</p>

        <div className="mt-3 flex items-center gap-3 text-[12px] text-zc-text-3">
          <span className="inline-flex items-center gap-1 text-amber-500">
            <Star size={12} className="fill-amber-400 text-amber-400" />
            <span className="font-semibold text-zc-text">{m.rating}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Download size={12} />
            {m.installs}
          </span>
          <span className="ml-auto font-semibold text-zc-text">
            {money(m.price)}
            <span className="font-normal text-zc-text-3">/mo</span>
          </span>
        </div>

        <Divider className="my-3.5" />

        {/* action area */}
        {m.hired ? (
          <div className="flex items-center gap-2">
            <Pill className="bg-emerald-50 text-emerald-700">
              <Check size={11} /> Hired
            </Pill>
            {m.realAgent ? (
              <Button as={Link} to={`/app/chat/${m.id}`} variant="secondary" size="sm" icon={MessageSquare} className="ml-auto">
                Open chat
              </Button>
            ) : (
              <Button variant="secondary" size="sm" icon={MessageSquare} className="ml-auto" onClick={onChat}>
                Open chat
              </Button>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Button variant="red" size="sm" icon={Check} onClick={onHire} className="flex-1">
              Hire
            </Button>
            <Button variant="ghost" size="sm" icon={Eye} onClick={onOpen}>
              Preview
            </Button>
          </div>
        )}
      </div>
    </Card>
  )
}

function EmployeeDetail({ m, plan, onCompare, onConnector, onDeliverable }) {
  return (
    <div>
      {/* big render */}
      <div className="relative aspect-[3/2] w-full overflow-hidden bg-zc-ink">
        <img src={m.card} alt={m.name} className="h-full w-full object-cover" />
        <span className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
          <div>
            <h3 className="text-[22px] font-semibold tracking-tight text-white">{m.name}</h3>
            <p className="text-[13px] text-white/75">{m.role}</p>
          </div>
          {m.hired ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-1 text-[11px] font-semibold text-white">
              <Check size={12} /> Hired
            </span>
          ) : (
            <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
              {money(m.price)}/mo
            </span>
          )}
        </div>
      </div>

      <div className="space-y-6 px-6 py-5">
        {/* meta row */}
        <div className="grid grid-cols-3 gap-3">
          <MetaTile
            label="Rating"
            value={
              <span className="inline-flex items-center gap-1">
                <Star size={14} className="fill-amber-400 text-amber-400" />
                {m.rating}
              </span>
            }
          />
          <MetaTile label="Installs" value={m.installs} />
          <MetaTile label="Add-on" value={`${money(m.price)}/mo`} />
        </div>

        <p className="text-[13.5px] leading-relaxed text-zc-text-2">{m.bio}</p>

        {/* platforms */}
        <Section title="Platforms">
          <div className="flex flex-wrap gap-1.5">
            {m.platforms.map((p) => (
              <Pill key={p} tone="dark">
                {p}
              </Pill>
            ))}
          </div>
        </Section>

        {/* capabilities */}
        {m.skills.length > 0 && (
          <Section
            title="Capabilities"
            action={
              <button onClick={onCompare} className="text-[12px] font-medium text-zc-red hover:underline">
                Compare
              </button>
            }
          >
            <div className="flex flex-wrap gap-1.5">
              {m.skills.map((s) => (
                <Pill key={s} tone="neutral">
                  <Sparkles size={11} className="text-zc-red" />
                  {s}
                </Pill>
              ))}
            </div>
          </Section>
        )}

        {/* connectors */}
        {m.connectors.length > 0 && (
          <Section title="Required connectors">
            <div className="flex flex-wrap gap-1.5">
              {m.connectors.map((c) => (
                <button
                  key={c}
                  onClick={() => onConnector(c)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zc-line bg-zc-canvas px-2.5 py-1 text-[12px] font-medium text-zc-text-2 transition-colors hover:border-zc-line-strong hover:text-zc-text"
                >
                  <Plug size={12} className="text-zc-text-3" />
                  {c}
                </button>
              ))}
            </div>
          </Section>
        )}

        {/* deliverables */}
        {m.deliverables.length > 0 && (
          <Section title="Sample deliverables">
            <div className="space-y-1.5">
              {m.deliverables.map((d) => (
                <button
                  key={d}
                  onClick={() => onDeliverable(d)}
                  className="flex w-full items-center gap-3 rounded-lg border border-zc-line bg-zc-paper px-3 py-2.5 text-left transition-colors hover:bg-zc-canvas"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-zc-canvas-2 text-zc-text-2">
                    <FileText size={14} />
                  </span>
                  <span className="flex-1 text-[13px] font-medium text-zc-text">{d}</span>
                  <Eye size={14} className="text-zc-text-3" />
                </button>
              ))}
            </div>
          </Section>
        )}

        {/* plan note */}
        <div className="flex items-start gap-2.5 rounded-xl border border-zc-line bg-zc-canvas/50 p-3.5">
          <Layers size={15} className="mt-0.5 shrink-0 text-zc-text-3" />
          <p className="text-[12.5px] leading-relaxed text-zc-text-2">
            {m.hired ? (
              <>
                Active on your <span className="font-medium text-zc-text">{plan.name}</span> plan. Manage in Billing.
              </>
            ) : (
              <>
                Hiring adds {m.name} to your <span className="font-medium text-zc-text">{plan.name}</span> plan as an
                add-on at <span className="font-medium text-zc-text">{money(m.price)}/mo</span>, prorated to your billing
                cycle.
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}

function MetaTile({ label, value }) {
  return (
    <div className="rounded-xl border border-zc-line bg-zc-canvas/40 px-3 py-2.5">
      <div className="zc-eyebrow mb-1">{label}</div>
      <div className="text-[15px] font-semibold tracking-tight text-zc-text">{value}</div>
    </div>
  )
}

function Section({ title, action, children }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-[12.5px] font-semibold uppercase tracking-wide text-zc-text-3">{title}</h4>
        {action}
      </div>
      {children}
    </div>
  )
}

function AddToPlanBody({ m, onPick, toast }) {
  const [picked, setPicked] = useState(ACCOUNT.plan)
  return (
    <div className="px-6 py-5">
      <div className="space-y-2.5">
        {PLANS.map((p) => {
          const active = picked === p.id
          const includes = p.allIncluded || p.includedAgentIds.includes(m.id)
          const addonPrice = p.allIncluded ? 0 : p.canAddon ? p.addonPerAgent : m.price
          return (
            <button
              key={p.id}
              onClick={() => setPicked(p.id)}
              className={cn(
                'flex w-full items-center gap-4 rounded-xl border p-4 text-left transition-colors',
                active ? 'border-zc-red bg-zc-red-50/40 ring-1 ring-zc-red/20' : 'border-zc-line bg-zc-paper hover:bg-zc-canvas',
              )}
            >
              <span
                className={cn(
                  'grid h-5 w-5 shrink-0 place-items-center rounded-full border',
                  active ? 'border-zc-red bg-zc-red text-white' : 'border-zc-line-strong text-transparent',
                )}
              >
                <Check size={12} />
              </span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[14px] font-semibold tracking-tight text-zc-text">{p.name}</span>
                  {p.popular && <Pill tone="red">Popular</Pill>}
                  {p.id === ACCOUNT.plan && <Pill tone="outline">Current</Pill>}
                </div>
                <p className="text-[12px] text-zc-text-2">{p.tagline}</p>
              </div>
              <div className="text-right">
                {includes ? (
                  <span className="text-[12.5px] font-medium text-emerald-600">Included</span>
                ) : (
                  <span className="text-[13px] font-semibold text-zc-text">+{money(addonPrice)}/mo</span>
                )}
              </div>
            </button>
          )
        })}
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onPick}>
          Cancel
        </Button>
        <Button
          variant="red"
          icon={Check}
          onClick={() => {
            const p = planById(picked)
            toast({ title: 'Added to plan', desc: `${m.name} → ${p?.name} plan`, tone: 'success' })
            onPick?.()
          }}
        >
          Add to {planById(picked)?.name}
        </Button>
      </div>
    </div>
  )
}
