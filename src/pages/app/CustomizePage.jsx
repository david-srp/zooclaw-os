import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Puzzle, Upload, Boxes, Plus, Database, Server, MonitorSmartphone, FolderUp,
  Plug, Link2, RefreshCw, Trash2, Unlink, ShieldCheck, Globe, KeyRound, Wifi,
  CheckCircle2, AlertTriangle, HardDrive, AppWindow, FolderOpen,
  Settings2, Lock, Sparkles, ChevronRight, Power, Check, Users,
} from 'lucide-react'
import {
  Button, IconButton, Card, Divider, Eyebrow, Emph, SectionHeading, Pill,
  StatusPill, AgentAvatar, Field, Input, Select, Toggle,
  Checkbox, Segmented, Tabs, EmptyState, Spinner, cn,
} from '../../components/ui.jsx'
import { useOverlay } from '../../components/overlay.jsx'
import { useLang } from '../../lib/i18n.jsx'
import { ALL_AGENTS, agentById } from '../../lib/agents.js'
import {
  SKILLS, MCP_SOURCES, MCP_PRESETS, DESKTOP_SOURCES, CONNECTORS,
  CONNECTOR_CATEGORIES, CONNECTOR_DESC, ACCOUNT,
} from '../../lib/data.js'

/* ============================================================ shared helpers */

function BoundAvatars({ ids = [], size = 22, max = 5 }) {
  const { t } = useLang()
  const agents = ids.map(agentById).filter(Boolean)
  if (agents.length === 0)
    return <span className="text-[11.5px] text-zc-text-3">{t('cust.noAgentsBound', 'No agents bound')}</span>
  const shown = agents.slice(0, max)
  const extra = agents.length - shown.length
  return (
    <div className="flex items-center -space-x-1.5">
      {shown.map((a) => (
        <span key={a.id} title={a.name} className="ring-2 ring-zc-paper rounded-[7px]">
          <AgentAvatar agent={a} size={size} rounded="rounded-[6px]" />
        </span>
      ))}
      {extra > 0 && (
        <span
          className="grid place-items-center rounded-[6px] bg-zc-canvas-2 text-[10px] font-semibold text-zc-text-2 ring-2 ring-zc-paper"
          style={{ width: size, height: size }}
        >
          +{extra}
        </span>
      )}
    </div>
  )
}

function MetaRow({ icon: Icon, label, value, mono }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <span className="flex items-center gap-2 text-[12.5px] text-zc-text-2">
        {Icon && <Icon size={14} className="text-zc-text-3" />}
        {label}
      </span>
      <span className={cn('truncate text-[12.5px] font-medium text-zc-text', mono && 'font-mono text-[11.5px]')}>{value}</span>
    </div>
  )
}

// Global-scope notice — Data sources & Connectors are workspace-wide (no per-agent binding).
function GlobalScopeNote({ children }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-zc-line bg-zc-canvas/50 p-3.5">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-zc-ink text-white"><Users size={15} /></span>
      <p className="text-[12.5px] leading-relaxed text-zc-text-2">{children}</p>
    </div>
  )
}

// Reusable agent-binding checklist with an "All agents" master row. (Skills only.)
function AgentBindList({ selected, onChange, includeAll = true }) {
  const { t } = useLang()
  const allIds = ALL_AGENTS.map((a) => a.id)
  const allOn = selected.length === ALL_AGENTS.length
  const toggle = (id) => {
    onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id])
  }
  const toggleAll = () => onChange(allOn ? [] : allIds)
  return (
    <div className="overflow-hidden rounded-xl border border-zc-line">
      {includeAll && (
        <>
          <button
            onClick={toggleAll}
            className="flex w-full items-center gap-3 bg-zc-canvas/60 px-3.5 py-2.5 text-left transition-colors hover:bg-zc-canvas"
          >
            <Checkbox checked={allOn} onChange={toggleAll} />
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-zc-ink text-white">
              <Sparkles size={14} />
            </span>
            <span className="flex-1">
              <span className="block text-[13px] font-medium text-zc-text">{t('cust.allAgents', 'All agents')}</span>
              <span className="block text-[11.5px] text-zc-text-3">{t('cust.allAgentsSub', 'Make available to every digital employee')}</span>
            </span>
          </button>
          <Divider />
        </>
      )}
      <div className="max-h-64 overflow-y-auto">
        {ALL_AGENTS.map((a, i) => {
          const on = selected.includes(a.id)
          return (
            <button
              key={a.id}
              onClick={() => toggle(a.id)}
              className={cn(
                'flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-zc-canvas/70',
                i !== 0 && 'border-t border-zc-line',
              )}
            >
              <Checkbox checked={on} onChange={() => toggle(a.id)} />
              <AgentAvatar agent={a} size={28} rounded="rounded-lg" />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="truncate text-[13px] font-medium text-zc-text">{a.name}</span>
                  {a.kind === 'orchestrator' && <Pill tone="red">{t('cust.lead', 'Lead')}</Pill>}
                </span>
                <span className="block truncate text-[11.5px] text-zc-text-3">{a.role}</span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ============================================================ SKILL TAB */

function SkillTab() {
  const { t, td } = useLang()
  const { openModal, openDrawer, confirm, toast } = useOverlay()
  // Skills shipped with ZooClaw are "built-in" and IP-protected: they cannot be
  // edited, disabled, or removed. Only newly installed skills are editable.
  const [skills, setSkills] = useState(() =>
    SKILLS.map((s) => ({ ...s, boundAgents: [...s.boundAgents], builtin: true })),
  )

  const updateSkill = (id, patch) =>
    setSkills((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))

  const toggleEnabled = (s) => {
    if (s.builtin) return
    updateSkill(s.id, { enabled: !s.enabled })
    toast({
      title: s.enabled ? t('cust.toastSkillDisabled', 'Skill disabled') : t('cust.toastSkillEnabled', 'Skill enabled'),
      desc: `${s.name} ${s.enabled ? t('cust.toastSkillNowOff', 'is now off for bound agents') : t('cust.toastSkillNowLive', 'is now live for bound agents')}`,
      tone: s.enabled ? 'info' : 'success',
    })
  }

  /* ---- Install skill modal ---- */
  const openInstall = () =>
    openModal({
      title: t('cust.installSkill', 'Install skill'),
      subtitle: t('cust.installSkillSub', 'Add a new capability alongside the protected built-ins'),
      size: 'lg',
      render: (close) => <InstallSkillModalWrap close={close} />,
    })

  function InstallSkillModalWrap({ close }) {
    const [name, setName] = useState('')
    const [source, setSource] = useState('upload')
    const [bind, setBind] = useState([])
    return (
      <div className="flex flex-col">
        <div className="space-y-5 px-6 py-5">
          <div className="flex items-start gap-3 rounded-xl border border-zc-line bg-zc-canvas/50 p-3.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-zc-red-50 text-zc-red"><Puzzle size={17} /></span>
            <p className="text-[12.5px] leading-relaxed text-zc-text-2">
              {t('cust.installSkillInfo1', 'Skills add a')} <Emph>{t('cust.installSkillInfoEmph', 'repeatable capability')}</Emph> {t('cust.installSkillInfo2', 'to your agents — a packaged workflow, prompt and tool set they can call. Your built-in skills stay protected; installed skills sit alongside them and bind to the employees you choose.')}
            </p>
          </div>
          <Field label={t('cust.skillNameLabel', 'Skill name')} required>
            <Input autoFocus placeholder={t('cust.skillNamePlaceholder', 'e.g. Bundle Margin Calculator')} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label={t('cust.sourceLabel', 'Source')}>
            <Segmented
              value={source}
              onChange={setSource}
              options={[{ value: 'upload', label: t('cust.sourceUpload', 'Upload') }, { value: 'registry', label: t('cust.sourceRegistry', 'From registry') }]}
            />
            {source === 'upload' ? (
              <button
                onClick={() => toast({ title: t('cust.toastFilePicker', 'File picker opened'), desc: t('cust.toastSelectSkillBundle', 'Select a .skill bundle to upload'), tone: 'info' })}
                className="mt-3 flex w-full flex-col items-center gap-2 rounded-xl border border-dashed border-zc-line-strong bg-zc-canvas/40 px-4 py-7 text-center transition-colors hover:border-zc-red/40 hover:bg-zc-red-50/40"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-zc-canvas-2 text-zc-text-3"><Upload size={18} /></span>
                <span className="text-[13px] font-medium text-zc-text">{t('cust.dropSkillBundle', 'Drop a .skill bundle or browse')}</span>
                <span className="text-[11.5px] text-zc-text-3">{t('cust.skillBundleHint', 'ZIP up to 50 MB · validated on install')}</span>
              </button>
            ) : (
              <div className="mt-3 space-y-1.5">
                {['Bundle Margin Calculator', 'FBA Fee Estimator', 'Returns Root-Cause', 'Brand Voice Pack'].map((r) => (
                  <button
                    key={r}
                    onClick={() => setName(r)}
                    className={cn(
                      'flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors',
                      name === r ? 'border-zc-red/40 bg-zc-red-50 text-zc-red' : 'border-zc-line bg-zc-paper text-zc-text-2 hover:bg-zc-canvas',
                    )}
                  >
                    <span className="flex items-center gap-2 text-[13px] font-medium">
                      <Boxes size={14} className="opacity-70" />{r}
                    </span>
                    {name === r ? <CheckCircle2 size={15} /> : <Plus size={14} className="opacity-50" />}
                  </button>
                ))}
              </div>
            )}
          </Field>
          <Field label={t('cust.bindToAgents', 'Bind to agents')} hint={t('cust.bindToAgentsHint', 'You can change this anytime from the skill detail.')}>
            <AgentBindList selected={bind} onChange={setBind} />
          </Field>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-zc-line bg-zc-canvas/60 px-6 py-3.5">
          <span className="text-[12px] text-zc-text-3">{bind.length} {bind.length === 1 ? t('cust.agentSelectedSingular', 'agent selected') : t('cust.agentSelectedPlural', 'agents selected')}</span>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={close}>{t('cust.cancel', 'Cancel')}</Button>
            <Button
              variant="red"
              icon={Puzzle}
              disabled={!name}
              onClick={() => {
                setSkills((prev) => [
                  {
                    id: 'sk-' + Date.now(),
                    name,
                    desc: source === 'upload' ? t('cust.uploadedSkillBundle', 'Uploaded skill bundle') : t('cust.installedFromRegistry', 'Installed from registry'),
                    enabled: true,
                    boundAgents: bind,
                    builtin: false,
                    scope: bind.length === ALL_AGENTS.length ? t('cust.scopeAllAgents', 'All agents') : bind.length ? t('cust.scopeSelected', 'Selected') : t('cust.scopeUnbound', 'Unbound'),
                  },
                  ...prev,
                ])
                toast({ title: t('cust.toastSkillInstalled', 'Skill installed'), desc: `${name} ${t('cust.toastAddedToWorkspace', 'added to your workspace')}`, tone: 'success' })
                close()
              }}
            >
              {t('cust.installSkill', 'Install skill')}
            </Button>
          </div>
        </div>
      </div>
    )
  }

  /* ---- Skill detail drawer ---- */
  function SkillDetailBody({ skill, close }) {
    const live = skills.find((s) => s.id === skill.id) || skill
    const [bind, setBind] = useState(live.boundAgents)
    const [enabled, setEnabled] = useState(live.enabled)
    const locked = live.builtin
    return (
      <div className="flex flex-col">
        <div className="space-y-5 px-6 py-5">
          {/* editorial dark header tile */}
          <div className="relative overflow-hidden rounded-2xl bg-zc-ink ring-1 ring-zc-line">
            <div className="absolute inset-0 opacity-[0.08]" style={{ backgroundImage: 'radial-gradient(circle at 18% 20%, #D53A49 0, transparent 50%)' }} />
            <div className="relative flex items-start justify-between gap-4 p-5">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/55">{t('cust.skillEyebrow', 'Skill')} · {live.scope}</span>
                <p className="mt-2 text-[18px] font-semibold tracking-tight text-white">{td(live.name)}</p>
                <p className="mt-1 max-w-sm text-[12.5px] leading-relaxed text-white/60">{td(live.desc)}</p>
              </div>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-white ring-1 ring-white/15">{locked ? <Lock size={17} /> : <Puzzle size={18} />}</span>
            </div>
          </div>

          {locked && (
            <div className="flex items-start gap-2.5 rounded-xl border border-zc-line bg-zc-canvas/50 p-3.5">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-zc-text-2" />
              <p className="text-[12.5px] leading-relaxed text-zc-text-2">
                <span className="font-semibold text-zc-text">{t('cust.builtinProtectedTitle', 'Built-in skill — protected.')}</span> {t('cust.builtinProtectedBody', 'This capability ships with ZooClaw and is always on for its agents. It can’t be edited, disabled, or removed. You can install your own skills to extend the team.')}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between rounded-xl border border-zc-line px-4 py-3">
            <div className="flex items-center gap-2.5">
              <Power size={15} className={enabled ? 'text-zc-red' : 'text-zc-text-3'} />
              <div>
                <p className="text-[13px] font-medium text-zc-text">{enabled ? t('cust.enabled', 'Enabled') : t('cust.disabled', 'Disabled')}</p>
                <p className="text-[11.5px] text-zc-text-3">{locked ? t('cust.builtinAlwaysAvailable', 'Built-in — always available') : enabled ? t('cust.boundAgentsCanCall', 'Bound agents can call this skill') : t('cust.hiddenFromAll', 'Hidden from all agents')}</p>
              </div>
            </div>
            {locked ? (
              <Pill tone="neutral"><Lock size={11} /> {t('cust.builtin', 'Built-in')}</Pill>
            ) : (
              <Toggle checked={enabled} onChange={(v) => { setEnabled(v); updateSkill(live.id, { enabled: v }) }} />
            )}
          </div>

          <div>
            <Eyebrow className="mb-2">{t('cust.aboutThisSkill', 'About this skill')}</Eyebrow>
            <p className="text-[13px] leading-relaxed text-zc-text-2">
              {td(live.desc)}. {t('cust.skillRunDesc', 'When invoked, the agent loads this skill’s packaged steps and tools, then returns a structured result into the active task. Run time is metered against your shared Work Hours.')}
            </p>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <Eyebrow>{locked ? t('cust.usedByAgents', 'Used by agents') : t('cust.bindToAgents', 'Bind to agents')}</Eyebrow>
              <span className="text-[11.5px] text-zc-text-3">{(locked ? live.boundAgents : bind).length} {locked ? t('cust.agentsLower', 'agents') : t('cust.selectedLower', 'selected')}</span>
            </div>
            {locked ? (
              <div className="rounded-xl border border-zc-line bg-zc-canvas/40 px-4 py-3">
                <BoundAvatars ids={live.boundAgents} size={26} />
              </div>
            ) : (
              <AgentBindList
                selected={bind}
                onChange={(next) => {
                  setBind(next)
                  updateSkill(live.id, {
                    boundAgents: next,
                    scope: next.length === ALL_AGENTS.length ? t('cust.scopeAllAgents', 'All agents') : next.length ? t('cust.scopeSelected', 'Selected') : t('cust.scopeUnbound', 'Unbound'),
                  })
                }}
              />
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-zc-line bg-zc-canvas/60 px-6 py-3.5">
          {locked ? (
            <span className="flex items-center gap-1.5 text-[12px] text-zc-text-3"><Lock size={12} /> {t('cust.protectedBuiltin', 'Protected built-in')}</span>
          ) : (
            <Button
              variant="ghost"
              icon={Unlink}
              onClick={() => {
                setBind([])
                updateSkill(live.id, { boundAgents: [], scope: t('cust.scopeUnbound', 'Unbound') })
                toast({ title: t('cust.toastSkillUnbound', 'Skill unbound'), desc: `${live.name} ${t('cust.toastRemovedFromAll', 'removed from all agents')}`, tone: 'info' })
              }}
            >
              {t('cust.unbindAll', 'Unbind all')}
            </Button>
          )}
          <div className="flex gap-2">
            {!locked && (
              <Button
                variant="danger"
                icon={Trash2}
                onClick={() =>
                  confirm({
                    title: `${t('cust.deleteConfirmPrefix', 'Delete')} ${live.name}?`,
                    body: t('cust.deleteSkillBody', 'This removes the skill from your workspace and unbinds it from every agent. This cannot be undone.'),
                    confirmLabel: t('cust.deleteSkillConfirm', 'Delete skill'),
                    tone: 'danger',
                    onConfirm: () => {
                      setSkills((prev) => prev.filter((s) => s.id !== live.id))
                      toast({ title: t('cust.toastSkillDeleted', 'Skill deleted'), desc: live.name, tone: 'error' })
                      close()
                    },
                  })
                }
              >
                {t('cust.delete', 'Delete')}
              </Button>
            )}
            <Button variant="primary" onClick={close}>{t('cust.done', 'Done')}</Button>
          </div>
        </div>
      </div>
    )
  }

  const openSkillDetail = (skill) =>
    openDrawer({
      title: skill.name,
      subtitle: skill.desc,
      width: 'md',
      render: (close) => <SkillDetailBody skill={skill} close={close} />,
    })

  const builtinCount = skills.filter((s) => s.builtin).length

  return (
    <div className="space-y-5">
      <SectionHeading
        eyebrow={t('cust.capabilities', 'Capabilities')}
        title={t('cust.skillsTitle', 'Skills')}
        sub={`${builtinCount} ${t('cust.skillsSub', 'protected built-in skills ship with your agents. Install your own to extend the team — built-ins can\'t be edited or removed.')}`}
        action={<Button variant="red" icon={Plus} onClick={openInstall}>{t('cust.installSkill', 'Install skill')}</Button>}
      />

      <Card className="overflow-hidden">
        <div className="hidden items-center gap-4 border-b border-zc-line px-5 py-2.5 md:flex">
          <span className="flex-1 zc-eyebrow">{t('cust.colSkill', 'Skill')}</span>
          <span className="w-24 zc-eyebrow">{t('cust.colScope', 'Scope')}</span>
          <span className="w-40 zc-eyebrow">{t('cust.colAgents', 'Agents')}</span>
          <span className="w-16 text-right zc-eyebrow">{t('cust.colOn', 'On')}</span>
          <span className="w-5" />
        </div>

        {skills.length === 0 ? (
          <EmptyState
            icon={Puzzle}
            title={t('cust.emptySkillsTitle', 'No skills installed')}
            body={t('cust.emptySkillsBody', 'Install a skill from the registry or upload your own bundle to extend your agents.')}
            action={<Button variant="red" size="sm" icon={Plus} onClick={openInstall}>{t('cust.installSkill', 'Install skill')}</Button>}
          />
        ) : (
          skills.map((s, i) => (
            <div key={s.id} className={cn('group flex items-center gap-4 px-5 py-3.5', i !== 0 && 'border-t border-zc-line')}>
              <button onClick={() => openSkillDetail(s)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', s.builtin ? 'bg-zc-ink text-white' : s.enabled ? 'bg-zc-red-50 text-zc-red' : 'bg-zc-canvas-2 text-zc-text-3')}>
                  {s.builtin ? <ShieldCheck size={16} /> : <Puzzle size={16} />}
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-[13.5px] font-medium text-zc-text">{td(s.name)}</span>
                    {s.builtin && <Pill tone="neutral"><Lock size={10} /> {t('cust.builtin', 'Built-in')}</Pill>}
                  </span>
                  <span className="block truncate text-[12px] text-zc-text-2">{td(s.desc)}</span>
                </span>
              </button>
              <div className="hidden w-24 md:block">
                <Pill tone={s.scope === 'All agents' ? 'red' : s.scope === 'Unbound' ? 'outline' : 'neutral'}>{s.scope}</Pill>
              </div>
              <div className="hidden w-40 md:block"><BoundAvatars ids={s.boundAgents} /></div>
              <div className="flex w-16 justify-end">
                {s.builtin ? (
                  <span title={t('cust.builtinAlwaysOn', 'Built-in — always on')} className="grid h-7 w-7 place-items-center rounded-lg bg-zc-canvas-2 text-zc-text-3"><Lock size={13} /></span>
                ) : (
                  <Toggle checked={s.enabled} onChange={() => toggleEnabled(s)} />
                )}
              </div>
              <IconButton icon={ChevronRight} onClick={() => openSkillDetail(s)} className="opacity-40 transition-opacity group-hover:opacity-100" />
            </div>
          ))
        )}
      </Card>
    </div>
  )
}

/* ============================================================ DATA TAB (global scope) */

function DataTab() {
  const { t, td } = useLang()
  const { openDrawer, openModal, confirm, toast } = useOverlay()
  const [mcps, setMcps] = useState(() => MCP_SOURCES.map((m) => ({ ...m })))

  const updateMcp = (id, patch) => setMcps((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)))

  const AUTH_OPTIONS = ['API Key', 'OAuth', 'None']

  /* ---- Add / manage MCP drawer (shared form body) — global scope, no per-agent binding ---- */
  function McpForm({ existing, close }) {
    const [name, setName] = useState(existing?.name || '')
    const [endpoint, setEndpoint] = useState(existing?.endpoint || '')
    const [preset, setPreset] = useState('Custom endpoint')
    const [auth, setAuth] = useState(existing?.auth || 'API Key')
    const [testing, setTesting] = useState(false)
    const [tested, setTested] = useState(false)

    const runTest = () => {
      if (!endpoint) {
        toast({ title: t('cust.toastEndpointRequired', 'Endpoint required'), desc: t('cust.toastEnterEndpoint', 'Enter an endpoint before testing'), tone: 'error' })
        return
      }
      setTesting(true)
      setTested(false)
      setTimeout(() => {
        setTesting(false)
        setTested(true)
        toast({ title: t('cust.toastConnSuccess', 'Connection successful'), desc: `${t('cust.toastReached', 'Reached')} ${name || t('cust.endpointWord', 'endpoint')} ${t('cust.toast4Tools', '· 4 tools discovered')}`, tone: 'success' })
      }, 1400)
    }

    return (
      <div className="flex flex-col">
        <div className="space-y-5 px-6 py-5">
          {!existing && (
            <Field label={t('cust.presetLabel', 'Preset')} hint={t('cust.presetHint', 'Start from a known system or build a custom endpoint.')}>
              <div className="flex flex-wrap gap-1.5">
                {MCP_PRESETS.map((p) => (
                  <button
                    key={p}
                    onClick={() => { setPreset(p); if (p !== 'Custom endpoint') setName(p) }}
                    className={cn(
                      'rounded-md border px-2.5 py-1 text-[12px] font-medium transition-colors',
                      preset === p ? 'border-zc-red/40 bg-zc-red-50 text-zc-red' : 'border-zc-line bg-zc-paper text-zc-text-2 hover:bg-zc-canvas',
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </Field>
          )}
          <Field label={t('cust.nameLabel', 'Name')} required>
            <Input placeholder={t('cust.namePlaceholder', 'e.g. Internal ERP (Inventory)')} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label={t('cust.endpointLabel', 'Endpoint')} required hint={t('cust.endpointHint', 'MCP server URL or sse:// stream.')}>
            <Input className="font-mono text-[12.5px]" placeholder="https://erp.meridian.io/mcp" value={endpoint} onChange={(e) => { setEndpoint(e.target.value); setTested(false) }} />
          </Field>
          <Field label={t('cust.authLabel', 'Authentication')}>
            <Select value={auth} onChange={(e) => setAuth(e.target.value)}>
              {AUTH_OPTIONS.map((a) => <option key={a}>{a}</option>)}
            </Select>
            {auth === 'API Key' && (
              <Input className="mt-2 font-mono text-[12.5px]" type="password" placeholder="sk-••••••••••••••••" />
            )}
            {auth === 'OAuth' && (
              <button
                onClick={() => toast({ title: t('cust.toastOauthOpened', 'OAuth flow opened'), desc: t('cust.toastAuthorizePopup', 'Authorize in the popup to continue'), tone: 'info' })}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-zc-line bg-zc-canvas/60 py-2 text-[12.5px] font-medium text-zc-text transition-colors hover:bg-zc-canvas"
              >
                <KeyRound size={14} /> {t('cust.authorizeWithOauth', 'Authorize with OAuth')}
              </button>
            )}
          </Field>

          <div className="rounded-xl border border-zc-line p-3.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[12.5px] font-medium text-zc-text"><Wifi size={14} className="text-zc-text-3" /> {t('cust.testConnection', 'Test connection')}</span>
              <Button variant="secondary" size="sm" onClick={runTest} disabled={testing}>
                {testing ? <><Spinner size={13} /> {t('cust.testing', 'Testing…')}</> : t('cust.runTest', 'Run test')}
              </Button>
            </div>
            {tested && (
              <div className="mt-2.5 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-[12px] font-medium text-emerald-700">
                <CheckCircle2 size={14} /> {t('cust.handshakeOk', 'Handshake OK · 4 tools · 18 ms latency')}
              </div>
            )}
          </div>

          <GlobalScopeNote>
            {t('cust.noteDataSources1', 'Data sources are')} <span className="font-semibold text-zc-text">{t('cust.workspaceWide', 'workspace-wide')}</span>. {t('cust.noteDataSources2', 'Once added, every agent can read from this source — access isn’t assigned per agent.')}
          </GlobalScopeNote>

          {existing && (
            <div className="rounded-xl border border-zc-line">
              <div className="px-4">
                <MetaRow icon={Server} label={t('cust.statusLabel', 'Status')} value={<StatusPill status={existing.status === 'connected' ? 'working' : existing.status === 'error' ? 'offline' : 'idle'} />} />
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-zc-line bg-zc-canvas/60 px-6 py-3.5">
          {existing ? (
            <Button
              variant="danger"
              icon={Trash2}
              onClick={() =>
                confirm({
                  title: `${t('cust.removeConfirmPrefix', 'Remove')} ${existing.name}?`,
                  body: t('cust.removeMcpBody', 'Every agent will lose access to this MCP source. You can re-add it later.'),
                  confirmLabel: t('cust.removeSourceConfirm', 'Remove source'),
                  tone: 'danger',
                  onConfirm: () => {
                    setMcps((prev) => prev.filter((m) => m.id !== existing.id))
                    toast({ title: t('cust.toastMcpRemoved', 'MCP source removed'), desc: existing.name, tone: 'error' })
                    close()
                  },
                })
              }
            >
              {t('cust.remove', 'Remove')}
            </Button>
          ) : (
            <span className="flex items-center gap-1.5 text-[12px] text-zc-text-3"><Users size={12} /> {t('cust.availableToAll', 'Available to all agents')}</span>
          )}
          <div className="flex gap-2">
            <Button variant="ghost" onClick={close}>{t('cust.cancel', 'Cancel')}</Button>
            <Button
              variant="red"
              icon={Plug}
              disabled={!name || !endpoint}
              onClick={() => {
                if (existing) {
                  updateMcp(existing.id, { name, endpoint, auth })
                  toast({ title: t('cust.toastMcpUpdated', 'MCP source updated'), desc: name, tone: 'success' })
                } else {
                  setMcps((prev) => [
                    ...prev,
                    { id: 'mcp-' + Date.now(), name, endpoint, auth, status: 'connected', desc: t('cust.customMcpSource', 'Custom MCP source') },
                  ])
                  toast({ title: t('cust.toastMcpAdded', 'MCP source added'), desc: `${name} ${t('cust.toastNowAvailableAll', 'is now available to all agents')}`, tone: 'success' })
                }
                close()
              }}
            >
              {existing ? t('cust.saveChanges', 'Save changes') : t('cust.addSource', 'Add source')}
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const openAddMcp = () =>
    openDrawer({ title: t('cust.addCustomMcp', 'Add custom MCP'), subtitle: t('cust.addCustomMcpSub', 'Connect an external system over MCP'), width: 'md', render: (close) => <McpForm close={close} /> })

  const openManageMcp = (m) =>
    openDrawer({ title: m.name, subtitle: t('cust.manageMcpSource', 'Manage MCP source'), width: 'md', render: (close) => <McpForm existing={m} close={close} /> })

  /* ---- Desktop connect modal ---- */
  const openDesktopConnect = (src) =>
    openModal({
      title: t('cust.connectViaDesktop', 'Connect via Desktop App'),
      subtitle: src.name,
      size: 'md',
      render: (close) => (
        <div className="space-y-5 px-6 py-5">
          <div className="relative overflow-hidden rounded-2xl bg-zc-ink ring-1 ring-zc-line">
            <div className="absolute inset-0 opacity-[0.08]" style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, #D53A49 0, transparent 55%)' }} />
            <div className="relative flex items-center gap-3.5 p-5">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 text-white ring-1 ring-white/15"><MonitorSmartphone size={20} /></span>
              <div>
                <p className="text-[15px] font-semibold tracking-tight text-white">ZooClaw Desktop</p>
                <p className="text-[12px] text-white/60">{t('cust.bridges', 'Bridges')} <Emph className="text-zc-red-50">{t('cust.localData', 'local data')}</Emph> {t('cust.toCloudWorkspace', 'to your cloud workspace')}</p>
              </div>
            </div>
          </div>
          <p className="text-[13px] leading-relaxed text-zc-text-2">
            {t('cust.desktopDesc1', 'Local files, databases, and browser sessions never leave your machine raw. The Desktop App runs a secure channel so agents can query')} <span className="font-medium text-zc-text">{td(src.name)}</span> {t('cust.desktopDesc2', 'on demand — without uploading the source data.')}
          </p>
          <div className="rounded-xl border border-zc-line">
            <div className="px-4">
              <MetaRow icon={HardDrive} label={t('cust.sourceType', 'Source type')} value={src.type} />
              <Divider />
              <MetaRow icon={Lock} label={t('cust.transport', 'Transport')} value={t('cust.encryptedTunnel', 'End-to-end encrypted tunnel')} />
              <Divider />
              <MetaRow icon={ShieldCheck} label={t('cust.dataResidency', 'Data residency')} value={t('cust.staysOnDevice', 'Stays on your device')} />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" onClick={close}>{t('cust.cancel', 'Cancel')}</Button>
            <Button
              variant="red"
              icon={MonitorSmartphone}
              onClick={() => { toast({ title: t('cust.toastDesktopReady', 'Desktop channel ready'), desc: `${src.name} ${t('cust.toastConnectedViaDesktop', 'connected via Desktop App')}`, tone: 'success' }); close() }}
            >
              {t('cust.openDesktopApp', 'Open Desktop App')}
            </Button>
          </div>
        </div>
      ),
    })

  /* ---- File cloud / upload ---- */
  const openUpload = () =>
    openModal({
      title: t('cust.uploadToCloud', 'Upload to Cloud Drive'),
      subtitle: t('cust.uploadToCloudSub', 'Add reference files to your workspace library'),
      size: 'md',
      render: (close) => (
        <div className="space-y-5 px-6 py-5">
          <button
            onClick={() => toast({ title: t('cust.toastFilePicker', 'File picker opened'), desc: t('cust.toastDropFiles', 'Drop files to upload to the library'), tone: 'info' })}
            className="flex w-full flex-col items-center gap-2.5 rounded-2xl border border-dashed border-zc-line-strong bg-zc-canvas/40 px-4 py-10 text-center transition-colors hover:border-zc-red/40 hover:bg-zc-red-50/40"
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-zc-canvas-2 text-zc-text-3"><FolderUp size={22} /></span>
            <span className="text-[14px] font-semibold text-zc-text">{t('cust.dragFiles', 'Drag files here or browse')}</span>
            <span className="text-[12px] text-zc-text-3">{t('cust.uploadHint', 'PDF, DOCX, CSV, images, video · up to 2 GB each')}</span>
          </button>
          <p className="text-[12.5px] leading-relaxed text-zc-text-2">
            {t('cust.uploadDesc1', 'Uploaded files land in the workspace')} <Emph>{t('cust.library', 'Library')}</Emph> {t('cust.uploadDesc2', 'and become selectable data context for any agent task.')}
          </p>
          <div className="flex items-center justify-between gap-2">
            <Button variant="secondary" as={Link} to="/app/library" icon={FolderOpen} onClick={close}>{t('cust.openLibrary', 'Open Library')}</Button>
            <Button variant="red" icon={Upload} onClick={() => { toast({ title: t('cust.toastUploadStarted', 'Upload started'), desc: t('cust.toastFilesQueued', '3 files queued to Cloud Drive'), tone: 'success' }); close() }}>{t('cust.uploadFiles', 'Upload files')}</Button>
          </div>
        </div>
      ),
    })

  const statusToPill = (s) => (s === 'connected' ? 'working' : s === 'error' ? 'offline' : 'idle')

  return (
    <div className="space-y-6">
      <GlobalScopeNote>
        {t('cust.dataTabNote1', 'Everything on this tab is')} <span className="font-semibold text-zc-text">{t('cust.sharedWorkspaceWide', 'shared workspace-wide')}</span>. {t('cust.dataTabNote2', 'Data sources connect once and are readable by every agent — there’s no per-agent assignment to manage.')}
      </GlobalScopeNote>

      {/* (a) MCP External Systems */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-zc-canvas-2 text-zc-text-2"><Server size={17} /></span>
            <div>
              <p className="text-[14.5px] font-semibold tracking-tight text-zc-text">{t('cust.mcpExternalSystems', 'MCP External Systems')}</p>
              <p className="text-[12.5px] text-zc-text-2">{t('cust.mcpExternalSub', 'Connect internal tools over the Model Context Protocol')}</p>
            </div>
          </div>
          <Button variant="secondary" size="sm" icon={Plus} onClick={openAddMcp}>{t('cust.addCustomMcp', 'Add custom MCP')}</Button>
        </div>
        <Divider />
        {mcps.length === 0 ? (
          <EmptyState icon={Server} title={t('cust.emptyMcpTitle', 'No MCP sources')} body={t('cust.emptyMcpBody', 'Add a custom endpoint to let agents read from your internal systems.')} action={<Button variant="secondary" size="sm" icon={Plus} onClick={openAddMcp}>{t('cust.addCustomMcp', 'Add custom MCP')}</Button>} />
        ) : (
          mcps.map((m, i) => (
            <button
              key={m.id}
              onClick={() => openManageMcp(m)}
              className={cn('group flex w-full items-center gap-4 px-5 py-3.5 text-left transition-colors hover:bg-zc-canvas/50', i !== 0 && 'border-t border-zc-line')}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-zc-canvas-2 text-zc-text-2"><Database size={16} /></span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate text-[13.5px] font-medium text-zc-text">{td(m.name)}</span>
                  <StatusPill status={statusToPill(m.status)} />
                </span>
                <span className="block truncate font-mono text-[11.5px] text-zc-text-3">{m.endpoint}</span>
              </span>
              <span className="hidden sm:block"><Pill tone="outline">{m.auth}</Pill></span>
              <span className="hidden md:inline-flex"><Pill tone="neutral"><Users size={11} /> {t('cust.allAgents', 'All agents')}</Pill></span>
              <Settings2 size={15} className="shrink-0 text-zc-text-3 opacity-50 transition-opacity group-hover:opacity-100" />
            </button>
          ))
        )}
      </Card>

      {/* (b) Desktop Local Data */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-zc-canvas-2 text-zc-text-2"><MonitorSmartphone size={17} /></span>
            <div>
              <p className="text-[14.5px] font-semibold tracking-tight text-zc-text">{t('cust.desktopLocalData', 'Desktop Local Data')}</p>
              <p className="text-[12.5px] text-zc-text-2">{t('cust.desktopLocalSub', 'Bridge files, databases and browser sessions — data stays on-device')}</p>
            </div>
          </div>
          <Pill tone="dark"><MonitorSmartphone size={11} /> {t('cust.desktopChannel', 'Desktop channel')}</Pill>
        </div>
        <Divider />
        {DESKTOP_SOURCES.map((d, i) => {
          const Icon = d.type === 'Folder' ? FolderOpen : d.type === 'Database' ? Database : AppWindow
          return (
            <div key={d.id} className={cn('flex items-center gap-4 px-5 py-3.5', i !== 0 && 'border-t border-zc-line')}>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-zc-canvas-2 text-zc-text-2"><Icon size={16} /></span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-[13.5px] font-medium text-zc-text">{td(d.name)}</span>
                  <Pill tone="outline">{d.type}</Pill>
                </div>
                <span className="block truncate text-[12px] text-zc-text-2">{td(d.desc)}</span>
              </div>
              <Pill><MonitorSmartphone size={11} /> {t('cust.desktopChannel', 'Desktop channel')}</Pill>
              <Button variant="secondary" size="sm" icon={Link2} onClick={() => openDesktopConnect(d)}>{t('cust.connect', 'Connect')}</Button>
            </div>
          )
        })}
      </Card>

      {/* (c) File Cloud Drive */}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-zc-canvas-2 text-zc-text-2"><FolderUp size={17} /></span>
            <div>
              <p className="text-[14.5px] font-semibold tracking-tight text-zc-text">{t('cust.fileCloudDrive', 'File Cloud Drive')}</p>
              <p className="text-[12.5px] text-zc-text-2">{t('cust.fileCloudSub1', 'Uploaded & generated files live in your')} <Emph>{t('cust.library', 'Library')}</Emph> {t('cust.fileCloudSub2', '— usable as task context')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" icon={FolderOpen} as={Link} to="/app/library">{t('cust.openLibrary', 'Open Library')}</Button>
            <Button variant="red" size="sm" icon={Upload} onClick={openUpload}>{t('cust.upload', 'Upload')}</Button>
          </div>
        </div>
      </Card>
    </div>
  )
}

/* ============================================================ CONNECTOR TAB (global, directory style) */

function ConnectorTab() {
  const { t, td } = useLang()
  const { openModal, openDrawer, confirm, toast } = useOverlay()
  const [conns, setConns] = useState(() => CONNECTORS.map((c) => ({ ...c })))
  const [catFilter, setCatFilter] = useState('All')

  const updateConn = (id, patch) => setConns((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)))

  const SCOPES = {
    Marketplaces: [t('cust.scopeOrdersInventory', 'Read orders & inventory'), t('cust.scopeProductCatalog', 'Read product catalog'), t('cust.scopeSalesTraffic', 'Read sales & traffic reports')],
    Advertising: [t('cust.scopeCampaignPerf', 'Read campaign performance'), t('cust.scopeBidChanges', 'Read & propose bid changes'), t('cust.scopeSpendBudget', 'Read spend & budget')],
    Storefront: [t('cust.scopeProductsCollections', 'Read products & collections'), t('cust.scopeOrdersCustomers', 'Read orders & customers'), t('cust.scopeManageListings', 'Manage listings')],
    'Data & Docs': [t('cust.scopeRwDocs', 'Read & write documents'), t('cust.scopeFoldersFiles', 'Read folders & files')],
    Communication: [t('cust.scopePostMessages', 'Post messages'), t('cust.scopeReadChannels', 'Read channels')],
    Payments: [t('cust.scopePayoutsBalances', 'Read payouts & balances'), t('cust.scopeTransactions', 'Read transactions')],
    'Email & CRM': [t('cust.scopeContactsLists', 'Read contacts & lists'), t('cust.scopeCampaignMetrics', 'Read campaign metrics')],
    Developer: [t('cust.scopeRepositories', 'Read repositories'), t('cust.scopeIssuesPrs', 'Read issues & PRs')],
  }

  const descOf = (c) => CONNECTOR_DESC[c.id] || `${c.category} ${t('cust.connectorWord', 'connector')}`

  /* ---- Connect (OAuth mock) modal — global scope ---- */
  const openConnect = (c) => {
    const scopes = SCOPES[c.category] || [t('cust.scopeAccountData', 'Read account data')]
    openModal({
      title: `${t('cust.connect', 'Connect')} ${c.name}`,
      subtitle: t('cust.authorizeViaOauth', 'Authorize access via OAuth'),
      size: 'md',
      render: (close) => (
        <div className="space-y-5 px-6 py-5">
          <div className="flex items-center gap-3.5 rounded-xl border border-zc-line bg-zc-canvas/40 p-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-[20px] font-bold text-white" style={{ background: c.color }}>{c.letter}</span>
            <div>
              <p className="text-[14px] font-semibold tracking-tight text-zc-text">{t('cust.authorizeAccess', 'Authorize ZooClaw to access')} {c.name}</p>
              <p className="text-[12px] text-zc-text-2">{c.category} {t('cust.connectorWord', 'connector')} · OAuth 2.0</p>
            </div>
          </div>
          <div>
            <Eyebrow className="mb-2">{t('cust.zooclawWillBeAble', 'ZooClaw will be able to')}</Eyebrow>
            <div className="overflow-hidden rounded-xl border border-zc-line">
              {scopes.map((s, i) => (
                <div key={s} className={cn('flex items-center gap-2.5 px-4 py-2.5', i !== 0 && 'border-t border-zc-line')}>
                  <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
                  <span className="text-[12.5px] text-zc-text-2">{s}</span>
                </div>
              ))}
            </div>
          </div>
          <GlobalScopeNote>
            {t('cust.onceConnected', 'Once connected,')} <span className="font-semibold text-zc-text">{c.name}</span> {t('cust.availableEveryAgent', 'is available to every agent in your workspace.')}
          </GlobalScopeNote>
          <p className="flex items-start gap-2 text-[12px] leading-relaxed text-zc-text-3">
            <ShieldCheck size={14} className="mt-0.5 shrink-0" />
            {t('cust.revokeAnytime', 'You can revoke access at any time from this page. ZooClaw never stores your password.')}
          </p>
          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" onClick={close}>{t('cust.cancel', 'Cancel')}</Button>
            <Button
              variant="red"
              icon={Lock}
              onClick={() => {
                updateConn(c.id, { status: 'connected', account: ACCOUNT.org, lastSync: 'just now' })
                toast({ title: `${c.name} ${t('cust.toastConnected', 'connected')}`, desc: t('cust.toastOauthAuthorized', 'OAuth authorized · available to all agents'), tone: 'success' })
                close()
              }}
            >
              {t('cust.authorize', 'Authorize')}
            </Button>
          </div>
        </div>
      ),
    })
  }

  /* ---- Manage (connected) drawer — global scope, no per-agent binding ---- */
  function ManageConnBody({ conn, close }) {
    const live = conns.find((x) => x.id === conn.id) || conn
    return (
      <div className="flex flex-col">
        <div className="space-y-5 px-6 py-5">
          <div className="flex items-center gap-3.5 rounded-xl border border-zc-line bg-zc-canvas/40 p-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-[20px] font-bold text-white" style={{ background: live.color }}>{live.letter}</span>
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold tracking-tight text-zc-text">{live.name}</p>
              <p className="text-[12px] text-zc-text-2">{live.category}</p>
            </div>
            <div className="ml-auto"><StatusPill status="working" /></div>
          </div>

          <div className="rounded-xl border border-zc-line">
            <div className="px-4">
              <MetaRow icon={Globe} label={t('cust.accountLabel', 'Account')} value={live.account || '—'} />
              <Divider />
              <MetaRow icon={RefreshCw} label={t('cust.lastSyncLabel', 'Last sync')} value={live.lastSync || '—'} />
              <Divider />
              <MetaRow icon={KeyRound} label={t('cust.authMetaLabel', 'Auth')} value="OAuth 2.0" />
              <Divider />
              <MetaRow icon={Users} label={t('cust.scopeMetaLabel', 'Scope')} value={t('cust.allAgents', 'All agents')} />
            </div>
          </div>

          <GlobalScopeNote>
            {t('cust.connWorkspaceNote1', 'This connector is')} <span className="font-semibold text-zc-text">{t('cust.workspaceWide', 'workspace-wide')}</span> {t('cust.connWorkspaceNote2', '— every agent can use it. Access is managed here, not per agent.')}
          </GlobalScopeNote>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-zc-line bg-zc-canvas/60 px-6 py-3.5">
          <Button
            variant="secondary"
            icon={RefreshCw}
            onClick={() => { updateConn(live.id, { lastSync: 'just now' }); toast({ title: t('cust.toastReconnected', 'Reconnected'), desc: `${live.name} ${t('cust.toastReauthorized', 're-authorized')}`, tone: 'success' }) }}
          >
            {t('cust.reconnect', 'Reconnect')}
          </Button>
          <Button
            variant="danger"
            icon={Unlink}
            onClick={() =>
              confirm({
                title: `${t('cust.disconnect', 'Disconnect')} ${live.name}?`,
                body: t('cust.disconnectBody', 'Every agent will immediately lose access to its data. You can reconnect later via OAuth.'),
                confirmLabel: t('cust.disconnect', 'Disconnect'),
                tone: 'danger',
                onConfirm: () => {
                  updateConn(live.id, { status: 'available', account: null, lastSync: null })
                  toast({ title: `${live.name} ${t('cust.toastDisconnected', 'disconnected')}`, tone: 'error' })
                  close()
                },
              })
            }
          >
            {t('cust.disconnect', 'Disconnect')}
          </Button>
        </div>
      </div>
    )
  }

  const openManage = (c) =>
    openDrawer({ title: t('cust.manageConnector', 'Manage connector'), subtitle: c.name, width: 'md', render: (close) => <ManageConnBody conn={c} close={close} /> })

  const onRowClick = (c) => {
    if (c.status === 'connected') return openManage(c)
    if (c.status === 'error') {
      updateConn(c.id, { status: 'connected', account: ACCOUNT.org, lastSync: 'just now' })
      toast({ title: `${c.name} ${t('cust.toastReconnectedLower', 'reconnected')}`, desc: t('cust.toastTokenRefreshed', 'Token refreshed · sync resumed'), tone: 'success' })
      return
    }
    return openConnect(c)
  }

  const connectedCount = conns.filter((c) => c.status === 'connected').length
  const errorCount = conns.filter((c) => c.status === 'error').length

  // filter by category, then sort connected-first for a tidy directory
  const list = conns
    .filter((c) => catFilter === 'All' || c.category === catFilter)
    .sort((a, b) => {
      const rank = { connected: 0, error: 1, available: 2 }
      return rank[a.status] - rank[b.status]
    })

  /* directory row — icon + name + description + chevron, with a connected check-badge */
  function ConnectorRow({ c }) {
    return (
      <button
        onClick={() => onRowClick(c)}
        className="group flex w-full items-center gap-3.5 border-b border-zc-line py-3.5 text-left transition-colors"
      >
        <span className="relative shrink-0">
          <span className="grid h-11 w-11 place-items-center rounded-full text-[17px] font-bold text-white ring-1 ring-black/5" style={{ background: c.color }}>{c.letter}</span>
          {c.status === 'connected' && (
            <span className="absolute -bottom-0.5 -right-0.5 grid h-[18px] w-[18px] place-items-center rounded-full bg-zc-ink text-white ring-2 ring-zc-paper">
              <Check size={11} strokeWidth={3} />
            </span>
          )}
          {c.status === 'error' && (
            <span className="absolute -bottom-0.5 -right-0.5 grid h-[18px] w-[18px] place-items-center rounded-full bg-amber-500 text-white ring-2 ring-zc-paper">
              <AlertTriangle size={10} />
            </span>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-[14.5px] font-semibold tracking-tight text-zc-text">{c.name}</span>
            {c.status === 'error' && <Pill tone="red">{t('cust.error', 'Error')}</Pill>}
          </div>
          <p className={cn('truncate text-[12.5px]', c.status === 'error' ? 'text-zc-red' : 'text-zc-text-2')}>
            {c.status === 'error' ? t('cust.reconnectionRequired', 'Reconnection required') : td(descOf(c))}
          </p>
        </div>
        <ChevronRight size={18} className="shrink-0 text-zc-text-3 transition-transform group-hover:translate-x-0.5" />
      </button>
    )
  }

  return (
    <div className="space-y-5">
      {/* header: title + live counts */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Eyebrow className="mb-1">{t('cust.integrations', 'Integrations')}</Eyebrow>
          <h2 className="text-[20px] font-semibold tracking-tight text-zc-text">{t('cust.connectYourStack', 'Connect your stack')}</h2>
          <p className="mt-1 max-w-md text-[13px] text-zc-text-2">{t('cust.connectStackDesc', 'One authorization per tool. Connected sources are available to every agent in your workspace.')}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Pill tone="neutral" className="!bg-emerald-50 !text-emerald-700"><Check size={11} strokeWidth={3} /> {connectedCount} {t('cust.connectedCount', 'connected')}</Pill>
          {errorCount > 0 && <Pill tone="red"><AlertTriangle size={11} /> {errorCount} {t('cust.needFix', 'need fix')}</Pill>}
        </div>
      </div>

      {/* category tabs (Google-Workspace directory style) */}
      <div className="flex flex-wrap items-center gap-1 border-b border-zc-line pb-3">
        {['All', ...CONNECTOR_CATEGORIES].map((cat) => {
          const active = catFilter === cat
          const count = cat === 'All' ? conns.length : conns.filter((c) => c.category === cat).length
          if (cat !== 'All' && count === 0) return null
          return (
            <button
              key={cat}
              onClick={() => setCatFilter(cat)}
              className={cn(
                'rounded-full px-4 py-1.5 text-[13.5px] transition-colors',
                active ? 'bg-zc-canvas-2 font-semibold text-zc-text' : 'font-medium text-zc-text-3 hover:bg-zc-canvas hover:text-zc-text',
              )}
            >
              {cat === 'All' ? t('cust.categoryAll', 'All') : cat}
            </button>
          )
        })}
      </div>

      {/* two-column directory list */}
      {list.length === 0 ? (
        <EmptyState icon={Plug} title={t('cust.emptyConnTitle', 'No connectors in this category')} body={t('cust.emptyConnBody', 'Switch category or reset the filter to see available integrations.')} action={<Button variant="secondary" size="sm" onClick={() => setCatFilter('All')}>{t('cust.showAll', 'Show all')}</Button>} />
      ) : (
        <div className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
          {list.map((c) => <ConnectorRow key={c.id} c={c} />)}
        </div>
      )}
    </div>
  )
}

/* ============================================================ PAGE */

export default function CustomizePage() {
  const { t } = useLang()
  const [tab, setTab] = useState('skill')

  const tabs = [
    { value: 'skill', label: t('cust.tabSkill', 'Skill') },
    { value: 'data', label: t('cust.tabData', 'Data') },
    { value: 'connector', label: t('cust.tabConnector', 'Connector') },
  ]

  return (
    <div className="mx-auto max-w-wide px-6 py-7 sm:px-8">
      {/* header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Eyebrow className="mb-1">{t('cust.headerEyebrow', 'Workspace · Configuration')}</Eyebrow>
          <h1 className="text-[26px] font-semibold tracking-tight text-zc-text">{t('cust.pageTitle', 'Customize')}</h1>
          <p className="mt-1 max-w-xl text-[13.5px] text-zc-text-2">
            {t('cust.pageDesc1', 'Shape what your team can')} <Emph>{t('cust.pageDescDo', 'do')}</Emph>, <Emph>{t('cust.pageDescSee', 'see')}</Emph> {t('cust.pageDescAnd', 'and')} <Emph>{t('cust.pageDescReach', 'reach')}</Emph> {t('cust.pageDesc2', '— skills bind per agent, while data sources and connectors are shared workspace-wide.')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Pill tone="outline"><Sparkles size={11} /> {SKILLS.length} {t('cust.skillsCount', 'skills')}</Pill>
          <Pill tone="outline"><Server size={11} /> {MCP_SOURCES.length} MCP</Pill>
          <Pill tone="outline"><Plug size={11} /> {CONNECTORS.filter((c) => c.status === 'connected').length} {t('cust.connectorsCount', 'connectors')}</Pill>
        </div>
      </div>

      <div className="mt-6">
        <Tabs tabs={tabs} value={tab} onChange={setTab} />
      </div>

      <div className="mt-6">
        {tab === 'skill' && <SkillTab />}
        {tab === 'data' && <DataTab />}
        {tab === 'connector' && <ConnectorTab />}
      </div>
    </div>
  )
}
