import { useState } from 'react'
import { FileText, Table, Presentation, Image as ImageIcon, Video, Bell, Zap, Calendar, Repeat } from 'lucide-react'
import { ALL_AGENTS } from '../lib/agents.js'
import { CONNECTORS, FILES, MCP_SOURCES } from '../lib/data.js'
import { Field, Input, Textarea, Select, Segmented, Toggle, Button, AgentAvatar, cn } from './ui.jsx'
import { useOverlay } from './overlay.jsx'
import { useLang } from '../lib/i18n.jsx'

const OUTPUTS = [
  { id: 'doc', label: 'Document', labelKey: 'ntf.outputDoc', icon: FileText },
  { id: 'sheet', label: 'Spreadsheet', labelKey: 'ntf.outputSheet', icon: Table },
  { id: 'ppt', label: 'Presentation', labelKey: 'ntf.outputPpt', icon: Presentation },
  { id: 'image', label: 'Image', labelKey: 'ntf.outputImage', icon: ImageIcon },
  { id: 'video', label: 'Video', labelKey: 'ntf.outputVideo', icon: Video },
  { id: 'notify', label: 'Notification', labelKey: 'ntf.outputNotify', icon: Bell },
]

export default function NewTaskForm({ onClose, defaultAgent = 'atlas' }) {
  const { t } = useLang()
  const { toast } = useOverlay()
  const [name, setName] = useState('')
  const [agentId, setAgentId] = useState(defaultAgent)
  const [desc, setDesc] = useState('')
  const [ctx, setCtx] = useState(new Set())
  const [runMode, setRunMode] = useState('now')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('09:00')
  const [freq, setFreq] = useState('Daily')
  const [autoRun, setAutoRun] = useState(true)
  const [outputs, setOutputs] = useState(new Set(['doc']))

  const toggle = (setFn, set, id) => {
    const next = new Set(set)
    next.has(id) ? next.delete(id) : next.add(id)
    setFn(next)
  }

  const agent = ALL_AGENTS.find((a) => a.id === agentId)
  const ctxItems = [
    ...CONNECTORS.filter((c) => c.status === 'connected').slice(0, 6).map((c) => ({ id: 'c-' + c.id, label: c.name, group: t('ntf.groupConnector', 'Connector') })),
    ...MCP_SOURCES.map((m) => ({ id: 'm-' + m.id, label: m.name, group: t('ntf.groupMcp', 'MCP') })),
    ...FILES.slice(0, 6).map((f) => ({ id: 'f-' + f.id, label: f.name, group: t('ntf.groupFile', 'File') })),
  ]

  const submit = () => {
    toast({ title: t('ntf.toastCreatedTitle', 'Task created'), desc: `${name || t('ntf.untitledTask', 'Untitled task')} · ${t('ntf.assignedTo', 'assigned to')} ${agent?.name}`, tone: 'success' })
    onClose?.()
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-5 px-6 py-5">
        <Field label={t('ntf.taskNameLabel', 'Task name')} required>
          <Input placeholder={t('ntf.taskNamePlaceholder', 'e.g. Weekly opportunity report')} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>

        <Field label={t('ntf.responsibleAgentLabel', 'Responsible agent')} required>
          <div className="flex items-center gap-3 rounded-lg border border-zc-line bg-zc-canvas/50 p-2 pr-3">
            {agent && <AgentAvatar agent={agent} size={34} />}
            <Select value={agentId} onChange={(e) => setAgentId(e.target.value)} className="border-0 bg-transparent focus:ring-0">
              {ALL_AGENTS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} · {a.role}
                </option>
              ))}
            </Select>
          </div>
        </Field>

        <Field label={t('ntf.descLabel', 'What should they do?')} hint={t('ntf.descHint', 'Describe the goal in plain language — the agent plans the steps.')}>
          <Textarea rows={3} placeholder={t('ntf.descPlaceholder', 'Describe the outcome you want — e.g. what to analyze, draft, or prepare.')} value={desc} onChange={(e) => setDesc(e.target.value)} />
        </Field>

        <Field label={t('ntf.dataContextLabel', 'Data context')} hint={t('ntf.dataContextHint', 'Pick the sources the agent may read for this task.')}>
          <div className="flex flex-wrap gap-1.5">
            {ctxItems.map((it) => {
              const on = ctx.has(it.id)
              return (
                <button
                  key={it.id}
                  onClick={() => toggle(setCtx, ctx, it.id)}
                  className={cn('inline-flex max-w-[14rem] items-center gap-1.5 truncate rounded-md border px-2 py-1 text-[12px] font-medium transition-colors', on ? 'border-zc-red/40 bg-zc-red-50 text-zc-red' : 'border-zc-line bg-zc-paper text-zc-text-2 hover:bg-zc-canvas')}
                >
                  <span className="font-mono text-[9.5px] uppercase tracking-wide opacity-60">{it.group}</span>
                  <span className="truncate">{it.label}</span>
                </button>
              )
            })}
          </div>
        </Field>

        <Field label={t('ntf.runModeLabel', 'Run mode')}>
          <Segmented
            value={runMode}
            onChange={setRunMode}
            options={[
              { value: 'now', label: t('ntf.runNow', 'Run now') },
              { value: 'scheduled', label: t('ntf.scheduled', 'Scheduled') },
              { value: 'recurring', label: t('ntf.recurring', 'Recurring') },
            ]}
          />
          {runMode === 'scheduled' && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
          )}
          {runMode === 'recurring' && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Select value={freq} onChange={(e) => setFreq(e.target.value)}>
                {[
                  { value: 'Hourly', label: t('ntf.freqHourly', 'Hourly') },
                  { value: 'Daily', label: t('ntf.freqDaily', 'Daily') },
                  { value: 'Weekly', label: t('ntf.freqWeekly', 'Weekly') },
                  { value: 'Monthly', label: t('ntf.freqMonthly', 'Monthly') },
                  { value: 'Custom cron', label: t('ntf.freqCustomCron', 'Custom cron') },
                ].map((f) => (
                  <option key={f.value} value={f.value}>{f.label}</option>
                ))}
              </Select>
              <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
          )}
        </Field>

        <Field label={t('ntf.approvalPolicyLabel', 'Approval policy')}>
          <div className="flex items-center justify-between rounded-lg border border-zc-line px-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <Zap size={15} className="text-zc-text-3" />
              <div>
                <p className="text-[13px] font-medium text-zc-text">{autoRun ? t('ntf.autoRun', 'Auto-run') : t('ntf.requireConfirmation', 'Require my confirmation')}</p>
                <p className="text-[11.5px] text-zc-text-3">{autoRun ? t('ntf.autoRunDesc', 'Agent executes and ships automatically') : t('ntf.requireConfirmationDesc', 'Agent prepares, then waits for approval')}</p>
              </div>
            </div>
            <Toggle checked={autoRun} onChange={setAutoRun} />
          </div>
        </Field>

        <Field label={t('ntf.expectedOutputLabel', 'Expected output')}>
          <div className="grid grid-cols-3 gap-1.5">
            {OUTPUTS.map((o) => {
              const on = outputs.has(o.id)
              return (
                <button
                  key={o.id}
                  onClick={() => toggle(setOutputs, outputs, o.id)}
                  className={cn('flex items-center gap-2 rounded-lg border px-2.5 py-2 text-[12.5px] font-medium transition-colors', on ? 'border-zc-red/40 bg-zc-red-50 text-zc-red' : 'border-zc-line bg-zc-paper text-zc-text-2 hover:bg-zc-canvas')}
                >
                  <o.icon size={14} />
                  {t(o.labelKey, o.label)}
                </button>
              )
            })}
          </div>
        </Field>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-zc-line bg-zc-canvas/60 px-6 py-3.5">
        <span className="flex items-center gap-1.5 text-[12px] text-zc-text-3">
          {runMode === 'now' ? <Zap size={13} /> : runMode === 'recurring' ? <Repeat size={13} /> : <Calendar size={13} />}
          {runMode === 'now' ? t('ntf.runsImmediately', 'Runs immediately') : runMode === 'recurring' ? `${freq} ${t('ntf.at', 'at')} ${time}` : `${t('ntf.onceAt', 'Once at')} ${time}`}
        </span>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onClose}>{t('ntf.cancel', 'Cancel')}</Button>
          <Button variant="red" onClick={submit} disabled={!name}>{t('ntf.createTask', 'Create task')}</Button>
        </div>
      </div>
    </div>
  )
}
