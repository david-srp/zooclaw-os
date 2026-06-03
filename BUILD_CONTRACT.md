# ZooClaw OS — Build Contract (READ FIRST)

You are implementing **one page file** of a high-fidelity, fully-interactive React prototype:
**ZooClaw OS** — a managed AI **digital-workforce** platform for **North-American cross-border e-commerce sellers** (Amazon Seller Central, TikTok Shop, Shopify).

Project root: `/Users/davidlu/Documents/claude_code_test/zooclaw-os`
Stack: React 19 + Vite + Tailwind v3 + react-router v7 + framer-motion + recharts + lucide-react.

## Absolute rules
1. **Only write your assigned page file.** Never edit shared files (ui.jsx, overlay.jsx, brand.jsx, AppShell.jsx, Footer.jsx, MarketingNav.jsx, NewTaskForm.jsx, App.jsx, anything in `src/lib/`, config). You MAY define as many local sub-components as you want **inside your one file**.
2. **No dead clicks.** Every button / card / row / icon-button must DO something: open a designed Drawer/Modal/Confirm, fire a Toast, navigate, or toggle real state. This is the #1 acceptance criterion. Use the overlay system below.
3. **Default-export** the page component. Valid JSX. It must `npm run build` cleanly (no missing imports, no TS, no `require`).
4. Import shared modules with correct relative paths (see your file's location).
5. Reuse the shared kit — do NOT reinvent buttons, inputs, cards, drawers. Match the existing visual language exactly.

## Visual language — North-American enterprise agent (premium, reliable)
- **Surfaces**: white `bg-zc-paper` cards on `bg-zc-canvas`, **hairline** borders `border-zc-line`, soft `shadow-card`. Generous whitespace — calm and spacious, info-dense but never cramped. Think Linear × Stripe × Claude.
- **Color**: near-black text `text-zc-text` / secondary `text-zc-text-2` / tertiary `text-zc-text-3`. Brand **red `zc-red` (#D53A49) is an ACCENT only** — key CTAs, active indicators, key status. No big gradients, no glow, no neon, no playful animal metaphor.
- **Cinematic agent renders**: every agent has a dark 3D render (`/agents/*.png`). Use them as **editorial dark image tiles** (rounded-xl/2xl, `ring-1 ring-zc-line`, object-cover) on the light page — premium, "用图片淡雅地渲染专业力". Use `<AgentAvatar agent={a} />` for small thumbnails.
- **Type**: Inter (sans, headings 600–800, tracking-tight), Source Serif 4 italic for editorial emphasis words via `<Emph>word</Emph>` (renders red italic serif), JetBrains Mono for eyebrows/meta via `<Eyebrow>` or `font-mono`. Use `text-display-lg/md` for big headers; `tracking-tight` everywhere.
- Icons: `lucide-react` (professional line icons, not cute). Charts: `recharts`.
- Status colors via `StatusPill`/`StatusDot` and `TASK_STATUSES`.

## Component API — `src/components/ui.jsx`
`import { Button, IconButton, Card, Divider, Eyebrow, Emph, SectionHeading, Pill, Tag, Badge, Kbd, StatusDot, StatusPill, Avatar, AgentAvatar, Field, Input, Textarea, Select, Toggle, Checkbox, Segmented, Tabs, KPI, ProgressBar, EmptyState, Spinner, cn } from '<rel>/components/ui.jsx'`
- `Button({ variant:'primary'(dark)|'red'|'secondary'|'ghost'|'subtle'|'danger'|'dark', size:'sm'|'md'|'lg', icon, iconRight, as, ...props })` — `as={Link}` for router links.
- `IconButton({ icon, size, active, onClick })`
- `Card({ hover, className })`, `Divider({ vertical })`
- `Eyebrow` (mono uppercase label), `Emph` (red italic serif emphasis word), `SectionHeading({ eyebrow, title, sub, action })`
- `Pill({ tone:'neutral'|'red'|'dark'|'outline' })`, `Tag({ onRemove })`, `Badge`, `Kbd`
- `StatusDot({ status, pulse })`, `StatusPill({ status })` — status ∈ working|waiting|idle|offline
- `Avatar({ initials, src, size })`, `AgentAvatar({ agent, size=40, rounded='rounded-xl' })`
- `Field({ label, hint, required })` wraps `Input | Textarea | Select | Toggle | Checkbox | Segmented`
- `Segmented({ options:[{value,label}]|string[], value, onChange, size })`
- `Tabs({ tabs:[{value,label,count}]|string[], value, onChange })`
- `KPI({ label, value, delta, deltaTone:'up'|'down' })`, `ProgressBar({ value, tone:'red'|'ink'|'green'|'amber', height })`
- `EmptyState({ icon, title, body, action })`, `Spinner`, `cn(...classes)`

## Overlay system — `src/components/overlay.jsx`  (THE key to "every button works")
`import { useOverlay } from '<rel>/components/overlay.jsx'`
`const { openDrawer, openModal, confirm, toast, close } = useOverlay()`
- `openDrawer({ title, subtitle, width:'sm'|'md'|'lg'|'xl'|'2xl', render:(close)=>JSX, footer:(close)=>JSX })` — right-side slide-over. **Use drawers for: detail views, create/edit forms, previews, logs, configuration.**
- `openModal({ title, subtitle, size:'sm'|'md'|'lg'|'xl', render:(close)=>JSX, footer:(close)=>JSX })` — centered. **Use for: confirms with content, pickers, OAuth-auth mock, plan pickers, command palette.**
- `confirm({ title, body, confirmLabel, cancelLabel, tone:'default'|'danger', onConfirm })` — quick yes/no.
- `toast({ title, desc, tone:'success'|'error'|'info' })` — transient feedback after an action.
- `render`/`footer` receive `close()` so content can dismiss itself. Build the drawer/modal **content** as polished, real layouts (not placeholders) — they are graded as "secondary pages".

## Brand & shared widgets
- `import { Wordmark, Mark } from '<rel>/components/brand.jsx'` — `Wordmark({ theme:'light'|'dark', tag, tagText, height })`
- `import NewTaskForm from '<rel>/components/NewTaskForm.jsx'` — full create-task form; render inside a drawer: `openDrawer({ title:'New task', width:'lg', render:(c)=><NewTaskForm onClose={c} defaultAgent="ava-id?"/> })`

## Data — `src/lib/agents.js`
`import { ATLAS, AGENTS, ALL_AGENTS, STATUS_META, agentById } from '<rel>/lib/agents.js'`
- `AGENTS` = 6 specialists; `ATLAS` = Operations Lead (Main Assistant orchestrator); `ALL_AGENTS = [ATLAS, ...AGENTS]`.
- Agent shape: `{ id, name, role, kind, short, bio, render(img path), initials, status, currentWork, platforms[], skills[], connectors[], deliverables[], rating, installs, todos:[{label,when,done}], kpis:[{label,value}], sampleDeliverable, coldStarts:[{title,desc}] }`.

## Data — `src/lib/pricing.js`
`import { PLANS, EXTRA_TOKEN_PACKS, planById, addonCandidates, computeQuote, money } from '<rel>/lib/pricing.js'`
- `PLANS` = [launch, scale(popular), command]. Each: `{ id,name,tagline,popular,employees,includedAgentIds[],platformFee,agentUnit,agentFee,total,credits('15M'),creditsM,addonPerAgent,canAddon,compute:{class,vcpu,ram,concurrency,storage,support,sso},features[] }`. (command has `allIncluded:true`, `canAddon:false`.)
- Model: **Package Price = Platform Fee + Agent Fee.** Platform Fee = cloud workspace (compute class, storage, task concurrency, bundled monthly Token Credits). Agent Fee = per hired digital employee. Non-top plans add per-agent **Add-ons**. **Extra Token Credits** bought separately, **never expire**.
- `addonCandidates(planId)` → agents addable to that plan. `computeQuote(planId, addonAgentIds)` → `{ plan, addonCount, platformFee, agentFee, addonFee, total, employeesTotal, lineItems:[{key,label,sub,amount}] }`. `money(n)` → "$1,290".
- `EXTRA_TOKEN_PACKS` = [{id,credits,creditsM,price,save?,best?,note:'Never expires'}].

## Data — `src/lib/data.js`
`import { ACCOUNT, CREDITS, CONNECTORS, CONNECTOR_CATEGORIES, MCP_SOURCES, MCP_PRESETS, DESKTOP_SOURCES, SKILLS, FILES, FILE_TYPES, FILE_TAGS, TASKS, TASK_STATUSES, SAMPLE_TASK_LOG, SESSIONS, MARKET_EXTRA, MARKET_CATEGORIES, NOTIFICATIONS } from '<rel>/lib/data.js'`
- `ACCOUNT` = { org:'Meridian Goods', user:{name,email,role,initials}, plan:'scale', planName, vertical }.
- `CREDITS` = { includedM:40, usedM:23.6, extraM:10, resetDate, daily:[14 nums], byAgent:[{id,name,pct,m}] }.
- `CONNECTORS` = [{ id,name,category,status:'connected'|'available'|'error',account,lastSync,boundAgents[ids],color,letter }].
- `MCP_SOURCES`/`DESKTOP_SOURCES`/`SKILLS` — see file. `FILES` = [{id,name,type,source:'Uploaded'|'Generated',size,agent(id|null),date,tags[]}]. `TASKS` = [{id,title,agent(id),status,time,day(0-6),schedule,recurring,output,approval:'auto'|'manual',progress?}]. `TASK_STATUSES` = { scheduled|running|waiting|completed|failed : {label,dot,soft,text} }. `SESSIONS` = { [agentId]: [{id,title,when,preview}] }. `MARKET_EXTRA` = 4 extra hireable agents. `NOTIFICATIONS`.

## Assets (in /public)
Agent renders (each agent's `.render` already points to its image): `/agents/agent-product-trend.png`, `agent-listing-optimizer.png`, `agent-ads-performance.png`, `agent-social-content.png`, `agent-support-review.png`, `agent-business-report.png`.

**Hero & section decals** — dark cinematic 3D, red traces. Use as framed editorial image tiles:
| Image | Intended use |
|---|---|
| `/agents/hero-global-ops.png` | Hero (global trade lanes); also ATLAS render |
| `/agents/crossborder-agent-hero.png` | Alternate / secondary hero composition |
| `/agents/module-workflow.png` | "How it works" workflow section |
| `/agents/module-connectors.png` | Connectors / Data section |
| `/agents/module-deliverables.png` | Deliverables / proof showcase |
| `/agents/module-cloud-tiers.png` | Platform Fee / compute-tier (pricing) section |
| `/agents/module-governance.png` | Security & governance section |
| `/agents/module-library.png` | Library module header |
| `/agents/module-task-center.png` | Task Center module header |

Brand: `/brand/zooclaw-logo-black.svg` (light bg), `/brand/zooclaw-logo-white.svg` (dark bg), `/brand/zooclaw-mark-black.png`, `/brand/zooclaw-mark-white.png`.

## Import path cheat-sheet
- From `src/pages/Landing.jsx` / `Checkout.jsx`: components `../components/...`, lib `../lib/...`
- From `src/pages/app/*.jsx`: components `../../components/...`, lib `../../lib/...`

## App pages render inside AppShell
App pages (`src/pages/app/*`) render in the main content area (sidebar + topbar already provided). Wrap content in `<div className="mx-auto max-w-content px-6 py-7 sm:px-8">…</div>` (or `max-w-wide` for dense views). Marketing pages (`Landing`, `Checkout`) are full-screen and render their own nav/footer.

## Copy tone
Concise, confident, North-American B2B. Short sentences. No hype, no unverifiable guarantees (no "guaranteed +30% GMV"). Editorial emphasis via `<Emph>`. English UI.
