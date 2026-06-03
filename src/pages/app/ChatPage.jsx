import { useState, useRef, useEffect, useMemo } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowUpRight,
  ArrowRight,
  Paperclip,
  AtSign,
  Send,
  Plus,
  FolderOpen,
  FileText,
  Table,
  Presentation,
  Video,
  Image as ImageIcon,
  Archive,
  Sparkles,
  Clock,
  Download,
  BookmarkPlus,
  CornerDownLeft,
  CheckCircle2,
  History,
  ChevronRight,
  Wand2,
  Telescope,
  LineChart,
  CalendarClock,
  Megaphone,
  MessageSquareText,
  Eye,
  X,
  MessageSquarePlus,
} from 'lucide-react'

// distinct, non-repeating icons for cold-start cards (3 visible per agent)
const COLD_ICONS = [Telescope, LineChart, CalendarClock, Megaphone, MessageSquareText, Wand2]
import { ATLAS, ALL_AGENTS, AGENTS, agentById } from '../../lib/agents.js'
import { FILES, SESSIONS } from '../../lib/data.js'
import {
  Button,
  Card,
  Divider,
  Eyebrow,
  Emph,
  Pill,
  Tag,
  StatusPill,
  AgentAvatar,
  Checkbox,
  EmptyState,
  cn,
} from '../../components/ui.jsx'
import { useOverlay } from '../../components/overlay.jsx'
import NewTaskForm from '../../components/NewTaskForm.jsx'
import { useLang } from '../../lib/i18n.jsx'

/* ------------------------------------------------------------------ helpers */

const FILE_ICON = {
  Documents: FileText,
  Spreadsheets: Table,
  Presentations: Presentation,
  Videos: Video,
  Images: ImageIcon,
  Archives: Archive,
}
const fileIcon = (t) => FILE_ICON[t] || FileText

const DELIVERABLE_KIND = {
  product: { type: 'Documents', tag: 'PDF · 2.1 MB' },
  'product-trend': { type: 'Documents', tag: 'PDF · 2.1 MB' },
  'listing-optimizer': { type: 'Documents', tag: 'DOCX · 480 KB' },
  'ads-performance': { type: 'Spreadsheets', tag: 'XLSX · 1.3 MB' },
  'social-content': { type: 'Spreadsheets', tag: 'XLSX · 320 KB' },
  'support-review': { type: 'Documents', tag: 'PDF · 900 KB' },
  'business-report': { type: 'Presentations', tag: 'PPTX · 5.6 MB' },
  atlas: { type: 'Documents', tag: 'PDF · 1.0 MB' },
}

const todayStr = () =>
  new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

// Canned multi-part reply DERIVED from the agent's own fields (role/skills/deliverables/KPIs/
// connectors). This keeps the demo industry-correct on every fork automatically — no hardcoded
// cross-border copy. Returns { lead, bullets[], close }.
function cannedReply(agent, _ignored, t, td) {
  // `t` is the i18n translator from useLang(); falls back to English when absent
  const tr = typeof t === 'function' ? t : (_k, fb) => fb
  // `td` is the translate-by-value lookup for demo data; identity fallback
  const dv = typeof td === 'function' ? td : (v) => v
  const skills = (agent.skills || []).map(dv)
  const deliverables = (agent.deliverables || []).map(dv)
  const kpis = agent.kpis || []
  const connectors = agent.connectors || []

  const lead =
    agent.kind === 'orchestrator'
      ? tr('chat.replyOrchestratorLead', "On it — I'll coordinate this across the team and report back with one consolidated view.")
      : `${tr('chat.replyDoneAsYour', 'Done. As your')} ${dv(agent.role)}, ${tr('chat.replyWorkedThrough', 'I worked through this')}${skills.length ? ` ${tr('chat.replyUsing', 'using')} ${skills.slice(0, 2).join(` ${tr('chat.and', 'and')} `)}` : ''}.`

  const bullets = []
  if (agent.kind === 'orchestrator') {
    bullets.push(tr('chat.replyBrokeGoal', 'Broke the goal into steps and dispatched them to the right specialists.'))
    if (connectors.length) bullets.push(`${tr('chat.replyPulledStatePre', 'Pulled the latest state from your connected tools')} (${connectors.slice(0, 3).join(', ')}).`)
    if (deliverables[0]) bullets.push(`${tr('chat.replyConsolidatedInto', 'Consolidated everything into')} ${deliverables[0]}.`)
  } else {
    if (kpis[0]) bullets.push(`${dv(kpis[0].label)}: ${kpis[0].value}.`)
    if (deliverables[0]) bullets.push(`${tr('chat.replyPrepared', 'Prepared')} ${deliverables[0]} ${tr('chat.replyWithSupportingDetail', 'with the supporting detail')}.`)
    if (kpis[1]) bullets.push(`${dv(kpis[1].label)}: ${kpis[1].value}.`)
    else if (skills[2]) bullets.push(`${tr('chat.replyApplied', 'Applied')} ${skills.slice(0, 3).join(', ')} ${tr('chat.replyEndToEnd', 'end to end')}.`)
  }
  if (bullets.length === 0) bullets.push(dv(agent.currentWork) || tr('chat.replyCompletedWork', 'Completed the requested work.'))

  const artifact = dv(agent.sampleDeliverable) || deliverables[0] || tr('chat.theResult', 'the result')
  const close = `${tr('chat.replyPackagedPre', "I've packaged")} ${artifact} ${tr('chat.replyNothingShips', '— nothing ships until you approve.')}`
  return { lead, bullets, close }
}

function mockThread(agent, session, t, td) {
  const r = cannedReply(agent, session.title, t, td)
  const dv = typeof td === 'function' ? td : (v) => v
  return [
    { id: 'u-' + session.id, role: 'user', text: dv(session.title) },
    { id: 'a-' + session.id, role: 'assistant', ...r, deliverable: dv(agent.sampleDeliverable) },
  ]
}

/* ------------------------------------------------------------------ mention picker */

function MentionMenu({ onPick, onClose }) {
  const { t, td } = useLang()
  return (
    <div className="absolute bottom-full left-0 z-10 mb-2 w-72 overflow-hidden rounded-xl border border-zc-line bg-zc-paper shadow-card-lg">
      <div className="flex items-center justify-between border-b border-zc-line px-3 py-2">
        <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-zc-text-2">
          <AtSign size={13} /> {t('chat.mentionAnAgent', 'Mention an agent')}
        </span>
        <button onClick={onClose} className="text-zc-text-3 hover:text-zc-text">
          <X size={14} />
        </button>
      </div>
      <div className="max-h-64 overflow-y-auto p-1">
        {ALL_AGENTS.map((a) => (
          <button
            key={a.id}
            onClick={() => onPick(a)}
            className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-zc-canvas"
          >
            <AgentAvatar agent={a} size={28} rounded="rounded-lg" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[12.5px] font-medium text-zc-text">@{a.name}</div>
              <div className="truncate text-[11px] text-zc-text-3">{td(a.role)}</div>
            </div>
            <StatusPill status={a.status} />
          </button>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ composer */

function Composer({ agent, value, onChange, onSend, autoFocus, compact, onAttach, onPickAgent }) {
  const { t } = useLang()
  const [showMention, setShowMention] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (autoFocus && ref.current) ref.current.focus()
  }, [autoFocus, agent.id])

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSend()
    }
    if (e.key === '@') setShowMention(true)
  }

  const insertMention = (a) => {
    const v = value.replace(/@$/, '')
    onChange((v ? v + (v.endsWith(' ') || v === '' ? '' : ' ') : '') + `@${a.name} `)
    setShowMention(false)
    onPickAgent?.(a)
    ref.current?.focus()
  }

  return (
    <Card className={cn('relative p-0 shadow-card-lg', compact ? '' : 'ring-1 ring-zc-line')}>
      {showMention && <MentionMenu onPick={insertMention} onClose={() => setShowMention(false)} />}
      <textarea
        ref={ref}
        rows={compact ? 2 : 3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKey}
        placeholder={`${t('chat.composerAsk', 'Ask')} ${agent.name} ${t('chat.composerTo', 'to')} ${agent.coldStarts?.[0]?.title?.toLowerCase().replace(/^find /, 'find ') || t('chat.composerDoSomething', 'do something')}…`}
        className="w-full resize-none rounded-t-2xl bg-transparent px-4 pt-4 pb-2 text-[14px] leading-relaxed text-zc-text placeholder:text-zc-text-3 focus:outline-none"
      />
      <div className="flex items-center justify-between gap-2 px-3 pb-3 pt-1">
        <div className="flex items-center gap-1.5">
          <button
            onClick={onAttach}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zc-line bg-zc-paper px-2.5 py-1.5 text-[12px] font-medium text-zc-text-2 transition-colors hover:bg-zc-canvas"
          >
            <Paperclip size={13} /> {t('chat.attach', 'Attach')}
          </button>
          <button
            onClick={() => setShowMention((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zc-line bg-zc-paper px-2.5 py-1.5 text-[12px] font-medium text-zc-text-2 transition-colors hover:bg-zc-canvas"
          >
            <AtSign size={13} /> {t('chat.mention', 'Mention')}
          </button>
          <span className="ml-1 hidden items-center gap-1.5 rounded-lg bg-zc-canvas px-2 py-1 sm:inline-flex">
            <AgentAvatar agent={agent} size={18} rounded="rounded-md" />
            <span className="text-[11.5px] font-medium text-zc-text-2">{agent.name}</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1 text-[11px] text-zc-text-3 sm:inline-flex">
            <CornerDownLeft size={11} /> {t('chat.toSend', 'to send')}
          </span>
          <Button variant="red" size="sm" icon={Send} onClick={onSend} disabled={!value.trim()} className="px-2.5">
            <span className="sr-only">{t('chat.send', 'Send')}</span>
          </Button>
        </div>
      </div>
    </Card>
  )
}

/* ------------------------------------------------------------------ deliverable card */

function DeliverableCard({ agent, name, onOpen, onSave }) {
  const { t } = useLang()
  const meta = DELIVERABLE_KIND[agent.id] || DELIVERABLE_KIND.atlas
  const Icon = fileIcon(meta.type)
  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-zc-line bg-zc-paper">
      <div className="flex items-center gap-3 px-3.5 py-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-zc-red-50 text-zc-red">
          <Icon size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-[13px] font-semibold text-zc-text">{name}</p>
            <Pill tone="red">{t('chat.deliverable', 'Deliverable')}</Pill>
          </div>
          <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-wide text-zc-text-3">{meta.tag}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 border-t border-zc-line bg-zc-canvas/50 px-3 py-2">
        <Button variant="secondary" size="sm" icon={Eye} onClick={onOpen}>
          {t('chat.open', 'Open')}
        </Button>
        <Button variant="ghost" size="sm" icon={BookmarkPlus} onClick={onSave}>
          {t('chat.saveToLibrary', 'Save to Library')}
        </Button>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ chat bubbles */

function UserBubble({ text }) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[78%] rounded-2xl rounded-br-md bg-zc-ink px-4 py-2.5 text-[13.5px] leading-relaxed text-white">
        {text}
      </div>
    </div>
  )
}

function AssistantBubble({ agent, msg, onOpen, onSave }) {
  const { td } = useLang()
  return (
    <div className="flex gap-3">
      <AgentAvatar agent={agent} size={34} className="mt-0.5" />
      <div className="min-w-0 max-w-[82%]">
        <div className="mb-1 flex items-center gap-2">
          <span className="text-[12.5px] font-semibold text-zc-text">{agent.name}</span>
          <span className="text-[11px] text-zc-text-3">{td(agent.role)}</span>
        </div>
        <div className="rounded-2xl rounded-tl-md border border-zc-line bg-zc-paper px-4 py-3 shadow-card">
          <p className="text-[13.5px] leading-relaxed text-zc-text">{msg.lead}</p>
          {msg.bullets && (
            <ul className="mt-2.5 space-y-1.5">
              {msg.bullets.map((b, i) => (
                <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-zc-text-2">
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-zc-red" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          )}
          {msg.close && <p className="mt-2.5 text-[13.5px] leading-relaxed text-zc-text">{msg.close}</p>}
          {msg.deliverable && (
            <DeliverableCard agent={agent} name={msg.deliverable} onOpen={onOpen} onSave={onSave} />
          )}
        </div>
      </div>
    </div>
  )
}

function TypingBubble({ agent }) {
  return (
    <div className="flex gap-3">
      <AgentAvatar agent={agent} size={34} className="mt-0.5" />
      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-zc-line bg-zc-paper px-4 py-3.5 shadow-card">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-zc-text-3"
            style={{ animationDelay: `${i * 0.14}s` }}
          />
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ drawer contents */

function LibraryPicker({ agent, picked, setPicked, close, onConfirm }) {
  const { t } = useLang()
  const list = useMemo(
    () => FILES.filter((f) => f.agent === agent.id || f.agent === null).slice(0, 12),
    [agent.id],
  )
  const toggle = (id) => {
    const next = new Set(picked)
    next.has(id) ? next.delete(id) : next.add(id)
    setPicked(next)
  }
  return (
    <div className="px-5 py-4">
      <p className="mb-3 text-[12.5px] text-zc-text-2">
        {t('chat.selectFilesContextPre', 'Select files to attach as context for')} <span className="font-medium text-zc-text">{agent.name}</span>.
      </p>
      <div className="space-y-1.5">
        {list.map((f) => {
          const Icon = fileIcon(f.type)
          const on = picked.has(f.id)
          return (
            <button
              key={f.id}
              onClick={() => toggle(f.id)}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors',
                on ? 'border-zc-red/40 bg-zc-red-50' : 'border-zc-line bg-zc-paper hover:bg-zc-canvas',
              )}
            >
              <Checkbox checked={on} onChange={() => toggle(f.id)} />
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-zc-canvas-2 text-zc-text-2">
                <Icon size={15} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-medium text-zc-text">{f.name}</p>
                <p className="text-[11px] text-zc-text-3">
                  {f.source} · {f.size} · {f.date}
                </p>
              </div>
              <Pill tone="outline">{f.type}</Pill>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function FilePreview({ file }) {
  const { t } = useLang()
  const Icon = fileIcon(file.type)
  return (
    <div className="px-5 py-5">
      <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-zc-ink ring-1 ring-zc-line">
        <div className="flex h-full flex-col items-center justify-center gap-3 text-white/70">
          <Icon size={40} className="text-white/50" />
          <p className="font-mono text-[11px] uppercase tracking-wider text-white/40">{file.type} {t('chat.preview', 'preview')}</p>
        </div>
      </div>
      <h4 className="mt-4 text-[15px] font-semibold tracking-tight text-zc-text">{file.name}</h4>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {[
          [t('chat.metaSource', 'Source'), file.source],
          [t('chat.metaSize', 'Size'), file.size],
          [t('chat.metaCreated', 'Created'), file.date],
          [t('chat.metaOwner', 'Owner'), file.agent ? agentById(file.agent)?.name : t('chat.you', 'You')],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg border border-zc-line bg-zc-canvas/50 px-3 py-2">
            <div className="zc-eyebrow mb-0.5">{k}</div>
            <div className="text-[13px] font-medium text-zc-text">{v}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {file.tags.map((t) => (
          <Tag key={t}>{t}</Tag>
        ))}
      </div>
    </div>
  )
}

function DeliverablePreview({ agent, name }) {
  const { t, td } = useLang()
  const r = cannedReply(agent, '', t, td)
  const meta = DELIVERABLE_KIND[agent.id] || DELIVERABLE_KIND.atlas
  const Icon = fileIcon(meta.type)
  return (
    <div className="px-5 py-5">
      <div className="flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-xl bg-zc-red-50 text-zc-red">
          <Icon size={22} />
        </div>
        <div>
          <h4 className="text-[15px] font-semibold tracking-tight text-zc-text">{name}</h4>
          <p className="font-mono text-[10.5px] uppercase tracking-wide text-zc-text-3">
            {meta.tag} · {t('chat.by', 'by')} {agent.name}
          </p>
        </div>
      </div>
      <div className="mt-5 rounded-xl border border-zc-line bg-zc-canvas/40 p-5">
        <Eyebrow className="mb-2">{t('chat.executiveSummary', 'Executive summary')}</Eyebrow>
        <p className="text-[13.5px] leading-relaxed text-zc-text">{r.lead}</p>
        <Divider className="my-4" />
        <Eyebrow className="mb-2.5">{t('chat.keyFindings', 'Key findings')}</Eyebrow>
        <ul className="space-y-2">
          {r.bullets.map((b, i) => (
            <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-zc-text-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-zc-red" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
        <Divider className="my-4" />
        <Eyebrow className="mb-2">{t('chat.recommendation', 'Recommendation')}</Eyebrow>
        <p className="text-[13.5px] leading-relaxed text-zc-text">{r.close}</p>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {agent.kpis?.slice(0, 3).map((k) => (
          <div key={k.label} className="rounded-lg border border-zc-line bg-zc-paper px-3 py-2.5 text-center">
            <div className="text-[18px] font-semibold tracking-tight text-zc-text">{k.value}</div>
            <div className="mt-0.5 text-[10.5px] text-zc-text-3">{td(k.label)}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function AgentFilesDrawer({ agent, onPreview }) {
  const { t } = useLang()
  const list = FILES.filter((f) => f.agent === agent.id)
  if (list.length === 0)
    return (
      <EmptyState
        icon={FolderOpen}
        title={`${t('chat.noFilesFrom', 'No files from')} ${agent.name} ${t('chat.yet', 'yet')}`}
        body={t('chat.deliverablesAppearAuto', 'Deliverables this agent produces will appear here automatically.')}
      />
    )
  return (
    <div className="px-5 py-4">
      <p className="mb-3 text-[12.5px] text-zc-text-2">
        {list.length} {t('chat.filesProducedBy', 'files produced by')} <span className="font-medium text-zc-text">{agent.name}</span>.
      </p>
      <div className="space-y-1.5">
        {list.map((f) => {
          const Icon = fileIcon(f.type)
          return (
            <button
              key={f.id}
              onClick={() => onPreview(f)}
              className="flex w-full items-center gap-3 rounded-lg border border-zc-line bg-zc-paper px-3 py-2.5 text-left transition-colors hover:bg-zc-canvas"
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-zc-red-50 text-zc-red">
                <Icon size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-medium text-zc-text">{f.name}</p>
                <p className="text-[11px] text-zc-text-3">
                  {f.source} · {f.size} · {f.date}
                </p>
              </div>
              <ChevronRight size={15} className="shrink-0 text-zc-text-3" />
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ page */

export default function ChatPage() {
  const { t, td } = useLang()
  const { agentId } = useParams()
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('s')
  const navigate = useNavigate()
  const { openDrawer, openModal, confirm, toast } = useOverlay()

  const currentAgent = agentById(agentId) || ATLAS
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [attached, setAttached] = useState([]) // file ids attached
  const scrollRef = useRef(null)
  const timerRef = useRef(null)

  // load a session thread when ?s=<id> is present; otherwise show the launcher
  useEffect(() => {
    clearTimeout(timerRef.current)
    setTyping(false)
    setInput('')
    if (sessionId) {
      const sess = (SESSIONS[currentAgent.id] || []).find((x) => x.id === sessionId)
      setMessages(sess ? mockThread(currentAgent, sess, t, td) : [])
    } else {
      setMessages([])
    }
    return () => clearTimeout(timerRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agentId, sessionId])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  const tabOptions = ALL_AGENTS

  const switchAgent = (a) => {
    if (a.id === currentAgent.id) return
    navigate(a.id === 'atlas' ? '/app/chat' : `/app/chat/${a.id}`)
  }

  const openDeliverablePreview = (agent, name) => {
    openDrawer({
      title: name,
      subtitle: `${t('chat.deliverable', 'Deliverable')} · ${agent.name}`,
      width: 'lg',
      render: () => <DeliverablePreview agent={agent} name={name} />,
      footer: (close) => (
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-zc-text-3">{t('chat.generatedJustNow', 'Generated just now')}</span>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" icon={Download} onClick={() => toast({ title: t('chat.toastDownloadStarted', 'Download started'), desc: name, tone: 'info' })}>
              {t('chat.download', 'Download')}
            </Button>
            <Button
              variant="red"
              size="sm"
              icon={BookmarkPlus}
              onClick={() => {
                toast({ title: t('chat.toastSavedToLibrary', 'Saved to Library'), desc: name, tone: 'success' })
                close()
              }}
            >
              {t('chat.saveToLibrary', 'Save to Library')}
            </Button>
          </div>
        </div>
      ),
    })
  }

  const saveDeliverable = (name) =>
    toast({ title: t('chat.toastSavedToLibrary', 'Saved to Library'), desc: name, tone: 'success' })

  const send = (rawText) => {
    const text = (rawText ?? input).trim()
    if (!text) return
    const agent = currentAgent
    setMessages((m) => [...m, { id: 'u-' + Date.now(), role: 'user', text }])
    setInput('')
    setTyping(true)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      const r = cannedReply(agent, text, t, td)
      setMessages((m) => [
        ...m,
        { id: 'a-' + Date.now(), role: 'assistant', ...r, deliverable: td(agent.sampleDeliverable) },
      ])
      setTyping(false)
    }, 900)
  }

  const openLibraryPicker = () => {
    let picked = new Set(attached)
    openDrawer({
      title: t('chat.attachFromLibrary', 'Attach from Library'),
      subtitle: `${t('chat.contextFor', 'Context for')} ${currentAgent.name}`,
      width: 'md',
      render: () => (
        <PickerWrap initial={new Set(attached)} agent={currentAgent} onChange={(s) => (picked = s)} />
      ),
      footer: (close) => (
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={close}>
            {t('chat.cancel', 'Cancel')}
          </Button>
          <Button
            variant="red"
            size="sm"
            icon={Paperclip}
            onClick={() => {
              const ids = Array.from(picked)
              setAttached(ids)
              toast({
                title: ids.length ? `${ids.length} ${ids.length > 1 ? t('chat.filesAttachedPlural', 'files attached') : t('chat.fileAttachedSingular', 'file attached')}` : t('chat.noFilesAttached', 'No files attached'),
                desc: ids.length ? t('chat.addedAsContext', 'Added as context for this chat') : undefined,
                tone: ids.length ? 'success' : 'info',
              })
              close()
            }}
          >
            {t('chat.attach', 'Attach')}
          </Button>
        </div>
      ),
    })
  }

  const openAgentFiles = () => {
    openDrawer({
      title: t('chat.files', 'Files'),
      subtitle: `${currentAgent.name} · ${currentAgent.role}`,
      width: 'md',
      render: () => (
        <AgentFilesDrawer
          agent={currentAgent}
          onPreview={(f) =>
            openDrawer({
              title: f.name,
              subtitle: `${f.type} · ${f.size}`,
              width: 'lg',
              render: () => <FilePreview file={f} />,
              footer: (c) => (
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="sm" icon={Download} onClick={() => toast({ title: t('chat.toastDownloadStarted', 'Download started'), desc: f.name, tone: 'info' })}>
                    {t('chat.download', 'Download')}
                  </Button>
                  <Button variant="primary" size="sm" onClick={c}>
                    {t('chat.close', 'Close')}
                  </Button>
                </div>
              ),
            })
          }
        />
      ),
    })
  }

  const newChat = () => {
    if (messages.length === 0) return
    confirm({
      title: t('chat.confirmNewChatTitle', 'Start a new chat?'),
      body: t('chat.confirmNewChatBody', 'This clears the current thread. Saved deliverables stay in your Library.'),
      confirmLabel: t('chat.newChat', 'New chat'),
      onConfirm: () => {
        setMessages([])
        setInput('')
        setAttached([])
        toast({ title: t('chat.toastNewChatStarted', 'New chat started'), tone: 'info' })
      },
    })
  }

  const loadSession = (s) => {
    setMessages(mockThread(currentAgent, s, t, td))
    toast({ title: t('chat.toastSessionLoaded', 'Session loaded'), desc: td(s.title), tone: 'info' })
  }

  const startColdStart = (cs) => send(cs.title)

  const openNewTask = () =>
    openDrawer({
      title: t('chat.newTask', 'New task'),
      subtitle: t('chat.scheduleRecurringWork', 'Schedule recurring work for an agent'),
      width: 'lg',
      render: (close) => <NewTaskForm onClose={close} defaultAgent={currentAgent.id} />,
    })

  const active = messages.length > 0

  /* ------------------------------------------------------ ACTIVE THREAD view */
  if (active) {
    return (
      <div className="flex h-full flex-col">
        {/* thread header */}
        <div className="sticky top-0 z-10 border-b border-zc-line bg-zc-canvas/80 backdrop-blur">
          <div className="mx-auto flex max-w-content items-center justify-between gap-3 px-6 py-3 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <AgentAvatar agent={currentAgent} size={36} />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate text-[14px] font-semibold tracking-tight text-zc-text">
                    {currentAgent.name}
                  </p>
                  <StatusPill status={currentAgent.status} />
                </div>
                <p className="truncate text-[11.5px] text-zc-text-3">{td(currentAgent.role)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" icon={FolderOpen} onClick={openAgentFiles}>
                {t('chat.files', 'Files')}
              </Button>
              <Button variant="ghost" size="sm" icon={Clock} onClick={openNewTask}>
                {t('chat.schedule', 'Schedule')}
              </Button>
              <Button variant="ghost" size="sm" icon={MessageSquarePlus} onClick={newChat}>
                {t('chat.newChat', 'New chat')}
              </Button>
            </div>
          </div>
        </div>

        {/* messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-content space-y-6 px-6 py-8 sm:px-8">
            {messages.map((m) =>
              m.role === 'user' ? (
                <UserBubble key={m.id} text={m.text} />
              ) : (
                <AssistantBubble
                  key={m.id}
                  agent={currentAgent}
                  msg={m}
                  onOpen={() => openDeliverablePreview(currentAgent, m.deliverable)}
                  onSave={() => saveDeliverable(m.deliverable)}
                />
              ),
            )}
            {typing && <TypingBubble agent={currentAgent} />}
          </div>
        </div>

        {/* sticky composer */}
        <div className="border-t border-zc-line bg-zc-canvas/80 backdrop-blur">
          <div className="mx-auto max-w-content px-6 py-4 sm:px-8">
            {attached.length > 0 && (
              <div className="mb-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-zc-text-3">{t('chat.attachedLabel', 'Attached:')}</span>
                {attached.map((id) => {
                  const f = FILES.find((x) => x.id === id)
                  return (
                    <Tag key={id} onRemove={() => setAttached((a) => a.filter((x) => x !== id))}>
                      {f?.name}
                    </Tag>
                  )
                })}
              </div>
            )}
            <Composer
              agent={currentAgent}
              value={input}
              onChange={setInput}
              onSend={() => send()}
              onAttach={openLibraryPicker}
              compact
            />
          </div>
        </div>
      </div>
    )
  }

  /* ------------------------------------------------------ EMPTY / LAUNCHER view */
  return (
    <div className="mx-auto max-w-content px-6 py-10 sm:px-8">
      {/* greeting */}
      <div className="mx-auto max-w-2xl text-center">
        <div className="mb-3 flex items-center justify-center gap-2 text-[12.5px] text-zc-text-3">
          <span className="font-mono uppercase tracking-wide">{todayStr()}</span>
        </div>
        <p className="text-[15px] text-zc-text-2">
          {(() => {
            const h = new Date().getHours()
            return h < 12
              ? t('chat.goodMorning', 'Good morning')
              : h < 18
                ? t('chat.goodAfternoon', 'Good afternoon')
                : t('chat.goodEvening', 'Good evening')
          })()}
          , <span className="font-medium text-zc-text">Dana</span>.
        </p>
        <h1 className="mt-2 text-display-md font-semibold tracking-tight text-zc-text">
          {t('chat.whatShould', 'What should')} <Emph>{currentAgent.name}</Emph> {t('chat.doToday', 'do today?')}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-[13.5px] leading-relaxed text-zc-text-2">
          {td(currentAgent.short)}
        </p>
      </div>

      {/* composer */}
      <div className="mx-auto mt-7 max-w-2xl">
        <Composer
          agent={currentAgent}
          value={input}
          onChange={setInput}
          onSend={() => send()}
          onAttach={openLibraryPicker}
          autoFocus
        />
        {attached.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-zc-text-3">{t('chat.attachedLabel', 'Attached:')}</span>
            {attached.map((id) => {
              const f = FILES.find((x) => x.id === id)
              return (
                <Tag key={id} onRemove={() => setAttached((a) => a.filter((x) => x !== id))}>
                  {f?.name}
                </Tag>
              )
            })}
          </div>
        )}
      </div>

      {/* agent tabs (segmented pill row) */}
      <div className="mx-auto mt-7 flex max-w-3xl flex-wrap items-center justify-center gap-1.5">
        {tabOptions.map((a) => {
          const on = a.id === currentAgent.id
          return (
            <button
              key={a.id}
              onClick={() => switchAgent(a)}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors',
                on
                  ? 'border-zc-red bg-zc-red-50 text-zc-red'
                  : 'border-zc-line bg-zc-paper text-zc-text-2 hover:bg-zc-canvas hover:text-zc-text',
              )}
            >
              <AgentAvatar agent={a} size={20} rounded="rounded-md" />
              {a.name}
            </button>
          )
        })}
      </div>

      {/* cold-start example cards */}
      <div className="mx-auto mt-9 max-w-4xl">
        <div className="mb-3 flex items-center justify-between">
          <Eyebrow>{t('chat.startWithATask', 'Start with a task')}</Eyebrow>
          <button
            onClick={openNewTask}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-zc-text-2 transition-colors hover:text-zc-red"
          >
            <Clock size={13} /> {t('chat.scheduleInstead', 'Schedule instead')}
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {currentAgent.coldStarts.map((cs, i) => {
            const CsIcon = COLD_ICONS[i % COLD_ICONS.length]
            return (
              <button key={i} onClick={() => startColdStart(cs)} className="group text-left">
                <Card hover className="flex h-full flex-col p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="grid h-8 w-8 place-items-center rounded-lg bg-zc-red-50 text-zc-red">
                      <CsIcon size={15} />
                    </div>
                    <ArrowUpRight size={16} className="text-zc-text-3 transition-colors group-hover:text-zc-red" />
                  </div>
                  <p className="text-[13.5px] font-semibold leading-snug tracking-tight text-zc-text">{td(cs.title)}</p>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-zc-text-2">{td(cs.desc)}</p>
                </Card>
              </button>
            )
          })}
        </div>
      </div>

      {/* capability strip */}
      <div className="mx-auto mt-5 max-w-4xl">
        <Card className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
          <div className="flex items-center gap-2">
            <Sparkles size={15} className="text-zc-red" />
            <span className="text-[12.5px] font-semibold text-zc-text">{currentAgent.name} {t('chat.agentCan', 'can')}</span>
          </div>
          {currentAgent.skills.map((s) => (
            <button
              key={s}
              onClick={() =>
                openModal({
                  title: td(s),
                  subtitle: `${currentAgent.name} · ${td(currentAgent.role)}`,
                  size: 'md',
                  render: () => (
                    <div className="px-6 py-5">
                      <p className="text-[13.5px] leading-relaxed text-zc-text-2">{td(currentAgent.bio)}</p>
                      <Divider className="my-4" />
                      <Eyebrow className="mb-2.5">{t('chat.connectorsUsed', 'Connectors used')}</Eyebrow>
                      <div className="flex flex-wrap gap-1.5">
                        {currentAgent.connectors.map((c) => (
                          <Tag key={c}>{c}</Tag>
                        ))}
                      </div>
                      <Eyebrow className="mb-2.5 mt-4">{t('chat.typicalDeliverables', 'Typical deliverables')}</Eyebrow>
                      <div className="flex flex-wrap gap-1.5">
                        {currentAgent.deliverables.map((d) => (
                          <Pill key={d} tone="neutral">
                            {td(d)}
                          </Pill>
                        ))}
                      </div>
                    </div>
                  ),
                  footer: (c) => (
                    <div className="flex justify-end">
                      <Button variant="primary" size="sm" onClick={c}>
                        {t('chat.gotIt', 'Got it')}
                      </Button>
                    </div>
                  ),
                })
              }
              className="text-[12.5px] text-zc-text-2 transition-colors hover:text-zc-red"
            >
              {td(s)}
            </button>
          ))}
        </Card>
      </div>

      {/* recent sessions */}
      <div className="mx-auto mt-9 max-w-4xl">
        <div className="mb-3 flex items-center justify-between">
          <Eyebrow>{t('chat.recentSessions', 'Recent sessions')}</Eyebrow>
          <span className="flex items-center gap-1.5 text-[11.5px] text-zc-text-3">
            <History size={13} /> {currentAgent.name}
          </span>
        </div>
        {(SESSIONS[currentAgent.id] || []).length === 0 ? (
          <Card>
            <EmptyState
              icon={MessageSquarePlus}
              title={t('chat.noSessionsYet', 'No sessions yet')}
              body={`${t('chat.startChatWith', 'Start a chat with')} ${currentAgent.name} ${t('chat.andItShowsUp', 'and it will show up here.')}`}
              action={
                <Button variant="secondary" size="sm" icon={Plus} onClick={() => input.trim() ? send() : startColdStart(currentAgent.coldStarts[0])}>
                  {t('chat.startATask', 'Start a task')}
                </Button>
              }
            />
          </Card>
        ) : (
          <Card className="divide-y divide-zc-line p-0">
            {SESSIONS[currentAgent.id].map((s) => (
              <button
                key={s.id}
                onClick={() => navigate(`/app/chat/${currentAgent.id}?s=${s.id}`)}
                className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-zc-canvas"
              >
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-zc-canvas-2 text-zc-text-2">
                  <History size={15} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-zc-text">{td(s.title)}</p>
                  <p className="truncate text-[12px] text-zc-text-3">{td(s.preview)}</p>
                </div>
                <span className="shrink-0 font-mono text-[10.5px] uppercase tracking-wide text-zc-text-3">{s.when}</span>
                <ArrowRight size={15} className="shrink-0 text-zc-text-3" />
              </button>
            ))}
          </Card>
        )}
      </div>
    </div>
  )
}

/* PickerWrap: stateful wrapper so the drawer can track checkbox selection */
function PickerWrap({ initial, agent, onChange }) {
  const [picked, setPicked] = useState(initial)
  useEffect(() => {
    onChange(picked)
  }, [picked, onChange])
  return <LibraryPicker agent={agent} picked={picked} setPicked={setPicked} />
}
