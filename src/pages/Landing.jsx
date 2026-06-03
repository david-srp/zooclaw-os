import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Layers,
  Gauge,
  Users,
  Plug,
  FileCheck2,
  ShieldCheck,
  KeyRound,
  ScrollText,
  EyeOff,
  Unplug,
  Globe,
  Check,
  Sparkles,
  FileText,
  Table,
  Presentation,
  Bell,
  Clock,
  Cpu,
  ChevronRight,
  Rocket,
  Building2,
} from 'lucide-react'
import MarketingNav from '../components/MarketingNav.jsx'
import Footer from '../components/Footer.jsx'
import { Wordmark } from '../components/brand.jsx'
import {
  Button,
  Card,
  Divider,
  Eyebrow,
  Emph,
  SectionHeading,
  Pill,
  TagMono,
  StatusPill,
  AgentAvatar,
  Checkbox,
  cn,
} from '../components/ui.jsx'
import { useOverlay } from '../components/overlay.jsx'
import { useLang } from '../lib/i18n.jsx'
import { scrollToId } from '../lib/scroll.js'
import { ATLAS, AGENTS, agentById } from '../lib/agents.js'
import {
  PLANS,
  EXTRA_HOUR_PACKS,
  planById,
  addonCandidates,
  computeQuote,
  money,
} from '../lib/pricing.js'

/* ------------------------------------------------------------------ helpers */

const fade = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
}

function Section({ id, className, children }) {
  return (
    <section id={id} className={cn('mx-auto max-w-wide px-6 sm:px-10', className)}>
      {children}
    </section>
  )
}

const DELIVERABLE_ICON = { Report: FileText, Sheet: Table, Deck: Presentation, Doc: FileText, Notify: Bell }

// infer a deliverable type from the sampleDeliverable string
function inferType(label = '') {
  const l = label.toLowerCase()
  if (l.includes('report') || l.includes('voice') || l.includes('spend')) return 'Report'
  if (l.includes('calendar') || l.includes('pack') || l.includes('scorecard') || l.includes('gap')) return 'Sheet'
  if (l.includes('review') || l.includes('deck')) return 'Deck'
  return 'Doc'
}

const MARKETS = ['Amazon', 'TikTok Shop', 'Shopify', 'Amazon Ads', 'Meta', 'Google']

/* ----------------------------------------------------------- page */

export default function Landing() {
  const navigate = useNavigate()
  const { t, td } = useLang()
  const { openDrawer, openModal, confirm, toast } = useOverlay()

  /* ---- employee detail modal ---- */
  const openEmployee = (agent) => {
    const type = inferType(agent.sampleDeliverable)
    const TypeIcon = DELIVERABLE_ICON[type] || FileText
    openModal({
      size: 'lg',
      title: `${agent.name} · ${td(agent.role)}`,
      subtitle: td(agent.short),
      render: () => (
        <div className="px-6 py-6">
          <div className="relative mb-5 overflow-hidden rounded-2xl bg-zc-ink ring-1 ring-zc-line">
            <img src={agent.card} alt={agent.name} className="aspect-[16/9] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-l from-zc-ink/85 via-transparent to-transparent" />
            <div className="absolute bottom-4 right-5 text-right">
              <div className="mb-1 flex justify-end"><StatusPill status={agent.status} /></div>
              <h4 className="text-[22px] font-bold tracking-tight text-white">{agent.name}</h4>
              <p className="font-mono text-[10.5px] uppercase tracking-wide text-white/60">{td(agent.role)}</p>
            </div>
          </div>
          <p className="text-[13.5px] leading-relaxed text-zc-text-2">{td(agent.bio || agent.short)}</p>
          {agent.kpis && (
            <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-zc-line bg-zc-canvas/60 px-4 py-3">
              {agent.kpis.map((k) => (
                <div key={k.label}>
                  <div className="text-[16px] font-semibold tracking-tight text-zc-text">{k.value}</div>
                  <div className="mt-0.5 text-[11px] text-zc-text-3">{td(k.label)}</div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <Eyebrow className="mb-2.5">{t('ld.emp.whatTheyShip', 'What they ship')}</Eyebrow>
              <ul className="space-y-2">
                {agent.deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-2 text-[13px] text-zc-text">
                    <FileCheck2 size={15} className="mt-0.5 shrink-0 text-zc-red" />
                    {td(d)}
                  </li>
                ))}
              </ul>
              <div className="mt-4">
                <Eyebrow className="mb-2">{t('ld.emp.skills', 'Skills')}</Eyebrow>
                <div className="flex flex-wrap gap-1.5">
                  {agent.skills.map((s) => (
                    <Pill key={s}>{td(s)}</Pill>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <Eyebrow className="mb-2.5">{t('ld.emp.connectsTo', 'Connects to')}</Eyebrow>
              <div className="flex flex-wrap gap-1.5">
                {agent.connectors.map((c) => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1.5 rounded-md border border-zc-line bg-zc-paper px-2 py-1 text-[12px] font-medium text-zc-text-2"
                  >
                    <Plug size={12} className="text-zc-text-3" />
                    {c}
                  </span>
                ))}
              </div>
              <div className="mt-4">
                <Eyebrow className="mb-2">{t('ld.emp.platforms', 'Platforms')}</Eyebrow>
                <div className="flex flex-wrap gap-1.5">
                  {agent.platforms.map((p) => (
                    <Pill key={p} tone="outline">
                      {p}
                    </Pill>
                  ))}
                </div>
              </div>
              <div className="mt-5 rounded-xl border border-zc-line bg-zc-canvas/60 p-3.5">
                <Eyebrow className="mb-2">{t('ld.emp.latestDeliverable', 'Latest deliverable')}</Eyebrow>
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-zc-red-50 text-zc-red">
                    <TypeIcon size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-zc-text">{td(agent.sampleDeliverable)}</p>
                    <p className="text-[11.5px] text-zc-text-3">
                      {type} · {t('ld.emp.shippedBy', 'shipped by')} {agent.name}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ),
      footer: (close) => (
        <div className="flex items-center justify-between gap-3">
          <span className="hidden text-[12px] text-zc-text-3 sm:flex sm:items-center sm:gap-1.5">
            <Sparkles size={13} /> {t('ld.emp.includedOnScale', 'Included on the Scale plan')}
          </span>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                close()
                toast({ title: `${agent.name} ${t('ld.emp.addedToPlanToast', 'added to your plan')}`, desc: t('ld.emp.addedToPlanDesc', 'Review the roster at checkout.'), tone: 'success' })
              }}
            >
              {t('ld.emp.addToPlan', 'Add to plan')}
            </Button>
            <Button
              variant="red"
              iconRight={ArrowRight}
              onClick={() => {
                close()
                navigate(`/app/chat/${agent.id}`)
              }}
            >
              {t('ld.emp.openInWorkspace', 'Open in workspace')}
            </Button>
          </div>
        </div>
      ),
    })
  }

  /* ---- plan configurator drawer ---- */
  const openPlanDrawer = (planId) => {
    const p = planById(planId)
    openDrawer({
      width: 'xl',
      title: t('ld.cfg.drawerTitle', 'Configure your plan'),
      subtitle: `${p.name} — ${td(p.tagline)}`,
      render: (close) => (
        <PlanConfigurator
          planId={planId}
          onCheckout={(payload) => {
            close()
            navigate('/checkout', { state: payload })
          }}
          toast={toast}
        />
      ),
    })
  }

  /* ---- compute tier explainer modal ---- */
  const openComputeExplainer = () => {
    openModal({
      size: 'xl',
      title: t('ld.compute.title', 'What is the Platform Fee?'),
      subtitle: t('ld.compute.subtitle', 'Your cloud workspace: compute class, concurrency, storage and a base of bundled Work Hours.'),
      render: () => (
        <div className="px-6 py-6">
          <div className="mb-5 overflow-hidden rounded-2xl bg-zc-ink ring-1 ring-zc-line">
            <img src="/agents/module-cloud-tiers.png" alt="Compute tiers" className="h-44 w-full object-cover" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-zc-line text-left">
                  <th className="py-2.5 pr-4 font-mono text-[10.5px] font-bold uppercase tracking-wide text-zc-text-3">{t('ld.compute.rowTier', 'Tier')}</th>
                  {PLANS.map((p) => (
                    <th key={p.id} className="px-3 py-2.5 font-semibold text-zc-text">
                      {p.compute.class}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-zc-text-2">
                {[
                  [t('ld.compute.rowPlan', 'Plan'), (p) => p.name],
                  [t('ld.compute.rowConcurrency', 'Concurrency'), (p) => `${p.compute.concurrency} ${t('ld.compute.tasks', 'tasks')}`],
                  [t('ld.compute.rowStorage', 'Storage'), (p) => p.compute.storage],
                  [t('ld.compute.rowVcpuRam', 'vCPU / RAM'), (p) => `${p.compute.vcpu} · ${p.compute.ram}`],
                  [t('ld.compute.rowBundledHours', 'Bundled Work Hours'), (p) => (p.hours === 'Custom' ? t('ld.compute.custom', 'Custom') : `${p.hours} ${t('ld.compute.hrsPerMo', 'hrs / mo')}`)],
                  [t('ld.compute.rowSupport', 'Support'), (p) => p.compute.support],
                  [t('ld.compute.rowSso', 'SSO'), (p) => (p.compute.sso ? <Check size={15} className="text-emerald-600" /> : <span className="text-zc-text-3">—</span>)],
                ].map(([label, fn]) => (
                  <tr key={label} className="border-b border-zc-line/70">
                    <td className="py-2.5 pr-4 font-medium text-zc-text">{label}</td>
                    {PLANS.map((p) => (
                      <td key={p.id} className="px-3 py-2.5">
                        {fn(p)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-5 text-[12.5px] leading-relaxed text-zc-text-3">
            {t('ld.compute.explainer', 'The Platform Fee covers everything an agent needs to actually work: isolated compute, durable storage for files and context, the task queue that runs jobs concurrently, and a base of bundled Work Hours. Each hired employee adds its own Work Hours on top — all pooled into one shared account-wide balance. The Agent Fee is charged per hired digital employee.')}
          </p>
        </div>
      ),
      footer: (close) => (
        <div className="flex justify-end">
          <Button variant="primary" onClick={close}>
            {t('ld.compute.gotIt', 'Got it')}
          </Button>
        </div>
      ),
    })
  }

  /* ---- how-it-works step detail ---- */
  const openStep = (step) => {
    openModal({
      size: 'md',
      title: t(step.k + '.title', step.title),
      subtitle: `${t('ld.how.stepWord', 'Step')} ${step.n} ${t('ld.how.ofFive', 'of 5')}`,
      render: () => (
        <div className="px-6 py-6">
          <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-zc-ink font-mono text-[14px] font-bold text-white">
            {step.n}
          </div>
          <p className="text-[14px] leading-relaxed text-zc-text-2">{t(step.k + '.detail', step.detail)}</p>
          <ul className="mt-4 space-y-2">
            {step.bullets.map((b, i) => (
              <li key={b} className="flex items-start gap-2 text-[13px] text-zc-text">
                <Check size={15} className="mt-0.5 shrink-0 text-zc-red" />
                {t(`${step.k}.bullet${i}`, b)}
              </li>
            ))}
          </ul>
        </div>
      ),
      footer: (close) => (
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={close}>
            {t('ld.how.close', 'Close')}
          </Button>
          <Button variant="red" as={Link} to="/app" iconRight={ArrowRight}>
            {t('ld.how.tryInWorkspace', 'Try it in the workspace')}
          </Button>
        </div>
      ),
    })
  }

  /* ---- deliverable preview drawer ---- */
  const openDeliverable = (agent) => {
    const type = inferType(agent.sampleDeliverable)
    const TypeIcon = DELIVERABLE_ICON[type] || FileText
    openDrawer({
      width: 'md',
      title: td(agent.sampleDeliverable),
      subtitle: `${type} · ${t('ld.emp.shippedBy', 'shipped by')} ${agent.name}`,
      render: () => (
        <div className="px-6 py-5">
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-zc-line bg-zc-canvas/60 p-3">
            <AgentAvatar agent={agent} size={40} />
            <div>
              <p className="text-[13.5px] font-semibold text-zc-text">{agent.name}</p>
              <p className="text-[11.5px] text-zc-text-3">{td(agent.role)}</p>
            </div>
            <div className="ml-auto grid h-10 w-10 place-items-center rounded-lg bg-zc-red-50 text-zc-red">
              <TypeIcon size={18} />
            </div>
          </div>
          <div className="rounded-xl border border-zc-line bg-zc-paper p-5 shadow-card">
            <p className="font-mono text-[10.5px] uppercase tracking-wide text-zc-text-3">{type}</p>
            <h4 className="mt-1 text-[17px] font-bold tracking-tight text-zc-text">{td(agent.sampleDeliverable)}</h4>
            <Divider className="my-4" />
            <div className="space-y-3.5">
              {agent.deliverables.map((d, i) => (
                <div key={d}>
                  <div className="flex items-center justify-between">
                    <span className="text-[12.5px] font-semibold text-zc-text">
                      {i + 1}. {td(d)}
                    </span>
                    <span className="font-mono text-[10.5px] text-zc-text-3">§{i + 1}</span>
                  </div>
                  <div className="mt-1.5 space-y-1.5">
                    <div className="h-1.5 w-full rounded-full bg-zc-canvas-2" />
                    <div className="h-1.5 w-11/12 rounded-full bg-zc-canvas-2" />
                    <div className="h-1.5 w-4/6 rounded-full bg-zc-canvas-2" />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-4 text-[12px] text-zc-text-3">
            {t('ld.deliv.everyRunNote', 'Every run produces a real file in your Library — versioned, reviewable, and exportable.')}
          </p>
        </div>
      ),
      footer: (close) => (
        <div className="flex justify-between gap-2">
          <Button variant="ghost" onClick={close}>
            {t('ld.deliv.close', 'Close')}
          </Button>
          <Button
            variant="red"
            iconRight={ArrowRight}
            onClick={() => {
              close()
              navigate(`/app/chat/${agent.id}`)
            }}
          >
            {t('ld.deliv.runThisWith', 'Run this with')} {agent.name}
          </Button>
        </div>
      ),
    })
  }

  /* ---- security point modal ---- */
  const openSecurity = (s) => {
    openModal({
      size: 'md',
      title: t(s.k + '.title', s.title),
      render: () => (
        <div className="px-6 py-6">
          <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-zc-red-50 text-zc-red">
            <s.icon size={20} />
          </div>
          <p className="text-[14px] leading-relaxed text-zc-text-2">{t(s.k + '.detail', s.detail)}</p>
        </div>
      ),
      footer: (close) => (
        <div className="flex justify-end">
          <Button variant="primary" onClick={close}>
            {t('ld.sec.close', 'Close')}
          </Button>
        </div>
      ),
    })
  }

  /* ---- Work-Hour pack purchase ---- */
  const buyPack = (pack) => {
    confirm({
      title: `${t('ld.buyPack.confirmTitlePre', 'Buy')} ${pack.hours} ${t('ld.buyPack.workHoursQ', 'Work Hours?')}`,
      body: `${t('ld.buyPack.bodyPre', 'One-time')} ${money(pack.price)} ${t('ld.buyPack.bodyPost', 'top-up. These Work Hours never expire and pool on top of your monthly allowance.')}`,
      confirmLabel: `${t('ld.buyPack.confirmLabel', 'Buy')} ${money(pack.price)}`,
      onConfirm: () => toast({ title: t('ld.buyPack.toastTitle', 'Work Hours added'), desc: `${pack.hours} ${t('ld.buyPack.toastDesc', 'Work Hours — never expires.')}`, tone: 'success' }),
    })
  }

  return (
    <div className="min-h-screen bg-zc-canvas">
      <MarketingNav />

      {/* ============================================================ HERO */}
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 zc-grid-faint opacity-60" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-gradient-to-b from-zc-paper to-transparent" />
        <Section className="relative pb-20 pt-36 sm:pt-40">
          <motion.div {...fade} className="max-w-3xl">
            <Eyebrow className="mb-5 flex items-center gap-2">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-zc-red" />
              {t('ld.hero.eyebrow', 'AI Digital Workforce — Cross-Border Commerce')}
            </Eyebrow>
            <h1 className="text-display-xl font-black leading-[0.96] tracking-tightest text-zc-text">
              {t('ld.hero.headlinePre', "Run Amazon, TikTok Shop & Shopify — ")}<Emph>{t('ld.hero.headlineEmph', "without the headcount")}</Emph>{t('ld.hero.headlinePost', ".")}
            </h1>
            <p className="mt-6 max-w-lg text-[16px] leading-relaxed text-zc-text-2">
              {t('ld.hero.sub', 'Six specialists and an operations lead that connect to your stores, do the work, and ship deliverables — not dashboards.')}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button onClick={() => scrollToId('pricing')} variant="red" size="lg" iconRight={ArrowRight}>
                {t('ld.hero.hireTeam', 'Hire your team')}
              </Button>
              <Button as={Link} to="/app" variant="secondary" size="lg">
                {t('ld.hero.putToWork', 'Put your team to work')}
              </Button>
            </div>
            <p className="mt-6 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-zc-text-3">
              <Globe size={13} />
              {t('ld.hero.runsOn', 'Runs on Amazon Seller Central · TikTok Shop · Shopify')}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="relative mt-14"
          >
            <div className="relative w-full overflow-hidden rounded-2xl bg-zc-ink shadow-card-lg ring-1 ring-zc-line">
              <img
                src="/agents/hero-enterprise.png"
                alt="A managed AI workforce running global cross-border operations"
                className="h-[340px] w-full object-cover object-center sm:h-[480px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zc-ink/85 via-zc-ink/15 to-transparent" />
              <div className="zc-dark absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-6 sm:p-8">
                <div className="max-w-xl">
                  <span className="mb-2.5 inline-flex items-center gap-2 rounded-full bg-white/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/80 ring-1 ring-white/15 backdrop-blur">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-zc-red opacity-75" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-zc-red" />
                    </span>
                    {t('ld.hero.opsLive', 'Operations live')}
                  </span>
                  <p className="text-[20px] font-bold leading-snug tracking-tight text-white sm:text-[24px]">
                    {t('ld.hero.cardTitle', 'A managed AI workforce, running your storefronts around the clock.')}
                  </p>
                  <p className="mt-1.5 max-w-lg text-[13px] leading-relaxed text-white/70">
                    {t('ld.hero.cardSub', 'A coordinated team of specialists connects to your channels, executes, and ships deliverables — overseen, governed, and on a clock.')}
                  </p>
                </div>
                <div className="hidden shrink-0 gap-2 sm:flex">
                  {[['24/7', t('ld.hero.statAlwaysOn', 'Always on')], ['6', t('ld.hero.statSpecialists', 'Specialists')], ['$10/hr', t('ld.hero.statWorkValue', 'Work value')]].map(([v, l]) => (
                    <div key={l} className="rounded-xl bg-white/10 px-3.5 py-2.5 text-center ring-1 ring-white/15 backdrop-blur">
                      <p className="text-[17px] font-bold tracking-tight text-white">{v}</p>
                      <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-wider text-white/55">{l}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </Section>
      </div>

      {/* ============================================================ MARKETPLACE STRIP */}
      <Section className="border-y border-zc-line py-10">
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:justify-between sm:text-left">
          <Eyebrow className="shrink-0">{t('ld.markets.label', 'Works where you already sell')}</Eyebrow>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {MARKETS.map((m) => (
              <span key={m} className="text-[15px] font-semibold tracking-tight text-zc-text-3">
                {m}
              </span>
            ))}
          </div>
        </div>
      </Section>

      {/* ============================================================ PROBLEM */}
      <Section id="problem" className="py-24">
        <motion.div {...fade}>
          <SectionHeading
              size="display"
            eyebrow={t('ld.problem.eyebrow', 'The gap')}
            title={
              <>
                {t('ld.problem.titlePre', 'You don’t lack tools. You lack an')} <Emph>{t('ld.problem.titleEmph', 'execution layer')}</Emph>.
              </>
            }
            sub={t('ld.problem.sub', "Cross-border sellers are buried in marketplaces, ad accounts, content, and reviews. The work is clear — there's just no one to do it, reliably, every day.")}
          />
        </motion.div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PROBLEMS.map((p) => (
            <motion.div key={p.title} {...fade}>
              <Card className="h-full p-6" hover>
                <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-zc-red-50 text-zc-red">
                  <p.icon size={20} />
                </div>
                <h3 className="text-[16px] font-semibold tracking-tight text-zc-text">{t(p.k + '.title', p.title)}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-zc-text-2">{t(p.k + '.body', p.body)}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ============================================================ YOUR TEAM (centerpiece) */}
      <div className="bg-zc-paper">
        <Section id="employees" className="py-24">
          {/* heading + Atlas feature card, side by side */}
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <motion.div {...fade}>
              <SectionHeading
                size="display"
                eyebrow={t('ld.team.eyebrow', 'Your digital workforce')}
                title={
                  <>
                    {t('ld.team.titlePre', 'Six specialists, one')} <Emph>{t('ld.team.titleEmph', 'operations lead')}</Emph>.
                  </>
                }
                sub={t('ld.team.sub', 'A role, the right context, skills, tools — and the initiative to ship, under your governance.')}
              />
            </motion.div>
            <motion.div {...fade}>
              <button onClick={() => openEmployee(ATLAS)} className="group block w-full text-left">
                <Card className="overflow-hidden p-0 transition-transform duration-200 group-hover:-translate-y-1" hover>
                  <div className="relative w-full overflow-hidden bg-zc-ink aspect-[5/4] sm:aspect-[16/11]">
                    <img src={ATLAS.card} alt={ATLAS.name} className="h-full w-full object-cover object-top" />
                    <div className="absolute inset-0 bg-gradient-to-t from-zc-ink/90 via-zc-ink/25 to-transparent" />
                    <div className="absolute right-4 top-4 flex items-center gap-2">
                      <TagMono tone="glass">{t('ld.team.opsLeadTag', 'Operations Lead')}</TagMono>
                      <WorkingBadge />
                    </div>
                    <div className="absolute inset-x-5 bottom-4">
                      <h3 className="text-[24px] font-bold tracking-tight text-white">{ATLAS.name}</h3>
                      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/60">{td(ATLAS.role)}</p>
                      <p className="mt-1.5 max-w-sm text-[12.5px] leading-relaxed text-white/70">{td(ATLAS.short)}</p>
                    </div>
                  </div>
                </Card>
              </button>
            </motion.div>
          </div>

          {/* the six specialists — compact 3-column grid */}
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {AGENTS.map((a) => (
                <motion.div key={a.id} {...fade}>
                  <button onClick={() => openEmployee(a)} className="group block w-full text-left">
                    <Card className="overflow-hidden p-0 transition-transform duration-200 group-hover:-translate-y-1" hover>
                      <div className="relative w-full overflow-hidden bg-zc-ink aspect-[4/3]">
                        <img src={a.card} alt={a.name} className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-zc-ink/90 via-zc-ink/20 to-transparent" />
                        <div className="absolute right-3 top-3">
                          <WorkingBadge />
                        </div>
                        <div className="absolute bottom-3 left-4 right-4">
                          <h3 className="text-[17px] font-bold tracking-tight text-white">{a.name}</h3>
                          <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/60">{td(a.role)}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5 border-t border-zc-line px-3.5 py-2.5">
                        {a.skills.slice(0, 3).map((s) => (
                          <span key={s} className="rounded-md bg-zc-canvas px-1.5 py-0.5 font-mono text-[9.5px] font-medium uppercase tracking-wide text-zc-text-2">
                            {td(s)}
                          </span>
                        ))}
                      </div>
                    </Card>
                  </button>
                </motion.div>
              ))}
            </div>
        </Section>
      </div>

      {/* ============================================================ HOW IT WORKS */}
      <Section id="how" className="py-24">
        <motion.div {...fade}>
          <SectionHeading
              size="display"
            eyebrow={t('ld.how.eyebrow', 'How it works')}
            title={
              <>
                {t('ld.how.titlePre', 'From goal to')} <Emph>{t('ld.how.titleEmph', 'shipped')}</Emph>{t('ld.how.titlePost', ', on repeat.')}
              </>
            }
            sub={t('ld.how.sub', 'No prompt engineering. Set the outcome you want; the team plans, executes, and delivers.')}
          />
        </motion.div>

        <div className="mt-10 grid items-start gap-12 lg:grid-cols-[1fr_1.05fr]">
          <div className="space-y-1">
            {HOW_STEPS.map((s) => (
              <motion.button
                key={s.n}
                {...fade}
                onClick={() => openStep(s)}
                className="group flex w-full items-start gap-4 rounded-xl border border-transparent p-4 text-left transition-colors hover:border-zc-line hover:bg-zc-paper"
              >
                <span className="mt-0.5 font-mono text-[13px] font-bold text-zc-text-3 transition-colors group-hover:text-zc-red">
                  {String(s.n).padStart(2, '0')}
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[15.5px] font-semibold tracking-tight text-zc-text">{t(s.k + '.title', s.title)}</h3>
                    <ChevronRight size={15} className="text-zc-text-3 opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                  <p className="mt-1 text-[13px] text-zc-text-2">{t(s.k + '.line', s.line)}</p>
                </div>
              </motion.button>
            ))}
          </div>

          <motion.div {...fade} className="overflow-hidden rounded-2xl bg-zc-ink shadow-card-lg ring-1 ring-zc-line">
            <img src="/agents/module-workflow.png" alt="Workflow" className="h-full max-h-[460px] w-full object-cover" />
          </motion.div>
        </div>
      </Section>

      {/* ============================================================ PROOF / DELIVERABLES */}
      <div className="bg-zc-paper">
        <Section className="py-24">
          <motion.div {...fade}>
            <SectionHeading
              size="display"
              eyebrow={t('ld.proof.eyebrow', 'Proof of work')}
              title={
                <>
                  {t('ld.proof.titlePre', 'Judged by')} <Emph>{t('ld.proof.titleEmph', 'deliverables')}</Emph>{t('ld.proof.titlePost', ', not chat history.')}
                </>
              }
              sub={t('ld.proof.sub', 'Every run produces a real, reviewable file in your Library. Click any deliverable to preview it.')}
            />
          </motion.div>

          <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.1fr_1fr]">
            <div className="grid gap-3 sm:grid-cols-2">
              {AGENTS.map((a) => {
                const type = inferType(a.sampleDeliverable)
                const TypeIcon = DELIVERABLE_ICON[type] || FileText
                return (
                  <motion.button
                    key={a.id}
                    {...fade}
                    onClick={() => openDeliverable(a)}
                    className="group flex items-center gap-3 rounded-xl border border-zc-line bg-zc-paper p-3.5 text-left shadow-card transition-shadow hover:shadow-card-lg"
                  >
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-zc-red-50 text-zc-red">
                      <TypeIcon size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-zc-text">{td(a.sampleDeliverable)}</p>
                      <p className="text-[11.5px] text-zc-text-3">
                        {type} · {a.name}
                      </p>
                    </div>
                    <ArrowUpRight size={15} className="shrink-0 text-zc-text-3 opacity-0 transition-opacity group-hover:opacity-100" />
                  </motion.button>
                )
              })}
            </div>

            <div className="space-y-6">
              <motion.div {...fade} className="overflow-hidden rounded-2xl bg-zc-ink shadow-card-lg ring-1 ring-zc-line">
                <img src="/agents/module-deliverables.png" alt="Deliverables" className="h-56 w-full object-cover" />
              </motion.div>
              <motion.blockquote {...fade} className="rounded-2xl border border-zc-line bg-zc-canvas/60 p-7">
                <p className="font-serif text-[20px] italic leading-relaxed text-zc-text">
                  &ldquo;{t('ld.proof.quotePre', 'A real digital employee isn’t a chatbot. It needs a')} <Emph>{t('ld.proof.quoteRole', 'role')}</Emph>{t('ld.proof.quoteCtxPre', ', the')}{' '}
                  <Emph>{t('ld.proof.quoteContext', 'context')}</Emph> {t('ld.proof.quoteToAct', 'to act,')} <Emph>{t('ld.proof.quoteSkills', 'skills')}</Emph> {t('ld.proof.quoteAnd', 'and')} <Emph>{t('ld.proof.quoteTools', 'tools')}</Emph>{t('ld.proof.quoteThe', ', the')} <Emph>{t('ld.proof.quoteInitiative', 'initiative')}</Emph> {t('ld.proof.quoteToShip', 'to ship — and the')} <Emph>{t('ld.proof.quoteGovernance', 'governance')}</Emph> {t('ld.proof.quoteToTrust', 'to be trusted.')}&rdquo;
                </p>
                <footer className="mt-4 font-mono text-[11px] uppercase tracking-wide text-zc-text-3">{t('ld.proof.thesis', 'The ZooClaw thesis')}</footer>
              </motion.blockquote>
            </div>
          </div>
        </Section>
      </div>

      {/* ============================================================ CUSTOMER VALUE */}
      <Section className="py-24">
        <motion.div {...fade}>
          <SectionHeading
              size="display"
            eyebrow={t('ld.value.eyebrow', 'Customer value')}
            title={
              <>
                {t('ld.value.titlePre', 'From')} <Emph>{t('ld.value.titleEmph', 'overwhelmed')}</Emph> {t('ld.value.titlePost', 'to on top of operations.')}
              </>
            }
            sub={t('ld.value.sub', 'What a managed agent team takes off a cross-border seller’s plate.')}
          />
        </motion.div>
        <div className="mt-10 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <motion.div {...fade}>
            <Card className="h-full p-7">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-zc-ink text-[12px] font-bold text-white">MG</span>
                <div>
                  <p className="text-[14px] font-semibold tracking-tight text-zc-text">Meridian Goods</p>
                  <p className="text-[12px] text-zc-text-3">{t('ld.value.cardCategory', 'Home & Kitchen')} · Amazon · TikTok Shop · Shopify</p>
                </div>
                <Pill tone="outline" className="ml-auto">{t('ld.value.illustrative', 'Illustrative')}</Pill>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-4">
                {[
                  { v: '~26 hrs', l: t('ld.value.stat1', 'Ops work offloaded / week') },
                  { v: '19.4%', l: t('ld.value.stat2', 'ACoS held across 4 channels') },
                  { v: t('ld.value.statMinutes', 'Minutes'), l: t('ld.value.stat3', 'To a full weekly business review') },
                  { v: '3', l: t('ld.value.stat4', 'New SKUs launched from trend signals') },
                ].map((s) => (
                  <div key={s.l}>
                    <div className="text-[26px] font-bold tracking-tight text-zc-text">{s.v}</div>
                    <div className="mt-1 text-[12px] leading-snug text-zc-text-2">{s.l}</div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
          <motion.div {...fade}>
            <Card className="flex h-full flex-col justify-between p-7">
              <p className="font-serif text-[18px] italic leading-relaxed text-zc-text">
                &ldquo;{t('ld.value.quotePre', 'It’s like hiring a six-person ops team that never sleeps. Atlas hands me a brief every morning and the specialists just')} <Emph>{t('ld.value.quoteEmph', 'ship')}</Emph>.&rdquo;
              </p>
              <div className="mt-5 flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-zc-ink text-[12px] font-semibold text-white">DW</span>
                <div>
                  <p className="text-[13px] font-semibold text-zc-text">Dana Whitfield</p>
                  <p className="text-[12px] text-zc-text-3">{t('ld.value.role', 'Founder, Meridian Goods')}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </Section>

      {/* ============================================================ PRICING */}
      <Section id="pricing" className="py-24">
        <motion.div {...fade}>
          <SectionHeading
              size="display"
            eyebrow={t('ld.pricing.eyebrow', 'Pricing')}
            title={
              <>
                {t('ld.pricing.titlePre', 'Hire a team, not a')} <Emph>{t('ld.pricing.titleEmph', 'tool')}</Emph>.
              </>
            }
            sub={t('ld.pricing.sub', 'Package Price = Platform Fee (cloud workspace + base Work Hours) + Agent Fee (per specialist, each bundling its own hours into one shared pool). Benchmarked at ~$10 per Work Hour — higher tiers get a better rate.')}
          />
        </motion.div>

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <motion.div key={plan.id} {...fade}>
              <PlanCard plan={plan} onChoose={() => openPlanDrawer(plan.id)} />
            </motion.div>
          ))}
        </div>

        {/* Platform Fee explainer — opens the full compute-tier comparison */}
        <motion.div {...fade} className="mt-16">
          <Card className="flex flex-col items-start gap-5 p-7 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="hidden h-11 w-11 shrink-0 place-items-center rounded-xl bg-zc-red-50 text-zc-red sm:grid">
                <Cpu size={22} />
              </span>
              <div>
                <Eyebrow className="mb-2">{t('ld.pfPanel.eyebrow', 'Platform Fee')}</Eyebrow>
                <h3 className="text-[26px] font-black tracking-tightest text-zc-text">{t('ld.pfPanel.title', 'What the Platform Fee buys.')}</h3>
                <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-zc-text-2">
                  {t('ld.pfPanel.sub', 'Isolated compute, durable storage, the concurrent task queue, and a base of bundled monthly Work Hours — the runtime your agents work on. Compare every tier side by side.')}
                </p>
              </div>
            </div>
            <Button variant="secondary" size="lg" className="shrink-0" iconRight={ArrowRight} onClick={openComputeExplainer}>
              {t('ld.pfPanel.compare', 'Compare compute tiers')}
            </Button>
          </Card>
        </motion.div>

        {/* Extra Work-Hour packs */}
        <motion.div {...fade} className="mt-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <Eyebrow className="mb-2">{t('ld.packs.eyebrow', 'Extra Work Hours')}</Eyebrow>
              <h3 className="text-[26px] font-black tracking-tightest text-zc-text">
                {t('ld.packs.titlePre', 'Top up any time —')} <Emph>{t('ld.packs.titleEmph', 'never')}</Emph> {t('ld.packs.titlePost', 'expires.')}
              </h3>
              <p className="mt-1 text-[13px] text-zc-text-2">
                {t('ld.packs.sub', 'One-time packs that pool straight into your shared account-wide balance, on top of your monthly Work Hours. Also available inside the workspace.')}
              </p>
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {EXTRA_HOUR_PACKS.map((pack) => (
              <Card key={pack.id} className={cn('relative p-6', pack.best && 'ring-2 ring-zc-red')} hover>
                {pack.best && (
                  <span className="absolute -top-2.5 left-6">
                    <TagMono tone="solid" className="px-2 py-1 tracking-[0.14em] shadow-sm">{t('ld.packs.bestValue', 'Best value')}</TagMono>
                  </span>
                )}
                <div className="flex items-baseline gap-2">
                  <Clock size={18} className="self-center text-zc-red" />
                  <span className="text-[22px] font-bold tracking-tight text-zc-text">{pack.hours}</span>
                  <span className="text-[13px] font-semibold text-zc-text-3">{t('ld.packs.hrs', 'hrs')}</span>
                </div>
                <p className="mt-1 text-[12.5px] text-zc-text-3">{t('ld.packs.workHours', 'Work Hours')}</p>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-[20px] font-semibold tracking-tight text-zc-text">{money(pack.price)}</span>
                  {pack.save && <Pill tone="neutral">{pack.save}</Pill>}
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-[12px] text-zc-text-3">
                  <Check size={13} className="text-emerald-600" /> {pack.note}
                </p>
                <Button variant={pack.best ? 'red' : 'secondary'} className="mt-5 w-full" onClick={() => buyPack(pack)}>
                  {t('ld.packs.buyPre', 'Buy')} {pack.hours} {t('ld.packs.workHours', 'Work Hours')}
                </Button>
              </Card>
            ))}
          </div>
        </motion.div>
      </Section>

      {/* ============================================================ SECURITY */}
      <div className="bg-zc-paper">
        <Section id="security" className="py-24">
          <div className="grid items-start gap-12 lg:grid-cols-[1fr_1fr]">
            <div>
              <motion.div {...fade}>
                <SectionHeading
              size="display"
                  eyebrow={t('ld.sec.eyebrow', 'Security & governance')}
                  title={
                    <>
                      {t('ld.sec.titlePre', 'Built for teams that')} <Emph>{t('ld.sec.titleEmph', 'can’t')}</Emph> {t('ld.sec.titlePost', 'be careless with data.')}
                    </>
                  }
                  sub={t('ld.sec.sub', 'Real digital employees need real governance. Control what they see, what they can do, and where data lives.')}
                />
              </motion.div>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {SECURITY_POINTS.map((s) => (
                  <motion.button
                    key={s.title}
                    {...fade}
                    onClick={() => openSecurity(s)}
                    className="group flex items-start gap-3 rounded-xl border border-zc-line bg-zc-canvas/40 p-4 text-left transition-colors hover:bg-zc-canvas"
                  >
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-zc-paper text-zc-text-2 ring-1 ring-zc-line">
                      <s.icon size={16} />
                    </div>
                    <div>
                      <p className="text-[13.5px] font-semibold text-zc-text">{t(s.k + '.title', s.title)}</p>
                      <p className="mt-0.5 text-[12px] leading-relaxed text-zc-text-2">{t(s.k + '.line', s.line)}</p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            <motion.div {...fade} className="overflow-hidden rounded-2xl bg-zc-ink shadow-card-lg ring-1 ring-zc-line lg:sticky lg:top-24">
              <img src="/agents/module-governance.png" alt="Governance" className="h-full max-h-[520px] w-full object-cover" />
            </motion.div>
          </div>
        </Section>
      </div>

      {/* ============================================================ FINAL CTA */}
      <Section className="py-20">
        <motion.div {...fade} className="zc-dark relative overflow-hidden rounded-3xl bg-zc-ink px-8 py-16 text-center shadow-card-lg sm:px-16">
          <img src="/agents/atmosphere-command.png" alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zc-ink via-zc-ink/85 to-zc-ink/70" />
          <div className="relative z-10 mx-auto max-w-2xl">
            <Wordmark theme="dark" tag={false} height={26} className="mb-8 justify-center" />
            <h2 className="text-display-md font-extrabold tracking-tight text-white">{t('ld.cta.headline', 'Build the team you’ve always wanted.')}</h2>
            <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-white/70">
              {t('ld.cta.sub', 'Stand up a managed digital workforce that runs your cross-border operations — from goal to shipped, on repeat.')}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button onClick={() => scrollToId('pricing')} variant="red" size="lg" iconRight={ArrowRight}>
                {t('ld.cta.hireTeam', 'Hire your team')}
              </Button>
              <Button as={Link} to="/app" variant="dark" size="lg">
                {t('ld.cta.putToWork', 'Put your team to work')}
              </Button>
            </div>
            <p className="mt-6 font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/40">
              {t('ld.cta.noCreditCard', 'No credit card to explore the workspace')}
            </p>
          </div>
        </motion.div>
      </Section>

      <Footer />
    </div>
  )
}

/* ================================================================= data + sub-components */

const PROBLEMS = [
  {
    k: 'ld.problem.scattered',
    icon: Layers,
    title: 'Work is scattered',
    body: 'Marketplaces, ad platforms, content calendars, review queues — each in its own tab, none talking to each other.',
  },
  {
    k: 'ld.problem.dashboards',
    icon: Gauge,
    title: 'Dashboards report, but don’t DO',
    body: 'Your tools tell you ACoS spiked. They won’t investigate the cause, draft the fix, and ship it for review.',
  },
  {
    k: 'ld.problem.team',
    icon: Users,
    title: 'A real ops team is slow & costly',
    body: 'Hiring, training, and retaining a cross-border operations team takes months and runs into six figures.',
  },
]

const HOW_STEPS = [
  {
    k: 'ld.how.goal',
    n: 1,
    title: 'Set a goal',
    line: 'Describe the outcome in plain language — no prompt engineering.',
    detail:
      'Tell Atlas what you want done, the way you’d brief a new hire. "Find rising SKUs in Home & Kitchen and draft an opportunity report." That’s it.',
    bullets: ['Plain-language goals, no prompts', 'Atlas decomposes into a plan', 'You approve the plan before work starts'],
  },
  {
    k: 'ld.how.connect',
    n: 2,
    title: 'Connect data & tools',
    line: 'OAuth your stores, ad accounts, sheets, and MCP sources.',
    detail:
      'Agents act on your real data. Connect Amazon Seller Central, TikTok Shop, Shopify, ad platforms, Google Drive, and custom MCP endpoints — each scoped to the agents that need it.',
    bullets: ['One-click OAuth connectors', 'Per-agent data scoping', 'Custom MCP & desktop sources'],
  },
  {
    k: 'ld.how.assign',
    n: 3,
    title: 'Assign specialists',
    line: 'Atlas routes each step to the right digital employee.',
    detail:
      'The operations lead breaks the goal into steps and dispatches them to specialists — Ava for trends, Mia for ads, Iris for reviews — running concurrently.',
    bullets: ['Automatic routing by skill', 'Concurrent multi-agent execution', 'Full visibility into who did what'],
  },
  {
    k: 'ld.how.review',
    n: 4,
    title: 'Review deliverables',
    line: 'Get real files to approve — not a wall of chat.',
    detail:
      'Each run produces a reviewable deliverable in your Library: reports, sheets, decks, drafts. Approve, request changes, or auto-ship low-risk work.',
    bullets: ['Versioned, exportable files', 'Approve or auto-run policies', 'Everything lands in your Library'],
  },
  {
    k: 'ld.how.schedule',
    n: 5,
    title: 'Schedule to repeat',
    line: 'Turn any task into a daily, weekly, or monthly routine.',
    detail:
      'Once a workflow works, schedule it. The daily ads pulse, the weekly business review, the monthly P&L — all run on cadence without you lifting a finger.',
    bullets: ['Hourly / daily / weekly / cron', 'Runs on your compute, concurrently', 'Notified only when you’re needed'],
  },
]

const SECURITY_POINTS = [
  {
    k: 'ld.sec.sso',
    icon: KeyRound,
    title: 'SSO & role-based access',
    line: 'SAML SSO and granular roles control who can hire, run, and approve.',
    detail:
      'Bring your identity provider with SAML SSO. Assign roles — Admin, Operator, Reviewer, Viewer — so each person can only do what their job requires. Available on the Command plan.',
  },
  {
    k: 'ld.sec.audit',
    icon: ScrollText,
    title: 'Full audit log',
    line: 'Every action by every agent is logged, timestamped, and exportable.',
    detail:
      'A complete, tamper-evident record of what each agent read, did, and shipped — who triggered it and when. Export to your SIEM for compliance.',
  },
  {
    k: 'ld.sec.masking',
    icon: EyeOff,
    title: 'Data masking before the LLM',
    line: 'PII and sensitive fields are masked before any prompt leaves your workspace.',
    detail:
      'Configurable masking redacts customer PII, financials, and secrets before context reaches the model — so the LLM works on what it needs and nothing it shouldn’t.',
  },
  {
    k: 'ld.sec.oauth',
    icon: Unplug,
    title: 'Revocable OAuth connectors',
    line: 'Connect with OAuth, scope per agent, and revoke access in one click.',
    detail:
      'Every connector uses standard OAuth with least-privilege scopes. See exactly which agents can reach each source, and revoke any connection instantly.',
  },
  {
    k: 'ld.sec.region',
    icon: Globe,
    title: 'Region controls',
    line: 'Pin compute and storage to your required data region.',
    detail:
      'Choose where your workspace runs and where files live. Keep data resident in your required region to meet local and contractual obligations.',
  },
  {
    k: 'ld.sec.notrain',
    icon: ShieldCheck,
    title: 'Never trains on your data',
    line: 'Your data and deliverables are never used to train models.',
    detail:
      'Your business data, files, and outputs stay yours. They are never used to train foundation models — full stop.',
  },
]

/* breathing "Working" status badge — glass pill with a pulsing red dot, for the team cards */
function WorkingBadge() {
  const { t } = useLang()
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-[11px] font-semibold text-white ring-1 ring-white/20 backdrop-blur">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-zc-red opacity-75" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-zc-red" />
      </span>
      {t('ld.team.working', 'Working')}
    </span>
  )
}

/* configurator agent row — shows role + bundled Work Hours, expands to a detail card,
   and (for add-ons) carries a selection checkbox + price */
function AgentRow({ agent, hours, included = false, selected = false, onToggle, addonPrice }) {
  const { t, td } = useLang()
  const [open, setOpen] = useState(false)
  return (
    <div className={cn('rounded-xl border transition-colors', selected ? 'border-zc-red/40 bg-zc-red-50' : 'border-zc-line bg-zc-paper')}>
      <div className="flex items-center gap-3 p-3">
        <AgentAvatar agent={agent} size={38} />
        <button onClick={() => setOpen((o) => !o)} className="min-w-0 flex-1 text-left">
          <span className="flex items-center gap-1.5 text-[13px] font-semibold text-zc-text">
            {agent.name}
            <ChevronRight size={13} className={cn('text-zc-text-3 transition-transform', open && 'rotate-90')} />
          </span>
          <span className="block truncate text-[11.5px] text-zc-text-3">{td(agent.role)} · +{hours} {t('ld.cfg.sharedWorkHours', 'shared Work Hours')}</span>
        </button>
        {included ? (
          <Pill tone="neutral"><Check size={11} /> {t('ld.cfg.included', 'Included')}</Pill>
        ) : (
          <>
            <span className="mr-1 font-mono text-[11.5px] text-zc-text-2">+{addonPrice}</span>
            <Checkbox checked={selected} onChange={onToggle} />
          </>
        )}
      </div>
      {open && (
        <div className="space-y-3 border-t border-zc-line/70 px-3 py-3">
          <p className="text-[12.5px] leading-relaxed text-zc-text-2">{td(agent.bio || agent.short)}</p>
          <div>
            <Eyebrow className="mb-1.5">{t('ld.cfg.ships', 'Ships')}</Eyebrow>
            <div className="flex flex-wrap gap-1.5">
              {agent.deliverables.map((d) => <Pill key={d} tone="outline">{td(d)}</Pill>)}
            </div>
          </div>
          <div>
            <Eyebrow className="mb-1.5">{t('ld.cfg.skills', 'Skills')}</Eyebrow>
            <div className="flex flex-wrap gap-1.5">
              {agent.skills.map((s) => <Pill key={s}>{td(s)}</Pill>)}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function PlanCard({ plan, onChoose }) {
  const { t, td } = useLang()
  const popular = plan.popular
  const enterprise = plan.contactSales
  const roster = plan.includedAgentIds.map((id) => agentById(id)).filter(Boolean)
  const TierIcon = { launch: Rocket, scale: Gauge, enterprise: Building2 }[plan.id] || Sparkles
  const contactSales = () => {
    window.location.href = `mailto:${plan.salesEmail || 'marketing@zooclaw.ai'}?subject=ZooClaw%20Enterprise%20inquiry`
  }
  return (
    <Card className={cn('relative flex h-full flex-col p-7', popular && 'shadow-card-lg ring-2 ring-zc-red', enterprise && '!bg-zc-ink text-white ring-1 ring-zc-ink')}>
      {popular && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-zc-red px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-white shadow-sm">
            <span className="h-1 w-1 rounded-full bg-white/80" />
            {t('ld.plan.mostPopular', 'Most popular')}
          </span>
        </span>
      )}
      <div>
        <div className="mb-2.5 flex items-center gap-2.5">
          <span className={cn('grid h-7 w-7 place-items-center rounded-lg', enterprise ? 'bg-white/10 text-white' : 'bg-zc-red-50 text-zc-red')}>
            <TierIcon size={15} />
          </span>
          <h3 className={cn('text-[20px] font-extrabold tracking-tight', enterprise ? 'text-white' : 'text-zc-text')}>{plan.name} {t('ld.plan.planSuffix', 'Plan')}</h3>
        </div>
        <p className={cn('mt-1 text-[13px]', enterprise ? 'text-white/65' : 'text-zc-text-2')}>{td(plan.tagline)}</p>
      </div>

      {enterprise ? (
        <>
          <div className="mt-5 flex items-baseline gap-1.5">
            <span className="text-[34px] font-extrabold tracking-tightest text-white">{t('ld.plan.custom', 'Custom')}</span>
          </div>
          <p className="mt-1.5 font-mono text-[11px] text-white/55">{t('ld.plan.usageBased', 'Usage-based · billed in arrears')}</p>
        </>
      ) : (
        <>
          <div className="mt-5 flex items-baseline gap-1.5">
            <span className="text-[40px] font-extrabold tracking-tightest text-zc-text">{money(plan.total)}</span>
            <span className="text-[13px] font-medium text-zc-text-3">{t('ld.plan.perMo', '/mo')}</span>
          </div>
          <p className="mt-1.5 font-mono text-[11px] text-zc-text-3">
            {money(plan.platformFee)} {t('ld.plan.platformFee', 'Platform Fee')} + {money(plan.agentFee)} {t('ld.plan.agentFee', 'Agent Fee')}
          </p>
        </>
      )}

      {!enterprise && (
        <div className="mt-5 flex items-center gap-4 rounded-xl border border-zc-line bg-zc-canvas/50 px-4 py-3">
          <div>
            <div className="text-[18px] font-bold tracking-tight text-zc-text">{plan.employees}</div>
            <div className="text-[10.5px] uppercase tracking-wide text-zc-text-3">{t('ld.plan.specialists', 'Specialists')}</div>
          </div>
          <Divider vertical className="h-8" />
          <div>
            <div className="text-[18px] font-bold tracking-tight text-zc-text">
              {plan.hours}<span className="text-[12px] font-semibold text-zc-text-3"> {t('ld.plan.hrs', 'hrs')}</span>
            </div>
            <div className="text-[10.5px] uppercase tracking-wide text-zc-text-3">{t('ld.plan.sharedHoursPerMo', 'Shared Work Hours / mo')}</div>
          </div>
        </div>
      )}

      {/* the specialists this tier includes — with their responsibilities */}
      {!enterprise && (
        <div className="mt-5">
          <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zc-text-3">{t('ld.plan.yourSpecialists', 'Your specialists')}</p>
          <ul className="space-y-1.5">
            {roster.map((a) => (
              <li key={a.id} className="flex items-center gap-2.5">
                <AgentAvatar agent={a} size={22} rounded="rounded-md" />
                <span className="min-w-0 text-[12.5px] text-zc-text-2">
                  <span className="font-semibold text-zc-text">{a.name}</span> · {td(a.role)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {enterprise && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-3">
          <Sparkles size={15} className="mt-0.5 shrink-0 text-zc-red-200" />
          <p className="text-[12.5px] leading-relaxed text-white/80">
            {t('ld.plan.fdeNote', 'A Forward-Deployed Engineer (FDE) designs & tailors your specialist roster.')}
          </p>
        </div>
      )}

      <ul className="mt-5 flex-1 space-y-2.5">
        {plan.features.map((f) => (
          <li key={f} className={cn('flex items-start gap-2 text-[13px]', enterprise ? 'text-white/75' : 'text-zc-text-2')}>
            <Check size={15} className={cn('mt-0.5 shrink-0', enterprise ? 'text-zc-red-200' : 'text-zc-red')} />
            {td(f)}
          </li>
        ))}
      </ul>

      <div className={cn('mt-5 rounded-lg px-3 py-2 font-mono text-[10.5px]', enterprise ? 'bg-white/5 text-white/55' : 'bg-zc-canvas-2/60 text-zc-text-3')}>
        {td(plan.compute.class)} · {plan.compute.concurrency} {t('ld.plan.concurrentTasks', 'concurrent tasks')} · {plan.compute.storage}
      </div>

      {enterprise ? (
        <Button size="lg" className="mt-5 w-full !bg-white !text-zc-ink hover:!bg-white/90" iconRight={ArrowRight} onClick={contactSales}>
          {t('ld.plan.contactSales', 'Contact sales')}
        </Button>
      ) : (
        <Button variant={popular ? 'red' : 'secondary'} size="lg" className="mt-5 w-full" onClick={onChoose}>
          {t('ld.plan.choose', 'Choose')} {plan.name}
        </Button>
      )}
    </Card>
  )
}

function PlanConfigurator({ planId, onCheckout, toast }) {
  const { t } = useLang()
  const plan = planById(planId)
  const candidates = addonCandidates(planId)
  const [addonAgentIds, setAddonAgentIds] = useState([])
  const quote = useMemo(() => computeQuote(planId, addonAgentIds), [planId, addonAgentIds])

  const toggleAddon = (id) => setAddonAgentIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const included = plan.includedAgentIds.map((id) => agentById(id)).filter(Boolean)

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-7 px-6 py-6">
        {/* included roster — roles + bundled hours, click to expand */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <Eyebrow>{t('ld.cfg.includedSpecialists', 'Included specialists')}</Eyebrow>
            <span className="font-mono text-[11px] text-zc-text-3">+{plan.perAgentHours} {t('ld.cfg.sharedWorkHoursEach', 'shared Work Hours each')}</span>
          </div>
          <div className="space-y-2">
            {included.map((a) => (
              <AgentRow key={a.id} agent={a} hours={plan.perAgentHours} included />
            ))}
          </div>
        </div>

        {/* add-ons or all-included */}
        {plan.canAddon ? (
          <div>
            <div className="mb-3 flex items-center justify-between">
              <Eyebrow>{t('ld.cfg.addSpecialists', 'Add specialists')}</Eyebrow>
              <span className="font-mono text-[11px] text-zc-text-3">+{money(plan.addonPerAgent)}{t('ld.cfg.perMoEach', '/mo each')}</span>
            </div>
            <div className="space-y-2">
              {candidates.length === 0 && (
                <p className="rounded-lg border border-zc-line bg-zc-canvas/50 px-4 py-3 text-[12.5px] text-zc-text-3">
                  {t('ld.cfg.allIncluded', 'All specialists are already included on this plan.')}
                </p>
              )}
              {candidates.map((a) => (
                <AgentRow
                  key={a.id}
                  agent={a}
                  hours={plan.perAgentHours}
                  selected={addonAgentIds.includes(a.id)}
                  onToggle={() => toggleAddon(a.id)}
                  addonPrice={money(plan.addonPerAgent)}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-zc-line bg-zc-canvas/50 p-5">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-zc-red" />
              <p className="text-[14px] font-semibold text-zc-text">{t('ld.cfg.everythingIncluded', 'Everything included')}</p>
            </div>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-zc-text-2">
              {t('ld.cfg.commandIncludesAll', 'The Command plan ships with the full roster plus custom and private agents — no add-ons needed.')}
            </p>
          </div>
        )}

        {/* live line items */}
        <div>
          <Eyebrow className="mb-3">{t('ld.cfg.monthlyBill', 'Your monthly bill')}</Eyebrow>
          <div className="rounded-xl border border-zc-line bg-zc-canvas/40 p-4">
            <div className="space-y-3">
              {quote.lineItems.map((li) => (
                <div key={li.key} className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[13px] font-medium text-zc-text">{li.label}</p>
                    <p className="text-[11.5px] text-zc-text-3">{li.sub}</p>
                  </div>
                  <span className="font-mono text-[13px] font-semibold text-zc-text">{money(li.amount)}</span>
                </div>
              ))}
            </div>
            <Divider className="my-4" />
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[12px] uppercase tracking-wide text-zc-text-3">{t('ld.cfg.total', 'Total')}</p>
                <p className="text-[11.5px] text-zc-text-3">
                  {quote.employeesTotal} {t('ld.cfg.specialists', 'specialists')} · {quote.hoursTotal} {t('ld.cfg.sharedHoursPerMo', 'shared Work Hours / mo')}
                </p>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-[30px] font-extrabold tracking-tightest text-zc-text">{money(quote.total)}</span>
                <span className="text-[12px] text-zc-text-3">{t('ld.cfg.perMo', '/mo')}</span>
              </div>
            </div>
          </div>
          <p className="mt-3 text-[11.5px] leading-relaxed text-zc-text-3">
            {t('ld.cfg.footnotePre', 'Billing follows your first hire date, prorated. Each hired employee brings its Work Hours into one shared account-wide pool —')} {quote.hoursTotal} {t('ld.cfg.footnotePost', 'hrs / month here. When it runs low, extra Work-Hour packs top it up and never expire.')}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-zc-line bg-zc-canvas/60 px-6 py-3.5">
        <button
          onClick={() => toast({ title: t('ld.cfg.quoteSaved', 'Quote saved'), desc: `${plan.name} · ${money(quote.total)}/mo`, tone: 'info' })}
          className="text-[12.5px] font-medium text-zc-text-2 hover:text-zc-text"
        >
          {t('ld.cfg.saveQuote', 'Save quote')}
        </button>
        <Button variant="red" iconRight={ArrowRight} onClick={() => onCheckout({ planId, addonAgentIds })}>
          {t('ld.cfg.continueCheckout', 'Continue to checkout')}
        </Button>
      </div>
    </div>
  )
}
