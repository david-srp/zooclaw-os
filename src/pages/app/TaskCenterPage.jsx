import { useMemo, useState } from 'react'
import {
  Plus, ChevronLeft, ChevronRight, Calendar as CalIcon, Clock, Repeat, Zap,
  Play, Pause, RotateCcw, X as XIcon, Pencil, Check, ThumbsDown, ShieldCheck,
  FileText, Database, Plug, Activity, ListChecks, Download, Eye, AlertTriangle,
  Filter, Sparkles, ArrowUpRight,
} from 'lucide-react'
import {
  Button, IconButton, Card, Divider, Eyebrow, Emph, Pill, Tag, StatusPill,
  AgentAvatar, Select, Segmented, ProgressBar, EmptyState, cn,
} from '../../components/ui.jsx'
import { useOverlay } from '../../components/overlay.jsx'
import { useLang } from '../../lib/i18n.jsx'
import NewTaskForm from '../../components/NewTaskForm.jsx'
import { ALL_AGENTS, agentById } from '../../lib/agents.js'
import {
  TASKS, TASK_STATUSES, SAMPLE_TASK_LOG, CONNECTORS, MCP_SOURCES, FILES,
} from '../../lib/data.js'

/* ------------------------------------------------------------------ constants */
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const WEEKDAYS_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const DATE_NUM = [26, 27, 28, 29, 30, 31, 1] // cosmetic week of May 26 – Jun 1
const STATUS_OPTIONS = Object.keys(TASK_STATUSES) // scheduled,running,waiting,completed,failed

const statusMeta = (s) => TASK_STATUSES[s] || TASK_STATUSES.scheduled
const sortByTime = (a, b) => a.time.localeCompare(b.time)

/* ------------------------------------------------------------------ tiny bits */
function StatusChipDot({ status }) {
  const m = statusMeta(status)
  return <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: m.dot }} />
}

function MetaRow({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-zc-canvas-2 text-zc-text-3">
        <Icon size={14} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="zc-eyebrow mb-0.5">{label}</div>
        <div className="text-[13px] text-zc-text">{children}</div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ calendar chip */
function TaskChip({ task, onClick }) {
  const { td } = useLang()
  const m = statusMeta(task.status)
  const agent = agentById(task.agent)
  return (
    <button
      onClick={onClick}
      title={td(task.title)}
      className="group flex w-full items-center gap-1.5 rounded-md border px-1.5 py-1 text-left transition-colors hover:shadow-sm"
      style={{ background: m.soft, borderColor: m.dot + '33' }}
    >
      {agent && <AgentAvatar agent={agent} size={16} rounded="rounded" />}
      <span className="shrink-0 font-mono text-[10px] font-semibold" style={{ color: m.text }}>{task.time}</span>
      <span className="truncate text-[11.5px] font-medium" style={{ color: m.text }}>{td(task.title)}</span>
    </button>
  )
}

/* ------------------------------------------------------------------ queue row */
function QueueRow({ task, onClick }) {
  const { td } = useLang()
  const agent = agentById(task.agent)
  return (
    <button
      onClick={onClick}
      className="group flex w-full items-center gap-3 rounded-xl border border-transparent px-2.5 py-2.5 text-left transition-colors hover:border-zc-line hover:bg-zc-canvas/60"
    >
      <StatusChipDot status={task.status} />
      <span className="w-10 shrink-0 font-mono text-[11px] font-semibold text-zc-text-2">{task.time}</span>
      <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-zc-text">{td(task.title)}</span>
      {agent && <AgentAvatar agent={agent} size={22} rounded="rounded-md" />}
      <StatusPill status={task.status} />
    </button>
  )
}

/* ------------------------------------------------------------------ legend */
function StatusLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      {STATUS_OPTIONS.map((s) => (
        <span key={s} className="inline-flex items-center gap-1.5 text-[11.5px] text-zc-text-2">
          <StatusChipDot status={s} />
          {statusMeta(s).label}
        </span>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ page */
export default function TaskCenterPage() {
  const { openDrawer, confirm, toast } = useOverlay()
  const { t, td } = useLang()

  const [view, setView] = useState('week') // day | week | month
  const [statusFilter, setStatusFilter] = useState('all')
  const [agentFilter, setAgentFilter] = useState('all')
  const [weekOffset, setWeekOffset] = useState(0) // cosmetic

  /* ----- filtering ----- */
  const filtered = useMemo(
    () =>
      TASKS.filter(
        (t) =>
          (statusFilter === 'all' || t.status === statusFilter) &&
          (agentFilter === 'all' || t.agent === agentFilter),
      ),
    [statusFilter, agentFilter],
  )

  const byDay = useMemo(() => {
    const m = Array.from({ length: 7 }, () => [])
    filtered.forEach((t) => m[t.day]?.push(t))
    m.forEach((d) => d.sort(sortByTime))
    return m
  }, [filtered])

  const todayQueue = useMemo(() => byDay[0], [byDay])
  const hasFilter = statusFilter !== 'all' || agentFilter !== 'all'

  const counts = useMemo(() => {
    const c = { running: 0, waiting: 0, scheduled: 0, completed: 0, failed: 0 }
    TASKS.forEach((t) => { c[t.status] = (c[t.status] || 0) + 1 })
    return c
  }, [])

  /* ----- week range label (cosmetic) ----- */
  const rangeLabel = useMemo(() => {
    if (weekOffset === 0) return 'May 26 – Jun 1, 2026'
    const sign = weekOffset > 0 ? '+' : '−'
    return `${t('task.weekLabel', 'Week')} ${sign}${Math.abs(weekOffset)} · 2026`
  }, [weekOffset, t])

  /* ----- actions ----- */
  const openNewTask = (defaultAgent = 'atlas') =>
    openDrawer({
      title: t('task.newTask', 'New task'),
      subtitle: t('task.newTaskSubtitle', 'Assign work to a digital employee'),
      width: 'lg',
      render: (close) => <NewTaskForm onClose={close} defaultAgent={defaultAgent} />,
    })

  const openDetail = (task) => openDrawer({
    title: td(task.title),
    subtitle: `${t('task.taskPrefix', 'Task')} ${task.id.toUpperCase()} · ${task.schedule}`,
    width: 'lg',
    render: (close) => (
      <TaskDetail
        task={task}
        close={close}
        toast={toast}
        confirm={confirm}
        openNewTask={openNewTask}
        openLog={openLogDrawer}
        openOutput={openOutputDrawer}
      />
    ),
  })

  const openLogDrawer = (task) => openDrawer({
    title: t('task.executionLog', 'Execution log'),
    subtitle: td(task.title),
    width: 'md',
    render: () => <FullLog task={task} />,
  })

  const openOutputDrawer = (task) => openDrawer({
    title: t('task.outputPreview', 'Output preview'),
    subtitle: task.output ? td(task.output) : t('task.generatedArtifact', 'Generated artifact'),
    width: 'lg',
    render: (close) => <OutputPreview task={task} close={close} toast={toast} />,
    footer: (close) => (
      <div className="flex items-center justify-between">
        <span className="text-[12px] text-zc-text-3">{t('task.generatedBy', 'Generated by')} {agentById(task.agent)?.name}</span>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={close}>{t('task.close', 'Close')}</Button>
          <Button variant="red" size="sm" icon={Download} onClick={() => { toast({ title: t('task.downloadStarted', 'Download started'), desc: td(task.output), tone: 'success' }); close() }}>
            {t('task.download', 'Download')}
          </Button>
        </div>
      </div>
    ),
  })

  /* ----- KPI strip ----- */
  const kpis = [
    { label: t('task.kpiRunning', 'Running now'), value: counts.running, status: 'running' },
    { label: t('task.kpiWaiting', 'Waiting approval'), value: counts.waiting, status: 'waiting' },
    { label: t('task.kpiScheduled', 'Scheduled'), value: counts.scheduled, status: 'scheduled' },
    { label: t('task.kpiFailed', 'Failed'), value: counts.failed, status: 'failed' },
  ]

  return (
    <div className="mx-auto max-w-wide px-6 py-7 sm:px-8">
      {/* ---------------- title (row 1) ---------------- */}
      <div>
        <Eyebrow className="mb-1">{t('task.eyebrow', 'Workspace · Orchestration')}</Eyebrow>
        <h1 className="text-[26px] font-semibold tracking-tight text-zc-text">{t('task.title', 'Task Center')}</h1>
      </div>

      {/* ---------------- control bar (row 2) ---------------- */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            value={view}
            onChange={setView}
            options={[{ value: 'day', label: t('task.viewDay', 'Day') }, { value: 'week', label: t('task.viewWeek', 'Week') }, { value: 'month', label: t('task.viewMonth', 'Month') }]}
          />
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-[8.25rem]">
            <option value="all">{t('task.allStatuses', 'All statuses')}</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{statusMeta(s).label}</option>
            ))}
          </Select>
          <Select value={agentFilter} onChange={(e) => setAgentFilter(e.target.value)} className="w-[8.25rem]">
            <option value="all">{t('task.allAgents', 'All agents')}</option>
            {ALL_AGENTS.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </Select>
        </div>
        <Button variant="red" icon={Plus} onClick={() => openNewTask()}>{t('task.newTask', 'New task')}</Button>
      </div>

      {/* ---------------- KPI strip ---------------- */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {kpis.map((k) => {
          const active = statusFilter === k.status
          return (
            <button
              key={k.label}
              onClick={() => setStatusFilter(active ? 'all' : k.status)}
              className={cn(
                'rounded-2xl border bg-zc-paper px-4 py-3.5 text-left shadow-card transition-all hover:shadow-card-lg',
                active ? 'border-zc-red/40 ring-1 ring-zc-red/20' : 'border-zc-line',
              )}
            >
              <div className="mb-1.5 flex items-center gap-1.5">
                <StatusChipDot status={k.status} />
                <span className="zc-eyebrow">{k.label}</span>
              </div>
              <span className="text-[24px] font-semibold tracking-tight text-zc-text">{k.value}</span>
            </button>
          )
        })}
      </div>

      {/* ---------------- main 2-col ---------------- */}
      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* ===== calendar ===== */}
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-zc-line px-5 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <IconButton icon={ChevronLeft} onClick={() => setWeekOffset((w) => w - 1)} />
                <span className="min-w-[10.5rem] text-center text-[13px] font-medium text-zc-text-2">{rangeLabel}</span>
                <IconButton icon={ChevronRight} onClick={() => setWeekOffset((w) => w + 1)} />
                {weekOffset !== 0 && (
                  <button onClick={() => setWeekOffset(0)} className="ml-1 text-[12px] font-medium text-zc-red hover:underline">
                    {t('task.today', 'Today')}
                  </button>
                )}
              </div>
              <Divider vertical className="h-6" />
              <div className="flex items-center gap-2">
                <CalIcon size={15} className="text-zc-text-3" />
                <span className="text-[13.5px] font-semibold tracking-tight text-zc-text">
                  {view === 'day' ? t('task.dayMonday', 'Day — Monday') : view === 'week' ? t('task.weekSchedule', 'Week schedule') : t('task.monthJune', 'Month — June 2026')}
                </span>
                {hasFilter && (
                  <Pill tone="red" className="ml-1">
                    <Filter size={11} /> {t('task.filtered', 'Filtered')}
                  </Pill>
                )}
              </div>
            </div>
            <StatusLegend />
          </div>

          {view === 'week' && <WeekView byDay={byDay} onChip={openDetail} hasFilter={hasFilter} onClearFilter={() => { setStatusFilter('all'); setAgentFilter('all') }} />}
          {view === 'day' && <DayView tasks={byDay[0]} onClick={openDetail} onNew={() => openNewTask()} />}
          {view === 'month' && <MonthView byDay={byDay} onPickDay={(d) => { setView(d === null ? 'week' : 'day') }} onChip={openDetail} />}
        </Card>

        {/* ===== right rail: today's queue ===== */}
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-zc-line px-5 py-3.5">
              <div className="flex items-center gap-2">
                <ListChecks size={15} className="text-zc-text-3" />
                <span className="text-[13.5px] font-semibold tracking-tight text-zc-text">{t('task.todaysQueue', "Today's queue")}</span>
              </div>
              <Pill tone="neutral">{todayQueue.length}</Pill>
            </div>
            <div className="px-2.5 py-2">
              {todayQueue.length === 0 ? (
                <EmptyState
                  icon={CalIcon}
                  title={t('task.queueEmptyTitle', 'Nothing matches')}
                  body={t('task.queueEmptyBody', 'No tasks today for the current filters.')}
                  action={<Button size="sm" variant="secondary" onClick={() => { setStatusFilter('all'); setAgentFilter('all') }}>{t('task.clearFilters', 'Clear filters')}</Button>}
                />
              ) : (
                <div className="space-y-0.5">
                  {todayQueue.map((t) => (
                    <QueueRow key={t.id} task={t} onClick={() => openDetail(t)} />
                  ))}
                </div>
              )}
            </div>
            <div className="border-t border-zc-line bg-zc-canvas/50 px-5 py-3">
              <Button variant="secondary" size="sm" icon={Plus} className="w-full" onClick={() => openNewTask()}>
                {t('task.scheduleATask', 'Schedule a task')}
              </Button>
            </div>
          </Card>

          {/* attention card */}
          <AttentionCard
            tasks={TASKS}
            onOpen={openDetail}
            onApproveAll={() =>
              confirm({
                title: t('task.approveAllTitle', 'Approve all pending?'),
                body: `${TASKS.filter((tk) => tk.status === 'waiting').length} ${t('task.approveAllBody', 'task(s) are waiting for your confirmation. They will be shipped immediately.')}`,
                confirmLabel: t('task.approveAll', 'Approve all'),
                onConfirm: () => toast({ title: t('task.allApprovalsCleared', 'All approvals cleared'), desc: t('task.pendingShipped', 'Pending deliverables shipped'), tone: 'success' }),
              })
            }
          />

          {/* editorial decal */}
          <DecalCard onOpenNew={() => openNewTask()} />
        </div>
      </div>
    </div>
  )
}

/* ================================================================== WEEK VIEW */
function WeekView({ byDay, onChip, hasFilter, onClearFilter }) {
  const { t } = useLang()
  const total = byDay.reduce((n, d) => n + d.length, 0)
  if (total === 0) {
    return (
      <EmptyState
        className="py-20"
        icon={Filter}
        title={t('task.weekEmptyTitle', 'No tasks match these filters')}
        body={t('task.weekEmptyBody', 'Try a different status or agent, or clear the filters to see the full week.')}
        action={hasFilter ? <Button size="sm" variant="secondary" onClick={onClearFilter}>{t('task.clearFilters', 'Clear filters')}</Button> : null}
      />
    )
  }
  return (
    <div className="grid grid-cols-7 divide-x divide-zc-line">
      {WEEKDAYS.map((wd, i) => {
        const isToday = i === 0
        return (
          <div key={wd} className="min-h-[420px]">
            <div className={cn('flex items-baseline justify-between border-b border-zc-line px-2.5 py-2', isToday && 'bg-zc-red-50/40')}>
              <div className="flex items-baseline gap-1.5">
                <span className={cn('text-[12px] font-semibold tracking-tight', isToday ? 'text-zc-red' : 'text-zc-text-2')}>{wd}</span>
                <span className="font-mono text-[10px] text-zc-text-3">{DATE_NUM[i]}</span>
              </div>
              {byDay[i].length > 0 && <span className="text-[10px] font-semibold text-zc-text-3">{byDay[i].length}</span>}
            </div>
            <div className="space-y-1 p-1.5">
              {byDay[i].map((t) => (
                <TaskChip key={t.id} task={t} onClick={() => onChip(t)} />
              ))}
              {byDay[i].length === 0 && <div className="px-1 py-3 text-center text-[10.5px] text-zc-text-3">—</div>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ================================================================== DAY VIEW */
function DayView({ tasks, onClick, onNew }) {
  const { t, td } = useLang()
  const slotLabels = {
    Morning: t('task.slotMorning', 'Morning'),
    Afternoon: t('task.slotAfternoon', 'Afternoon'),
    Evening: t('task.slotEvening', 'Evening'),
  }
  // group into morning / afternoon by time
  const groups = useMemo(() => {
    const g = { Morning: [], Afternoon: [], Evening: [] }
    tasks.forEach((t) => {
      const h = parseInt(t.time.slice(0, 2), 10)
      if (h < 12) g.Morning.push(t)
      else if (h < 17) g.Afternoon.push(t)
      else g.Evening.push(t)
    })
    return g
  }, [tasks])

  if (tasks.length === 0) {
    return (
      <EmptyState
        className="py-20"
        icon={CalIcon}
        title={t('task.dayEmptyTitle', 'A clear Monday')}
        body={t('task.dayEmptyBody', 'No tasks scheduled for this day under the current filters.')}
        action={<Button size="sm" variant="red" icon={Plus} onClick={onNew}>{t('task.newTask', 'New task')}</Button>}
      />
    )
  }
  return (
    <div className="divide-y divide-zc-line">
      {Object.entries(groups).map(([slot, list]) =>
        list.length === 0 ? null : (
          <div key={slot} className="px-5 py-4">
            <div className="mb-2.5 flex items-center gap-2">
              <Eyebrow>{slotLabels[slot] || slot}</Eyebrow>
              <span className="text-[11px] text-zc-text-3">· {list.length} {list.length > 1 ? t('task.tasksPlural', 'tasks') : t('task.taskSingular', 'task')}</span>
            </div>
            <div className="space-y-1.5">
              {list.map((t) => {
                const agent = agentById(t.agent)
                const m = statusMeta(t.status)
                return (
                  <button
                    key={t.id}
                    onClick={() => onClick(t)}
                    className="group flex w-full items-center gap-3 rounded-xl border border-zc-line bg-zc-paper px-3 py-2.5 text-left transition-all hover:shadow-card"
                  >
                    <div className="flex w-14 shrink-0 flex-col items-center">
                      <span className="font-mono text-[12px] font-semibold text-zc-text">{t.time}</span>
                      {t.recurring && <Repeat size={10} className="mt-0.5 text-zc-text-3" />}
                    </div>
                    <div className="w-1 self-stretch rounded-full" style={{ background: m.dot }} />
                    {agent && <AgentAvatar agent={agent} size={30} />}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-medium text-zc-text">{td(t.title)}</p>
                      <p className="text-[11.5px] text-zc-text-3">{agent?.name} · {t.schedule}</p>
                    </div>
                    {t.status === 'running' && typeof t.progress === 'number' && (
                      <div className="hidden w-20 sm:block"><ProgressBar value={t.progress} tone="red" height={4} /></div>
                    )}
                    <StatusPill status={t.status} />
                  </button>
                )
              })}
            </div>
          </div>
        ),
      )}
    </div>
  )
}

/* ================================================================== MONTH VIEW */
function MonthView({ byDay, onPickDay, onChip }) {
  const { t, td } = useLang()
  // simple June 2026 grid: Jun 1 = Monday (col 0). 30 days.
  const cells = []
  for (let d = 1; d <= 30; d++) {
    const weekday = (d - 1) % 7 // 0=Mon..6=Sun  (since Jun 1 is Monday)
    const dayTasks = byDay[weekday] || []
    cells.push({ date: d, weekday, count: dayTasks.length, sample: dayTasks })
  }
  return (
    <div className="p-4">
      <div className="mb-2 grid grid-cols-7 gap-1.5">
        {WEEKDAYS.map((wd) => (
          <div key={wd} className="px-1 text-center text-[10.5px] font-semibold uppercase tracking-wide text-zc-text-3">{wd}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((c) => {
          const isToday = c.date === 1
          return (
            <button
              key={c.date}
              onClick={() => (c.count > 0 ? onChip(c.sample[0]) : onPickDay(c.weekday))}
              className={cn(
                'flex min-h-[78px] flex-col rounded-xl border bg-zc-paper p-2 text-left transition-all hover:shadow-card',
                isToday ? 'border-zc-red/40 ring-1 ring-zc-red/15' : 'border-zc-line',
              )}
            >
              <div className="flex items-center justify-between">
                <span className={cn('text-[12px] font-semibold', isToday ? 'text-zc-red' : 'text-zc-text-2')}>{c.date}</span>
                {c.count > 0 && (
                  <span className="rounded-full bg-zc-canvas-2 px-1.5 text-[10px] font-bold text-zc-text-2">{c.count}</span>
                )}
              </div>
              <div className="mt-1.5 flex flex-1 flex-wrap content-start gap-1">
                {c.sample.slice(0, 4).map((t) => (
                  <span key={t.id} className="h-1.5 w-1.5 rounded-full" style={{ background: statusMeta(t.status).dot }} title={td(t.title)} />
                ))}
                {c.count > 4 && <span className="text-[9px] font-semibold text-zc-text-3">+{c.count - 4}</span>}
              </div>
            </button>
          )
        })}
      </div>
      <p className="mt-3 text-center text-[11px] text-zc-text-3">{t('task.monthHint', 'Tap a day to inspect its tasks · dots reflect status')}</p>
    </div>
  )
}

/* ================================================================== ATTENTION CARD */
function AttentionCard({ tasks, onOpen, onApproveAll }) {
  const { t, td } = useLang()
  const waiting = tasks.filter((tk) => tk.status === 'waiting')
  const failed = tasks.filter((tk) => tk.status === 'failed')
  const needs = [...waiting, ...failed]
  if (needs.length === 0) return null
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-zc-line px-5 py-3.5">
        <div className="flex items-center gap-2">
          <AlertTriangle size={15} className="text-amber-500" />
          <span className="text-[13.5px] font-semibold tracking-tight text-zc-text">{t('task.needsAttention', 'Needs attention')}</span>
        </div>
        {waiting.length > 0 && (
          <button onClick={onApproveAll} className="text-[12px] font-semibold text-zc-red hover:underline">
            {t('task.approveAll', 'Approve all')}
          </button>
        )}
      </div>
      <div className="space-y-0.5 px-2.5 py-2">
        {needs.map((tk) => {
          const agent = agentById(tk.agent)
          return (
            <button
              key={tk.id}
              onClick={() => onOpen(tk)}
              className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-zc-canvas/60"
            >
              {agent && <AgentAvatar agent={agent} size={26} rounded="rounded-lg" />}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-medium text-zc-text">{td(tk.title)}</p>
                <p className="text-[11px] text-zc-text-3">{tk.output ? td(tk.output) : tk.schedule}</p>
              </div>
              <StatusPill status={tk.status} />
            </button>
          )
        })}
      </div>
    </Card>
  )
}

/* ================================================================== DECAL CARD */
function DecalCard({ onOpenNew }) {
  const { t } = useLang()
  return (
    <Card className="overflow-hidden">
      <div className="relative h-32 w-full overflow-hidden bg-zc-ink">
        <img src="/agents/module-task-center.png" alt="" className="h-full w-full object-cover opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-t from-zc-ink/80 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-white/60">{t('task.decalEyebrow', 'Orchestration')}</p>
          <p className="text-[14px] font-semibold tracking-tight text-white">{t('task.decalTitle', 'Your team runs on a clock')}</p>
        </div>
      </div>
      <div className="px-5 py-4">
        <p className="text-[12.5px] leading-relaxed text-zc-text-2">
          {t('task.decalBody1', 'Recurring tasks let agents work')} <Emph>{t('task.decalBodyEmph', 'before you ask')}</Emph>. {t('task.decalBody2', 'Set a cadence, pick an approval policy, and review only what matters.')}
        </p>
        <Button variant="secondary" size="sm" icon={Sparkles} className="mt-3 w-full" onClick={onOpenNew}>
          {t('task.automateWorkflow', 'Automate a workflow')}
        </Button>
      </div>
    </Card>
  )
}

/* ================================================================== TASK DETAIL */
function TaskDetail({ task, close, toast, confirm, openNewTask, openLog, openOutput }) {
  const { t, td } = useLang()
  const agent = agentById(task.agent)

  // context chips: a couple of connectors + an MCP source + a file (deterministic)
  const ctxConnectors = CONNECTORS.filter((c) => c.boundAgents.includes(task.agent) && c.status === 'connected').slice(0, 2)
  const ctxMcp = MCP_SOURCES.filter((s) => s.boundAgents.includes(task.agent)).slice(0, 1)
  const ctxFile = FILES.find((f) => f.agent === task.agent)

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-5 px-6 py-5">
        {/* header block */}
        <div className="flex items-start gap-4">
          {agent && <AgentAvatar agent={agent} size={52} rounded="rounded-2xl" />}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill status={task.status} />
              {task.recurring && <Pill tone="outline"><Repeat size={11} /> {t('task.recurring', 'Recurring')}</Pill>}
              <Pill tone={task.approval === 'auto' ? 'neutral' : 'red'}>
                {task.approval === 'auto' ? <><Zap size={11} /> {t('task.autoRun', 'Auto-run')}</> : <><ShieldCheck size={11} /> {t('task.manualApproval', 'Manual approval')}</>}
              </Pill>
            </div>
            <p className="mt-2 text-[13px] text-zc-text-2">
              {t('task.responsible', 'Responsible')}: <span className="font-medium text-zc-text">{agent?.name}</span> · {agent?.role}
            </p>
          </div>
        </div>

        {/* running progress */}
        {task.status === 'running' && typeof task.progress === 'number' && (
          <div className="rounded-xl border border-zc-line bg-zc-canvas/50 p-3.5">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[12.5px] font-medium text-zc-text"><Activity size={13} className="text-zc-red" /> {t('task.inProgress', 'In progress')}</span>
              <span className="font-mono text-[12px] font-semibold text-zc-red">{task.progress}%</span>
            </div>
            <ProgressBar value={task.progress} tone="red" />
            <p className="mt-2 text-[11.5px] text-zc-text-3">{td(SAMPLE_TASK_LOG[SAMPLE_TASK_LOG.length - 1].step)} · {agent?.currentWork}</p>
          </div>
        )}

        {/* schedule + meta */}
        <div className="divide-y divide-zc-line rounded-xl border border-zc-line">
          <div className="px-3.5">
            <MetaRow icon={Clock} label={t('task.scheduleLabel', 'Schedule')}>
              {task.schedule} · {t('task.nextRun', 'next run')} {WEEKDAYS_FULL[task.day]} {t('task.at', 'at')} {task.time}
            </MetaRow>
          </div>
          <div className="px-3.5">
            <MetaRow icon={task.approval === 'auto' ? Zap : ShieldCheck} label={t('task.approvalPolicy', 'Approval policy')}>
              {task.approval === 'auto' ? t('task.policyAuto', 'Executes and ships automatically') : t('task.policyManual', 'Agent prepares, then waits for your approval')}
            </MetaRow>
          </div>
        </div>

        {/* context chips */}
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Eyebrow>{t('task.context', 'Context')}</Eyebrow>
            <span className="text-[11px] text-zc-text-3">{t('task.contextHint', 'sources this task may read')}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ctxConnectors.map((c) => (
              <ContextChip key={c.id} icon={Plug} group={t('task.groupConnector', 'Connector')} label={c.name} onClick={() => toast({ title: c.name, desc: `${t('task.connectedLastSync', 'Connected · last sync')} ${c.lastSync}`, tone: 'info' })} />
            ))}
            {ctxMcp.map((s) => (
              <ContextChip key={s.id} icon={Database} group={t('task.groupMcp', 'MCP')} label={s.name} onClick={() => toast({ title: s.name, desc: s.desc, tone: 'info' })} />
            ))}
            {ctxFile && (
              <ContextChip icon={FileText} group={t('task.groupFile', 'File')} label={ctxFile.name} onClick={() => toast({ title: ctxFile.name, desc: `${ctxFile.type} · ${ctxFile.size}`, tone: 'info' })} />
            )}
            {ctxConnectors.length === 0 && ctxMcp.length === 0 && !ctxFile && (
              <span className="text-[12px] text-zc-text-3">{t('task.noSources', 'No data sources bound to this agent yet.')}</span>
            )}
          </div>
        </div>

        {/* execution log */}
        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <Eyebrow>{t('task.executionLog', 'Execution log')}</Eyebrow>
            <button onClick={() => openLog(task)} className="flex items-center gap-1 text-[11.5px] font-semibold text-zc-red hover:underline">
              {t('task.fullLog', 'Full log')} <ArrowUpRight size={12} />
            </button>
          </div>
          <Timeline log={SAMPLE_TASK_LOG} status={task.status} />
        </div>

        {/* output artifact */}
        {task.output && (
          <div>
            <Eyebrow className="mb-2">{t('task.output', 'Output')}</Eyebrow>
            {task.status === 'failed' ? (
              <div className="flex items-center gap-3 rounded-xl border border-zc-red/30 bg-zc-red-50 px-3.5 py-3">
                <AlertTriangle size={16} className="shrink-0 text-zc-red" />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium text-zc-red">{td(task.output)}</p>
                  <p className="text-[11.5px] text-zc-text-2">{t('task.resolveRetry', 'Resolve the connector, then retry the task.')}</p>
                </div>
              </div>
            ) : (
              <button
                onClick={() => openOutput(task)}
                className="group flex w-full items-center gap-3 rounded-xl border border-zc-line bg-zc-paper px-3.5 py-3 text-left transition-all hover:shadow-card"
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-zc-ink text-white">
                  <FileText size={17} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-zc-text">{td(task.output)}</p>
                  <p className="text-[11.5px] text-zc-text-3">{t('task.deliveredBy', 'Delivered by')} {agent?.name} · {t('task.clickToPreview', 'click to preview')}</p>
                </div>
                <Eye size={16} className="shrink-0 text-zc-text-3 transition-colors group-hover:text-zc-red" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* ----- actions footer ----- */}
      <div className="border-t border-zc-line bg-zc-canvas/60 px-6 py-3.5">
        {task.status === 'waiting' ? (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="red"
                icon={Check}
                onClick={() => { toast({ title: t('task.approved', 'Approved'), desc: `${td(task.output || task.title)} ${t('task.shippedSuffix', 'shipped')}`, tone: 'success' }); close() }}
              >
                {t('task.approveAndShip', 'Approve & ship')}
              </Button>
              <Button
                variant="secondary"
                icon={ThumbsDown}
                onClick={() =>
                  confirm({
                    title: t('task.rejectTitle', 'Reject this deliverable?'),
                    body: t('task.rejectBody', 'The agent will discard the draft and stand down on this task.'),
                    confirmLabel: t('task.reject', 'Reject'),
                    tone: 'danger',
                    onConfirm: () => { toast({ title: t('task.rejected', 'Rejected'), desc: td(task.title), tone: 'info' }); close() },
                  })
                }
              >
                {t('task.reject', 'Reject')}
              </Button>
            </div>
            <DetailSecondaryActions task={task} toast={toast} openLog={openLog} />
          </div>
        ) : task.status === 'failed' ? (
          <div className="space-y-2">
            <Button
              variant="red"
              icon={RotateCcw}
              className="w-full"
              onClick={() => { toast({ title: t('task.retryingTask', 'Retrying task'), desc: td(task.title), tone: 'info' }); close() }}
            >
              {t('task.retryNow', 'Retry now')}
            </Button>
            <DetailSecondaryActions task={task} toast={toast} openLog={openLog} />
          </div>
        ) : (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              {task.status === 'running' ? (
                <Button
                  variant="secondary"
                  icon={Pause}
                  onClick={() => { toast({ title: t('task.taskPaused', 'Task paused'), desc: td(task.title), tone: 'info' }); close() }}
                >
                  {t('task.pause', 'Pause')}
                </Button>
              ) : (
                <Button
                  variant="primary"
                  icon={Play}
                  onClick={() => { toast({ title: t('task.runStarted', 'Run started'), desc: td(task.title), tone: 'success' }); close() }}
                >
                  {t('task.runNow', 'Run now')}
                </Button>
              )}
              <Button
                variant="secondary"
                icon={Pencil}
                onClick={() => { close(); openNewTask(task.agent) }}
              >
                {t('task.edit', 'Edit')}
              </Button>
            </div>
            <DetailSecondaryActions task={task} toast={toast} openLog={openLog} />
          </div>
        )}
      </div>
    </div>
  )
}

/* secondary actions row reused across states */
function DetailSecondaryActions({ task, toast, openLog }) {
  const { confirm } = useOverlay()
  const { t, td } = useLang()
  return (
    <div className="flex items-center justify-between gap-2">
      <button
        onClick={() => openLog(task)}
        className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[12px] font-medium text-zc-text-2 transition-colors hover:bg-zc-canvas hover:text-zc-text"
      >
        <Activity size={13} /> {t('task.log', 'Log')}
      </button>
      <button
        onClick={() => toast({ title: t('task.rerunQueued', 'Re-run queued'), desc: td(task.title), tone: 'success' })}
        className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[12px] font-medium text-zc-text-2 transition-colors hover:bg-zc-canvas hover:text-zc-text"
      >
        <RotateCcw size={13} /> {t('task.rerun', 'Rerun')}
      </button>
      <button
        onClick={() =>
          confirm({
            title: t('task.cancelTitle', 'Cancel this task?'),
            body: t('task.cancelBody', 'It will be removed from the schedule. Recurring runs will stop until you re-enable it.'),
            confirmLabel: t('task.cancelTask', 'Cancel task'),
            cancelLabel: t('task.keep', 'Keep'),
            tone: 'danger',
            onConfirm: () => toast({ title: t('task.taskCanceled', 'Task canceled'), desc: td(task.title), tone: 'info' }),
          })
        }
        className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[12px] font-medium text-zc-text-2 transition-colors hover:bg-zc-canvas hover:text-zc-red"
      >
        <XIcon size={13} /> {t('task.cancel', 'Cancel')}
      </button>
    </div>
  )
}

/* context chip */
function ContextChip({ icon: Icon, group, label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex max-w-[15rem] items-center gap-1.5 truncate rounded-md border border-zc-line bg-zc-paper px-2 py-1 text-[12px] font-medium text-zc-text-2 transition-colors hover:bg-zc-canvas hover:text-zc-text"
    >
      <Icon size={12} className="shrink-0 text-zc-text-3" />
      <span className="font-mono text-[9.5px] uppercase tracking-wide opacity-60">{group}</span>
      <span className="truncate">{label}</span>
    </button>
  )
}

/* ----------------------------------------------------------------- timeline */
function Timeline({ log, status }) {
  const { td } = useLang()
  return (
    <ol className="relative space-y-0">
      {log.map((e, i) => {
        const last = i === log.length - 1
        const live = last && status === 'running'
        return (
          <li key={i} className="relative flex gap-3 pb-3.5 last:pb-0">
            {!last && <span className="absolute left-[5px] top-3 h-full w-px bg-zc-line" />}
            <span className={cn('relative mt-1 h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-zc-paper', live ? 'bg-zc-red' : 'bg-zc-text-3')}>
              {live && <span className="absolute inset-0 animate-ping rounded-full bg-zc-red opacity-60" />}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[12.5px] font-medium text-zc-text">{td(e.step)}</span>
                <span className="shrink-0 font-mono text-[10.5px] text-zc-text-3">{e.t}</span>
              </div>
              <p className="text-[11.5px] text-zc-text-2">{td(e.detail)}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

/* ----------------------------------------------------------------- full log drawer */
function FullLog({ task }) {
  const { t, td } = useLang()
  const agent = agentById(task.agent)
  // expand the sample log into a richer feed
  const extra = [
    { t: '09:03:31', step: t('task.logCompiling', 'Compiling sections'), detail: t('task.logCompilingDetail', 'Demand · Margin · Competition · Shortlist') },
    { t: '09:03:58', step: t('task.logRendering', 'Rendering artifact'), detail: task.output ? td(task.output) : t('task.draftDocument', 'Draft document') },
    { t: '09:04:02', step: task.status === 'failed' ? t('task.logFailed', 'Run failed') : task.status === 'waiting' ? t('task.logAwaiting', 'Awaiting approval') : t('task.logComplete', 'Run complete'), detail: task.status === 'failed' ? (task.output ? td(task.output) : t('task.connectorError', 'Connector error')) : t('task.handedBack', 'Handed back to you') },
  ]
  const full = [...SAMPLE_TASK_LOG, ...extra]
  return (
    <div className="space-y-4 px-6 py-5">
      <div className="flex items-center gap-3 rounded-xl border border-zc-line bg-zc-canvas/50 p-3">
        {agent && <AgentAvatar agent={agent} size={34} />}
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium text-zc-text">{agent?.name} · {agent?.role}</p>
          <p className="text-[11.5px] text-zc-text-3">{task.schedule}</p>
        </div>
        <span className="ml-auto"><StatusPill status={task.status} /></span>
      </div>
      <div className="rounded-xl border border-zc-line bg-zc-ink px-4 py-4">
        <ol className="space-y-2.5 font-mono text-[11.5px]">
          {full.map((e, i) => (
            <li key={i} className="flex gap-3">
              <span className="shrink-0 text-white/40">{e.t}</span>
              <span className="text-white/90">
                <span className="text-zc-red">›</span> {td(e.step)}
                <span className="block text-white/45">{td(e.detail)}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <p className="text-center text-[11px] text-zc-text-3">{t('task.endOfLog', 'End of log')} · {full.length} {t('task.events', 'events')}</p>
    </div>
  )
}

/* ----------------------------------------------------------------- output preview drawer */
function OutputPreview({ task, close, toast }) {
  const { t, td } = useLang()
  const agent = agentById(task.agent)
  return (
    <div className="space-y-4 px-6 py-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Pill tone="dark"><FileText size={11} /> {t('task.artifact', 'Artifact')}</Pill>
          <span className="text-[12px] text-zc-text-3">{task.schedule}</span>
        </div>
        <StatusPill status={task.status} />
      </div>

      {/* faux document preview */}
      <div className="overflow-hidden rounded-xl border border-zc-line bg-zc-paper shadow-card">
        <div className="border-b border-zc-line bg-zc-canvas/50 px-5 py-3">
          <p className="text-[15px] font-semibold tracking-tight text-zc-text">{td(task.output)}</p>
          <p className="mt-0.5 text-[11.5px] text-zc-text-3">{t('task.generatedBy', 'Generated by')} {agent?.name} · {agent?.role}</p>
        </div>
        <div className="space-y-3 px-5 py-4">
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { k: t('task.statItems', 'Items'), v: '12' },
              { k: t('task.statConfidence', 'Confidence'), v: t('task.statHigh', 'High') },
              { k: t('task.statSources', 'Sources'), v: '3' },
            ].map((s) => (
              <div key={s.k} className="rounded-lg border border-zc-line bg-zc-canvas/40 px-3 py-2.5">
                <div className="zc-eyebrow mb-1">{s.k}</div>
                <div className="text-[16px] font-semibold tracking-tight text-zc-text">{s.v}</div>
              </div>
            ))}
          </div>
          {/* skeleton-style lines to imply rendered content */}
          <div className="space-y-2 pt-1">
            <div className="h-2.5 w-3/4 rounded-full bg-zc-canvas-2" />
            <div className="h-2.5 w-full rounded-full bg-zc-canvas-2" />
            <div className="h-2.5 w-5/6 rounded-full bg-zc-canvas-2" />
            <div className="h-2.5 w-2/3 rounded-full bg-zc-canvas-2" />
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {(FILES.find((f) => f.agent === task.agent)?.tags || [t('task.tagReport', 'Report')]).map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" size="sm" icon={ArrowUpRight} as="a" href="#" onClick={(e) => { e.preventDefault(); toast({ title: t('task.openingInLibrary', 'Opening in Library'), desc: td(task.output), tone: 'info' }) }}>
          {t('task.openInLibrary', 'Open in Library')}
        </Button>
        <Button variant="secondary" size="sm" icon={RotateCcw} onClick={() => { toast({ title: t('task.regenerating', 'Regenerating'), desc: td(task.output), tone: 'info' }); close() }}>
          {t('task.regenerate', 'Regenerate')}
        </Button>
      </div>
    </div>
  )
}
