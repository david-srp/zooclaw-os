// ZooClaw commercial model.
// Package Price = Platform Fee + Agent Fee.
//   Platform Fee  -> cloud workspace: compute class, storage, task concurrency, and a base of bundled Work Hours.
//   Agent Fee     -> per hired digital employee (monthly subscription); each hired agent ALSO brings its own Work Hours.
// All bundled Work Hours flow into ONE shared pool for the whole account, benchmarked at ~$10 / Work Hour.
// Non-top plans support per-agent Add-ons (an add-on agent adds its fee AND its Work Hours to the pool).
// Higher tiers get a better effective $/hour. Enterprise is custom — contact sales.
// Extra Work-Hour packs are bought separately and never expire.

import { AGENTS } from './agents.js'

export const WORK_LABEL = 'Work Hours'
export const HOUR_RATE = 10 // US$ per Work Hour (value framing baseline)
export const SALES_EMAIL = 'marketing@zooclaw.ai'

export const PLANS = [
  {
    id: 'launch',
    name: 'Launch',
    tagline: 'Stand up your first agent pod',
    popular: false,
    employees: 3,
    includedAgentIds: ['product-trend', 'listing-optimizer', 'ads-performance'],
    platformFee: 249,
    agentUnit: 150,
    agentFee: 450, // 3 × 150
    total: 699,
    platformHours: 25, // base shared Work Hours in the Platform Fee
    perAgentHours: 15, // shared Work Hours each hired agent contributes
    hoursTotal: 70, // 25 platform + 3 × 15 agents (≈ $9.99 / hr)
    hours: '70.0',
    addonPerAgent: 180,
    canAddon: true,
    compute: {
      class: 'Standard',
      vcpu: '4 vCPU',
      ram: '16 GB',
      concurrency: 8,
      storage: '50 GB',
      support: 'Email support',
      sso: false,
    },
    features: [
      '3 prebuilt specialists — Trend, Listing & Ads',
      '70.0 shared Work Hours / month (25 base + 15 per agent)',
      'Up to 8 concurrent tasks',
      '50 GB workspace storage',
      'Core connectors (Amazon, TikTok Shop, Shopify)',
      'Email support',
    ],
  },
  {
    id: 'scale',
    name: 'Scale',
    tagline: 'A full specialist team, running daily',
    popular: true,
    employees: 6,
    includedAgentIds: ['product-trend', 'listing-optimizer', 'ads-performance', 'social-content', 'support-review', 'business-report'],
    platformFee: 399,
    agentUnit: 150,
    agentFee: 900, // 6 × 150
    total: 1299,
    platformHours: 50, // a more generous base — better $/hr than Launch
    perAgentHours: 15,
    hoursTotal: 140, // 50 platform + 6 × 15 agents (≈ $9.28 / hr — volume discount)
    hours: '140.0',
    addonPerAgent: 160,
    canAddon: true,
    compute: {
      class: 'Performance',
      vcpu: '8 vCPU',
      ram: '32 GB',
      concurrency: 20,
      storage: '200 GB',
      support: 'Priority support',
      sso: false,
    },
    features: [
      'All 6 specialists — the full ops team',
      '140.0 shared Work Hours / month (50 base + 15 per agent)',
      'Up to 20 concurrent tasks',
      '200 GB workspace storage',
      'All connectors + custom MCP',
      'Priority support & onboarding',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tagline: 'For organizations standing up an AI workforce',
    popular: false,
    contactSales: true,
    salesEmail: SALES_EMAIL,
    priceLabel: 'Custom',
    employees: 12,
    includedAgentIds: ['product-trend', 'listing-optimizer', 'ads-performance', 'social-content', 'support-review', 'business-report'],
    allIncluded: true,
    // no fixed pricing — quoted by sales
    platformFee: null,
    agentUnit: 0,
    agentFee: null,
    total: null,
    platformHours: null,
    perAgentHours: 0,
    hoursTotal: null,
    hours: 'Custom',
    addonPerAgent: 0,
    canAddon: false,
    compute: {
      class: 'Dedicated',
      vcpu: '16+ vCPU',
      ram: '64+ GB',
      concurrency: 50,
      storage: '1 TB+',
      support: 'White-glove + SLA',
      sso: true,
    },
    features: [
      'Everything in Scale, plus:',
      'Agent rollout & org-architecture design consulting',
      'Enterprise roles, permissions & billing governance',
      'SSO, audit log, data masking & region pinning',
      'Security review, SLA & dedicated success manager',
      'Custom Work-Hour pooling & volume pricing',
    ],
  },
]

// Extra Work-Hour packs — $10/hr base, with bonus hours on bigger packs. Never expire,
// added straight into the shared pool on top of your monthly allowance.
export const EXTRA_HOUR_PACKS = [
  { id: 'hrs-10', hours: '10', hoursNum: 10, price: 100, note: 'Never expires' },
  { id: 'hrs-40', hours: '40', hoursNum: 40, price: 360, save: '+10% bonus', note: 'Never expires' },
  { id: 'hrs-120', hours: '120', hoursNum: 120, price: 1000, save: '+20% bonus', best: true, note: 'Never expires' },
]

export const planById = (id) => PLANS.find((p) => p.id === id)

// Agents available as add-ons for a given plan (not already included; only if plan.canAddon)
export function addonCandidates(planId) {
  const plan = planById(planId)
  if (!plan || !plan.canAddon) return []
  return AGENTS.filter((a) => !plan.includedAgentIds.includes(a.id))
}

// Live quote: total + shared Work-Hour pool recompute as add-on agents are toggled.
// Every hired agent (and every add-on) contributes perAgentHours into one shared pool.
export function computeQuote(planId, addonAgentIds = []) {
  const plan = planById(planId)
  if (!plan || plan.contactSales) return null
  const addonCount = plan.canAddon ? addonAgentIds.length : 0
  const addonFee = addonCount * plan.addonPerAgent
  const total = plan.total + addonFee
  const employeesTotal = plan.employees + addonCount
  const agentHours = employeesTotal * plan.perAgentHours
  const addonHours = addonCount * plan.perAgentHours
  const hoursTotal = plan.platformHours + agentHours
  const lineItems = [
    { key: 'platform', label: 'Platform Fee', sub: `${plan.compute.class} compute · +${plan.platformHours} shared Work Hours / mo`, amount: plan.platformFee },
    { key: 'agents', label: 'Agent Fee', sub: `${plan.employees} specialists · +${plan.employees * plan.perAgentHours} shared Work Hours / mo`, amount: plan.agentFee },
  ]
  if (addonCount > 0) {
    lineItems.push({
      key: 'addons',
      label: 'Add-on specialists',
      sub: `${addonCount} specialist${addonCount > 1 ? 's' : ''} · +${addonHours} shared Work Hours / mo`,
      amount: addonFee,
    })
  }
  return {
    plan,
    addonAgentIds,
    addonCount,
    platformFee: plan.platformFee,
    agentFee: plan.agentFee,
    addonFee,
    total,
    employeesTotal,
    perAgentHours: plan.perAgentHours,
    platformHours: plan.platformHours,
    agentHours,
    addonHours,
    hoursTotal, // total shared Work-Hour pool for this configuration
    lineItems,
  }
}

export const money = (n) => '$' + n.toLocaleString('en-US')
