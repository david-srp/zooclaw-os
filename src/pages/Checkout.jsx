import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Lock,
  ShieldCheck,
  Check,
  CheckCircle2,
  ChevronLeft,
  CreditCard,
  Tag as TagIcon,
  Sparkles,
  Cpu,
  Zap,
  Users,
  Info,
  FileText,
  RefreshCw,
  Clock,
  ArrowRight,
  Plus,
  Receipt,
  Building2,
  Mail,
  HelpCircle,
} from 'lucide-react'
import { Wordmark } from '../components/brand.jsx'
import { useOverlay } from '../components/overlay.jsx'
import {
  Button,
  IconButton,
  Card,
  Divider,
  Eyebrow,
  Emph,
  Pill,
  TagMono,
  StatusPill,
  AgentAvatar,
  Field,
  Input,
  Select,
  Checkbox,
  Tag,
  ProgressBar,
  cn,
} from '../components/ui.jsx'
import { agentById } from '../lib/agents.js'
import { computeQuote, money, EXTRA_HOUR_PACKS, WORK_LABEL } from '../lib/pricing.js'
import { useLang } from '../lib/i18n.jsx'

/* ============================================================== helpers */

const COUNTRIES = [
  'United States',
  'Canada',
  'United Kingdom',
  'Germany',
  'Australia',
  'Japan',
  'Mexico',
  'Singapore',
]

const ACCEPTED_CARDS = ['Visa', 'Mastercard', 'Amex', 'Discover']

function formatCardNumber(v) {
  const digits = v.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(.{4})/g, '$1 ').trim()
}
function formatExpiry(v) {
  const digits = v.replace(/\D/g, '').slice(0, 4)
  if (digits.length <= 2) return digits
  return digits.slice(0, 2) + '/' + digits.slice(2)
}

/* small inline brand-glyph for the Stripe-like card field */
function CardBrandMini({ label }) {
  return (
    <span className="grid h-5 w-8 place-items-center rounded-[4px] border border-zc-line bg-zc-paper font-mono text-[8px] font-bold uppercase tracking-tight text-zc-text-3">
      {label.slice(0, 4)}
    </span>
  )
}

/* line in the right rail / receipt */
function MoneyRow({ label, sub, amount, strong, muted }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <div className="min-w-0">
        <p className={cn('text-[13.5px]', strong ? 'font-semibold text-zc-text' : 'text-zc-text-2')}>{label}</p>
        {sub && <p className="mt-0.5 text-[11.5px] text-zc-text-3">{sub}</p>}
      </div>
      <p className={cn('shrink-0 tabular-nums', strong ? 'text-[14px] font-semibold text-zc-text' : 'text-[13.5px] text-zc-text', muted && 'text-zc-text-3')}>
        {amount}
      </p>
    </div>
  )
}

/* ============================================================== page */

export default function Checkout() {
  const { t } = useLang()
  const navigate = useNavigate()
  const location = useLocation()
  const { openDrawer, openModal, confirm, toast } = useOverlay()

  const state = location.state || {}
  const planId = state.planId || 'scale'
  const addonAgentIds = Array.isArray(state.addonAgentIds) ? state.addonAgentIds : []

  const quote = useMemo(() => computeQuote(planId, addonAgentIds) || computeQuote('scale', []), [planId, addonAgentIds])
  const { plan } = quote

  // resolve the employees on this order (included + add-ons)
  const includedAgents = plan.includedAgentIds.map(agentById).filter(Boolean)
  const addonAgents = quote.addonAgentIds.map(agentById).filter(Boolean)
  const employees = [...includedAgents, ...addonAgents]

  // ----- extra Work-Hour pack (one-time line) -----
  const [hourPackOn, setHourPackOn] = useState(false)
  const [hourPackId, setHourPackId] = useState(EXTRA_HOUR_PACKS[1].id)
  const hourPack = EXTRA_HOUR_PACKS.find((p) => p.id === hourPackId) || EXTRA_HOUR_PACKS[0]
  const oneTime = hourPackOn ? hourPack.price : 0

  // ----- promo -----
  const [promo, setPromo] = useState(null) // { code, pct }
  const monthlyAfterPromo = promo ? Math.round(quote.total * (1 - promo.pct / 100)) : quote.total

  // ----- payment form (all mocked) -----
  const [email, setEmail] = useState('')
  const [card, setCard] = useState('')
  const [exp, setExp] = useState('')
  const [cvc, setCvc] = useState('')
  const [nameOnCard, setNameOnCard] = useState('')
  const [country, setCountry] = useState('United States')
  const [billingSame, setBillingSame] = useState(true)
  const [saveCard, setSaveCard] = useState(true)

  const [processing, setProcessing] = useState(false)
  const [done, setDone] = useState(false)

  const dueToday = monthlyAfterPromo + oneTime

  /* --------------------------------------------------- actions */
  const handlePay = () => {
    setProcessing(true)
    setTimeout(() => {
      setProcessing(false)
      setDone(true)
    }, 1400)
  }

  const editPlan = () => navigate('/#pricing')

  /* --------------------------------------------------- drawers / modals */

  const openEmployeeDetail = (agent) => {
    const isAddon = addonAgents.some((a) => a.id === agent.id)
    openDrawer({
      title: agent.name,
      subtitle: agent.role,
      width: 'lg',
      render: () => (
        <div className="px-6 py-5">
          <div className="relative overflow-hidden rounded-2xl bg-zc-ink ring-1 ring-zc-line">
            <img src={agent.render} alt={agent.name} className="h-52 w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-zc-ink/90 to-transparent p-4">
              <div className="flex items-center gap-2">
                <StatusPill status={agent.status} />
                {isAddon ? (
                  <Pill tone="red">{t('checkout.tagAddon', 'Add-on')}</Pill>
                ) : (
                  <Pill tone="dark">{t('checkout.tagIncluded', 'Included')}</Pill>
                )}
              </div>
            </div>
          </div>
          <p className="mt-4 text-[14px] leading-relaxed text-zc-text-2">{agent.bio || agent.short}</p>

          <div className="mt-5 grid grid-cols-3 gap-3">
            {(agent.kpis || []).map((k) => (
              <div key={k.label} className="rounded-xl border border-zc-line bg-zc-canvas/50 px-3 py-2.5">
                <div className="zc-eyebrow mb-1 text-[10px]">{k.label}</div>
                <div className="text-[18px] font-semibold tracking-tight text-zc-text">{k.value}</div>
              </div>
            ))}
          </div>

          <div className="mt-5">
            <Eyebrow className="mb-2">{t('checkout.empDetailSkills', 'Skills')}</Eyebrow>
            <div className="flex flex-wrap gap-1.5">
              {(agent.skills || []).map((s) => (
                <Tag key={s}>{s}</Tag>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <Eyebrow className="mb-2">{t('checkout.empDetailShips', 'Ships')}</Eyebrow>
            <div className="space-y-2">
              {(agent.deliverables || []).map((d) => (
                <div key={d} className="flex items-center gap-2.5 rounded-lg border border-zc-line bg-zc-paper px-3 py-2.5">
                  <FileText size={15} className="text-zc-text-3" />
                  <span className="text-[13px] text-zc-text">{d}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 rounded-xl bg-zc-canvas-2 px-3.5 py-3 text-[12.5px] text-zc-text-2">
            <Info size={15} className="shrink-0 text-zc-text-3" />
            {isAddon
              ? `${t('checkout.empDetailBilledAddonPre', 'Billed as an add-on at')} ${money(plan.addonPerAgent)}${t('checkout.empDetailBilledAddonMid', '/mo on the')} ${plan.name} ${t('checkout.empDetailBilledAddonSuf', 'plan.')}`
              : `${t('checkout.empDetailIncludedPre', 'Included in your')} ${plan.name} ${t('checkout.empDetailIncludedSuf', 'plan — no extra charge.')}`}
          </div>
        </div>
      ),
      footer: (close) => (
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-zc-text-3">{t('checkout.empDetailProvisionNote', 'Provisions the moment payment clears.')}</span>
          <Button variant="secondary" onClick={close}>
            {t('checkout.close', 'Close')}
          </Button>
        </div>
      ),
    })
  }

  const openTeamRoster = () => {
    openDrawer({
      title: t('checkout.rosterTitle', 'Your pod roster'),
      subtitle: `${employees.length} ${t('checkout.rosterSubtitleMid', 'specialists on the')} ${plan.name} ${t('checkout.rosterSubtitleSuf', 'plan')}`,
      width: 'lg',
      render: () => (
        <div className="px-6 py-5">
          <div className="rounded-xl border border-zc-line bg-zc-canvas/50 p-3">
            <div className="flex items-center gap-3">
              <AgentAvatar agent={agentById('atlas')} size={42} />
              <div className="min-w-0">
                <p className="text-[13.5px] font-semibold text-zc-text">{t('checkout.rosterAtlasName', 'Atlas · Operations Lead')}</p>
                <p className="text-[12px] text-zc-text-2">{t('checkout.rosterAtlasDesc', 'Free orchestrator — routes goals to your specialists.')}</p>
              </div>
              <Pill tone="dark" className="ml-auto shrink-0">
                {t('checkout.free', 'Free')}
              </Pill>
            </div>
          </div>

          <Eyebrow className="mb-2 mt-5">{t('checkout.rosterIncludedHeading', 'Included specialists')}</Eyebrow>
          <div className="space-y-2">
            {includedAgents.map((a) => (
              <RosterRow key={a.id} agent={a} tag={t('checkout.tagIncluded', 'Included')} onClick={() => openEmployeeDetail(a)} />
            ))}
          </div>

          {addonAgents.length > 0 && (
            <>
              <Eyebrow className="mb-2 mt-5">{t('checkout.rosterAddonHeading', 'Add-on specialists')}</Eyebrow>
              <div className="space-y-2">
                {addonAgents.map((a) => (
                  <RosterRow key={a.id} agent={a} tag={t('checkout.tagAddon', 'Add-on')} tone="red" onClick={() => openEmployeeDetail(a)} />
                ))}
              </div>
            </>
          )}
        </div>
      ),
      footer: (close) => (
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={editPlan}>
            {t('checkout.changePlan', 'Change plan')}
          </Button>
          <Button variant="primary" onClick={close}>
            {t('checkout.looksGood', 'Looks good')}
          </Button>
        </div>
      ),
    })
  }

  const openHourPicker = () => {
    openModal({
      title: `${t('checkout.addExtra', 'Add extra')} ${WORK_LABEL}`,
      subtitle: t('checkout.hourPickerSubtitle', 'One-time top-up. Stacks on your monthly Work Hours and never expires.'),
      size: 'md',
      render: (close) => (
        <div className="px-6 py-5">
          <div className="space-y-2.5">
            {EXTRA_HOUR_PACKS.map((p) => {
              const active = p.id === hourPackId
              return (
                <button
                  key={p.id}
                  onClick={() => setHourPackId(p.id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors',
                    active ? 'border-zc-red/50 bg-zc-red-50/60 ring-1 ring-zc-red/20' : 'border-zc-line bg-zc-paper hover:bg-zc-canvas',
                  )}
                >
                  <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-lg', active ? 'bg-zc-red text-white' : 'bg-zc-canvas-2 text-zc-text-2')}>
                    <Clock size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-semibold tracking-tight text-zc-text">{p.hours} {WORK_LABEL}</span>
                      {p.best && <TagMono tone="solid">{t('checkout.bestValue', 'Best value')}</TagMono>}
                      {p.save && !p.best && <Pill tone="outline">{p.save}</Pill>}
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-zc-text-3">{p.note}</p>
                  </div>
                  <span className="shrink-0 text-[14px] font-semibold tabular-nums text-zc-text">{money(p.price)}</span>
                  {active && <Check size={16} className="ml-1 shrink-0 text-zc-red" />}
                </button>
              )
            })}
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-[12px] text-zc-text-3">
            <Info size={13} /> {t('checkout.hourPickerInfo', 'Work Hours are consumed by agent runs — 1 hr = $10 of agent labor. A typical report uses ~0.3 hrs.')}
          </p>
        </div>
      ),
      footer: (close) => (
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={close}>
            {t('checkout.cancel', 'Cancel')}
          </Button>
          <Button
            variant="red"
            icon={Plus}
            onClick={() => {
              setHourPackOn(true)
              close()
              toast({ title: t('checkout.toastHourPackAdded', 'Work-Hour pack added'), desc: `${hourPack.hours} ${WORK_LABEL} · ${money(hourPack.price)} ${t('checkout.oneTimeLower', 'one-time')}`, tone: 'success' })
            }}
          >
            {t('checkout.add', 'Add')} {hourPack.hours} {t('checkout.hrs', 'hrs')} · {money(hourPack.price)}
          </Button>
        </div>
      ),
    })
  }

  const openPromo = () => {
    openModal({
      title: t('checkout.promoModalTitle', 'Add a promo code'),
      subtitle: t('checkout.promoModalSubtitle', 'Try LAUNCH20 or ANNUAL10 for this mock checkout.'),
      size: 'sm',
      render: (close) => <PromoForm onApply={applyPromo} onClose={close} />,
    })
  }

  const applyPromo = (code) => {
    const map = { LAUNCH20: 20, ANNUAL10: 10, WELCOME15: 15 }
    const pct = map[code.trim().toUpperCase()]
    if (pct) {
      setPromo({ code: code.trim().toUpperCase(), pct })
      toast({ title: t('checkout.toastPromoApplied', 'Promo applied'), desc: `${pct}${t('checkout.toastPromoAppliedDesc', '% off your monthly total')}`, tone: 'success' })
    } else {
      toast({ title: t('checkout.toastInvalidCode', 'Invalid code'), desc: `"${code}" ${t('checkout.toastInvalidCodeDesc', 'is not a valid promo code.')}`, tone: 'error' })
    }
  }

  const openCloudTier = () => {
    const c = plan.compute
    const rows = [
      { icon: Cpu, label: t('checkout.cloudComputeClass', 'Compute class'), value: `${c.class} · ${c.vcpu} / ${c.ram}` },
      { icon: Zap, label: t('checkout.cloudTaskConcurrency', 'Task concurrency'), value: `${t('checkout.cloudUpTo', 'Up to')} ${c.concurrency} ${t('checkout.cloudConcurrent', 'concurrent')}` },
      { icon: FileText, label: t('checkout.cloudWorkspaceStorage', 'Workspace storage'), value: c.storage },
      { icon: Sparkles, label: `${t('checkout.cloudMonthly', 'Monthly')} ${WORK_LABEL}`, value: `${plan.hours} ${t('checkout.cloudHrsInPool', 'hrs in the shared pool')}` },
      { icon: ShieldCheck, label: t('checkout.cloudSupport', 'Support'), value: c.support },
      { icon: Lock, label: t('checkout.cloudSsoAudit', 'SSO & audit log'), value: c.sso ? t('checkout.tagIncluded', 'Included') : t('checkout.cloudNotOnTier', 'Not on this tier') },
    ]
    openDrawer({
      title: t('checkout.cloudDrawerTitle', 'Platform Fee — what it covers'),
      subtitle: `${plan.name} ${t('checkout.cloudDrawerSubtitle', 'cloud workspace')}`,
      width: 'md',
      render: () => (
        <div className="px-6 py-5">
          <div className="overflow-hidden rounded-2xl bg-zc-ink ring-1 ring-zc-line">
            <img src="/agents/module-cloud-tiers.png" alt="" className="h-40 w-full object-cover" />
          </div>
          <p className="mt-4 text-[13.5px] leading-relaxed text-zc-text-2">
            {t('checkout.cloudBodyText', 'The Platform Fee is your managed cloud workspace — the compute, storage, concurrency and a base of bundled Work Hours every agent runs on.')} <Emph>{t('checkout.cloudBodyEmph', 'You hire the team; we run the data center.')}</Emph>
          </p>
          <div className="mt-5 divide-y divide-zc-line rounded-2xl border border-zc-line">
            {rows.map((r) => (
              <div key={r.label} className="flex items-center gap-3 px-4 py-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-zc-canvas-2 text-zc-text-2">
                  <r.icon size={15} />
                </span>
                <span className="text-[13px] text-zc-text-2">{r.label}</span>
                <span className="ml-auto text-[13px] font-medium text-zc-text">{r.value}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-baseline justify-between rounded-xl bg-zc-canvas-2 px-4 py-3">
            <span className="text-[13px] font-medium text-zc-text">{t('checkout.platformFee', 'Platform Fee')}</span>
            <span className="text-[16px] font-semibold tabular-nums text-zc-text">{money(plan.platformFee)}/mo</span>
          </div>
        </div>
      ),
    })
  }

  const openReceiptPreview = () => {
    openModal({
      title: t('checkout.orderSummary', 'Order summary'),
      subtitle: t('checkout.receiptSubtitle', 'A preview of what you’ll be charged today.'),
      size: 'md',
      render: () => (
        <div className="px-6 py-5">
          <div className="rounded-2xl border border-zc-line">
            <div className="flex items-center justify-between border-b border-zc-line px-4 py-3">
              <div>
                <p className="text-[13.5px] font-semibold text-zc-text">ZooClaw OS — {plan.name}</p>
                <p className="text-[11.5px] text-zc-text-3">
                  {quote.employeesTotal} {t('checkout.specialists', 'specialists')} · {quote.hoursTotal} {t('checkout.sharedPrefix', 'shared')} {WORK_LABEL} / mo
                </p>
              </div>
              <Pill tone="neutral">{t('checkout.monthly', 'Monthly')}</Pill>
            </div>
            <div className="px-4 py-1.5">
              {quote.lineItems.map((li) => (
                <MoneyRow key={li.key} label={li.label} sub={li.sub} amount={money(li.amount)} />
              ))}
              {promo && <MoneyRow label={`${t('checkout.promoPrefix', 'Promo')} · ${promo.code}`} sub={`${promo.pct}${t('checkout.promoOffMonthly', '% off monthly')}`} amount={`–${money(quote.total - monthlyAfterPromo)}`} muted />}
              <Divider className="my-1.5" />
              <MoneyRow label={t('checkout.monthlyTotal', 'Monthly total')} amount={`${money(monthlyAfterPromo)}/mo`} strong />
              {hourPackOn && (
                <>
                  <Divider className="my-1.5" />
                  <MoneyRow label={`${t('checkout.extraPrefix', 'Extra')} ${WORK_LABEL} — ${hourPack.hours} ${t('checkout.hrs', 'hrs')}`} sub={t('checkout.oneTimeNeverExpires', 'One-time · never expires')} amount={money(hourPack.price)} />
                </>
              )}
            </div>
            <div className="flex items-center justify-between border-t border-zc-line bg-zc-canvas/60 px-4 py-3">
              <span className="text-[13.5px] font-semibold text-zc-text">{t('checkout.dueToday', 'Due today')}</span>
              <span className="text-[18px] font-semibold tabular-nums text-zc-text">{money(dueToday)}</span>
            </div>
          </div>
          <p className="mt-4 text-[12px] leading-relaxed text-zc-text-3">
            {t('checkout.receiptThenPrefix', 'Then')} {money(monthlyAfterPromo)}{t('checkout.receiptThenSuffix', '/mo on the same date each month. Cancel anytime — access continues to the end of the current period.')}
          </p>
        </div>
      ),
    })
  }

  /* --------------------------------------------------- success view */
  if (done) {
    return (
      <SuccessScreen
        plan={plan}
        employees={employees}
        monthly={monthlyAfterPromo}
        dueToday={dueToday}
        hourPackOn={hourPackOn}
        hourPack={hourPack}
        email={email}
        onReceipt={openReceiptPreview}
        onRoster={openTeamRoster}
        onToast={toast}
      />
    )
  }

  /* --------------------------------------------------- main checkout */
  return (
    <div className="min-h-screen bg-zc-canvas text-zc-text">
      <CheckoutTopBar onHelp={() => openHelp(openModal, t)} />

      <main className="mx-auto max-w-content px-6 pb-24 pt-8 sm:px-10">
        {/* back */}
        <button onClick={editPlan} className="mb-6 inline-flex items-center gap-1.5 text-[13px] font-medium text-zc-text-2 transition-colors hover:text-zc-text">
          <ChevronLeft size={15} /> {t('checkout.backToPlans', 'Back to plans')}
        </button>

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_460px]">
          {/* ===================================================== LEFT: order summary */}
          <div className="space-y-5 lg:order-1">
            <OrderSummaryCard
              quote={quote}
              plan={plan}
              employees={employees}
              includedAgents={includedAgents}
              addonAgents={addonAgents}
              promo={promo}
              monthlyAfterPromo={monthlyAfterPromo}
              hourPackOn={hourPackOn}
              hourPack={hourPack}
              setHourPackId={setHourPackId}
              setHourPackOn={setHourPackOn}
              onEmployeeClick={openEmployeeDetail}
              onRoster={openTeamRoster}
              onCloudTier={openCloudTier}
              onHourPicker={openHourPicker}
              onPromo={openPromo}
              onRemovePromo={() => {
                setPromo(null)
                toast({ title: t('checkout.toastPromoRemoved', 'Promo removed'), tone: 'info' })
              }}
              onEditPlan={editPlan}
            />

            <TrustStrip onClick={(kind) => openTrust(openModal, kind, t)} />
          </div>

          {/* ===================================================== RIGHT: payment */}
          <div className="lg:order-2 lg:sticky lg:top-8">
            <PaymentCard
              dueToday={dueToday}
              monthly={monthlyAfterPromo}
              hourPackOn={hourPackOn}
              email={email}
              setEmail={setEmail}
              card={card}
              setCard={(v) => setCard(formatCardNumber(v))}
              exp={exp}
              setExp={(v) => setExp(formatExpiry(v))}
              cvc={cvc}
              setCvc={(v) => setCvc(v.replace(/\D/g, '').slice(0, 4))}
              nameOnCard={nameOnCard}
              setNameOnCard={setNameOnCard}
              country={country}
              setCountry={setCountry}
              billingSame={billingSame}
              setBillingSame={setBillingSame}
              saveCard={saveCard}
              setSaveCard={setSaveCard}
              processing={processing}
              onPay={handlePay}
              onReceipt={openReceiptPreview}
              onAddrEdit={() =>
                openDrawer({
                  title: t('checkout.billingAddress', 'Billing address'),
                  subtitle: t('checkout.billingAddressSubtitle', 'Used for your invoices and tax.'),
                  width: 'md',
                  render: (close) => <BillingAddressForm onClose={close} onSaved={() => toast({ title: t('checkout.toastBillingSaved', 'Billing address saved'), tone: 'success' })} />,
                })
              }
              onApplePay={() =>
                confirm({
                  title: t('checkout.applePayConfirmTitle', 'Pay with Apple Pay?'),
                  body: t('checkout.applePayConfirmBody', 'This is a mock — no real charge will be made. Continue to simulate a successful payment?'),
                  confirmLabel: t('checkout.simulatePayment', 'Simulate payment'),
                  onConfirm: handlePay,
                })
              }
            />
          </div>
        </div>
      </main>

      <CheckoutFooter onLink={(kind) => openTrust(openModal, kind, t)} />
    </div>
  )
}

/* ============================================================== top bar */

function CheckoutTopBar({ onHelp }) {
  const { t } = useLang()
  return (
    <header className="sticky top-0 z-40 border-b border-zc-line bg-zc-paper/85 backdrop-blur-xl">
      <div className="mx-auto grid max-w-content grid-cols-[1fr_auto_1fr] items-center px-6 py-3.5 sm:px-10">
        <Link to="/" className="justify-self-start">
          <Wordmark height={18} tag={false} />
        </Link>
        <div className="flex items-center gap-2 justify-self-center text-[13px] font-medium text-zc-text-2">
          <Lock size={14} className="text-zc-text-3" />
          {t('checkout.secureCheckout', 'Secure checkout')}
        </div>
        <div className="flex items-center gap-3 justify-self-end">
          <span className="hidden items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-zc-text-3 sm:inline-flex">
            <ShieldCheck size={13} /> {t('checkout.poweredByStripe', 'Powered by Stripe')}
          </span>
          <IconButton icon={HelpCircle} onClick={onHelp} />
        </div>
      </div>
    </header>
  )
}

/* ============================================================== left — order summary */

function OrderSummaryCard({
  quote,
  plan,
  employees,
  includedAgents,
  addonAgents,
  promo,
  monthlyAfterPromo,
  hourPackOn,
  hourPack,
  setHourPackId,
  setHourPackOn,
  onEmployeeClick,
  onRoster,
  onCloudTier,
  onHourPicker,
  onPromo,
  onRemovePromo,
  onEditPlan,
}) {
  const { t } = useLang()
  return (
    <Card className="overflow-hidden">
      {/* header */}
      <div className="flex items-start justify-between gap-4 border-b border-zc-line px-6 py-5">
        <div className="min-w-0">
          <Eyebrow className="mb-1.5">{t('checkout.youreHiring', 'You’re hiring')}</Eyebrow>
          <h1 className="text-[22px] font-semibold tracking-tight text-zc-text">
            ZooClaw <span className="text-zc-red">{plan.name}</span>
          </h1>
          <p className="mt-0.5 text-[13px] text-zc-text-2">{plan.tagline}</p>
        </div>
        <button
          onClick={onEditPlan}
          className="shrink-0 rounded-lg border border-zc-line px-2.5 py-1.5 text-[12px] font-medium text-zc-text-2 transition-colors hover:bg-zc-canvas hover:text-zc-text"
        >
          {t('checkout.editPlan', 'Edit plan')}
        </button>
      </div>

      {/* order outcome */}
      <div className="flex items-stretch divide-x divide-zc-line border-b border-zc-line">
        <div className="flex-1 px-6 py-3.5">
          <div className="flex items-center gap-1.5 text-[19px] font-semibold tracking-tight text-zc-text">
            <Users size={16} className="text-zc-text-3" />
            {quote.employeesTotal}
          </div>
          <p className="mt-0.5 text-[11.5px] text-zc-text-3">{t('checkout.specialists', 'specialists')}</p>
        </div>
        <div className="flex-1 px-6 py-3.5">
          <div className="flex items-center gap-1.5 text-[19px] font-semibold tracking-tight tabular-nums text-zc-text">
            <Clock size={16} className="text-zc-text-3" />
            {quote.hoursTotal} {t('checkout.hrs', 'hrs')}
          </div>
          <p className="mt-0.5 text-[11.5px] text-zc-text-3">{t('checkout.sharedPrefix', 'shared')} {WORK_LABEL} / mo</p>
        </div>
      </div>

      {/* employees */}
      <div className="px-6 py-5">
        <div className="mb-3 flex items-center justify-between">
          <Eyebrow>{t('checkout.yourSpecialists', 'Your specialists')} · {employees.length}</Eyebrow>
          <button onClick={onRoster} className="text-[12px] font-medium text-zc-red transition-colors hover:text-zc-red-700">
            {t('checkout.viewRoster', 'View roster')}
          </button>
        </div>

        <div className="space-y-1.5">
          {includedAgents.map((a) => (
            <EmployeeRow key={a.id} agent={a} tag={t('checkout.tagIncluded', 'Included')} onClick={() => onEmployeeClick(a)} />
          ))}
          {addonAgents.map((a) => (
            <EmployeeRow key={a.id} agent={a} tag={t('checkout.tagAddon', 'Add-on')} tone="red" onClick={() => onEmployeeClick(a)} />
          ))}
        </div>

        {plan.canAddon && addonAgents.length === 0 && (
          <button
            onClick={onEditPlan}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-zc-line-strong py-2.5 text-[12.5px] font-medium text-zc-text-2 transition-colors hover:border-zc-red/40 hover:text-zc-red"
          >
            <Plus size={14} /> {t('checkout.addSpecialistPre', 'Add a specialist')} ({money(plan.addonPerAgent)}{t('checkout.addSpecialistSuf', '/mo each')})
          </button>
        )}
      </div>

      <Divider />

      {/* line items */}
      <div className="px-6 py-4">
        {quote.lineItems.map((li) => {
          const onClick = li.key === 'platform' ? onCloudTier : li.key === 'agents' ? onRoster : null
          const row = <MoneyRow label={li.label} sub={li.sub} amount={money(li.amount)} />
          return onClick ? (
            <button key={li.key} onClick={onClick} className="w-full text-left">
              {row}
            </button>
          ) : (
            <div key={li.key}>{row}</div>
          )
        })}

        {/* promo */}
        <div className="py-2">
          {promo ? (
            <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2">
              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-emerald-700">
                <TagIcon size={13} /> {promo.code} · {promo.pct}{t('checkout.percentOff', '% off')}
              </span>
              <button onClick={onRemovePromo} className="text-[12px] font-medium text-emerald-700/70 hover:text-emerald-800">
                {t('checkout.remove', 'Remove')}
              </button>
            </div>
          ) : (
            <button
              onClick={onPromo}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-zc-text-2 transition-colors hover:text-zc-red"
            >
              <TagIcon size={13} /> {t('checkout.addPromoCode', 'Add promo code')}
            </button>
          )}
        </div>

        <Divider className="my-2" />

        {/* total */}
        <div className="flex items-end justify-between gap-4 pt-1">
          <div>
            <p className="text-[13px] font-medium text-zc-text-2">{t('checkout.totalDueMonthly', 'Total due monthly')}</p>
            <p className="text-[11.5px] text-zc-text-3">{t('checkout.billedEveryMonth', 'Billed every month')}</p>
          </div>
          <div className="text-right">
            {promo && <p className="text-[13px] text-zc-text-3 line-through tabular-nums">{money(quote.total)}</p>}
            <p className="text-[32px] font-semibold leading-none tracking-tight tabular-nums text-zc-text">{money(monthlyAfterPromo)}</p>
            <p className="mt-0.5 text-[12px] text-zc-text-3">{t('checkout.perMonth', '/ month')}</p>
          </div>
        </div>
      </div>

      <Divider />

      {/* extra Work-Hour pack — one-time line */}
      <div className="bg-zc-canvas/40 px-6 py-4">
        <div className="flex items-start gap-3">
          <Checkbox
            checked={hourPackOn}
            onChange={(v) => setHourPackOn(v)}
            className="mt-0.5"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[13.5px] font-medium text-zc-text">{t('checkout.addExtra', 'Add extra')} {WORK_LABEL}</span>
              {hourPackOn && <span className="shrink-0 text-[13.5px] font-semibold tabular-nums text-zc-text">{money(hourPack.price)}</span>}
            </div>
            <p className="mt-0.5 text-[12px] text-zc-text-3">{t('checkout.oneTimeTopUp', 'One-time top-up —')} <span className="font-medium text-zc-text-2">{t('checkout.neverExpires', 'never expires')}</span>.</p>

            {hourPackOn && (
              <div className="mt-3 flex items-center gap-2">
                <Select value={hourPack.id} onChange={(e) => setHourPackId(e.target.value)} className="h-9">
                  {EXTRA_HOUR_PACKS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.hours} {t('checkout.hrs', 'hrs')} — {money(p.price)} {p.save ? `(${p.save})` : ''}
                    </option>
                  ))}
                </Select>
                <button onClick={onHourPicker} className="shrink-0 text-[12px] font-medium text-zc-red hover:text-zc-red-700">
                  {t('checkout.compare', 'Compare')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <Divider />

      {/* notes */}
      <div className="space-y-2.5 px-6 py-5">
        <Note icon={RefreshCw}>{t('checkout.noteBilledMonthly', 'Billed monthly, cancel anytime — access continues to period end.')}</Note>
        <Note icon={Clock}>{t('checkout.noteBillingCycle', 'Billing cycle follows your first hire date (prorated).')}</Note>
        <Note icon={ShieldCheck}>
          {t('checkout.noteDataStays', 'Your data stays in your workspace.')} <button onClick={onCloudTier} className="font-medium text-zc-red hover:text-zc-red-700">{t('checkout.whereItRuns', 'Where it runs')}</button>
        </Note>
      </div>
    </Card>
  )
}

function EmployeeRow({ agent, tag, tone = 'neutral', onClick }) {
  return (
    <button
      onClick={onClick}
      className="group flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-zc-canvas"
    >
      <AgentAvatar agent={agent} size={38} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-medium text-zc-text">{agent.name}</p>
        <p className="truncate text-[11.5px] text-zc-text-3">{agent.role}</p>
      </div>
      <Pill tone={tone} className="shrink-0">
        {tag}
      </Pill>
      <ArrowRight size={14} className="shrink-0 text-zc-text-3 opacity-0 transition-opacity group-hover:opacity-100" />
    </button>
  )
}

function RosterRow({ agent, tag, tone = 'neutral', onClick }) {
  return (
    <button onClick={onClick} className="group flex w-full items-center gap-3 rounded-xl border border-zc-line bg-zc-paper px-3 py-2.5 text-left transition-colors hover:bg-zc-canvas">
      <AgentAvatar agent={agent} size={40} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-semibold text-zc-text">{agent.name}</p>
        <p className="truncate text-[12px] text-zc-text-2">{agent.short || agent.role}</p>
      </div>
      <Pill tone={tone} className="shrink-0">{tag}</Pill>
    </button>
  )
}

function Note({ icon: Icon, children }) {
  return (
    <p className="flex items-start gap-2 text-[12.5px] leading-relaxed text-zc-text-2">
      <Icon size={14} className="mt-0.5 shrink-0 text-zc-text-3" />
      <span>{children}</span>
    </p>
  )
}

/* ============================================================== left — trust strip */

function TrustStrip({ onClick }) {
  const { t } = useLang()
  const items = [
    { icon: Lock, label: t('checkout.trustPciLabel', 'PCI-DSS'), desc: t('checkout.trustPciDesc', 'Card data never touches our servers'), t: 'pci' },
    { icon: ShieldCheck, label: t('checkout.trustSoc2Label', 'SOC 2 Type II'), desc: t('checkout.trustSoc2Desc', 'Independently audited controls'), t: 'soc2' },
    { icon: RefreshCw, label: t('checkout.trustCancelLabel', 'Cancel anytime'), desc: t('checkout.trustCancelDesc', 'No lock-in, no cancellation fee'), t: 'cancel' },
  ]
  return (
    <Card className="grid grid-cols-1 divide-y divide-zc-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {items.map((it) => (
        <button key={it.t} onClick={() => onClick(it.t)} className="flex items-start gap-3 px-5 py-4 text-left transition-colors hover:bg-zc-canvas">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-zc-canvas-2 text-zc-text-2">
            <it.icon size={15} />
          </span>
          <div>
            <p className="text-[12.5px] font-semibold text-zc-text">{it.label}</p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-zc-text-3">{it.desc}</p>
          </div>
        </button>
      ))}
    </Card>
  )
}

/* ============================================================== right — payment */

function PaymentCard({
  dueToday,
  monthly,
  hourPackOn,
  email,
  setEmail,
  card,
  setCard,
  exp,
  setExp,
  cvc,
  setCvc,
  nameOnCard,
  setNameOnCard,
  country,
  setCountry,
  billingSame,
  setBillingSame,
  saveCard,
  setSaveCard,
  processing,
  onPay,
  onReceipt,
  onAddrEdit,
  onApplePay,
}) {
  const { t } = useLang()
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-zc-line px-6 py-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold tracking-tight text-zc-text">{t('checkout.payment', 'Payment')}</h2>
          <span className="inline-flex items-center gap-1.5 text-[11.5px] text-zc-text-3">
            <Lock size={12} /> {t('checkout.encrypted', 'Encrypted')}
          </span>
        </div>
      </div>

      <div className="space-y-4 px-6 py-5">
        {/* express */}
        <button
          onClick={onApplePay}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-zc-ink text-[14px] font-semibold text-white transition-colors hover:bg-zc-ink-800"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 12.04c-.03-2.5 2.04-3.7 2.13-3.76-1.16-1.7-2.97-1.93-3.61-1.96-1.54-.16-3 .9-3.78.9-.78 0-1.98-.88-3.25-.85-1.67.02-3.21.97-4.07 2.47-1.74 3.02-.45 7.5 1.25 9.95.83 1.2 1.82 2.55 3.12 2.5 1.25-.05 1.73-.81 3.24-.81 1.51 0 1.94.81 3.26.78 1.35-.02 2.2-1.22 3.03-2.43.95-1.4 1.34-2.75 1.36-2.82-.03-.01-2.61-1-2.64-3.97zM14.6 4.6c.69-.84 1.16-2 1.03-3.15-1 .04-2.2.66-2.91 1.49-.64.74-1.2 1.92-1.05 3.05 1.11.09 2.24-.56 2.93-1.39z"/></svg>
          {t('checkout.payWithApplePay', 'Pay with Apple Pay')}
        </button>

        <div className="flex items-center gap-3">
          <Divider className="flex-1" />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zc-text-3">{t('checkout.orPayWithCard', 'or pay with card')}</span>
          <Divider className="flex-1" />
        </div>

        <Field label={t('checkout.email', 'Email')} required>
          <div className="relative">
            <Mail size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zc-text-3" />
            <Input type="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9" />
          </div>
        </Field>

        <Field label={t('checkout.cardInformation', 'Card information')} required>
          <div className="overflow-hidden rounded-lg border border-zc-line focus-within:border-zc-red/50 focus-within:ring-2 focus-within:ring-zc-red/15">
            <div className="relative">
              <CreditCard size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zc-text-3" />
              <input
                value={card}
                onChange={(e) => setCard(e.target.value)}
                placeholder="4242 4242 4242 4242"
                inputMode="numeric"
                className="h-10 w-full border-0 bg-zc-paper pl-9 pr-24 font-mono text-[13.5px] tracking-wide text-zc-text placeholder:text-zc-text-3 focus:outline-none focus:ring-0"
              />
              <div className="pointer-events-none absolute right-2.5 top-1/2 flex -translate-y-1/2 gap-1">
                {ACCEPTED_CARDS.slice(0, 3).map((c) => (
                  <CardBrandMini key={c} label={c} />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 border-t border-zc-line">
              <input
                value={exp}
                onChange={(e) => setExp(e.target.value)}
                placeholder="MM / YY"
                inputMode="numeric"
                className="h-10 w-full border-0 border-r border-zc-line bg-zc-paper px-3 font-mono text-[13.5px] text-zc-text placeholder:text-zc-text-3 focus:outline-none focus:ring-0"
              />
              <input
                value={cvc}
                onChange={(e) => setCvc(e.target.value)}
                placeholder="CVC"
                inputMode="numeric"
                className="h-10 w-full border-0 bg-zc-paper px-3 font-mono text-[13.5px] text-zc-text placeholder:text-zc-text-3 focus:outline-none focus:ring-0"
              />
            </div>
          </div>
        </Field>

        <Field label={t('checkout.nameOnCard', 'Name on card')} required>
          <Input placeholder="Dana Whitfield" value={nameOnCard} onChange={(e) => setNameOnCard(e.target.value)} />
        </Field>

        <Field label={t('checkout.countryOrRegion', 'Country or region')} required>
          <Select value={country} onChange={(e) => setCountry(e.target.value)}>
            {COUNTRIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </Field>

        {/* billing address toggle */}
        <div className="flex items-start gap-2.5">
          <Checkbox checked={billingSame} onChange={setBillingSame} className="mt-0.5" />
          <div className="flex-1">
            <p className="text-[12.5px] text-zc-text-2">{t('checkout.billingSameAsCard', 'Billing address same as card')}</p>
            {!billingSame && (
              <button onClick={onAddrEdit} className="mt-1 inline-flex items-center gap-1 text-[12px] font-medium text-zc-red hover:text-zc-red-700">
                <Building2 size={12} /> {t('checkout.enterBillingAddress', 'Enter billing address')}
              </button>
            )}
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <Checkbox checked={saveCard} onChange={setSaveCard} className="mt-0.5" />
          <p className="flex-1 text-[12.5px] text-zc-text-2">
            {t('checkout.saveCard', 'Securely save this card for future ZooClaw invoices.')}
          </p>
        </div>
      </div>

      {/* pay */}
      <div className="border-t border-zc-line bg-zc-canvas/40 px-6 py-5">
        <Button variant="red" size="lg" className="w-full" onClick={onPay} disabled={processing} iconRight={processing ? undefined : Lock}>
          {processing ? (
            <span className="inline-flex items-center gap-2">
              <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.3" />
                <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
              {t('checkout.processing', 'Processing…')}
            </span>
          ) : (
            `${t('checkout.payButton', 'Pay')} ${money(monthly)}/mo`
          )}
        </Button>

        <button onClick={onReceipt} className="mt-3 flex w-full items-center justify-center gap-1.5 text-[12px] font-medium text-zc-text-2 transition-colors hover:text-zc-text">
          <Receipt size={13} /> {t('checkout.reviewOrderSummary', 'Review order summary')} {hourPackOn ? `· ${money(dueToday)} ${t('checkout.dueTodayLower', 'due today')}` : ''}
        </button>

        <p className="mt-3 text-center text-[11px] leading-relaxed text-zc-text-3">
          {t('checkout.payDisclaimer', 'By confirming, you agree to ZooClaw’s Terms & authorize recurring monthly charges until cancelled. This is a mock checkout — no real card is charged.')}
        </p>
      </div>
    </Card>
  )
}

/* ============================================================== promo form */

function PromoForm({ onApply, onClose }) {
  const { t } = useLang()
  const [code, setCode] = useState('')
  return (
    <div className="px-6 py-5">
      <Field label={t('checkout.promoCode', 'Promo code')}>
        <Input
          autoFocus
          placeholder={t('checkout.promoPlaceholder', 'e.g. LAUNCH20')}
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && code.trim()) {
              onApply(code)
              onClose()
            }
          }}
        />
      </Field>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {['LAUNCH20', 'ANNUAL10', 'WELCOME15'].map((c) => (
          <button key={c} onClick={() => setCode(c)} className="rounded-md border border-zc-line bg-zc-canvas px-2 py-1 font-mono text-[11px] font-semibold text-zc-text-2 hover:border-zc-red/40 hover:text-zc-red">
            {c}
          </button>
        ))}
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          {t('checkout.cancel', 'Cancel')}
        </Button>
        <Button
          variant="red"
          disabled={!code.trim()}
          onClick={() => {
            onApply(code)
            onClose()
          }}
        >
          {t('checkout.applyCode', 'Apply code')}
        </Button>
      </div>
    </div>
  )
}

/* ============================================================== billing address form */

function BillingAddressForm({ onClose, onSaved }) {
  const { t } = useLang()
  const [line1, setLine1] = useState('')
  const [city, setCity] = useState('')
  const [statev, setStatev] = useState('')
  const [zip, setZip] = useState('')
  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-4 px-6 py-5">
        <Field label={t('checkout.companyOptional', 'Company (optional)')}>
          <Input placeholder={t('checkout.companyPlaceholder', 'Your company')} />
        </Field>
        <Field label={t('checkout.addressLine1', 'Address line 1')} required>
          <Input placeholder="123 Market Street" value={line1} onChange={(e) => setLine1(e.target.value)} />
        </Field>
        <Field label={t('checkout.addressLine2', 'Address line 2')}>
          <Input placeholder="Suite 400" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('checkout.city', 'City')} required>
            <Input placeholder="San Francisco" value={city} onChange={(e) => setCity(e.target.value)} />
          </Field>
          <Field label={t('checkout.state', 'State')} required>
            <Input placeholder="CA" value={statev} onChange={(e) => setStatev(e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('checkout.zipPostal', 'ZIP / Postal')} required>
            <Input placeholder="94103" value={zip} onChange={(e) => setZip(e.target.value)} />
          </Field>
          <Field label={t('checkout.country', 'Country')} required>
            <Select defaultValue="United States">
              {COUNTRIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label={t('checkout.vatTaxId', 'VAT / Tax ID (optional)')} hint={t('checkout.vatTaxHint', 'Used on your invoices for reverse-charge.')}>
          <Input placeholder={t('checkout.vatPlaceholder', 'EU VAT, GST, etc.')} />
        </Field>
      </div>
      <div className="flex justify-end gap-2 border-t border-zc-line bg-zc-canvas/60 px-6 py-3.5">
        <Button variant="ghost" onClick={onClose}>
          {t('checkout.cancel', 'Cancel')}
        </Button>
        <Button
          variant="red"
          disabled={!line1 || !city || !zip}
          onClick={() => {
            onSaved()
            onClose()
          }}
        >
          {t('checkout.saveAddress', 'Save address')}
        </Button>
      </div>
    </div>
  )
}

/* ============================================================== modals: help / trust */

function openHelp(openModal, t) {
  const faqs = [
    { q: t('checkout.faqChargeQ', 'When am I charged?'), a: t('checkout.faqChargeA', 'Today for the first month, then on the same date each month. Your billing cycle follows your first hire date and is prorated.') },
    { q: t('checkout.faqCancelQ', 'Can I cancel?'), a: t('checkout.faqCancelA', 'Anytime, from Billing in your workspace. Access continues to the end of the current period — no cancellation fee.') },
    { q: t('checkout.faqWorkHoursQ', 'What are Work Hours?'), a: t('checkout.faqWorkHoursA', 'Work Hours measure agent labor — 1 hr ≈ $10 of work, so you can budget AI like hiring a person. Your Platform Fee includes a base, each hired agent adds more, and they all pool into one shared account. Extra Work-Hour packs you buy never expire.') },
    { q: t('checkout.faqSecureQ', 'Is my payment secure?'), a: t('checkout.faqSecureA', 'Payments are processed by Stripe (PCI-DSS Level 1). Card details never touch ZooClaw servers.') },
  ]
  openModal({
    title: t('checkout.helpTitle', 'Checkout help'),
    subtitle: t('checkout.helpSubtitle', 'Common questions before you hire.'),
    size: 'md',
    render: () => (
      <div className="space-y-3 px-6 py-5">
        {faqs.map((f) => (
          <div key={f.q} className="rounded-xl border border-zc-line bg-zc-paper px-4 py-3.5">
            <p className="flex items-start gap-2 text-[13.5px] font-semibold text-zc-text">
              <HelpCircle size={15} className="mt-0.5 shrink-0 text-zc-text-3" />
              {f.q}
            </p>
            <p className="mt-1.5 pl-[23px] text-[12.5px] leading-relaxed text-zc-text-2">{f.a}</p>
          </div>
        ))}
      </div>
    ),
  })
}

function openTrust(openModal, kind, t) {
  const map = {
    pci: {
      icon: Lock,
      title: t('checkout.trustPciTitle', 'PCI-DSS Level 1'),
      body: t('checkout.trustPciBody', 'All card processing is handled by Stripe, a PCI-DSS Level 1 service provider — the highest level of payment security. Your card number, expiry and CVC are tokenized in the browser and never reach ZooClaw servers.'),
    },
    soc2: {
      icon: ShieldCheck,
      title: t('checkout.trustSoc2Title', 'SOC 2 Type II'),
      body: t('checkout.trustSoc2Body', 'ZooClaw maintains SOC 2 Type II controls across security, availability and confidentiality, independently audited each year. Workspace data is encrypted at rest and in transit.'),
    },
    cancel: {
      icon: RefreshCw,
      title: t('checkout.trustCancelTitle', 'Cancel anytime'),
      body: t('checkout.trustCancelBody', 'No annual lock-in. Cancel from Billing in your workspace and you keep full access until the end of the current period. No cancellation fee, ever.'),
    },
    terms: {
      icon: FileText,
      title: t('checkout.trustTermsTitle', 'Terms & recurring billing'),
      body: t('checkout.trustTermsBody', 'By paying you authorize ZooClaw to charge your card the monthly total on each renewal date until you cancel. This is a mock checkout for demonstration — no real charge is made.'),
    },
    privacy: {
      icon: ShieldCheck,
      title: t('checkout.trustPrivacyTitle', 'Privacy'),
      body: t('checkout.trustPrivacyBody', 'Your operational data stays inside your workspace and is used only to run the agents you hire. We never sell data or train shared models on it.'),
    },
  }
  const m = map[kind] || map.pci
  openModal({
    title: m.title,
    size: 'sm',
    render: () => (
      <div className="px-6 py-5">
        <div className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-zc-canvas-2 text-zc-text-2">
          <m.icon size={18} />
        </div>
        <p className="text-[13.5px] leading-relaxed text-zc-text-2">{m.body}</p>
      </div>
    ),
  })
}

/* ============================================================== footer */

function CheckoutFooter({ onLink }) {
  const { t } = useLang()
  return (
    <footer className="border-t border-zc-line bg-zc-paper">
      <div className="mx-auto flex max-w-content flex-col items-center justify-between gap-3 px-6 py-6 sm:flex-row sm:px-10">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-zc-text-3">© 2026 Serendipity One Inc.</span>
        <div className="flex items-center gap-5 text-[12px] text-zc-text-2">
          <button onClick={() => onLink('terms')} className="hover:text-zc-text">{t('checkout.footerTerms', 'Terms')}</button>
          <button onClick={() => onLink('privacy')} className="hover:text-zc-text">{t('checkout.footerPrivacy', 'Privacy')}</button>
          <span className="inline-flex items-center gap-1.5 text-zc-text-3">
            <Lock size={12} /> {t('checkout.stripeSecured', 'Stripe-secured')}
          </span>
        </div>
      </div>
    </footer>
  )
}

/* ============================================================== success */

function SuccessScreen({ plan, employees, monthly, dueToday, hourPackOn, hourPack, email, onReceipt, onRoster, onToast }) {
  const { t } = useLang()
  return (
    <div className="min-h-screen bg-zc-canvas text-zc-text">
      <header className="border-b border-zc-line bg-zc-paper/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-content items-center justify-between px-6 py-3.5 sm:px-10">
          <Link to="/">
            <Wordmark height={18} tag={false} />
          </Link>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-zc-text-3">
            <ShieldCheck size={13} /> {t('checkout.paymentConfirmed', 'Payment confirmed')}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-6 py-14 sm:py-20">
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-6 grid h-16 w-16 place-items-center rounded-full bg-emerald-50 ring-1 ring-emerald-100">
            <span className="absolute inset-0 animate-ping rounded-full bg-emerald-200/40" />
            <CheckCircle2 size={32} className="relative text-emerald-600" />
          </div>
          <Eyebrow className="mb-2">{t('checkout.orderNumberPrefix', 'Order')} #ZC-{Math.floor(100000 + Math.random() * 899999)}</Eyebrow>
          <h1 className="text-display-md font-semibold tracking-tight text-zc-text">
            {t('checkout.successHeadingPre', 'You’re all set —')} <Emph>{t('checkout.successHeadingEmph', 'your pod is provisioning')}</Emph>
          </h1>
          <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-zc-text-2">
            {t('checkout.successChargedPre', 'We’ve charged')} {money(dueToday)} {t('checkout.successChargedMid', 'and your')} {plan.name} {t('checkout.successChargedSuf', 'workspace is spinning up.')} {email ? `${t('checkout.successReceiptTo', 'A receipt is on its way to')} ${email}.` : t('checkout.successReceiptGeneric', 'A receipt is on its way.')}
          </p>
        </div>

        {/* provisioning */}
        <Card className="mt-9 overflow-hidden">
          <div className="border-b border-zc-line px-6 py-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[12.5px] font-medium text-zc-text">{t('checkout.provisioningWorkspace', 'Provisioning your workspace')}</span>
              <span className="font-mono text-[11px] text-zc-text-3">3 / 4</span>
            </div>
            <ProgressBar value={78} tone="green" />
            <div className="mt-3 space-y-1.5">
              {[
                { label: t('checkout.provCloudAllocated', 'Cloud workspace allocated'), done: true },
                { label: t('checkout.provHoursFunded', 'Shared Work Hours funded'), done: true },
                { label: t('checkout.provConnectorsInit', 'Connectors initialized'), done: true },
                { label: t('checkout.provHiringSpecialists', 'Hiring your specialists'), done: false },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-2 text-[12.5px]">
                  {s.done ? (
                    <Check size={14} className="text-emerald-600" />
                  ) : (
                    <svg className="animate-spin text-zc-text-3" width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.3" />
                      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                  )}
                  <span className={s.done ? 'text-zc-text-2' : 'font-medium text-zc-text'}>{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* summary */}
          <div className="grid grid-cols-2 divide-x divide-zc-line border-b border-zc-line">
            <div className="px-6 py-4">
              <div className="zc-eyebrow mb-1">{t('checkout.planLabel', 'Plan')}</div>
              <div className="text-[15px] font-semibold tracking-tight text-zc-text">ZooClaw {plan.name}</div>
              <div className="mt-0.5 text-[12px] text-zc-text-3">{employees.length} {t('checkout.specialists', 'specialists')}</div>
            </div>
            <div className="px-6 py-4">
              <div className="zc-eyebrow mb-1">{t('checkout.monthlyTotal', 'Monthly total')}</div>
              <div className="text-[15px] font-semibold tracking-tight tabular-nums text-zc-text">{money(monthly)}/mo</div>
              <div className="mt-0.5 text-[12px] text-zc-text-3">{hourPackOn ? `+ ${money(hourPack.price)} ${hourPack.hours} ${t('checkout.hrs', 'hrs')} ${t('checkout.once', '(once)')}` : t('checkout.renewsMonthly', 'Renews monthly')}</div>
            </div>
          </div>

          {/* employees row */}
          <button onClick={onRoster} className="flex w-full items-center gap-3 px-6 py-4 text-left transition-colors hover:bg-zc-canvas">
            <div className="flex -space-x-2">
              {employees.slice(0, 6).map((a) => (
                <AgentAvatar key={a.id} agent={a} size={32} rounded="rounded-lg" className="ring-2 ring-zc-paper" />
              ))}
            </div>
            <span className="text-[12.5px] text-zc-text-2">{employees.map((a) => a.name).join(', ')}</span>
            <ArrowRight size={15} className="ml-auto shrink-0 text-zc-text-3" />
          </button>
        </Card>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button as={Link} to="/app" variant="red" size="lg" iconRight={ArrowRight}>
            {t('checkout.openWorkspace', 'Open your workspace')}
          </Button>
          <Button variant="secondary" size="lg" icon={Receipt} onClick={onReceipt}>
            {t('checkout.viewReceipt', 'View receipt')}
          </Button>
        </div>

        <p className="mt-8 text-center text-[12px] text-zc-text-3">
          {t('checkout.needToChange', 'Need to change something?')}{' '}
          <button onClick={() => onToast({ title: t('checkout.toastBillingOpensTitle', 'Billing opens in your workspace'), desc: t('checkout.toastBillingOpensDesc', 'Manage plan, seats & invoices anytime.'), tone: 'info' })} className="font-medium text-zc-red hover:text-zc-red-700">
            {t('checkout.manageBilling', 'Manage billing')}
          </button>
        </p>
      </main>
    </div>
  )
}
