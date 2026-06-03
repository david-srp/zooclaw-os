import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AreaChart, Area, BarChart, Bar, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Cell,
} from 'recharts'
import {
  CreditCard, Zap, Cpu, Boxes, Users, Calendar, ArrowRight,
  Download, Check, Receipt, ShieldCheck, RefreshCw, Pause, XCircle, Plus,
  Infinity as InfinityIcon, Lock, HardDrive, Activity, ChevronRight, Gauge, Flame,
} from 'lucide-react'
import {
  Button, IconButton, Card, Divider, Eyebrow, Emph, SectionHeading, Pill,
  AgentAvatar, Field, Input, Select, Segmented, KPI, ProgressBar, EmptyState, cn,
} from '../../components/ui.jsx'
import { useOverlay } from '../../components/overlay.jsx'
import { useLang } from '../../lib/i18n.jsx'
import { AgentDetailBody } from '../../components/AgentDetail.jsx'
import { PLANS, EXTRA_HOUR_PACKS, planById, money } from '../../lib/pricing.js'
import { ACCOUNT, WORK, fmtHours, HOUR_RATE } from '../../lib/data.js'
import { agentById } from '../../lib/agents.js'

/* ============================================================ shared helpers */

const PLAN = planById('scale')
// The monthly shared pool of Work Hours resets each cycle; extra Work Hours are a SEPARATE balance that never expires.
const PLAN_PCT = Math.round((WORK.used / WORK.included) * 100)
const PLAN_REMAINING = WORK.included - WORK.used

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const CHART_DATA = WORK.daily.map((v, i) => ({
  day: `${DAY_LABELS[i % 7]} ${i < 7 ? '1' : '2'}`,
  short: `D${i + 1}`,
  v,
}))

// mock invoices, newest first
const INVOICES = [
  { id: 'INV-2026-0601', date: 'Jun 1, 2026', plan: `${PLAN.name} — monthly`, amount: PLAN.total, status: 'paid' },
  { id: 'INV-2026-0501', date: 'May 1, 2026', plan: `${PLAN.name} — monthly`, amount: PLAN.total, status: 'paid' },
  { id: 'INV-2026-0418', date: 'Apr 18, 2026', plan: 'Extra Work Hours · 20-hr pack', amount: 129, status: 'paid' },
  { id: 'INV-2026-0401', date: 'Apr 1, 2026', plan: `${PLAN.name} — monthly`, amount: PLAN.total, status: 'paid' },
  { id: 'INV-2026-0301', date: 'Mar 1, 2026', plan: `${PLAN.name} — monthly`, amount: PLAN.total, status: 'paid' },
]

function ChartTip({ active, payload, label }) {
  const { t } = useLang()
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-zc-line bg-zc-paper px-3 py-2 shadow-card-lg">
      <p className="font-mono text-[10px] uppercase tracking-wide text-zc-text-3">{label}</p>
      <p className="text-[13px] font-semibold text-zc-text">{payload[0].value.toLocaleString()} {t('bill.workHours', 'Work Hours')}</p>
    </div>
  )
}

function StatLine({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-zc-canvas-2 text-zc-text-3">
        <Icon size={14} />
      </span>
      <div className="min-w-0 leading-tight">
        <p className="truncate text-[12.5px] font-medium text-zc-text">{value}</p>
        <p className="font-mono text-[10px] uppercase tracking-wide text-zc-text-3">{label}</p>
      </div>
    </div>
  )
}

/* ============================================================ Change plan modal */

function ChangePlanModal({ close }) {
  const { t, td } = useLang()
  const { toast } = useOverlay()
  const current = PLAN.id
  return (
    <div className="px-6 py-5">
      <div className="mb-4 overflow-hidden rounded-xl ring-1 ring-zc-line">
        <img src="/agents/module-cloud-tiers.png" alt="" className="h-28 w-full object-cover" />
      </div>
      <p className="mb-4 text-[13px] text-zc-text-2">
        {t('bill.changePlanIntro1', 'Every plan is')} <Emph>{t('bill.changePlanFeeEmph', 'Platform Fee + Agent Fee')}</Emph>. {t('bill.changePlanIntro2', 'The platform fee buys your cloud workspace and a shared pool of Work Hours; the agent fee covers each hired digital employee.')}
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {PLANS.map((p) => {
          const isCurrent = p.id === current
          return (
            <div
              key={p.id}
              className={cn(
                'relative flex flex-col rounded-2xl border bg-zc-paper p-4',
                isCurrent ? 'border-zc-red ring-1 ring-zc-red/30' : 'border-zc-line',
              )}
            >
              {p.popular && (
                <span className="absolute right-3 top-3">
                  <Pill tone="red">{t('bill.popular', 'Popular')}</Pill>
                </span>
              )}
              <p className="text-[15px] font-semibold tracking-tight text-zc-text">{p.name}</p>
              <p className="mb-3 mt-0.5 min-h-[32px] text-[12px] leading-snug text-zc-text-2">{td(p.tagline)}</p>
              <div className="flex items-baseline gap-1">
                {p.contactSales ? (
                  <span className="text-[24px] font-semibold tracking-tight text-zc-text">{t('bill.custom', 'Custom')}</span>
                ) : (
                  <>
                    <span className="text-[24px] font-semibold tracking-tight text-zc-text">{money(p.total)}</span>
                    <span className="text-[12px] text-zc-text-3">/{t('bill.perMo', 'mo')}</span>
                  </>
                )}
              </div>
              <p className="mt-1 font-mono text-[10.5px] text-zc-text-3">
                {p.contactSales
                  ? t('bill.customQuote', 'Custom quote')
                  : `${money(p.platformFee)} ${t('bill.platform', 'platform')} + ${money(p.agentFee)} ${t('bill.agents', 'agents')}`}
              </p>
              <Divider className="my-3" />
              <ul className="flex-1 space-y-1.5">
                <li className="flex items-center gap-2 text-[12px] text-zc-text-2">
                  <Users size={13} className="shrink-0 text-zc-text-3" /> {p.employees} {t('bill.digitalEmployees', 'digital employees')}
                </li>
                <li className="flex items-center gap-2 text-[12px] text-zc-text-2">
                  <Zap size={13} className="shrink-0 text-zc-text-3" />{' '}
                  {p.hours === 'Custom' ? t('bill.customWorkHours', 'Custom Work Hours') : `${p.hours} ${t('bill.sharedWorkHoursPerMo', 'shared Work Hours / mo')}`}
                </li>
                <li className="flex items-center gap-2 text-[12px] text-zc-text-2">
                  <Cpu size={13} className="shrink-0 text-zc-text-3" /> {td(p.compute.class)} · {p.compute.concurrency} {t('bill.concurrentSuffix', 'concurrent')}
                </li>
                <li className="flex items-center gap-2 text-[12px] text-zc-text-2">
                  <HardDrive size={13} className="shrink-0 text-zc-text-3" /> {p.compute.storage} {t('bill.storageSuffix', 'storage')}
                </li>
                <li className="flex items-center gap-2 text-[12px] text-zc-text-2">
                  <ShieldCheck size={13} className="shrink-0 text-zc-text-3" /> {td(p.compute.support)}
                </li>
              </ul>
              <div className="mt-4">
                {isCurrent ? (
                  <Button variant="secondary" size="sm" className="w-full" disabled>
                    {t('bill.currentPlan', 'Current plan')}
                  </Button>
                ) : p.contactSales ? (
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      window.location.href =
                        'mailto:' +
                        (p.salesEmail || 'marketing@zooclaw.ai') +
                        '?subject=ZooClaw Enterprise inquiry'
                      close()
                    }}
                  >
                    {t('bill.contactSales', 'Contact sales')}
                  </Button>
                ) : (
                  <Button
                    variant={p.popular ? 'red' : 'primary'}
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      toast({
                        title: `${t('bill.switchingTo', 'Switching to')} ${p.name}`,
                        desc: `${t('bill.newRate', 'New rate')} ${money(p.total)}/${t('bill.perMo', 'mo')} — ${t('bill.proratedThisCycle', 'prorated for this cycle.')}`,
                        tone: 'success',
                      })
                      close()
                    }}
                  >
                    {t('bill.switchTo', 'Switch to')} {p.name}
                  </Button>
                )}
              </div>
            </div>
          )
        })}
      </div>
      <p className="mt-4 text-[11.5px] text-zc-text-3">
        {t('bill.downgradeNote', 'Downgrades take effect at the next renewal. Upgrades apply immediately and are prorated.')}
      </p>
    </div>
  )
}

/* ============================================================ Manage subscription modal */

function ManageSubscriptionModal({ close }) {
  const { t } = useLang()
  const { confirm, toast } = useOverlay()
  const rows = [
    {
      key: 'pause',
      icon: Pause,
      title: t('bill.pauseSub', 'Pause subscription'),
      desc: t('bill.pauseSubDesc', 'Freeze billing for up to 60 days. Agents go offline; data is kept.'),
      action: () =>
        confirm({
          title: t('bill.pauseConfirmTitle', 'Pause your subscription?'),
          body: `${t('bill.pauseConfirmBody1', 'Your')} ${PLAN.employees} ${t('bill.pauseConfirmBody2', 'specialists will go offline and scheduled tasks will stop until you resume. No charges while paused.')}`,
          confirmLabel: t('bill.pauseSub', 'Pause subscription'),
          onConfirm: () => toast({ title: t('bill.pausedToastTitle', 'Subscription paused'), desc: t('bill.pausedToastDesc', 'Resume any time from Billing.'), tone: 'info' }),
        }),
    },
    {
      key: 'invoice',
      icon: Receipt,
      title: t('bill.updateBillingEmail', 'Update billing email'),
      desc: `${t('bill.invoicesGoTo', 'Invoices currently go to')} dana@meridiangoods.com.`,
      action: () => toast({ title: t('bill.emailUnchangedTitle', 'Billing email unchanged'), desc: t('bill.emailUnchangedDesc', 'Edit in Settings → Organization.'), tone: 'info' }),
    },
  ]
  return (
    <div className="px-6 py-5">
      <div className="space-y-2.5">
        {rows.map((r) => (
          <button
            key={r.key}
            onClick={() => { r.action(); close() }}
            className="flex w-full items-start gap-3 rounded-xl border border-zc-line bg-zc-paper p-3.5 text-left transition-colors hover:bg-zc-canvas"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-zc-canvas-2 text-zc-text-2">
              <r.icon size={16} />
            </span>
            <div className="min-w-0">
              <p className="text-[13.5px] font-semibold text-zc-text">{r.title}</p>
              <p className="mt-0.5 text-[12px] leading-snug text-zc-text-2">{r.desc}</p>
            </div>
            <ChevronRight size={16} className="ml-auto mt-1 shrink-0 text-zc-text-3" />
          </button>
        ))}
        <button
          onClick={() => {
            confirm({
              title: t('bill.cancelConfirmTitle', 'Cancel subscription?'),
              body: `${t('bill.cancelConfirmBody1', 'All')} ${PLAN.employees} ${t('bill.cancelConfirmBody2', 'specialists will be deactivated at the end of the current cycle (renews')} ${WORK.resetDate}). ${t('bill.cancelConfirmBody3', 'Generated files stay in your Library. This cannot be undone.')}`,
              confirmLabel: t('bill.cancelSub', 'Cancel subscription'),
              tone: 'danger',
              onConfirm: () =>
                toast({ title: t('bill.canceledToastTitle', 'Subscription canceled'), desc: t('bill.canceledToastDesc', 'Active until Jun 30, then deactivated.'), tone: 'error' }),
            })
            close()
          }}
          className="flex w-full items-start gap-3 rounded-xl border border-zc-red/30 bg-zc-red-50/40 p-3.5 text-left transition-colors hover:bg-zc-red-50"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-zc-red-50 text-zc-red">
            <XCircle size={16} />
          </span>
          <div className="min-w-0">
            <p className="text-[13.5px] font-semibold text-zc-red">{t('bill.cancelSub', 'Cancel subscription')}</p>
            <p className="mt-0.5 text-[12px] leading-snug text-zc-text-2">
              {t('bill.cancelSubDesc', 'Deactivate the whole pod at the end of this cycle.')}
            </p>
          </div>
          <ChevronRight size={16} className="ml-auto mt-1 shrink-0 text-zc-text-3" />
        </button>
      </div>
    </div>
  )
}

/* ============================================================ Buy extra Work Hours drawer */

function BuyCreditsDrawer({ close }) {
  const { t } = useLang()
  const { toast } = useOverlay()
  const [selected, setSelected] = useState(EXTRA_HOUR_PACKS.find((p) => p.best)?.id || EXTRA_HOUR_PACKS[0].id)
  const pack = EXTRA_HOUR_PACKS.find((p) => p.id === selected)
  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 px-6 py-5">
        <div className="mb-4 flex items-start gap-3 rounded-xl border border-zc-line bg-zc-canvas/60 p-3.5">
          <InfinityIcon size={18} className="mt-0.5 shrink-0 text-zc-red" />
          <p className="text-[12.5px] leading-relaxed text-zc-text-2">
            {t('bill.extraHoursInfo1', 'Extra Work Hours are')} <Emph>{t('bill.billedOnce', 'billed once')}</Emph> {t('bill.and', 'and')} <span className="font-semibold text-zc-text">{t('bill.neverExpire', 'never expire')}</span>.
            {' '}{t('bill.extraHoursInfo2', 'They are spent only after your monthly shared Work Hours run out.')}
          </p>
        </div>
        <div className="space-y-2.5">
          {EXTRA_HOUR_PACKS.map((p) => {
            const on = p.id === selected
            return (
              <button
                key={p.id}
                onClick={() => setSelected(p.id)}
                className={cn(
                  'relative flex w-full items-center gap-4 rounded-xl border p-4 text-left transition-colors',
                  on ? 'border-zc-red bg-zc-red-50/40 ring-1 ring-zc-red/30' : 'border-zc-line bg-zc-paper hover:bg-zc-canvas',
                )}
              >
                <span
                  className={cn(
                    'grid h-5 w-5 shrink-0 place-items-center rounded-full border',
                    on ? 'border-zc-red bg-zc-red text-white' : 'border-zc-line-strong text-transparent',
                  )}
                >
                  <Check size={12} strokeWidth={3} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[15px] font-semibold tracking-tight text-zc-text">{p.hours} {t('bill.workHours', 'Work Hours')}</span>
                    {p.best && <Pill tone="red">{t('bill.bestValue', 'Best value')}</Pill>}
                    {p.save && !p.best && <Pill tone="neutral">{p.save}</Pill>}
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-wide text-zc-text-3">
                    <InfinityIcon size={11} /> {p.note}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[16px] font-semibold tracking-tight text-zc-text">{money(p.price)}</p>
                  <p className="font-mono text-[10px] text-zc-text-3">${(p.price / p.hoursNum).toFixed(2)} / {t('bill.hr', 'hr')}</p>
                </div>
              </button>
            )
          })}
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-zc-line bg-zc-canvas/60 px-6 py-3.5">
        <span className="text-[12px] text-zc-text-3">{t('bill.oneTimeChargeVisa', 'One-time charge to Visa •••• 4242')}</span>
        <Button
          variant="red"
          onClick={() => {
            toast({ title: t('bill.hoursPurchasedTitle', 'Work Hours purchased'), desc: `${pack.hours} ${t('bill.hrsAddedNeverExpires', 'hrs added — never expires.')}`, tone: 'success' })
            close()
          }}
        >
          {t('bill.buy', 'Buy')} {pack.hours} {t('bill.hrsFor', 'hrs for')} {money(pack.price)}
        </Button>
      </div>
    </div>
  )
}

/* ============================================================ Payment method modal */

function PaymentMethodModal({ close }) {
  const { t } = useLang()
  const { toast } = useOverlay()
  const [num, setNum] = useState('4242 4242 4242 4242')
  const [exp, setExp] = useState('08 / 27')
  const [cvc, setCvc] = useState('•••')
  const [name, setName] = useState('Dana Whitfield')
  return (
    <div className="px-6 py-5">
      <div className="mb-5 rounded-2xl bg-zc-ink p-5 text-white shadow-card">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">ZooClaw Billing</span>
          <CreditCard size={20} className="text-white/70" />
        </div>
        <p className="mt-6 font-mono text-[16px] tracking-[0.16em] text-white/90">{num || '•••• •••• •••• ••••'}</p>
        <div className="mt-4 flex items-end justify-between">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-wide text-white/45">{t('bill.cardholder', 'Cardholder')}</p>
            <p className="text-[12.5px] font-medium">{name || '—'}</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-[9px] uppercase tracking-wide text-white/45">{t('bill.expires', 'Expires')}</p>
            <p className="text-[12.5px] font-medium">{exp || '—'}</p>
          </div>
        </div>
      </div>
      <div className="space-y-4">
        <Field label={t('bill.cardholderName', 'Cardholder name')} required>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('bill.fullNamePlaceholder', 'Full name')} />
        </Field>
        <Field label={t('bill.cardNumber', 'Card number')} required>
          <Input value={num} onChange={(e) => setNum(e.target.value)} placeholder="1234 5678 9012 3456" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('bill.expiry', 'Expiry')} required>
            <Input value={exp} onChange={(e) => setExp(e.target.value)} placeholder="MM / YY" />
          </Field>
          <Field label={t('bill.cvc', 'CVC')} required>
            <Input value={cvc} onChange={(e) => setCvc(e.target.value)} placeholder="123" />
          </Field>
        </div>
        <Field label={t('bill.billingCountry', 'Billing country')}>
          <Select defaultValue="United States">
            {['United States', 'Canada', 'United Kingdom', 'Australia'].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </Field>
      </div>
      <p className="mt-4 flex items-center gap-1.5 text-[11.5px] text-zc-text-3">
        <Lock size={12} /> {t('bill.encryptedNote', 'Encrypted and processed by our PCI-compliant payment partner.')}
      </p>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={close}>{t('bill.cancel', 'Cancel')}</Button>
        <Button
          variant="red"
          onClick={() => {
            toast({ title: t('bill.paymentUpdatedTitle', 'Payment method updated'), desc: `Visa •••• ${(num.replace(/\s/g, '').slice(-4)) || '4242'}`, tone: 'success' })
            close()
          }}
        >
          {t('bill.saveCard', 'Save card')}
        </Button>
      </div>
    </div>
  )
}

/* ============================================================ Invoice detail drawer */

function InvoiceDrawer({ inv }) {
  const { t } = useLang()
  const { toast } = useOverlay()
  const lines = inv.plan.includes('Extra')
    ? [{ label: t('bill.invExtraTopup', 'Extra Work Hours top-up'), sub: t('bill.invOneTimeNeverExpires', 'One-time · never expires'), amount: inv.amount }]
    : [
        { label: t('bill.platformFee', 'Platform Fee'), sub: `${t('bill.invPerfCompute', 'Performance compute')} · +${PLAN.platformHours} ${t('bill.sharedHrs', 'shared hrs')}`, amount: PLAN.platformFee },
        { label: t('bill.agentFee', 'Agent Fee'), sub: `${PLAN.employees} ${t('bill.specialists', 'specialists')} × ${money(PLAN.agentUnit)} · +${PLAN.employees * PLAN.perAgentHours} ${t('bill.hrs', 'hrs')}`, amount: PLAN.agentFee },
      ]
  return (
    <div className="px-6 py-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wide text-zc-text-3">{inv.id}</p>
          <h3 className="mt-1 text-[19px] font-semibold tracking-tight text-zc-text">{money(inv.amount)}</h3>
          <p className="mt-0.5 text-[13px] text-zc-text-2">{inv.date}</p>
        </div>
        <Pill tone="neutral" className="bg-emerald-50 text-emerald-700">
          <Check size={11} strokeWidth={3} /> {t('bill.paid', 'Paid')}
        </Pill>
      </div>

      <Divider className="my-4" />

      <div className="space-y-3">
        {lines.map((l) => (
          <div key={l.label} className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[13px] font-medium text-zc-text">{l.label}</p>
              <p className="text-[11.5px] text-zc-text-3">{l.sub}</p>
            </div>
            <span className="font-mono text-[13px] text-zc-text">{money(l.amount)}</span>
          </div>
        ))}
      </div>

      <Divider className="my-4" />
      <div className="space-y-2">
        <div className="flex justify-between text-[12.5px] text-zc-text-2">
          <span>{t('bill.subtotal', 'Subtotal')}</span>
          <span className="font-mono">{money(inv.amount)}</span>
        </div>
        <div className="flex justify-between text-[12.5px] text-zc-text-2">
          <span>{t('bill.tax', 'Tax')}</span>
          <span className="font-mono">$0</span>
        </div>
        <div className="flex justify-between text-[14px] font-semibold text-zc-text">
          <span>{t('bill.total', 'Total')}</span>
          <span className="font-mono">{money(inv.amount)}</span>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-zc-line bg-zc-canvas/50 p-3.5">
        <p className="font-mono text-[10px] uppercase tracking-wide text-zc-text-3">{t('bill.billedTo', 'Billed to')}</p>
        <p className="mt-1 text-[13px] font-medium text-zc-text">{ACCOUNT.org}</p>
        <p className="text-[12px] text-zc-text-2">{ACCOUNT.user.email} · Visa •••• 4242</p>
      </div>

      <div className="mt-5 flex gap-2">
        <Button
          variant="primary"
          icon={Download}
          className="flex-1"
          onClick={() => toast({ title: t('bill.downloadingInvoiceTitle', 'Downloading invoice'), desc: `${inv.id}.pdf`, tone: 'success' })}
        >
          {t('bill.downloadPdf', 'Download PDF')}
        </Button>
        <Button
          variant="secondary"
          icon={Receipt}
          onClick={() => toast({ title: t('bill.receiptEmailedTitle', 'Receipt emailed'), desc: ACCOUNT.user.email, tone: 'info' })}
        >
          {t('bill.emailReceipt', 'Email receipt')}
        </Button>
      </div>
    </div>
  )
}

/* ============================================================ Work Hours breakdown drawer */

function CreditBreakdownDrawer() {
  const { t } = useLang()
  const { toast } = useOverlay()
  return (
    <div className="px-6 py-5">
      <div className="grid grid-cols-3 gap-3">
        <KPI label={t('bill.planUsed', 'Plan used')} value={`${fmtHours(WORK.used)} ${t('bill.hrs', 'hrs')}`} />
        <KPI label={t('bill.planPerMo', 'Plan / mo')} value={`${fmtHours(WORK.included)} ${t('bill.hrs', 'hrs')}`} />
        <KPI label={t('bill.extraKept', 'Extra (kept)')} value={`${fmtHours(WORK.extra)} ${t('bill.hrs', 'hrs')}`} />
      </div>
      <div className="mt-4">
        <ProgressBar value={PLAN_PCT} tone={PLAN_PCT > 85 ? 'red' : 'ink'} height={8} />
        <p className="mt-1.5 text-[11.5px] text-zc-text-3">
          {PLAN_PCT}% {t('bill.ofWorkHoursUsed', 'of Work Hours used')} · {t('bill.resets', 'resets')} {WORK.resetDate} · {t('bill.extra', 'extra')} {fmtHours(WORK.extra)} {t('bill.hrsNeverExpires', 'hrs never expires')}
        </p>
      </div>

      <Divider className="my-5" />
      <Eyebrow className="mb-3">{t('bill.consumptionByAgent', 'Consumption by agent')}</Eyebrow>
      <div className="space-y-3">
        {WORK.byAgent.map((a) => {
          const agent = agentById(a.id)
          return (
            <div key={a.id} className="flex items-center gap-3">
              {agent && <AgentAvatar agent={agent} size={30} rounded="rounded-lg" />}
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-baseline justify-between">
                  <span className="text-[12.5px] font-medium text-zc-text">{a.name}</span>
                  <span className="font-mono text-[11px] text-zc-text-3">{fmtHours(a.hours)} {t('bill.hrs', 'hrs')} · {a.pct}%</span>
                </div>
                <ProgressBar value={a.pct} tone="red" height={5} />
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-5 h-44">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={CHART_DATA} margin={{ top: 6, right: 4, left: -28, bottom: 0 }}>
            <CartesianGrid stroke="#E7E6E2" vertical={false} />
            <XAxis dataKey="short" tick={{ fontSize: 9, fill: '#8B897F' }} axisLine={false} tickLine={false} interval={1} />
            <YAxis tick={{ fontSize: 9, fill: '#8B897F' }} axisLine={false} tickLine={false} width={28} />
            <Tooltip content={<ChartTip />} cursor={{ fill: '#F1F1EE' }} />
            <Bar dataKey="v" radius={[3, 3, 0, 0]} fill="#D53A49" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-[11.5px] text-zc-text-3">
        <Activity size={12} /> {t('bill.dailyConsumptionLast14', 'Daily consumption — last 14 days.')}{' '}
        <button
          className="font-medium text-zc-red hover:text-zc-red-700"
          onClick={() => toast({ title: t('bill.usageExportQueuedTitle', 'Usage export queued'), desc: t('bill.usageExportQueuedDesc', 'CSV will be emailed shortly.'), tone: 'info' })}
        >
          {t('bill.exportCsv', 'Export CSV')}
        </button>
      </p>
    </div>
  )
}

/* ============================================================ Page */

export default function BillingPage() {
  const { t, td } = useLang()
  const { openModal, openDrawer, toast, confirm } = useOverlay()
  const [chartMode, setChartMode] = useState('area')

  const hiredSpecialists = planById(ACCOUNT.plan).includedAgentIds.map(agentById).filter(Boolean)
  const planBoundIds = new Set(planById(ACCOUNT.plan).includedAgentIds)

  const openAgent = (agent) =>
    openDrawer({ title: agent.name, subtitle: agent.role, width: 'lg', render: () => <AgentDetailBody agent={agent} /> })

  const fireAgent = (agent) =>
    confirm({
      title: `${t('bill.fire', 'Fire')} ${agent.name}?`,
      body: t('bill.fireBody', 'Removes this add-on specialist; its files & sessions are cleared. This cannot be undone.'),
      confirmLabel: t('bill.fire', 'Fire'),
      tone: 'danger',
      onConfirm: () => toast({ title: `${agent.name} ${t('bill.fired', 'fired')}`, desc: t('bill.addonRemoved', 'Add-on specialist removed.'), tone: 'error' }),
    })

  const openChangePlan = () =>
    openModal({ title: t('bill.changePlan', 'Change plan'), subtitle: t('bill.comparePlans', 'Compare ZooClaw plans'), size: 'xl', render: (c) => <ChangePlanModal close={c} /> })

  const openManage = () =>
    openModal({ title: t('bill.manageSubscription', 'Manage subscription'), subtitle: ACCOUNT.org, size: 'md', render: (c) => <ManageSubscriptionModal close={c} /> })

  const openBuyCredits = () =>
    openDrawer({ title: t('bill.buyExtraWorkHours', 'Buy extra Work Hours'), subtitle: t('bill.invOneTimeNeverExpires', 'One-time · never expires'), width: 'md', render: (c) => <BuyCreditsDrawer close={c} /> })

  const openPayment = () =>
    openModal({ title: t('bill.paymentMethod', 'Payment method'), subtitle: t('bill.updateCardOnFile', 'Update card on file'), size: 'md', render: (c) => <PaymentMethodModal close={c} /> })

  const openBreakdown = () =>
    openDrawer({ title: t('bill.workHoursUsage', 'Work Hours usage'), subtitle: `${t('bill.resets', 'Resets')} ${WORK.resetDate}`, width: 'lg', render: () => <CreditBreakdownDrawer /> })

  const openInvoice = (inv) =>
    openDrawer({ title: t('bill.invoice', 'Invoice'), subtitle: inv.id, width: 'md', render: () => <InvoiceDrawer inv={inv} /> })

  return (
    <div className="mx-auto max-w-wide px-6 py-7 sm:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow className="mb-2">{t('bill.account', 'Account')} · {ACCOUNT.org}</Eyebrow>
          <h1 className="text-display-md font-semibold tracking-tight text-zc-text">
            {t('bill.billingAnd', 'Billing &')} <Emph>{t('bill.usage', 'Usage')}</Emph>
          </h1>
          <p className="mt-1.5 max-w-xl text-[14px] text-zc-text-2">
            {t('bill.headerDesc', 'One bill for your cloud workspace and your hired digital employees. Track Work Hours, manage your plan, and download invoices.')}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={Receipt} onClick={() => openInvoice(INVOICES[0])}>
            {t('bill.latestInvoice', 'Latest invoice')}
          </Button>
          <Button variant="red" icon={Zap} onClick={openBuyCredits}>
            {t('bill.buyHours', 'Buy hours')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* ===================================== Current plan (full width, no image) */}
        <Card className="lg:col-span-3">
          <div className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-zc-red-50 text-zc-red"><Gauge size={15} /></span>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-zc-text-3">{t('bill.yourPlan', 'Your plan')}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-[24px] font-extrabold tracking-tight text-zc-text">{PLAN.name}</h2>
                </div>
                <p className="mt-1 text-[13.5px] text-zc-text-2">{td(PLAN.tagline)}</p>
              </div>
              <div className="shrink-0 text-right">
                <div className="flex items-baseline gap-1">
                  <span className="text-[30px] font-semibold tracking-tight text-zc-text">{money(PLAN.total)}</span>
                  <span className="text-[13px] text-zc-text-3">/{t('bill.perMo', 'mo')}</span>
                </div>
                <p className="font-mono text-[10.5px] text-zc-text-3">
                  {money(PLAN.platformFee)} {t('bill.platform', 'platform')} + {money(PLAN.agentFee)} {t('bill.agents', 'agents')}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3.5 sm:grid-cols-3 lg:grid-cols-6">
              <StatLine icon={Users} label={t('bill.statSpecialists', 'Specialists')} value={`${PLAN.employees} ${t('bill.agents', 'agents')}`} />
              <StatLine icon={Zap} label={t('bill.statSharedHrs', 'Shared hrs / mo')} value={`${PLAN.hours} ${t('bill.hrs', 'hrs')}`} />
              <StatLine icon={Cpu} label={t('bill.statCompute', 'Compute')} value={`${td(PLAN.compute.class)} · ${PLAN.compute.vcpu}`} />
              <StatLine icon={Activity} label={t('bill.statConcurrency', 'Concurrency')} value={`${PLAN.compute.concurrency} ${t('bill.concurrentSuffix', 'concurrent')}`} />
              <StatLine icon={HardDrive} label={t('bill.statStorage', 'Storage')} value={PLAN.compute.storage} />
              <StatLine icon={ShieldCheck} label={t('bill.statSupport', 'Support')} value={td(PLAN.compute.support)} />
            </div>

            <Divider className="my-5" />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-[12.5px] text-zc-text-2">
                <Calendar size={14} className="text-zc-text-3" />
                {t('bill.renews', 'Renews')} <span className="font-semibold text-zc-text">{WORK.resetDate}</span>
              </span>
              <div className="flex gap-2">
                <Button variant="primary" icon={RefreshCw} onClick={openChangePlan}>
                  {t('bill.changePlan', 'Change plan')}
                </Button>
                <Button variant="secondary" onClick={openManage}>
                  {t('bill.manageSubscription', 'Manage subscription')}
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* ===================================== Work Hours */}
        <Card className="p-6 lg:col-span-2">
          <SectionHeading
            eyebrow={t('bill.workHours', 'Work Hours')}
            title={t('bill.usageThisCycle', 'Usage this cycle')}
            sub={`${fmtHours(WORK.included)} ${t('bill.sharedWorkHoursPerMonth', 'shared Work Hours / month')} · $${HOUR_RATE} ${t('bill.perHour', 'per hour')}`}
            action={
              <Button variant="red" icon={Zap} onClick={openBuyCredits}>
                {t('bill.buyExtraHours', 'Buy extra hours')}
              </Button>
            }
          />

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-[1.1fr_1px_1fr]">
            <div>
              <button onClick={openBreakdown} className="block w-full text-left">
                <div className="mb-2 flex items-baseline justify-between">
                  <span className="text-[14px] text-zc-text-2">
                    <span className="text-[18px] font-semibold tracking-tight text-zc-text">{fmtHours(WORK.used)}</span>{' '}
                    / {fmtHours(WORK.included)} {t('bill.sharedHrs', 'shared hrs')}
                  </span>
                  <span className="font-mono text-[12px] text-zc-text-3">{PLAN_PCT}%</span>
                </div>
                <ProgressBar value={PLAN_PCT} tone={PLAN_PCT > 85 ? 'red' : 'ink'} height={9} />
                <p className="mt-1.5 text-[11px] text-zc-text-3">{t('bill.resets', 'Resets')} {WORK.resetDate} · {t('bill.clickForBreakdown', 'click for breakdown')}</p>
              </button>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-zc-line bg-zc-canvas/50 px-3 py-2.5">
                  <p className="text-[16px] font-semibold tracking-tight text-zc-text">{fmtHours(PLAN_REMAINING)}</p>
                  <p className="font-mono text-[9.5px] uppercase tracking-wide text-zc-text-3">{t('bill.planLeftThisCycle', 'Plan left · this cycle')}</p>
                </div>
                <div className="rounded-lg border border-zc-red/30 bg-zc-red-50 px-3 py-2.5">
                  <p className="flex items-center gap-1 text-[16px] font-semibold tracking-tight text-zc-red"><InfinityIcon size={13} /> {fmtHours(WORK.extra)}</p>
                  <p className="font-mono text-[9.5px] uppercase tracking-wide text-zc-red/80">{t('bill.extraNeverExpires', 'Extra · never expires')}</p>
                </div>
              </div>
            </div>

            <Divider vertical className="hidden sm:block" />

            <div>
              <div className="mb-2 flex items-center justify-between">
                <Eyebrow>{t('bill.byAgent', 'By agent')}</Eyebrow>
                <button
                  onClick={openBreakdown}
                  className="inline-flex items-center gap-1 text-[11.5px] font-medium text-zc-red hover:text-zc-red-700"
                >
                  {t('bill.details', 'Details')} <ChevronRight size={13} />
                </button>
              </div>
              <div className="space-y-2">
                {WORK.byAgent.slice(0, 4).map((a) => (
                  <div key={a.id} className="flex items-center gap-2.5">
                    <span className="w-9 shrink-0 truncate text-[12px] font-medium text-zc-text">{a.name}</span>
                    <div className="flex-1">
                      <ProgressBar value={a.pct} tone="red" height={5} />
                    </div>
                    <span className="w-20 shrink-0 text-right font-mono text-[10.5px] text-zc-text-3">
                      {fmtHours(a.hours)} {t('bill.hrs', 'hrs')} · {a.pct}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* chart */}
          <div className="mt-6 flex items-center justify-between">
            <Eyebrow>{t('bill.dailyConsumption14', 'Daily consumption · last 14 days')}</Eyebrow>
            <Segmented
              size="sm"
              value={chartMode}
              onChange={setChartMode}
              options={[
                { value: 'area', label: t('bill.chartTrend', 'Trend') },
                { value: 'bar', label: t('bill.chartBars', 'Bars') },
              ]}
            />
          </div>
          <div className="mt-3 h-40">
            <ResponsiveContainer width="100%" height="100%">
              {chartMode === 'area' ? (
                <AreaChart data={CHART_DATA} margin={{ top: 6, right: 4, left: -28, bottom: 0 }}>
                  <defs>
                    <linearGradient id="billCredits" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#D53A49" stopOpacity={0.22} />
                      <stop offset="100%" stopColor="#D53A49" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#E7E6E2" vertical={false} />
                  <XAxis dataKey="short" tick={{ fontSize: 9, fill: '#8B897F' }} axisLine={false} tickLine={false} interval={1} />
                  <YAxis tick={{ fontSize: 9, fill: '#8B897F' }} axisLine={false} tickLine={false} width={28} />
                  <Tooltip content={<ChartTip />} cursor={{ stroke: '#D8D7D1' }} />
                  <Area type="monotone" dataKey="v" stroke="#D53A49" strokeWidth={2} fill="url(#billCredits)" />
                </AreaChart>
              ) : (
                <BarChart data={CHART_DATA} margin={{ top: 6, right: 4, left: -28, bottom: 0 }}>
                  <CartesianGrid stroke="#E7E6E2" vertical={false} />
                  <XAxis dataKey="short" tick={{ fontSize: 9, fill: '#8B897F' }} axisLine={false} tickLine={false} interval={1} />
                  <YAxis tick={{ fontSize: 9, fill: '#8B897F' }} axisLine={false} tickLine={false} width={28} />
                  <Tooltip content={<ChartTip />} cursor={{ fill: '#F1F1EE' }} />
                  <Bar dataKey="v" radius={[3, 3, 0, 0]}>
                    {CHART_DATA.map((d, i) => (
                      <Cell key={i} fill={i === CHART_DATA.length - 1 ? '#D53A49' : '#E4A9AF'} />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </Card>

        {/* ===================================== Your specialists */}
        <Card className="flex flex-col p-6">
          <SectionHeading eyebrow={t('bill.yourSpecialists', 'Your specialists')} title={t('bill.hiredTeam', 'Hired team')} />
          <p className="mt-1 text-[12px] leading-snug text-zc-text-3">
            {t('bill.specialistsHint', 'Plan-bound specialists are included; add-ons can be fired.')}
          </p>
          <div className="mt-4 flex flex-1 flex-col">
            <div className="space-y-1.5">
              {hiredSpecialists.map((a) => {
                const planBound = planBoundIds.has(a.id)
                return (
                  <div
                    key={a.id}
                    className="flex items-center gap-3 rounded-xl border border-zc-line bg-zc-paper p-2.5 transition-colors hover:bg-zc-canvas/60"
                  >
                    <button
                      onClick={() => openAgent(a)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <AgentAvatar agent={a} size={34} rounded="rounded-lg" />
                      <div className="min-w-0 leading-tight">
                        <p className="truncate text-[13px] font-semibold text-zc-text">{a.name}</p>
                        <p className="truncate text-[11.5px] text-zc-text-3">{a.role}</p>
                      </div>
                    </button>
                    {planBound ? (
                      <Pill tone="neutral" className="shrink-0">
                        <Lock size={10} /> {t('bill.included', 'Included')}
                      </Pill>
                    ) : (
                      <Button variant="danger" size="sm" icon={Flame} className="shrink-0" onClick={() => fireAgent(a)}>
                        {t('bill.fire', 'Fire')}
                      </Button>
                    )}
                  </div>
                )
              })}
            </div>
            <div className="mt-auto pt-5">
              <Button variant="secondary" icon={Plus} iconRight={ArrowRight} as={Link} to="/app/market" className="w-full">
                {t('bill.addSpecialist', 'Add a specialist')}
              </Button>
            </div>
          </div>
        </Card>

        {/* ===================================== Invoices */}
        <Card className="p-6 lg:col-span-3">
          <SectionHeading
            eyebrow={t('bill.history', 'History')}
            title={t('bill.invoices', 'Invoices')}
            sub={t('bill.invoicesSub', 'All charges for your workspace and agents.')}
            action={
              <Button
                variant="ghost"
                icon={Download}
                onClick={() => toast({ title: t('bill.exportingAllTitle', 'Exporting all invoices'), desc: t('bill.exportingAllDesc', 'A ZIP will be emailed to you.'), tone: 'info' })}
              >
                {t('bill.exportAll', 'Export all')}
              </Button>
            }
          />
          <div className="mt-4 overflow-hidden rounded-xl border border-zc-line">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-zc-line bg-zc-canvas/50">
                  {[t('bill.thInvoice', 'Invoice'), t('bill.thDate', 'Date'), t('bill.thDescription', 'Description'), t('bill.thAmount', 'Amount'), t('bill.thStatus', 'Status'), ''].map((h, i) => (
                    <th key={i} className={cn('px-4 py-2.5 font-mono text-[10px] uppercase tracking-wide text-zc-text-3', i === 3 && 'text-right')}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {INVOICES.map((inv) => (
                  <tr
                    key={inv.id}
                    onClick={() => openInvoice(inv)}
                    className="group cursor-pointer border-b border-zc-line transition-colors last:border-0 hover:bg-zc-canvas/40"
                  >
                    <td className="px-4 py-3 font-mono text-[12px] text-zc-text-2">{inv.id}</td>
                    <td className="px-4 py-3 text-[13px] text-zc-text">{inv.date}</td>
                    <td className="px-4 py-3 text-[13px] text-zc-text-2">{inv.plan}</td>
                    <td className="px-4 py-3 text-right font-mono text-[13px] font-medium text-zc-text">{money(inv.amount)}</td>
                    <td className="px-4 py-3">
                      <Pill tone="neutral" className="bg-emerald-50 text-emerald-700">
                        <Check size={11} strokeWidth={3} /> {t('bill.paid', 'Paid')}
                      </Pill>
                    </td>
                    <td className="px-2 py-3 text-right">
                      <IconButton
                        icon={Download}
                        onClick={(e) => {
                          e.stopPropagation()
                          toast({ title: t('bill.downloadingInvoiceTitle', 'Downloading invoice'), desc: `${inv.id}.pdf`, tone: 'success' })
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* footnote */}
      <p className="mt-6 flex items-center gap-2 text-[12.5px] text-zc-text-3">
        <ShieldCheck size={14} className="shrink-0" />
        {t('bill.footnote', 'Your billing cycle follows your first hire date and is prorated for mid-cycle changes.')}
      </p>
    </div>
  )
}
