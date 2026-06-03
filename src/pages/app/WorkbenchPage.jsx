import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MessageSquare, Plus, MoreHorizontal, Pause, Flame, IdCard, FileText, Table,
  Presentation, Image as ImageIcon, Video, Archive, File, Download, Share2,
  ArrowUpRight, ArrowRight, Sparkles, Clock, CalendarClock, Zap, CheckCircle2,
  AlertTriangle, ChevronRight, Layers, ListChecks, Cpu, Database, Activity,
  Eye, Star, Users, CreditCard,
} from 'lucide-react'
import {
  AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid,
} from 'recharts'
import {
  Button, IconButton, Card, Divider, Eyebrow, Emph, Pill, Tag, StatusPill,
  StatusDot, AgentAvatar, Avatar, KPI, ProgressBar, Checkbox, Segmented,
  Tabs, EmptyState, cn,
} from '../../components/ui.jsx'
import { useOverlay } from '../../components/overlay.jsx'
import { useLang } from '../../lib/i18n.jsx'
import NewTaskForm from '../../components/NewTaskForm.jsx'
import { AgentDetailBody } from '../../components/AgentDetail.jsx'
import { ATLAS, AGENTS, ALL_AGENTS, STATUS_META, agentById } from '../../lib/agents.js'
import { WORK, TASKS, TASK_STATUSES, SESSIONS, FILES, fmtHours } from '../../lib/data.js'

/* ------------------------------------------------------------------ helpers */

const FILE_ICON = {
  Documents: FileText,
  Spreadsheets: Table,
  Presentations: Presentation,
  Images: ImageIcon,
  Videos: Video,
  Archives: Archive,
  Links: File,
  Audio: File,
  Other: File,
}

const FILE_TONE = {
  Documents: 'text-sky-600 bg-sky-50',
  Spreadsheets: 'text-emerald-600 bg-emerald-50',
  Presentations: 'text-amber-600 bg-amber-50',
  Images: 'text-violet-600 bg-violet-50',
  Videos: 'text-zc-red bg-zc-red-50',
  Archives: 'text-zc-text-2 bg-zc-canvas-2',
  Links: 'text-zc-text-2 bg-zc-canvas-2',
  Audio: 'text-zc-text-2 bg-zc-canvas-2',
  Other: 'text-zc-text-2 bg-zc-canvas-2',
}

const today = new Date(2026, 5, 1) // Jun 1 2026 — matches data context
const GREETING = (() => {
  const h = today.getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
})()
const DATE_LABEL = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

function StatTone({ status }) {
  return <span className="h-1.5 w-1.5 rounded-full" style={{ background: (TASK_STATUSES[status] || TASK_STATUSES.scheduled).dot }} />
}

/* ------------------------------------------------------------------ shared drawer bodies */

function MetaRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <span className="flex items-center gap-2 text-[12.5px] text-zc-text-2">
        {Icon && <Icon size={14} className="text-zc-text-3" />}
        {label}
      </span>
      <span className="text-[12.5px] font-medium text-zc-text">{value}</span>
    </div>
  )
}

function DeliverablePreviewBody({ file, agent }) {
  const { t, td } = useLang()
  const Icon = FILE_ICON[file.type] || File
  return (
    <div className="flex flex-col">
      {/* dark editorial preview tile */}
      <div className="relative m-6 mb-5 overflow-hidden rounded-2xl bg-zc-ink ring-1 ring-zc-line">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, #D53A49 0, transparent 45%)' }} />
        <div className="relative flex aspect-[16/9] flex-col justify-between p-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/55">{file.source} · {file.type}</span>
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-white ring-1 ring-white/15"><Icon size={17} /></span>
          </div>
          <div>
            <p className="text-[18px] font-semibold leading-snug tracking-tight text-white">{td(file.name).replace(/\.[^.]+$/, '')}</p>
            <p className="mt-1 text-[12px] text-white/55">{file.size} · {file.date}</p>
          </div>
        </div>
      </div>

      <div className="px-6 pb-2">
        <div className="flex flex-wrap items-center gap-2">
          {agent ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-zc-line bg-zc-canvas px-2.5 py-1">
              <AgentAvatar agent={agent} size={20} rounded="rounded-md" />
              <span className="text-[12px] font-medium text-zc-text">{agent.name}</span>
            </span>
          ) : (
            <Pill tone="outline">{t('wb.uploadedByYou', 'Uploaded by you')}</Pill>
          )}
          {file.tags?.map((t) => <Tag key={t}>{t}</Tag>)}
        </div>

        <div className="mt-5 rounded-xl border border-zc-line">
          <div className="px-4">
            <MetaRow icon={File} label={t('wb.metaType', 'Type')} value={file.type} />
            <Divider />
            <MetaRow icon={Database} label={t('wb.metaSize', 'Size')} value={file.size} />
            <Divider />
            <MetaRow icon={Clock} label={t('wb.metaCreated', 'Created')} value={file.date} />
            <Divider />
            <MetaRow icon={Sparkles} label={t('wb.metaSource', 'Source')} value={file.source} />
          </div>
        </div>

        <div className="mt-5">
          <Eyebrow className="mb-2">{t('wb.summary', 'Summary')}</Eyebrow>
          <p className="text-[13px] leading-relaxed text-zc-text-2">
            {agent ? `${agent.name} ${t('wb.summaryAgent', 'generated this deliverable as part of')} ${td(agent.role).toLowerCase()} ${t('wb.summaryWork', 'work.')} ` : `${t('wb.summaryRef', 'Reference asset stored in your workspace library.')} `}
            {t('wb.summaryOpen', 'Open the full file to review the complete breakdown, charts, and recommended next actions.')}
          </p>
        </div>
      </div>
    </div>
  )
}

/* AgentDetailBody now lives in ../../components/AgentDetail.jsx (shared with Billing). */

/* ------------------------------------------------------------------ employee card */

function EmployeeCard({ agent }) {
  const { t, td } = useLang()
  const { openDrawer, openModal, confirm, toast } = useOverlay()
  const [todos, setTodos] = useState(agent.todos || [])
  const [fired, setFired] = useState(false)

  const total = todos.length
  const done = todos.filter((t) => t.done).length
  const effectiveStatus = fired ? 'offline' : agent.status
  const sampleFile = FILES.find((f) => f.agent === agent.id && f.name.startsWith(agent.sampleDeliverable?.split(' —')[0] || '~~~'))
    || FILES.find((f) => f.agent === agent.id)

  const toggleTodo = (i) => setTodos((p) => p.map((t, idx) => (idx === i ? { ...t, done: !t.done } : t)))

  const fireFlow = (close) => () =>
    confirm({
      title: `${t('wb.fireConfirmTitlePre', 'Fire')} ${agent.name}?`,
      body: `${t('wb.fireConfirmBodyPre', 'This permanently removes')} ${agent.name} ${t('wb.fireConfirmBodyPost', 'from your workspace. ALL related files in the Workspace and the entire chat history (every session) will be deleted. This cannot be undone.')}`,
      confirmLabel: t('wb.fireEmployee', 'Fire employee'),
      tone: 'danger',
      onConfirm: () => {
        setFired(true)
        toast({ title: `${agent.name} ${t('wb.firedToastSuffix', 'fired')}`, desc: t('wb.firedToastDesc', 'Workspace files & sessions cleared'), tone: 'error' })
        close && close()
      },
    })

  const openDetail = () =>
    openDrawer({
      title: agent.name,
      subtitle: td(agent.role),
      width: 'lg',
      render: () => <AgentDetailBody agent={agent} />,
      footer: (close) => (
        <div className="flex items-center justify-between gap-2">
          <Button variant="danger" icon={Flame} onClick={fireFlow(close)}>{t('wb.fireEmployee', 'Fire employee')}</Button>
          <div className="flex gap-2">
            <Button variant="secondary" as={Link} to={`/app/chat/${agent.id}`} icon={MessageSquare} onClick={close}>{t('wb.openChat', 'Open chat')}</Button>
            <Button variant="red" icon={Plus} onClick={() => { close(); openAssign() }}>{t('wb.assignTask', 'Assign task')}</Button>
          </div>
        </div>
      ),
    })

  const openAssign = () =>
    openDrawer({
      title: t('wb.newTask', 'New task'),
      subtitle: `${t('wb.assigningTo', 'Assigning to')} ${agent.name} · ${td(agent.role)}`,
      width: 'lg',
      render: (close) => <NewTaskForm onClose={close} defaultAgent={agent.id} />,
    })

  const openMenu = () =>
    openModal({
      title: agent.name,
      subtitle: td(agent.role),
      size: 'sm',
      render: (close) => (
        <div className="p-2">
          {[
            { icon: IdCard, label: t('wb.viewProfile', 'View profile'), desc: t('wb.viewProfileDesc', 'Bio, skills, connectors & sessions'), onClick: () => { close(); openDetail() } },
            { icon: MessageSquare, label: t('wb.openChat', 'Open chat'), desc: t('wb.openChatDesc', 'Start a conversation'), to: `/app/chat/${agent.id}` },
            { icon: Plus, label: t('wb.assignTask', 'Assign task'), desc: t('wb.assignTaskDesc', 'Delegate work to this employee'), onClick: () => { close(); openAssign() } },
            !fired && {
              icon: Flame, label: t('wb.fireEmployee', 'Fire employee'), desc: t('wb.fireEmployeeDesc', 'Permanently remove & delete all data'), danger: true,
              onClick: () => { close(); fireFlow()() },
            },
          ].filter(Boolean).map((it) => {
            const Inner = (
              <span className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-zc-canvas">
                <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-lg', it.danger ? 'bg-zc-red-50 text-zc-red' : 'bg-zc-canvas-2 text-zc-text-2')}><it.icon size={16} /></span>
                <span className="min-w-0">
                  <span className={cn('block text-[13px] font-medium', it.danger ? 'text-zc-red' : 'text-zc-text')}>{it.label}</span>
                  <span className="block truncate text-[11.5px] text-zc-text-3">{it.desc}</span>
                </span>
              </span>
            )
            return it.to ? (
              <Link key={it.label} to={it.to} onClick={close} className="block">{Inner}</Link>
            ) : (
              <button key={it.label} onClick={it.onClick} className="block w-full">{Inner}</button>
            )
          })}
        </div>
      ),
    })

  return (
    <Card hover className="group flex flex-col overflow-hidden">
      {/* clickable body */}
      <button onClick={openDetail} className="flex flex-col gap-4 p-5 text-left">
        <div className="flex items-start gap-3.5">
          <AgentAvatar agent={agent} size={52} rounded="rounded-xl" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate text-[15px] font-semibold tracking-tight text-zc-text">{agent.name}</p>
              {agent.kind === 'orchestrator' && <Pill tone="red">{t('wb.lead', 'Lead')}</Pill>}
            </div>
            <p className="truncate text-[12.5px] text-zc-text-2">{td(agent.role)}</p>
            <div className="mt-1.5"><StatusPill status={effectiveStatus} /></div>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-zc-canvas/60 px-3 py-2.5">
          <Activity size={13} className="mt-0.5 shrink-0 text-zc-text-3" />
          <p className="text-[12px] leading-relaxed text-zc-text-2">{fired ? t('wb.firedCleared', 'Fired — workspace files & sessions cleared') : td(agent.currentWork)}</p>
        </div>
      </button>

      {/* today checklist — interactive, NOT inside the body button */}
      <div className="px-5 pb-1">
        <div className="mb-2 flex items-center justify-between">
          <Eyebrow>{t('wb.today', 'Today')} · {done}/{total}</Eyebrow>
          <ListChecks size={13} className="text-zc-text-3" />
        </div>
        <ProgressBar value={total ? (done / total) * 100 : 0} tone={done === total && total > 0 ? 'green' : 'red'} height={5} />
        <ul className="mt-2.5 space-y-1.5">
          {todos.length === 0 && <li className="text-[12px] text-zc-text-3">{t('wb.noTasksToday', 'No tasks scheduled today.')}</li>}
          {todos.map((t, i) => (
            <li key={i} className="flex items-center gap-2.5">
              <Checkbox checked={t.done} onChange={() => toggleTodo(i)} />
              <span className={cn('flex-1 truncate text-[12.5px]', t.done ? 'text-zc-text-3 line-through' : 'text-zc-text-2')}>{t.label}</span>
              <span className="font-mono text-[10.5px] text-zc-text-3">{t.when}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* recent deliverable chip */}
      {sampleFile && (
        <div className="px-5 pt-3">
          <button
            onClick={() => openDrawer({ title: t('wb.deliverable', 'Deliverable'), subtitle: td(sampleFile.name), width: 'md', render: () => <DeliverablePreviewBody file={sampleFile} agent={agent} />, footer: (close) => <DeliverableFooter file={sampleFile} close={close} /> })}
            className="flex w-full items-center gap-2.5 rounded-xl border border-zc-line bg-zc-paper px-3 py-2 text-left transition-colors hover:border-zc-line-strong hover:bg-zc-canvas"
          >
            {(() => { const I = FILE_ICON[sampleFile.type] || File; return <span className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-md', FILE_TONE[sampleFile.type])}><I size={13} /></span> })()}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-medium text-zc-text">{td(agent.sampleDeliverable || sampleFile.name)}</span>
              <span className="block text-[10.5px] text-zc-text-3">{t('wb.latestDeliverable', 'Latest deliverable')} · {sampleFile.date}</span>
            </span>
            <Eye size={14} className="shrink-0 text-zc-text-3" />
          </button>
        </div>
      )}

      <Divider className="mt-4" />

      {/* footer actions */}
      <div className="flex items-center gap-2 px-4 py-3">
        <Button variant="secondary" size="sm" as={Link} to={`/app/chat/${agent.id}`} icon={MessageSquare} className="flex-1">{t('wb.openChat', 'Open chat')}</Button>
        <Button variant="ghost" size="sm" icon={Plus} onClick={openAssign}>{t('wb.assign', 'Assign')}</Button>
        <IconButton icon={MoreHorizontal} onClick={openMenu} />
      </div>
    </Card>
  )
}

function DeliverableFooter({ file, close }) {
  const { t, td } = useLang()
  const { toast } = useOverlay()
  return (
    <div className="flex items-center justify-between gap-2">
      <Button variant="ghost" icon={Share2} onClick={() => toast({ title: t('wb.shareLinkCopied', 'Share link copied'), desc: td(file.name), tone: 'success' })}>{t('wb.share', 'Share')}</Button>
      <div className="flex gap-2">
        <Button variant="secondary" as={Link} to="/app/library" onClick={close}>{t('wb.openInLibrary', 'Open in Library')}</Button>
        <Button variant="red" icon={Download} onClick={() => { toast({ title: t('wb.downloadStarted', 'Download started'), desc: td(file.name), tone: 'success' }); close() }}>{t('wb.download', 'Download')}</Button>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ right column cards */

function TodaysTasks() {
  const { t, td } = useLang()
  const { openDrawer, toast, confirm } = useOverlay()
  const dayTasks = TASKS.filter((tk) => tk.day === 0).slice(0, 5)

  const openTask = (task) => {
    const agent = agentById(task.agent)
    const st = TASK_STATUSES[task.status] || TASK_STATUSES.scheduled
    openDrawer({
      title: td(task.title),
      subtitle: `${agent?.name} · ${td(task.schedule)}`,
      width: 'md',
      render: () => (
        <div className="space-y-5 p-6">
          <div className="flex items-center gap-3 rounded-xl border border-zc-line bg-zc-canvas/50 p-3.5">
            {agent && <AgentAvatar agent={agent} size={40} />}
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium text-zc-text">{agent?.name}</p>
              <p className="text-[12px] text-zc-text-2">{td(agent?.role)}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11.5px] font-medium" style={{ background: st.soft, color: st.text }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: st.dot }} />{st.label}
            </span>
          </div>

          {task.progress != null && (
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[12px]"><span className="text-zc-text-2">{t('wb.progress', 'Progress')}</span><span className="font-mono text-zc-text">{task.progress}%</span></div>
              <ProgressBar value={task.progress} tone="red" />
            </div>
          )}

          <div className="rounded-xl border border-zc-line px-4">
            <MetaRow icon={Clock} label={t('wb.scheduledTime', 'Scheduled time')} value={task.time} />
            <Divider />
            <MetaRow icon={CalendarClock} label={t('wb.cadence', 'Cadence')} value={td(task.schedule)} />
            <Divider />
            <MetaRow icon={Zap} label={t('wb.approval', 'Approval')} value={task.approval === 'auto' ? t('wb.autoRun', 'Auto-run') : t('wb.requiresApproval', 'Requires approval')} />
            {task.output && <><Divider /><MetaRow icon={FileText} label={t('wb.output', 'Output')} value={td(task.output)} /></>}
          </div>

          {task.status === 'waiting' && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="flex items-center gap-2 text-[13px] font-semibold text-amber-800"><AlertTriangle size={15} />{t('wb.waitingForApproval', 'Waiting for your approval')}</p>
              <p className="mt-1 text-[12.5px] text-amber-700/90">{td(task.output) || t('wb.holdingForReview', 'The agent has prepared work and is holding for your review.')}</p>
              <div className="mt-3 flex gap-2">
                <Button variant="red" size="sm" icon={CheckCircle2} onClick={() => toast({ title: t('wb.approved', 'Approved'), desc: td(task.title), tone: 'success' })}>{t('wb.approveAndShip', 'Approve & ship')}</Button>
                <Button variant="ghost" size="sm" onClick={() => toast({ title: t('wb.sentBack', 'Sent back'), desc: t('wb.returnedToAgent', 'Returned to agent'), tone: 'info' })}>{t('wb.requestChanges', 'Request changes')}</Button>
              </div>
            </div>
          )}
          {task.status === 'failed' && (
            <div className="rounded-xl border border-zc-red-100 bg-zc-red-50 p-4">
              <p className="flex items-center gap-2 text-[13px] font-semibold text-zc-red"><AlertTriangle size={15} />{t('wb.taskFailed', 'Task failed')}</p>
              <p className="mt-1 text-[12.5px] text-zc-red-700">{td(task.output)}</p>
            </div>
          )}
        </div>
      ),
      footer: (close) => (
        <div className="flex justify-between gap-2">
          <Button variant="ghost" as={Link} to={`/app/chat/${task.agent}`} icon={MessageSquare} onClick={close}>{t('wb.ask', 'Ask')} {agent?.name}</Button>
          {task.status === 'running' || task.status === 'scheduled' ? (
            <Button variant="secondary" icon={Pause} onClick={() => confirm({ title: t('wb.pauseTaskTitle', 'Pause task?'), body: td(task.title), confirmLabel: t('wb.pause', 'Pause'), onConfirm: () => toast({ title: t('wb.taskPaused', 'Task paused'), tone: 'info' }) })}>{t('wb.pause', 'Pause')}</Button>
          ) : (
            <Button variant="secondary" as={Link} to="/app/tasks" onClick={close}>{t('wb.openInTaskCenter', 'Open in Task Center')}</Button>
          )}
        </div>
      ),
    })
  }

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-[15px] font-semibold tracking-tight text-zc-text">{t('wb.todaysTasks', "Today's tasks")}</h3>
        <Link to="/app/tasks" className="inline-flex items-center gap-1 text-[12.5px] font-medium text-zc-red hover:text-zc-red-700">{t('wb.viewTaskCenter', 'View Task Center')}<ChevronRight size={14} /></Link>
      </div>
      <div className="-mx-2">
        {dayTasks.map((tk) => {
          const agent = agentById(tk.agent)
          return (
            <button key={tk.id} onClick={() => openTask(tk)} className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-zc-canvas">
              <StatTone status={tk.status} />
              <span className="w-10 shrink-0 font-mono text-[11px] text-zc-text-3">{tk.time}</span>
              <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-zc-text">{td(tk.title)}</span>
              {agent && <AgentAvatar agent={agent} size={22} rounded="rounded-md" />}
            </button>
          )
        })}
      </div>
    </Card>
  )
}

function ChartTip({ active, payload, label }) {
  const { t } = useLang()
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-zc-line bg-zc-paper px-3 py-2 shadow-card-lg">
      <p className="font-mono text-[10px] uppercase tracking-wide text-zc-text-3">{label}</p>
      <p className="text-[13px] font-semibold text-zc-text">{fmtHours(payload[0].value)} {t('wb.hrs', 'hrs')}</p>
    </div>
  )
}

function PlanUsage() {
  const { t } = useLang()
  const { openModal, toast } = useOverlay()
  const pct = (WORK.used / WORK.included) * 100
  const remaining = WORK.included - WORK.used
  const chartData = WORK.daily.map((v, i) => ({ day: `D${i + 1}`, v }))

  const openBreakdown = () =>
    openModal({
      title: t('wb.workHoursUsage', 'Work Hours usage'),
      subtitle: `${fmtHours(WORK.used)} ${t('wb.of', 'of')} ${fmtHours(WORK.included)} ${WORK.label} ${t('wb.used', 'used')} · ${t('wb.resets', 'resets')} ${WORK.resetDate}`,
      size: 'lg',
      render: () => (
        <div className="space-y-6 p-6">
          <div>
            <div className="mb-2 flex items-center justify-between text-[12.5px]">
              <span className="text-zc-text-2">{fmtHours(WORK.used)} {t('wb.of', 'of')} {fmtHours(WORK.included)} {WORK.label} {t('wb.used', 'used')}</span>
              <span className="text-zc-text-3">{fmtHours(remaining)} {t('wb.hrsLeftCycle', 'hrs left this cycle')}</span>
            </div>
            <ProgressBar value={pct} tone={pct > 85 ? 'red' : 'ink'} height={8} />
            <div className="mt-2 flex items-center gap-3 text-[11.5px] text-zc-text-3">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-zc-ink" />{t('wb.plan', 'Plan')} {fmtHours(WORK.included)} {t('wb.hrsPerMo', 'hrs/mo')} · {t('wb.resets', 'resets')} {WORK.resetDate}</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-zc-red" />{t('wb.extra', 'Extra')} {fmtHours(WORK.extra)} {t('wb.hrs', 'hrs')} · {t('wb.neverExpires', 'never expires')}</span>
            </div>
          </div>
          <div>
            <Eyebrow className="mb-3">{t('wb.byEmployee', 'By employee')}</Eyebrow>
            <div className="space-y-2.5">
              {WORK.byAgent.map((a) => {
                const agent = agentById(a.id)
                return (
                  <div key={a.id} className="flex items-center gap-3">
                    {agent && <AgentAvatar agent={agent} size={26} rounded="rounded-lg" />}
                    <span className="w-12 shrink-0 text-[12.5px] font-medium text-zc-text">{a.name}</span>
                    <div className="flex-1"><ProgressBar value={a.pct} tone="red" height={6} /></div>
                    <span className="w-24 shrink-0 text-right font-mono text-[11.5px] text-zc-text-2">{fmtHours(a.hours)} {t('wb.hrs', 'hrs')} · {a.pct}%</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      ),
      footer: (close) => (
        <div className="flex justify-between gap-2">
          <Button variant="ghost" onClick={() => { toast({ title: t('wb.usageAlertSet', 'Usage alert set'), desc: t('wb.usageAlertDesc', 'Notify at 90% of Work Hours'), tone: 'success' }); close() }}>{t('wb.setUsageAlert', 'Set usage alert')}</Button>
          <Button variant="red" as={Link} to="/app/billing" icon={CreditCard} onClick={close}>{t('wb.managePlan', 'Manage plan')}</Button>
        </div>
      ),
    })

  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[15px] font-semibold tracking-tight text-zc-text">{t('wb.planAndUsage', 'Plan & usage')}</h3>
        <Link to="/app/billing" className="inline-flex items-center gap-1 text-[12.5px] font-medium text-zc-red hover:text-zc-red-700">{t('wb.managePlan', 'Manage plan')}<ChevronRight size={14} /></Link>
      </div>

      <button onClick={openBreakdown} className="block w-full text-left">
        <div className="mb-1.5 flex items-baseline justify-between">
          <span className="text-[13px] text-zc-text-2"><span className="font-semibold text-zc-text">{fmtHours(WORK.used)}</span> / {fmtHours(WORK.included)} {WORK.label}</span>
          <span className="font-mono text-[11px] text-zc-text-3">{Math.round(pct)}%</span>
        </div>
        <ProgressBar value={pct} tone={pct > 85 ? 'red' : 'ink'} height={7} />
        <p className="mt-1.5 text-[11.5px] text-zc-text-3">{t('wb.resetsCap', 'Resets')} {WORK.resetDate} · {t('wb.clickForBreakdown', 'click for breakdown')}</p>
      </button>

      <div className="mt-4 h-32">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 6, right: 4, left: -28, bottom: 0 }}>
            <defs>
              <linearGradient id="wbHours" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D53A49" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#D53A49" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#E7E6E2" vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#8B897F' }} axisLine={false} tickLine={false} interval={2} />
            <YAxis tick={{ fontSize: 9, fill: '#8B897F' }} axisLine={false} tickLine={false} width={28} />
            <Tooltip content={<ChartTip />} cursor={{ stroke: '#D8D7D1' }} />
            <Area type="monotone" dataKey="v" stroke="#D53A49" strokeWidth={2} fill="url(#wbHours)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-1 text-center font-mono text-[10px] uppercase tracking-wide text-zc-text-3">{t('wb.dailyConsumption', 'Daily consumption · last 14 days')}</p>
    </Card>
  )
}

function RecentDeliverables() {
  const { t, td } = useLang()
  const { openDrawer } = useOverlay()
  const generated = FILES.filter((f) => f.source === 'Generated').slice(0, 4)
  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[15px] font-semibold tracking-tight text-zc-text">{t('wb.recentDeliverables', 'Recent deliverables')}</h3>
        <Link to="/app/library" className="inline-flex items-center gap-1 text-[12.5px] font-medium text-zc-red hover:text-zc-red-700">{t('wb.openLibrary', 'Open Library')}<ChevronRight size={14} /></Link>
      </div>
      <div className="-mx-2">
        {generated.map((f) => {
          const Icon = FILE_ICON[f.type] || File
          const agent = agentById(f.agent)
          return (
            <button
              key={f.id}
              onClick={() => openDrawer({ title: t('wb.deliverable', 'Deliverable'), subtitle: td(f.name), width: 'md', render: () => <DeliverablePreviewBody file={f} agent={agent} />, footer: (close) => <DeliverableFooter file={f} close={close} /> })}
              className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-zc-canvas"
            >
              <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-lg', FILE_TONE[f.type])}><Icon size={16} /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-medium text-zc-text">{td(f.name)}</p>
                <p className="text-[11px] text-zc-text-3">{agent ? agent.name : t('wb.you', 'You')} · {f.size} · {f.date}</p>
              </div>
              <ArrowUpRight size={15} className="shrink-0 text-zc-text-3" />
            </button>
          )
        })}
      </div>
    </Card>
  )
}

/* ------------------------------------------------------------------ page */

export default function WorkbenchPage() {
  const { t, td } = useLang()
  const { openDrawer, openModal, toast } = useOverlay()
  const [teamFilter, setTeamFilter] = useState('all')

  const GREETING_KEYED = GREETING === 'Good morning'
    ? t('wb.greetingMorning', 'Good morning')
    : GREETING === 'Good afternoon'
      ? t('wb.greetingAfternoon', 'Good afternoon')
      : t('wb.greetingEvening', 'Good evening')

  const activeCount = ALL_AGENTS.filter((a) => a.status === 'working' || a.status === 'idle').length
  const tasksToday = TASKS.filter((t) => t.day === 0).length
  const waitingCount = TASKS.filter((t) => t.status === 'waiting').length
  const team = [ATLAS, ...AGENTS]
  const shown = team.filter((a) => {
    if (teamFilter === 'all') return true
    if (teamFilter === 'working') return a.status === 'working'
    if (teamFilter === 'waiting') return a.status === 'waiting'
    if (teamFilter === 'idle') return a.status === 'idle'
    return true
  })

  // Daily-brief items derived from THIS workspace's own tasks/files/agents — industry-correct everywhere.
  const agentName = (id) => agentById(id)?.name || t('wb.aSpecialist', 'A specialist')
  const briefWaiting = TASKS.find((tk) => tk.status === 'waiting')
  const briefFailed = TASKS.find((tk) => tk.status === 'failed')
  const briefRunning = TASKS.find((tk) => tk.status === 'running')
  const briefShipped = FILES.find((f) => f.source === 'Generated')
  const briefItems = [
    briefWaiting && { icon: AlertTriangle, tone: 'text-amber-600 bg-amber-50', t: `${agentName(briefWaiting.agent)}: ${td(briefWaiting.output) || td(briefWaiting.title)}`, d: t('wb.briefWaitingApproval', 'Waiting for your approval before it ships.'), to: '/app/tasks' },
    briefFailed && { icon: AlertTriangle, tone: 'text-zc-red bg-zc-red-50', t: td(briefFailed.output) || `${agentName(briefFailed.agent)} ${t('wb.briefHitError', 'hit an error')}`, d: `${agentName(briefFailed.agent)} ${t('wb.briefCouldntFinish', "couldn't finish")} “${td(briefFailed.title)}”. ${t('wb.briefReconnectRetry', 'Reconnect or retry.')}`, to: '/app/settings' },
    briefRunning && { icon: Sparkles, tone: 'text-sky-600 bg-sky-50', t: `${agentName(briefRunning.agent)} ${t('wb.briefIsOnIt', 'is on it')}`, d: td(agentById(briefRunning.agent)?.currentWork) || td(briefRunning.title), to: `/app/chat/${briefRunning.agent}` },
    briefShipped && { icon: CheckCircle2, tone: 'text-emerald-600 bg-emerald-50', t: `${agentName(briefShipped.agent)} ${t('wb.briefShipped', 'shipped')} ${td(briefShipped.name).replace(/\.[^.]+$/, '')}`, d: t('wb.briefReadyInLibrary', 'Ready in your Library.'), to: '/app/library' },
  ].filter(Boolean)

  const openNewTask = () =>
    openDrawer({ title: t('wb.newTask', 'New task'), subtitle: t('wb.delegateWork', 'Delegate work to your digital team'), width: 'lg', render: (close) => <NewTaskForm onClose={close} defaultAgent="atlas" /> })

  const openBriefing = () =>
    openModal({
      title: t('wb.dailyOpsBrief', 'Daily operations brief'),
      subtitle: `${DATE_LABEL} · ${t('wb.preparedBy', 'prepared by')} ${ATLAS.name}`,
      size: 'lg',
      render: () => (
        <div className="space-y-5 p-6">
          <div className="flex items-center gap-3 rounded-xl bg-zc-ink p-4 ring-1 ring-zc-line">
            <AgentAvatar agent={ATLAS} size={42} />
            <div>
              <p className="text-[13.5px] font-semibold text-white">{t('wb.businessStands', "Here's where your business stands this morning.")}</p>
              <p className="text-[12px] text-white/55">{activeCount} {t('wb.employeesActive', 'employees active')} · {waitingCount} {t('wb.itemWaiting', 'item waiting on you')}</p>
            </div>
          </div>
          {briefItems.map((r) => (
            <Link key={r.t} to={r.to} className="flex items-start gap-3 rounded-xl border border-zc-line p-3.5 transition-colors hover:bg-zc-canvas">
              <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-lg', r.tone)}><r.icon size={16} /></span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-zc-text">{r.t}</p>
                <p className="mt-0.5 text-[12px] text-zc-text-2">{r.d}</p>
              </div>
              <ArrowRight size={15} className="mt-0.5 shrink-0 text-zc-text-3" />
            </Link>
          ))}
        </div>
      ),
      footer: (close) => (
        <div className="flex justify-between gap-2">
          <Button variant="ghost" onClick={() => { toast({ title: t('wb.briefSentSlack', 'Brief sent to Slack'), tone: 'success' }); close() }}>{t('wb.sendToSlack', 'Send to Slack')}</Button>
          <Button variant="red" as={Link} to="/app/chat/atlas" icon={MessageSquare} onClick={close}>{t('wb.askAtlas', 'Ask Atlas')}</Button>
        </div>
      ),
    })

  const KPI_DEFS = [
    { label: t('wb.kpiActiveEmployees', 'Active employees'), value: String(activeCount), delta: `${t('wb.of', 'of')} ${ALL_AGENTS.length}`, key: 'active' },
    { label: t('wb.kpiTasksToday', 'Tasks today'), value: String(tasksToday), key: 'tasks' },
    { label: t('wb.kpiWaitingApprovals', 'Waiting approvals'), value: String(waitingCount), delta: waitingCount > 0 ? t('wb.kpiAction', 'action') : undefined, deltaTone: 'down', key: 'waiting' },
    { label: t('wb.kpiWorkHoursUsed', 'Work Hours used'), value: `${fmtHours(WORK.used)} / ${fmtHours(WORK.included)}`, key: 'hours' },
  ]

  const onKpi = (key) => {
    if (key === 'tasks' || key === 'waiting') return // navigation handled via Link wrapper below
    if (key === 'active') {
      openModal({
        title: t('wb.activeDigitalEmployees', 'Active digital employees'), subtitle: `${activeCount} ${t('wb.of', 'of')} ${ALL_AGENTS.length} ${t('wb.online', 'online')}`, size: 'md',
        render: (close) => (
          <div className="space-y-1.5 p-4">
            {ALL_AGENTS.map((a) => (
              <Link key={a.id} to={`/app/chat/${a.id}`} onClick={close} className="flex items-center gap-3 rounded-xl border border-zc-line p-2.5 transition-colors hover:bg-zc-canvas">
                <AgentAvatar agent={a} size={34} />
                <div className="min-w-0 flex-1"><p className="truncate text-[13px] font-medium text-zc-text">{a.name}</p><p className="truncate text-[11.5px] text-zc-text-2">{td(a.currentWork)}</p></div>
                <StatusPill status={a.status} />
              </Link>
            ))}
          </div>
        ),
      })
    } else if (key === 'hours') {
      toast({ title: `${fmtHours(WORK.used)} ${t('wb.of', 'of')} ${fmtHours(WORK.included)} ${WORK.label} ${t('wb.used', 'used')}`, desc: `${t('wb.resetsCap', 'Resets')} ${WORK.resetDate} · ${fmtHours(WORK.extra)} ${t('wb.extraHrsNeverExpire', 'extra hrs never expire')}`, tone: 'info' })
    }
  }

  return (
    <div className="mx-auto max-w-wide px-6 py-7 sm:px-8">
      {/* header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow className="mb-2">{DATE_LABEL}</Eyebrow>
          <h1 className="text-[28px] font-semibold tracking-tight text-zc-text">{GREETING_KEYED}, Dana. {t('wb.greetingYour', 'Your')} <Emph>{t('wb.greetingTeam', 'team')}</Emph> {t('wb.greetingIsOnIt', 'is on it.')}</h1>
          <p className="mt-1.5 text-[14px] text-zc-text-2">{activeCount} {t('wb.digitalEmployeesActive', 'digital employees active')}{waitingCount > 0 ? ` · ${waitingCount} ${t('wb.itemWaiting', 'item waiting on you')}` : ''}.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={Sparkles} onClick={openBriefing}>{t('wb.dailyBrief', 'Daily brief')}</Button>
          <Button variant="red" icon={Plus} onClick={openNewTask}>{t('wb.newTask', 'New task')}</Button>
        </div>
      </div>

      {/* KPI row */}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {KPI_DEFS.map((k) => {
          const inner = (
            <Card hover className="cursor-pointer p-4">
              <div className="flex items-start justify-between">
                <KPI label={k.label} value={k.value} delta={k.delta} deltaTone={k.deltaTone || 'up'} />
                <ArrowUpRight size={15} className="text-zc-text-3" />
              </div>
            </Card>
          )
          if (k.key === 'tasks') return <Link key={k.key} to="/app/tasks">{inner}</Link>
          if (k.key === 'waiting') return <Link key={k.key} to="/app/tasks">{inner}</Link>
          return <button key={k.key} onClick={() => onKpi(k.key)} className="text-left">{inner}</button>
        })}
      </div>

      {/* main layout */}
      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* LEFT — team */}
        <section className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Users size={17} className="text-zc-text-2" />
              <h2 className="text-[18px] font-semibold tracking-tight text-zc-text">{t('wb.yourTeam', 'Your team')}</h2>
              <Pill tone="neutral">{team.length}</Pill>
            </div>
            <Segmented
              size="sm"
              value={teamFilter}
              onChange={setTeamFilter}
              options={[
                { value: 'all', label: t('wb.filterAll', 'All') },
                { value: 'working', label: t('wb.filterWorking', 'Working') },
                { value: 'waiting', label: t('wb.filterWaiting', 'Waiting') },
                { value: 'idle', label: t('wb.filterIdle', 'Idle') },
              ]}
            />
          </div>

          {shown.length === 0 ? (
            <Card><EmptyState icon={Users} title={t('wb.emptyTitle', 'No employees in this view')} body={t('wb.emptyBody', 'Switch filters to see the rest of your team.')} action={<Button variant="secondary" onClick={() => setTeamFilter('all')}>{t('wb.showAll', 'Show all')}</Button>} /></Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {shown.map((a) => <EmployeeCard key={a.id} agent={a} />)}
            </div>
          )}

          {/* hire more CTA */}
          <Link to="/app/market" className="mt-4 block">
            <Card hover className="flex items-center gap-4 p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-zc-canvas-2 text-zc-text-2"><Plus size={18} /></span>
              <div className="flex-1">
                <p className="text-[14px] font-semibold tracking-tight text-zc-text">{t('wb.hireAnotherSpecialist', 'Hire another specialist')}</p>
                <p className="text-[12.5px] text-zc-text-2">{t('wb.browseTalentMarket', 'Browse the Talent Market — pricing, inventory, compliance & more.')}</p>
              </div>
              <ArrowRight size={16} className="text-zc-text-3" />
            </Card>
          </Link>
        </section>

        {/* RIGHT — stack */}
        <aside className="space-y-6">
          <TodaysTasks />
          <PlanUsage />
          <RecentDeliverables />
        </aside>
      </div>
    </div>
  )
}
