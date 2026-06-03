// Operational mock data for the ZooClaw workspace.
// Current account context: "Meridian Goods" — on the Scale plan, 6 employees hired.

export const ACCOUNT = {
  org: 'Meridian Goods',
  user: { name: 'Dana Whitfield', email: 'dana@meridiangoods.com', role: 'Admin', initials: 'DW' },
  plan: 'scale',
  planName: 'Scale',
  vertical: 'Cross-Border Commerce',
}

// ---------------------------------------------------------------- Work Hours / usage
// The internal metering unit is "Work Hours" — framed as the labor a digital
// employee delivers, so a buyer can reason about it the way they reason about
// hiring a person. 1 Work Hour = US$10 of agent labor (≈ 2,000 tokens of compute).
// Work Hours come bundled with the platform and with each hired agent, and they
// all flow into ONE shared pool for the whole account. When the pool runs low you
// top it up with Extra Work-Hour packs, which are a separate balance that never expires.
export const HOUR_RATE = 10 // US$ per Work Hour — the value benchmark ($10/hr of agent labor)
export const CREDITS_PER_HOUR = 2000 // underlying tokens per Work Hour
export const WORK_LABEL = 'Work Hours'
export const toHours = (credits) => credits / CREDITS_PER_HOUR
// Always one decimal place — e.g. 140 -> "140.0", 82.6 -> "82.6".
export const fmtHours = (h) => (Math.round(h * 10) / 10).toFixed(1)

export const WORK = {
  label: WORK_LABEL,
  rate: HOUR_RATE,
  included: 140, // Scale plan monthly shared pool (resets each cycle) — $1,299 ≈ 140 hrs @ $10/hr
  used: 82.6, // consumed this cycle (≈ 59%)
  extra: 18, // purchased top-up — a SEPARATE balance that never expires
  resetDate: 'Jun 30',
  // last 14 days, Work Hours / day (mixed whole + fractional)
  daily: [4.5, 6.2, 3.8, 7, 9.4, 5.1, 2.3, 7.6, 9.9, 8, 4.2, 7.8, 9.6, 5.5],
  byAgent: [
    { id: 'ads-performance', name: 'Mia', pct: 28, hours: 23.1 },
    { id: 'social-content', name: 'Noah', pct: 24, hours: 19.8 },
    { id: 'business-report', name: 'Max', pct: 17, hours: 14 },
    { id: 'product-trend', name: 'Ava', pct: 14, hours: 11.6 },
    { id: 'support-review', name: 'Iris', pct: 10, hours: 8.3 },
    { id: 'listing-optimizer', name: 'Leo', pct: 7, hours: 5.8 },
  ],
}

// ---------------------------------------------------------------- Connectors (OAuth)
export const CONNECTOR_CATEGORIES = ['Marketplaces', 'Advertising', 'Storefront', 'Data & Docs', 'Communication', 'Payments', 'Email & CRM', 'Developer']

export const CONNECTORS = [
  { id: 'amazon-sc', name: 'Amazon Seller Central', category: 'Marketplaces', status: 'connected', account: 'Meridian Goods US', lastSync: '6 min ago', boundAgents: ['product-trend', 'listing-optimizer', 'support-review', 'business-report'], color: '#FF9900', letter: 'a' },
  { id: 'tiktok-shop', name: 'TikTok Shop', category: 'Marketplaces', status: 'connected', account: '@meridiangoods', lastSync: '12 min ago', boundAgents: ['product-trend', 'social-content', 'support-review'], color: '#111111', letter: 'T' },
  { id: 'shopify', name: 'Shopify', category: 'Storefront', status: 'connected', account: 'meridiangoods.myshopify', lastSync: '3 min ago', boundAgents: ['listing-optimizer', 'support-review', 'business-report'], color: '#5E8E3E', letter: 'S' },
  { id: 'amazon-ads', name: 'Amazon Ads', category: 'Advertising', status: 'connected', account: 'Meridian Goods US', lastSync: '20 min ago', boundAgents: ['ads-performance'], color: '#FF9900', letter: 'A' },
  { id: 'meta-ads', name: 'Meta Ads', category: 'Advertising', status: 'connected', account: 'Meridian Goods', lastSync: '1 hr ago', boundAgents: ['ads-performance', 'social-content'], color: '#1877F2', letter: 'M' },
  { id: 'google-ads', name: 'Google Ads', category: 'Advertising', status: 'error', account: 'Token expired', lastSync: 'Failed 2 hr ago', boundAgents: ['ads-performance'], color: '#4285F4', letter: 'G' },
  { id: 'tiktok-business', name: 'TikTok Business', category: 'Advertising', status: 'connected', account: '@meridiangoods', lastSync: '40 min ago', boundAgents: ['ads-performance', 'social-content'], color: '#111111', letter: 't' },
  { id: 'google-drive', name: 'Google Drive', category: 'Data & Docs', status: 'connected', account: 'dana@meridiangoods.com', lastSync: '8 min ago', boundAgents: ['business-report', 'social-content'], color: '#0F9D58', letter: 'D' },
  { id: 'google-sheets', name: 'Google Sheets', category: 'Data & Docs', status: 'connected', account: 'dana@meridiangoods.com', lastSync: '8 min ago', boundAgents: ['business-report', 'listing-optimizer'], color: '#0F9D58', letter: 'S' },
  { id: 'notion', name: 'Notion', category: 'Data & Docs', status: 'available', account: null, lastSync: null, boundAgents: [], color: '#111111', letter: 'N' },
  { id: 'slack', name: 'Slack', category: 'Communication', status: 'connected', account: 'meridian.slack.com', lastSync: '2 min ago', boundAgents: ['atlas'], color: '#4A154B', letter: '#' },
  { id: 'stripe', name: 'Stripe', category: 'Payments', status: 'connected', account: 'acct_meridian', lastSync: '15 min ago', boundAgents: ['business-report'], color: '#635BFF', letter: 'S' },
  { id: 'klaviyo', name: 'Klaviyo', category: 'Email & CRM', status: 'available', account: null, lastSync: null, boundAgents: [], color: '#000000', letter: 'K' },
  { id: 'mailchimp', name: 'Mailchimp', category: 'Email & CRM', status: 'available', account: null, lastSync: null, boundAgents: [], color: '#FFE01B', letter: 'M' },
  { id: 'github', name: 'GitHub', category: 'Developer', status: 'available', account: null, lastSync: null, boundAgents: [], color: '#111111', letter: 'G' },
]

// One-line descriptions for the connector directory (Google-Workspace-style list).
export const CONNECTOR_DESC = {
  'amazon-sc': 'Read orders, inventory, and sales reports',
  'tiktok-shop': 'Sync orders, listings, and shop performance',
  shopify: 'Read products, orders, and customers',
  'amazon-ads': 'Read campaigns and propose bid changes',
  'meta-ads': 'Ad performance across Facebook & Instagram',
  'google-ads': 'Read spend, campaigns, and search terms',
  'tiktok-business': 'Read TikTok ad performance and audiences',
  'google-drive': 'Work with Docs, Sheets, and Slides',
  'google-sheets': 'Read and write spreadsheet data',
  notion: 'Reference pages, docs, and databases',
  slack: 'Post updates and read channels',
  stripe: 'Read payouts, balances, and transactions',
  klaviyo: 'Read email flows and campaign metrics',
  mailchimp: 'Read audiences and campaign reports',
  github: 'Access repositories, issues, and pull requests',
}

// ---------------------------------------------------------------- MCP sources
export const MCP_SOURCES = [
  { id: 'mcp-lark', name: 'Lark / Feishu Docs', endpoint: 'mcp://lark.internal/v1', auth: 'API Key', status: 'connected', boundAgents: ['business-report', 'atlas'], desc: 'Meeting notes, wiki, internal docs' },
  { id: 'mcp-erp', name: 'Internal ERP (Inventory)', endpoint: 'https://erp.meridian.io/mcp', auth: 'OAuth', status: 'connected', boundAgents: ['business-report', 'product-trend'], desc: 'SKU stock, replenishment, POs' },
  { id: 'mcp-helpdesk', name: 'Zendesk Helpdesk', endpoint: 'mcp://zendesk/sse', auth: 'API Key', status: 'error', boundAgents: ['support-review'], desc: 'Support tickets & macros' },
]

export const MCP_PRESETS = ['Notion', 'Linear', 'Jira', 'Confluence', 'Zendesk', 'HubSpot', 'Salesforce', 'Custom endpoint']

// ---------------------------------------------------------------- Desktop channel
export const DESKTOP_SOURCES = [
  { id: 'dt-folder', name: 'Local Folder — /Sellers/Exports', type: 'Folder', status: 'available', desc: 'Daily POS exports, large CSVs' },
  { id: 'dt-db', name: 'Local Postgres — analytics', type: 'Database', status: 'available', desc: 'Order history, 500-store POS stream' },
  { id: 'dt-browser', name: 'Browser Sessions', type: 'Browser', status: 'available', desc: 'Authenticated publishing & scraping' },
]

// ---------------------------------------------------------------- Skills
export const SKILLS = [
  { id: 'sk-keyword', name: 'Keyword Demand', desc: 'Search volume + competition scoring', enabled: true, boundAgents: ['product-trend', 'listing-optimizer'], scope: 'Selected' },
  { id: 'sk-aplus', name: 'A+ Content Builder', desc: 'Module-based A+ / EBC layouts', enabled: true, boundAgents: ['listing-optimizer'], scope: 'Selected' },
  { id: 'sk-acos', name: 'ACoS Guardrails', desc: 'Bid & budget pacing rules', enabled: true, boundAgents: ['ads-performance'], scope: 'Selected' },
  { id: 'sk-hook', name: 'Hook Writer', desc: 'Short-form video hooks & scripts', enabled: true, boundAgents: ['social-content'], scope: 'Selected' },
  { id: 'sk-sentiment', name: 'Review Sentiment', desc: 'Theme clustering & defect signals', enabled: true, boundAgents: ['support-review'], scope: 'Selected' },
  { id: 'sk-pnl', name: 'P&L Roll-up', desc: 'Multi-channel financial consolidation', enabled: true, boundAgents: ['business-report'], scope: 'Selected' },
  { id: 'sk-translate', name: 'Localization', desc: 'Listing & content translation', enabled: false, boundAgents: [], scope: 'All agents' },
]

// ---------------------------------------------------------------- Library files
export const FILE_TYPES = ['Documents', 'Spreadsheets', 'Images', 'Videos', 'Presentations', 'Audio', 'Archives', 'Links', 'Other']
export const FILE_TAGS = ['SKU', 'Ads', 'Review', 'Brand', 'Weekly Report', 'Listing', 'Trend', 'Content']

export const FILES = [
  { id: 'f1', name: 'Opportunity Report — Wk 22.pdf', type: 'Documents', source: 'Generated', size: '2.1 MB', agent: 'product-trend', date: 'Jun 1', tags: ['Trend', 'Weekly Report'] },
  { id: 'f2', name: 'Listing Rewrite Pack — 6 ASINs.docx', type: 'Documents', source: 'Generated', size: '480 KB', agent: 'listing-optimizer', date: 'May 31', tags: ['Listing'] },
  { id: 'f3', name: 'Wasted-Spend Report — Apr.xlsx', type: 'Spreadsheets', source: 'Generated', size: '1.3 MB', agent: 'ads-performance', date: 'May 30', tags: ['Ads', 'Weekly Report'] },
  { id: 'f4', name: 'Content Calendar — May.xlsx', type: 'Spreadsheets', source: 'Generated', size: '320 KB', agent: 'social-content', date: 'May 28', tags: ['Content'] },
  { id: 'f5', name: 'Demo Video — Portable Blender.mp4', type: 'Videos', source: 'Generated', size: '38 MB', agent: 'social-content', date: 'May 27', tags: ['Content', 'Brand'] },
  { id: 'f6', name: 'Voice-of-Customer — Wk 22.pdf', type: 'Documents', source: 'Generated', size: '900 KB', agent: 'support-review', date: 'Jun 1', tags: ['Review', 'Weekly Report'] },
  { id: 'f7', name: 'Weekly Business Review — Wk 21.pptx', type: 'Presentations', source: 'Generated', size: '5.6 MB', agent: 'business-report', date: 'May 26', tags: ['Weekly Report'] },
  { id: 'f8', name: 'Channel Scorecard — May.pdf', type: 'Documents', source: 'Generated', size: '1.1 MB', agent: 'business-report', date: 'May 31', tags: ['Weekly Report'] },
  { id: 'f9', name: 'Brand Guidelines 2026.pdf', type: 'Documents', source: 'Uploaded', size: '8.4 MB', agent: null, date: 'May 12', tags: ['Brand'] },
  { id: 'f10', name: 'Product Catalog — Full.csv', type: 'Spreadsheets', source: 'Uploaded', size: '12 MB', agent: null, date: 'May 12', tags: ['SKU'] },
  { id: 'f11', name: 'Hero Lifestyle Shots.zip', type: 'Archives', source: 'Uploaded', size: '240 MB', agent: null, date: 'May 14', tags: ['Brand', 'Content'] },
  { id: 'f12', name: 'Q1 Returns Analysis.xlsx', type: 'Spreadsheets', source: 'Uploaded', size: '2.0 MB', agent: null, date: 'May 9', tags: ['Review'] },
  { id: 'f13', name: 'Competitor Teardown — Hydration.pdf', type: 'Documents', source: 'Generated', size: '1.7 MB', agent: 'product-trend', date: 'May 24', tags: ['Trend'] },
  { id: 'f14', name: 'Ad Creative Pack — Spring.zip', type: 'Archives', source: 'Generated', size: '64 MB', agent: 'social-content', date: 'May 20', tags: ['Ads', 'Content'] },
  { id: 'f15', name: 'Keyword Gap — Top 18 ASINs.csv', type: 'Spreadsheets', source: 'Generated', size: '210 KB', agent: 'listing-optimizer', date: 'May 29', tags: ['Listing', 'SKU'] },
  { id: 'f16', name: 'Supplier Contract — 2026.pdf', type: 'Documents', source: 'Uploaded', size: '640 KB', agent: null, date: 'Apr 30', tags: ['Brand'] },
]

// Cloud Drive: files live in a Google-Drive-style folder tree. parent=null => root level.
export const LIBRARY_FOLDERS = [
  { id: 'fd-reports', name: 'Reports', parent: null },
  { id: 'fd-weekly', name: 'Weekly Reviews', parent: 'fd-reports' },
  { id: 'fd-ads', name: 'Ads & Performance', parent: null },
  { id: 'fd-listings', name: 'Listings & Content', parent: null },
  { id: 'fd-creative', name: 'Creative Assets', parent: 'fd-listings' },
  { id: 'fd-sources', name: 'Source Uploads', parent: null },
]

// Which folder each file sits in (file id -> folder id). Missing => root level.
export const FILE_FOLDER = {
  f1: 'fd-weekly', f6: 'fd-weekly', f7: 'fd-weekly',
  f8: 'fd-reports', f13: 'fd-reports',
  f3: 'fd-ads', f14: 'fd-ads',
  f2: 'fd-listings', f15: 'fd-listings', f4: 'fd-listings',
  f5: 'fd-creative', f11: 'fd-creative',
  f9: 'fd-sources', f10: 'fd-sources', f12: 'fd-sources', f16: 'fd-sources',
}

// ---------------------------------------------------------------- Task Center
export const TASK_STATUSES = {
  scheduled: { label: 'Scheduled', dot: '#8B897F', soft: '#F1F1EE', text: '#56544E' },
  running: { label: 'Running', dot: '#D53A49', soft: '#FBEAEC', text: '#B02E3B' },
  waiting: { label: 'Waiting approval', dot: '#C98A1E', soft: '#FBF1DC', text: '#8A5E12' },
  completed: { label: 'Completed', dot: '#3E9B6B', soft: '#E7F4EC', text: '#2C7A52' },
  failed: { label: 'Failed', dot: '#C5333F', soft: '#FBE3E5', text: '#9A2630' },
}

export const TASKS = [
  { id: 't1', title: 'Daily ads pulse — all channels', agent: 'ads-performance', status: 'completed', time: '08:30', day: 0, schedule: 'Daily 08:30', recurring: true, output: 'Daily Ads Pulse — Jun 1', approval: 'auto' },
  { id: 't2', title: 'Flag campaigns over target ACoS', agent: 'ads-performance', status: 'completed', time: '09:15', day: 0, schedule: 'Daily 09:15', recurring: true, output: '3 campaigns flagged', approval: 'auto' },
  { id: 't3', title: 'Home & Kitchen trend radar refresh', agent: 'product-trend', status: 'running', time: '09:00', day: 0, schedule: 'Daily 09:00', recurring: true, output: null, approval: 'auto', progress: 64 },
  { id: 't4', title: 'Draft replies to 1★ reviews', agent: 'support-review', status: 'waiting', time: '12:00', day: 0, schedule: 'One-time', recurring: false, output: '5 drafts ready for review', approval: 'manual' },
  { id: 't5', title: 'Storyboard top 2 video scripts', agent: 'social-content', status: 'running', time: '13:30', day: 0, schedule: 'One-time', recurring: false, output: null, approval: 'manual', progress: 28 },
  { id: 't6', title: 'Propose this week’s bid changes', agent: 'ads-performance', status: 'scheduled', time: '15:00', day: 0, schedule: 'Weekly · Mon 15:00', recurring: true, output: null, approval: 'manual' },
  { id: 't7', title: 'Score 12 candidate SKUs', agent: 'product-trend', status: 'scheduled', time: '11:30', day: 0, schedule: 'One-time', recurring: false, output: null, approval: 'auto' },
  { id: 't8', title: 'Rewrite bullets for top 5 SKUs', agent: 'listing-optimizer', status: 'scheduled', time: '14:00', day: 0, schedule: 'One-time', recurring: false, output: null, approval: 'manual' },
  { id: 't9', title: 'Sync Google Ads — retry', agent: 'ads-performance', status: 'failed', time: '07:10', day: 0, schedule: 'Daily 07:00', recurring: true, output: 'Connector token expired', approval: 'auto' },
  { id: 't10', title: 'Weekly business review build', agent: 'business-report', status: 'scheduled', time: '07:00', day: 1, schedule: 'Weekly · Mon 07:00', recurring: true, output: null, approval: 'manual' },
  { id: 't11', title: 'Voice-of-Customer roll-up', agent: 'support-review', status: 'scheduled', time: '16:30', day: 2, schedule: 'Weekly · Wed 16:30', recurring: true, output: null, approval: 'auto' },
  { id: 't12', title: 'Competitor watch digest', agent: 'product-trend', status: 'scheduled', time: '10:00', day: 3, schedule: 'Weekly · Thu 10:00', recurring: true, output: null, approval: 'auto' },
  { id: 't13', title: 'Content calendar — next week', agent: 'social-content', status: 'scheduled', time: '11:00', day: 4, schedule: 'Weekly · Fri 11:00', recurring: true, output: null, approval: 'manual' },
  { id: 't14', title: 'Monthly P&L close', agent: 'business-report', status: 'scheduled', time: '07:00', day: 5, schedule: 'Monthly', recurring: true, output: null, approval: 'manual' },
]

// sample execution log used by task detail drawer
export const SAMPLE_TASK_LOG = [
  { t: '09:00:02', step: 'Task started', detail: 'Triggered by schedule (Daily 09:00)' },
  { t: '09:00:05', step: 'Loaded context', detail: '3 connectors, 1 MCP source, 2 files' },
  { t: '09:00:48', step: 'Pulled marketplace signals', detail: 'TikTok Shop + Amazon, Home & Kitchen' },
  { t: '09:02:11', step: 'Scored 184 niches', detail: 'Ranked by demand × margin × competition' },
  { t: '09:03:30', step: 'Drafting report', detail: 'Generating Opportunity Report — Wk 22' },
]

// ---------------------------------------------------------------- Chat sessions (history per agent)
export const SESSIONS = {
  atlas: [
    { id: 's-a1', title: 'Weekly operations review', when: 'Today, 08:10', preview: 'Pulled sales, ads, inventory, reviews into one brief…' },
    { id: 's-a2', title: 'Buy Box drop on B07X — investigate', when: 'Yesterday', preview: 'Dispatched Mia + Max; root cause was a price war…' },
  ],
  'product-trend': [
    { id: 's-p1', title: '10 rising products in Home & Kitchen', when: 'Today, 09:02', preview: 'Shortlisted 12 SKUs with demand evidence…' },
    { id: 's-p2', title: 'Demand sizing — portable blender', when: 'May 30', preview: 'Search volume up 41% QoQ; competition moderate…' },
  ],
  'ads-performance': [
    { id: 's-ad1', title: 'Where am I wasting ad spend?', when: 'Today, 08:35', preview: 'Found $2.3k of wasted spend across 3 channels…' },
  ],
  'social-content': [
    { id: 's-so1', title: '5 TikTok hooks — new SKU', when: 'Today, 11:05', preview: 'Hook scores 7.4–8.6; top 2 storyboarded…' },
  ],
  'support-review': [
    { id: 's-su1', title: 'What are buyers complaining about?', when: 'Today, 09:50', preview: 'Top theme: lid leakage (31% of 1–2★)…' },
  ],
  'listing-optimizer': [
    { id: 's-l1', title: 'Keyword gaps vs. top competitor', when: 'May 29', preview: 'They rank for 38 terms you don’t…' },
  ],
  'business-report': [
    { id: 's-b1', title: 'Why did margin drop last month?', when: 'May 31', preview: 'Fee creep + ad inefficiency on 2 SKUs…' },
  ],
}

// ---------------------------------------------------------------- Talent Market (extra hireable agents beyond the roster)
export const MARKET_EXTRA = [
  { id: 'inventory-logistics', name: 'Cargo', role: 'Inventory & Logistics Analyst', short: 'Forecasts stock-outs and plans replenishment.', render: '/agents/hero-global-ops.png', poster: '/agents/poster-inventory-logistics.png', card: '/agents/card-inventory-logistics.png', platforms: ['Amazon', 'Shopify'], rating: 4.7, installs: '1.4k', price: 300, hired: false, connectors: ['Amazon Seller Central', 'Shopify'] },
  { id: 'pricing-strategist', name: 'Vera', role: 'Pricing & Buy Box Strategist', short: 'Defends the Buy Box and protects margin.', render: '/agents/agent-ads-performance.png', poster: '/agents/poster-pricing-strategist.png', card: '/agents/card-pricing-strategist.png', platforms: ['Amazon'], rating: 4.8, installs: '2.0k', price: 340, hired: false, connectors: ['Amazon Seller Central'] },
  { id: 'compliance', name: 'Cole', role: 'Compliance & Policy Monitor', short: 'Watches policy changes and account health.', render: '/agents/agent-support-review.png', poster: '/agents/poster-compliance.png', card: '/agents/card-compliance.png', platforms: ['Amazon', 'TikTok Shop'], rating: 4.6, installs: '980', price: 300, hired: false, connectors: ['Amazon Seller Central', 'TikTok Shop'] },
  { id: 'influencer', name: 'Remy', role: 'Influencer & Affiliate Manager', short: 'Sources creators and tracks affiliate ROI.', render: '/agents/agent-social-content.png', poster: '/agents/poster-influencer.png', card: '/agents/card-influencer.png', platforms: ['TikTok', 'Instagram'], rating: 4.5, installs: '760', price: 300, hired: false, connectors: ['TikTok Business', 'Meta Ads'] },
]

export const MARKET_CATEGORIES = ['All', 'Sourcing & Selection', 'Listing & Content', 'Advertising', 'Operations & Finance', 'Customer & Reviews']

// ---------------------------------------------------------------- Notifications
export const NOTIFICATIONS = [
  { id: 'n1', kind: 'approval', icon: 'check', title: 'Iris has 5 review replies waiting for approval', when: '12 min ago', read: false },
  { id: 'n2', kind: 'error', icon: 'alert', title: 'Google Ads connector token expired', when: '2 hr ago', read: false },
  { id: 'n3', kind: 'delivery', icon: 'file', title: 'Max shipped “Channel Scorecard — May”', when: '3 hr ago', read: true },
  { id: 'n4', kind: 'usage', icon: 'zap', title: 'You’ve used 59% of this month’s shared Work Hours', when: 'Today', read: true },
]
