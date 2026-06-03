import { useState } from 'react'
import { NavLink, Outlet, useNavigate, useLocation, Link } from 'react-router-dom'
import {
  MessageSquarePlus, LayoutGrid, CalendarClock, FolderOpen, SlidersHorizontal, Store,
  Search, Bell, Plus, ChevronDown, ChevronRight, Settings, CreditCard, LogOut, Building2,
  Check, Zap, Clock, ArrowRight, FileText, AlertTriangle, CheckCircle2, Command, Info, Languages,
} from 'lucide-react'
import { Wordmark } from '../brand.jsx'
import { Button, IconButton, AgentAvatar, Avatar, StatusDot, ProgressBar, Pill, cn } from '../ui.jsx'
import { useOverlay } from '../overlay.jsx'
import NewTaskForm from '../NewTaskForm.jsx'
import { ALL_AGENTS, AGENTS, ATLAS, STATUS_META } from '../../lib/agents.js'
import { ACCOUNT, WORK, NOTIFICATIONS, FILES, SESSIONS, fmtHours } from '../../lib/data.js'
import { useLang, LANGS } from '../../lib/i18n.jsx'

const NAV = [
  { to: '/app/chat', key: 'nav.newChat', label: 'New Chat', icon: MessageSquarePlus },
  { to: '/app/workbench', key: 'nav.workbench', label: 'Workbench', icon: LayoutGrid },
  { to: '/app/tasks', key: 'nav.tasks', label: 'Task Center', icon: CalendarClock },
  { to: '/app/library', key: 'nav.library', label: 'Library', icon: FolderOpen },
  { to: '/app/customize', key: 'nav.customize', label: 'Customize', icon: SlidersHorizontal },
  { to: '/app/market', key: 'nav.market', label: 'Talent Market', icon: Store },
]

const PAGE_TITLE = {
  '/app/chat': 'New Chat',
  '/app/workbench': 'Workbench',
  '/app/tasks': 'Task Center',
  '/app/library': 'Library',
  '/app/customize': 'Customize',
  '/app/market': 'Talent Market',
  '/app/billing': 'Billing & Usage',
  '/app/settings': 'Settings',
}

function Menu({ open, onClose, children, className }) {
  if (!open) return null
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className={cn('absolute z-50 rounded-xl border border-zc-line bg-zc-paper p-1.5 shadow-card-lg', className)}>{children}</div>
    </>
  )
}
function MenuItem({ icon: Icon, children, onClick, danger }) {
  return (
    <button onClick={onClick} className={cn('flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition-colors', danger ? 'text-zc-red hover:bg-zc-red-50' : 'text-zc-text hover:bg-zc-canvas')}>
      {Icon && <Icon size={15} className={danger ? '' : 'text-zc-text-3'} />}
      {children}
    </button>
  )
}

/* ---------------------------------------------------------------- Sidebar */
function Sidebar() {
  const navigate = useNavigate()
  const [orgOpen, setOrgOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [expanded, setExpanded] = useState(null)
  const { toast } = useOverlay()
  const { t, td, lang, setLang } = useLang()
  const usedPct = Math.round((WORK.used / WORK.included) * 100)

  return (
    <aside className="flex w-[260px] shrink-0 flex-col border-r border-zc-line bg-zc-paper">
      {/* Brand */}
      <div className="flex h-14 items-center border-b border-zc-line px-4">
        <Link to="/" className="inline-flex items-center" aria-label="ZooClaw home">
          <Wordmark height={18} tag={false} />
        </Link>
      </div>
      {/* Org switcher */}
      <div className="relative px-3 pb-2 pt-3">
        <button onClick={() => setOrgOpen((v) => !v)} className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 transition-colors hover:bg-zc-canvas">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-zc-ink text-[12px] font-bold text-white">MG</span>
          <span className="min-w-0 flex-1 text-left">
            <span className="block truncate text-[13.5px] font-semibold tracking-tight text-zc-text">{ACCOUNT.org}</span>
            <span className="block truncate text-[11px] text-zc-text-3">{ACCOUNT.planName} · {ACCOUNT.vertical}</span>
          </span>
          <ChevronDown size={15} className="text-zc-text-3" />
        </button>
        <Menu open={orgOpen} onClose={() => setOrgOpen(false)} className="left-3 right-3 top-[3.4rem]">
          <div className="px-2.5 pb-1.5 pt-1 font-mono text-[10px] font-bold uppercase tracking-wider text-zc-text-3">{t('shell.organizations', 'Organizations')}</div>
          <button className="flex w-full items-center gap-2.5 rounded-lg bg-zc-canvas px-2.5 py-2 text-left">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-zc-ink text-[11px] font-bold text-white">MG</span>
            <span className="flex-1 text-[13px] font-medium text-zc-text">{ACCOUNT.org}</span>
            <Check size={15} className="text-zc-red" />
          </button>
          <button className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-zc-canvas">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-zc-canvas-2 text-[11px] font-bold text-zc-text-2">DW</span>
            <span className="flex-1 text-[13px] font-medium text-zc-text-2">Dana’s workspace</span>
          </button>
          <div className="my-1 h-px bg-zc-line" />
          <MenuItem icon={Building2} onClick={() => { setOrgOpen(false); toast({ title: t('shell.createOrgToastTitle', 'Create organization'), desc: t('shell.createOrgToastDesc', 'Org provisioning is mocked in this prototype.'), tone: 'info' }) }}>{t('shell.createOrg', 'Create organization')}</MenuItem>
          <MenuItem icon={Settings} onClick={() => { setOrgOpen(false); navigate('/app/settings') }}>{t('shell.orgSettings', 'Organization settings')}</MenuItem>
        </Menu>
      </div>

      {/* Functional nav */}
      <nav className="px-3 pt-1">
        <div className="space-y-0.5">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                cn('group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition-colors', isActive ? 'bg-zc-canvas text-zc-text' : 'text-zc-text-2 hover:bg-zc-canvas/70 hover:text-zc-text')
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && <span className="absolute -left-3 top-1/2 h-5 -translate-y-1/2 rounded-r-full bg-zc-red" style={{ width: 3 }} />}
                  <n.icon size={16} className={isActive ? 'text-zc-text' : 'text-zc-text-3'} />
                  {t(n.key, n.label)}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Agents */}
      <div className="mt-5 min-h-0 flex-1 overflow-y-auto px-3 pb-2">
        <div className="mb-1.5 flex items-center justify-between px-2.5">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-zc-text-3">{t('shell.yourTeam', 'Your team')}</span>
          <button onClick={() => navigate('/app/market')} className="text-zc-text-3 hover:text-zc-red"><Plus size={14} /></button>
        </div>
        <div className="space-y-0.5">
          {ALL_AGENTS.map((a) => {
            const isOpen = expanded === a.id
            return (
              <div key={a.id}>
                <button
                  onClick={() => setExpanded(isOpen ? null : a.id)}
                  aria-expanded={isOpen}
                  className={cn('group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors', isOpen ? 'bg-zc-canvas' : 'hover:bg-zc-canvas/70')}
                >
                  <span className="relative">
                    <AgentAvatar agent={a} size={26} rounded="rounded-lg" />
                    <span
                      className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full ring-2 ring-zc-paper"
                      style={{ background: (STATUS_META[a.status] || STATUS_META.idle).dot }}
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-medium text-zc-text">{a.name}</span>
                    <span className="block truncate text-[10.5px] text-zc-text-3">{td(a.role)}</span>
                  </span>
                  <ChevronRight size={13} className={cn('shrink-0 text-zc-text-3 transition-transform', isOpen && 'rotate-90')} />
                </button>
                {isOpen && (
                  <div className="ml-[2.4rem] space-y-0.5 border-l border-zc-line py-1 pl-2">
                    <SessionsList agentId={a.id} />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Work Hours + profile */}
      <div className="border-t border-zc-line p-3">
        <div className="group relative mb-2">
          {/* Usage-limits tip — revealed on hover, styled to read above the light sidebar */}
          <div className="pointer-events-none absolute bottom-full left-0 right-0 z-50 mb-2 translate-y-1 opacity-0 transition-all duration-150 group-hover:translate-y-0 group-hover:opacity-100">
            <div className="rounded-xl border border-zc-ink-800 bg-zc-ink p-3 text-white shadow-card-lg">
              <p className="flex items-center gap-1.5 text-[11.5px] font-semibold"><Info size={12} className="text-zc-red" /> {t('shell.planUsageLimits', 'Plan usage limits')}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-white/70">{t('shell.workHoursTipDesc', 'Your shared monthly Work Hours. Top up extra Work Hours or change your plan in Billing.')}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-white/90">{t('shell.openBilling', 'Open Billing')} <ArrowRight size={11} /></span>
            </div>
            <span className="absolute left-4 top-full -mt-px h-2 w-2 -translate-y-1/2 rotate-45 border-b border-r border-zc-ink-800 bg-zc-ink" />
          </div>
          <button onClick={() => navigate('/app/billing')} aria-label={`${t('shell.workHours', 'Work Hours')}: ${fmtHours(WORK.used)} / ${fmtHours(WORK.included)} ${t('shell.workHoursAriaUsed', 'used this cycle. Open Billing to top up or change plan.')}`} className="block w-full cursor-pointer rounded-lg border border-zc-line px-2.5 py-2 text-left transition-colors hover:border-zc-line-strong hover:bg-zc-canvas">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-zc-text-2"><Clock size={12} className="text-zc-red" /> {t('shell.workHours', 'Work Hours')} <Info size={11} className="text-zc-text-3 transition-colors group-hover:text-zc-text-2" /></span>
              <span className="font-mono text-[11px] text-zc-text-3">{fmtHours(WORK.used)} / {fmtHours(WORK.included)}</span>
            </div>
            <ProgressBar value={usedPct} height={5} />
          </button>
        </div>
        <div className="relative">
          <button onClick={() => setProfileOpen((v) => !v)} className="flex w-full items-center gap-2.5 rounded-lg px-1 py-1.5 transition-colors hover:bg-zc-canvas">
            <Avatar initials={ACCOUNT.user.initials} size={30} />
            <span className="min-w-0 flex-1 text-left">
              <span className="block truncate text-[12.5px] font-medium text-zc-text">{ACCOUNT.user.name}</span>
              <span className="block truncate text-[10.5px] text-zc-text-3">{ACCOUNT.user.role}</span>
            </span>
            <ChevronDown size={14} className="text-zc-text-3" />
          </button>
          <Menu open={profileOpen} onClose={() => setProfileOpen(false)} className="bottom-[3.2rem] left-0 right-0">
            <div className="px-2.5 py-2">
              <p className="text-[12.5px] font-semibold text-zc-text">{ACCOUNT.user.name}</p>
              <p className="text-[11px] text-zc-text-3">{ACCOUNT.user.email}</p>
            </div>
            <div className="my-1 h-px bg-zc-line" />
            <MenuItem icon={Settings} onClick={() => { setProfileOpen(false); navigate('/app/settings') }}>{t('menu.settings', 'Settings')}</MenuItem>
            <MenuItem icon={CreditCard} onClick={() => { setProfileOpen(false); navigate('/app/billing') }}>{t('menu.billing', 'Billing & usage')}</MenuItem>
            <div className="my-1 h-px bg-zc-line" />
            {/* Language switch — settings-style row + compact segmented toggle */}
            <div className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5">
              <span className="flex items-center gap-2.5 text-[13px] font-medium text-zc-text">
                <Languages size={15} className="text-zc-text-3" />
                {t('menu.language', 'Language')}
              </span>
              <div className="flex items-center gap-0.5 rounded-lg bg-zc-canvas p-0.5 ring-1 ring-zc-line">
                {LANGS.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => setLang(l.id)}
                    title={l.name}
                    className={cn(
                      'rounded-md px-2.5 py-1 text-[12px] font-semibold transition-colors',
                      lang === l.id ? 'bg-zc-paper text-zc-text shadow-sm ring-1 ring-zc-line' : 'text-zc-text-3 hover:text-zc-text',
                    )}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="my-1 h-px bg-zc-line" />
            <MenuItem icon={LogOut} danger onClick={() => navigate('/')}>{t('menu.signout', 'Sign out')}</MenuItem>
          </Menu>
        </div>
      </div>
    </aside>
  )
}

function SessionsList({ agentId }) {
  const sessions = SESSIONS[agentId] || []
  const navigate = useNavigate()
  const { t, td } = useLang()
  return (
    <>
      <button
        onClick={() => navigate(`/app/chat/${agentId}`)}
        className="flex w-full items-center gap-1.5 rounded px-2 py-1 text-left text-[11px] font-semibold text-zc-red hover:bg-zc-red-50"
      >
        <Plus size={12} /> {t('shell.newChat', 'New chat')}
      </button>
      {sessions.length === 0 ? (
        <p className="px-2 py-1 text-[11px] text-zc-text-3">{t('shell.noPastSessions', 'No past sessions')}</p>
      ) : (
        sessions.map((s) => (
          <button
            key={s.id}
            onClick={() => navigate(`/app/chat/${agentId}?s=${s.id}`)}
            className="block w-full rounded px-2 py-1 text-left hover:bg-zc-canvas"
          >
            <span className="block truncate text-[11.5px] text-zc-text-2">{td(s.title)}</span>
            <span className="block truncate text-[10px] text-zc-text-3">{s.when}</span>
          </button>
        ))
      )}
    </>
  )
}

/* ---------------------------------------------------------------- TopBar */
function TopBar() {
  const loc = useLocation()
  const navigate = useNavigate()
  const { openDrawer, openModal } = useOverlay()
  const { t } = useLang()
  const [notifOpen, setNotifOpen] = useState(false)
  const [newOpen, setNewOpen] = useState(false)
  const TITLE_KEY = {
    '/app/chat': 'nav.newChat', '/app/workbench': 'nav.workbench', '/app/tasks': 'nav.tasks',
    '/app/library': 'nav.library', '/app/customize': 'nav.customize', '/app/market': 'nav.market',
    '/app/billing': 'shell.titleBilling', '/app/settings': 'shell.titleSettings',
  }
  const rawTitle = PAGE_TITLE[loc.pathname] || (loc.pathname.startsWith('/app/chat') ? 'New Chat' : 'Workspace')
  const title = TITLE_KEY[loc.pathname]
    ? t(TITLE_KEY[loc.pathname], rawTitle)
    : (loc.pathname.startsWith('/app/chat') ? t('nav.newChat', 'New Chat') : t('shell.titleWorkspace', 'Workspace'))
  const unread = NOTIFICATIONS.filter((n) => !n.read).length

  const openSearch = () => openModal({ size: 'lg', render: (close) => <SearchPalette close={close} navigate={navigate} /> })
  const openNewTask = () => openDrawer({ title: t('shell.newTask', 'New task'), subtitle: t('shell.newTaskSubtitle', 'Assign work to a digital employee'), width: 'lg', render: (close) => <NewTaskForm onClose={close} /> })

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-zc-line bg-zc-paper/85 px-5 backdrop-blur-xl">
      <div className="flex items-center gap-2.5">
        <h1 className="text-[15px] font-semibold tracking-tight text-zc-text">{title}</h1>
      </div>
      <div className="flex items-center gap-1.5">
        <button onClick={openSearch} aria-label={t('shell.search', 'Search')} className="mr-1 hidden items-center gap-2 rounded-lg border border-zc-line bg-zc-canvas/60 px-2.5 py-1.5 text-[12.5px] text-zc-text-3 transition-colors hover:bg-zc-canvas sm:flex">
          <Search size={14} /> {t('shell.search', 'Search')}
          <span className="ml-3 flex items-center gap-0.5 font-mono text-[10px] text-zc-text-3"><Command size={11} />K</span>
        </button>
        <IconButton icon={Search} className="sm:hidden" onClick={openSearch} aria-label={t('shell.search', 'Search')} />
        <div className="relative">
          <button onClick={() => setNotifOpen((v) => !v)} aria-label={t('shell.notifications', 'Notifications')} className="relative grid place-items-center rounded-lg p-2 text-zc-text-2 transition-colors hover:bg-zc-canvas hover:text-zc-text">
            <Bell size={17} />
            {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-zc-red ring-2 ring-zc-paper" />}
          </button>
          <Menu open={notifOpen} onClose={() => setNotifOpen(false)} className="right-0 top-11 w-[22rem] p-0">
            <NotifPanel onClose={() => setNotifOpen(false)} navigate={navigate} />
          </Menu>
        </div>
        <div className="relative">
          <Button variant="primary" size="sm" icon={Plus} iconRight={ChevronDown} onClick={() => setNewOpen((v) => !v)}>{t('shell.new', 'New')}</Button>
          <Menu open={newOpen} onClose={() => setNewOpen(false)} className="right-0 top-11 w-48">
            <MenuItem icon={MessageSquarePlus} onClick={() => { setNewOpen(false); navigate('/app/chat') }}>{t('shell.newChat', 'New chat')}</MenuItem>
            <MenuItem icon={CalendarClock} onClick={() => { setNewOpen(false); openNewTask() }}>{t('shell.newTask', 'New task')}</MenuItem>
          </Menu>
        </div>
      </div>
    </header>
  )
}

function NotifPanel({ navigate }) {
  const { t } = useLang()
  const icons = { check: CheckCircle2, alert: AlertTriangle, file: FileText, zap: Zap }
  return (
    <div>
      <div className="flex items-center justify-between border-b border-zc-line px-3.5 py-2.5">
        <span className="text-[13px] font-semibold text-zc-text">{t('shell.notifications', 'Notifications')}</span>
        <button className="text-[11.5px] font-medium text-zc-text-3 hover:text-zc-red">{t('shell.markAllRead', 'Mark all read')}</button>
      </div>
      <div className="max-h-80 overflow-y-auto py-1">
        {NOTIFICATIONS.map((n) => {
          const Icon = icons[n.icon] || Bell
          return (
            <button key={n.id} className="flex w-full items-start gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-zc-canvas">
              <span className={cn('mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg', n.kind === 'error' ? 'bg-zc-red-50 text-zc-red' : n.kind === 'approval' ? 'bg-amber-50 text-amber-600' : 'bg-zc-canvas-2 text-zc-text-2')}>
                <Icon size={14} />
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn('block text-[12.5px] leading-snug', n.read ? 'text-zc-text-2' : 'font-medium text-zc-text')}>{n.title}</span>
                <span className="mt-0.5 block text-[11px] text-zc-text-3">{n.when}</span>
              </span>
              {!n.read && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-zc-red" />}
            </button>
          )
        })}
      </div>
      <div className="border-t border-zc-line p-1.5">
        <button onClick={() => navigate('/app/tasks')} className="flex w-full items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[12.5px] font-medium text-zc-text-2 hover:bg-zc-canvas">{t('shell.viewAllActivity', 'View all activity')} <ArrowRight size={13} /></button>
      </div>
    </div>
  )
}

function SearchPalette({ close, navigate }) {
  const { t } = useLang()
  const [q, setQ] = useState('')
  const ql = q.toLowerCase()
  const pages = NAV.filter((n) => n.label.toLowerCase().includes(ql))
  const agents = ALL_AGENTS.filter((a) => (a.name + a.role).toLowerCase().includes(ql)).slice(0, 5)
  const files = FILES.filter((f) => f.name.toLowerCase().includes(ql)).slice(0, 4)
  const go = (to) => { navigate(to); close() }
  return (
    <div>
      <div className="flex items-center gap-2.5 border-b border-zc-line px-4 py-3">
        <Search size={17} className="text-zc-text-3" />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('shell.searchPlaceholder', 'Search agents, pages, files, tasks…')} className="w-full bg-transparent text-[14px] text-zc-text outline-none placeholder:text-zc-text-3" />
        <span className="font-mono text-[10px] text-zc-text-3">ESC</span>
      </div>
      <div className="max-h-[24rem] overflow-y-auto p-2">
        {agents.length > 0 && <Group label={t('shell.searchGroupAgents', 'Agents')}>{agents.map((a) => (
          <Row key={a.id} onClick={() => go(`/app/chat/${a.id}`)}><AgentAvatar agent={a} size={22} rounded="rounded-md" /><span className="font-medium text-zc-text">{a.name}</span><span className="text-zc-text-3">· {a.role}</span></Row>
        ))}</Group>}
        {pages.length > 0 && <Group label={t('shell.searchGroupPages', 'Pages')}>{pages.map((p) => (
          <Row key={p.to} onClick={() => go(p.to)}><p.icon size={15} className="text-zc-text-3" /><span className="font-medium text-zc-text">{t(p.key, p.label)}</span></Row>
        ))}</Group>}
        {files.length > 0 && <Group label={t('shell.searchGroupFiles', 'Files')}>{files.map((f) => (
          <Row key={f.id} onClick={() => go('/app/library')}><FileText size={15} className="text-zc-text-3" /><span className="truncate font-medium text-zc-text">{f.name}</span></Row>
        ))}</Group>}
        {agents.length + pages.length + files.length === 0 && <p className="px-3 py-8 text-center text-[13px] text-zc-text-3">{t('shell.searchNoResults', 'No results for')} “{q}”</p>}
      </div>
    </div>
  )
}
function Group({ label, children }) {
  return (
    <div className="mb-1">
      <div className="px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-zc-text-3">{label}</div>
      {children}
    </div>
  )
}
function Row({ children, onClick }) {
  return <button onClick={onClick} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-zc-canvas">{children}</button>
}

/* ---------------------------------------------------------------- Shell */
export default function AppShell() {
  return (
    <div className="flex h-screen overflow-hidden bg-zc-canvas">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
