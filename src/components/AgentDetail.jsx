// Shared agent profile drawer body — used by Workbench (team cards) and Billing (hired specialists).
// Reuse this anywhere you need the "click an agent → see its profile" drawer.
import { Link } from 'react-router-dom'
import { FileText, Table, Presentation, Image as ImageIcon, Video, Archive, File } from 'lucide-react'
import { Eyebrow, Pill, Tag, KPI, StatusPill, StatusDot, cn } from './ui.jsx'
import { SESSIONS, FILES } from '../lib/data.js'
import { useLang } from '../lib/i18n.jsx'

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

export function AgentDetailBody({ agent }) {
  const { t, td } = useLang()
  const sessions = SESSIONS[agent.id] || []
  const deliverables = FILES.filter((f) => f.agent === agent.id).slice(0, 4)
  return (
    <div className="flex flex-col">
      {/* business-card render */}
      <div className="relative m-6 mb-0 overflow-hidden rounded-2xl bg-zc-ink ring-1 ring-zc-line">
        <img src={agent.card || agent.render} alt={agent.name} className="h-44 w-full object-cover opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-t from-zc-ink/85 via-zc-ink/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/55">{agent.kind === 'orchestrator' ? t('ad.kindOrchestrator', 'Orchestrator') : t('ad.kindDigitalEmployee', 'Digital employee')}</p>
            <p className="mt-1 text-[22px] font-semibold tracking-tight text-white">{agent.name}</p>
            <p className="text-[13px] text-white/65">{td(agent.role)}</p>
          </div>
          <StatusPill status={agent.status} />
        </div>
      </div>

      <div className="space-y-6 px-6 py-6">
        <p className="text-[13.5px] leading-relaxed text-zc-text-2">{td(agent.bio || agent.short)}</p>

        <div className="rounded-xl border border-zc-line bg-zc-canvas/50 px-4 py-3">
          <div className="flex items-center gap-2 text-[12.5px]">
            <StatusDot status={agent.status} pulse />
            <span className="font-medium text-zc-text">{t('ad.currently', 'Currently')}</span>
            <span className="text-zc-text-2">{td(agent.currentWork)}</span>
          </div>
        </div>

        {agent.kpis?.length > 0 && (
          <div>
            <Eyebrow className="mb-3">{t('ad.performance', 'Performance')}</Eyebrow>
            <div className="grid grid-cols-3 gap-3">
              {agent.kpis.map((k) => (
                <div key={k.label} className="rounded-xl border border-zc-line bg-zc-paper p-3.5">
                  <KPI label={td(k.label)} value={k.value} />
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <Eyebrow className="mb-2.5">{t('ad.skills', 'Skills')}</Eyebrow>
          <div className="flex flex-wrap gap-1.5">
            {agent.skills?.map((s) => <Pill key={s} tone="neutral">{td(s)}</Pill>)}
          </div>
        </div>

        <div>
          <Eyebrow className="mb-2.5">{t('ad.connectors', 'Connectors')}</Eyebrow>
          <div className="flex flex-wrap gap-1.5">
            {agent.connectors?.map((c) => <Tag key={c}>{c}</Tag>)}
            {agent.platforms?.map((p) => <Pill key={p} tone="outline">{p}</Pill>)}
          </div>
        </div>

        <div>
          <Eyebrow className="mb-2.5">{t('ad.recentSessions', 'Recent sessions')}</Eyebrow>
          <div className="space-y-1.5">
            {sessions.length === 0 && <p className="text-[12.5px] text-zc-text-3">{t('ad.noChatHistory', 'No chat history yet.')}</p>}
            {sessions.map((s) => (
              <Link key={s.id} to={`/app/chat/${agent.id}?s=${s.id}`} className="block rounded-xl border border-zc-line bg-zc-paper p-3 transition-colors hover:bg-zc-canvas">
                <div className="flex items-center justify-between">
                  <p className="truncate text-[13px] font-medium text-zc-text">{td(s.title)}</p>
                  <span className="ml-3 shrink-0 font-mono text-[10.5px] text-zc-text-3">{s.when}</span>
                </div>
                <p className="mt-0.5 truncate text-[12px] text-zc-text-2">{td(s.preview)}</p>
              </Link>
            ))}
          </div>
        </div>

        {deliverables.length > 0 && (
          <div>
            <Eyebrow className="mb-2.5">{t('ad.recentDeliverables', 'Recent deliverables')}</Eyebrow>
            <div className="space-y-1.5">
              {deliverables.map((f) => {
                const Icon = FILE_ICON[f.type] || File
                return (
                  <div key={f.id} className="flex items-center gap-3 rounded-xl border border-zc-line bg-zc-paper p-2.5">
                    <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-lg', FILE_TONE[f.type])}><Icon size={15} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-medium text-zc-text">{td(f.name)}</p>
                      <p className="text-[11px] text-zc-text-3">{f.size} · {f.date}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AgentDetailBody
