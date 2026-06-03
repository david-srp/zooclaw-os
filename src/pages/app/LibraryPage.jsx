import { useMemo, useState, useEffect, useRef } from 'react'
import {
  Upload, Search, FileText, Table, Image as ImageIcon, Video, Presentation, Music,
  Archive, Link as LinkIcon, File, Plus, Download, Share2, Trash2, X, UploadCloud,
  Sparkles, Filter, Tag as TagIcon, Lock, Globe, CalendarClock, Copy, Check,
  FolderInput, ChevronRight, ChevronDown, Folder, FolderPlus, Home,
  LayoutGrid, List, Users,
} from 'lucide-react'
import {
  Button, IconButton, Card, Divider, Eyebrow, Emph, Pill, TagMono, Tag, Avatar, AgentAvatar,
  Field, Input, Select, Segmented, Tabs, EmptyState, cn,
} from '../../components/ui.jsx'
import { useOverlay } from '../../components/overlay.jsx'
import { useLang } from '../../lib/i18n.jsx'
import { ALL_AGENTS, agentById } from '../../lib/agents.js'
import { FILES, FILE_TYPES, FILE_TAGS, LIBRARY_FOLDERS, FILE_FOLDER, ACCOUNT } from '../../lib/data.js'

const ORG = ACCOUNT.org

// Type dropdown options: 'Folders' is a first-class filterable object alongside file formats
const TYPE_OPTIONS = ['Folders', ...FILE_TYPES]

/* shared list-grid template — header + every row use the SAME columns so they stay aligned.
   cols: icon | name | source | creator | size | date | actions.
   NOTE: both must appear as COMPLETE literal strings (incl. the `sm:` prefix) so Tailwind's
   JIT compiles them — never build these via string interpolation. */
const LIST_GRID = 'grid-cols-[2.25rem_minmax(0,1fr)_7rem_9rem_4.5rem_5rem_6.5rem]'
const LIST_GRID_SM = 'sm:grid-cols-[2.25rem_minmax(0,1fr)_7rem_9rem_4.5rem_5rem_6.5rem]'

/* ----------------------------------------------------------------- type → icon */
const TYPE_ICON = {
  Documents: FileText,
  Spreadsheets: Table,
  Images: ImageIcon,
  Videos: Video,
  Presentations: Presentation,
  Audio: Music,
  Archives: Archive,
  Links: LinkIcon,
  Other: File,
}
// module-scoped glyph so we never assign a capitalized component to a local during render
function TypeGlyph({ type, size = 16, className }) {
  const Icon = TYPE_ICON[type] || File
  return <Icon size={size} className={className} />
}

// soft accent tint per file type for the editorial type tiles
const TYPE_TINT = {
  Documents: 'text-sky-600 bg-sky-50',
  Spreadsheets: 'text-emerald-600 bg-emerald-50',
  Images: 'text-violet-600 bg-violet-50',
  Videos: 'text-zc-red bg-zc-red-50',
  Presentations: 'text-amber-600 bg-amber-50',
  Audio: 'text-fuchsia-600 bg-fuchsia-50',
  Archives: 'text-orange-600 bg-orange-50',
  Links: 'text-cyan-600 bg-cyan-50',
  Other: 'text-zc-text-3 bg-zc-canvas-2',
}
const tintForType = (t) => TYPE_TINT[t] || TYPE_TINT.Other

/* parse a rough byte count from the "2.1 MB" strings so we can sum storage */
function sizeToBytes(s) {
  const m = /([\d.]+)\s*(KB|MB|GB|TB)/i.exec(s || '')
  if (!m) return 0
  const n = parseFloat(m[1])
  const mult = { KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12 }[m[2].toUpperCase()] || 1
  return n * mult
}
function humanSize(bytes) {
  if (bytes >= 1e9) return (bytes / 1e9).toFixed(1) + ' GB'
  if (bytes >= 1e6) return (bytes / 1e6).toFixed(0) + ' MB'
  if (bytes >= 1e3) return (bytes / 1e3).toFixed(0) + ' KB'
  return bytes + ' B'
}

/* ----------------------------------------------------------------- small UI bits */
function TypeIconTile({ type, size = 'md', className }) {
  const dim = size === 'lg' ? 'h-12 w-12 rounded-2xl' : size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-10 w-10 rounded-xl'
  const ic = size === 'lg' ? 22 : size === 'sm' ? 15 : 18
  return (
    <span className={cn('grid shrink-0 place-items-center ring-1 ring-zc-line', dim, tintForType(type), className)}>
      <TypeGlyph type={type} size={ic} />
    </span>
  )
}

function FolderIconTile({ size = 'sm', className }) {
  const dim = size === 'lg' ? 'h-12 w-12 rounded-2xl' : size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-10 w-10 rounded-xl'
  const ic = size === 'lg' ? 22 : size === 'sm' ? 16 : 18
  return (
    <span className={cn('grid shrink-0 place-items-center bg-amber-50 text-amber-600 ring-1 ring-amber-200/70', dim, className)}>
      <Folder size={ic} className="fill-amber-200/60" />
    </span>
  )
}

function SourcePill({ source }) {
  const { t } = useLang()
  if (source === 'Generated')
    return (
      <TagMono tone="red">
        <Sparkles size={10} /> {t('lib.sourceGenerated', 'Generated')}
      </TagMono>
    )
  return (
    <TagMono tone="line">
      <UploadCloud size={10} /> {t('lib.sourceUploaded', 'Uploaded')}
    </TagMono>
  )
}

/* compact multi-select dropdown filter — Button-like trigger + click-outside popover.
   `open`/`onToggle` are lifted to the parent so only one dropdown stays open at a time. */
function FilterDropdown({ label, icon: Icon, options, selected, onToggle, open, onOpen, renderOption }) {
  const ref = useRef(null)
  const count = options.reduce((n, o) => n + (selected.has(o) ? 1 : 0), 0)

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open, onOpen])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => onOpen(!open)}
        className={cn(
          'inline-flex h-9.5 select-none items-center gap-1.5 rounded-lg border px-3 text-[13px] font-semibold tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zc-red/40',
          count > 0
            ? 'border-zc-red/40 bg-zc-red-50 text-zc-red'
            : 'border-zc-line-strong bg-zc-paper text-zc-text hover:bg-zc-canvas',
        )}
      >
        {Icon && <Icon size={14} className="shrink-0" />}
        {label}
        {count > 0 && (
          <span className="grid h-4 min-w-4 place-items-center rounded-full bg-zc-red px-1 font-mono text-[10px] font-semibold text-white">
            {count}
          </span>
        )}
        <ChevronDown size={14} className={cn('shrink-0 text-current transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute left-0 z-30 mt-1.5 max-h-72 w-56 overflow-y-auto rounded-xl border border-zc-line bg-zc-paper p-1.5 shadow-card-lg">
          {options.map((o) => {
            const on = selected.has(o)
            return (
              <button
                key={o}
                type="button"
                onClick={() => onToggle(o)}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-medium transition-colors',
                  on ? 'bg-zc-red-50 text-zc-red' : 'text-zc-text-2 hover:bg-zc-canvas',
                )}
              >
                <span
                  className={cn(
                    'grid h-4 w-4 shrink-0 place-items-center rounded border transition-colors',
                    on ? 'border-zc-red bg-zc-red text-white' : 'border-zc-line-strong bg-zc-paper',
                  )}
                >
                  {on && <Check size={11} />}
                </span>
                {renderOption ? renderOption(o, on) : <span className="truncate">{o}</span>}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* single-select specialist dropdown — visually matched to FilterDropdown (trigger + popover),
   but picks exactly one option. value is an agent id (or 'all'). Only makes sense for
   agent-generated files, so the parent hides it on the Uploaded tab. */
function SpecialistDropdown({ value, onChange, agents, open, onOpen }) {
  const { t } = useLang()
  const ref = useRef(null)
  const active = value !== 'all'
  const current = active ? agents.find((a) => a.id === value) : null

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open, onOpen])

  const pick = (v) => { onChange(v); onOpen(false) }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => onOpen(!open)}
        className={cn(
          'inline-flex h-9.5 max-w-[210px] select-none items-center gap-1.5 rounded-lg border px-3 text-[13px] font-semibold tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zc-red/40',
          active
            ? 'border-zc-red/40 bg-zc-red-50 text-zc-red'
            : 'border-zc-line-strong bg-zc-paper text-zc-text hover:bg-zc-canvas',
        )}
      >
        <Users size={14} className="shrink-0" />
        <span className="truncate">{current ? current.name : t('lib.allSpecialists', 'All Specialists')}</span>
        <ChevronDown size={14} className={cn('shrink-0 text-current transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute left-0 z-30 mt-1.5 max-h-72 w-60 overflow-y-auto rounded-xl border border-zc-line bg-zc-paper p-1.5 shadow-card-lg">
          <button
            type="button"
            onClick={() => pick('all')}
            className={cn(
              'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-medium transition-colors',
              !active ? 'bg-zc-red-50 text-zc-red' : 'text-zc-text-2 hover:bg-zc-canvas',
            )}
          >
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-zc-canvas-2 text-zc-text-3">
              <Users size={13} />
            </span>
            <span className="min-w-0 flex-1 truncate">{t('lib.allSpecialists', 'All Specialists')}</span>
            {!active && <Check size={13} className="shrink-0 text-zc-red" />}
          </button>
          {agents.map((a) => {
            const on = value === a.id
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => pick(a.id)}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-medium transition-colors',
                  on ? 'bg-zc-red-50 text-zc-red' : 'text-zc-text-2 hover:bg-zc-canvas',
                )}
              >
                <AgentAvatar agent={a} size={24} rounded="rounded-md" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{a.name}</span>
                  <span className="block truncate text-[10.5px] font-normal text-zc-text-3">{a.role}</span>
                </span>
                {on && <Check size={13} className="shrink-0 text-zc-red" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function MetaRow({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <span className="zc-eyebrow shrink-0 pt-0.5 text-zc-text-3">{label}</span>
      <span className="min-w-0 text-right text-[13px] font-medium text-zc-text">{children}</span>
    </div>
  )
}

/* dark cinematic image placeholder used for image/video previews */
function ImagePreviewBlock({ file }) {
  const { t } = useLang()
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-zc-ink ring-1 ring-zc-line">
      <img src="/agents/module-library.png" alt="" className="h-full w-full object-cover opacity-90" />
      <div className="absolute inset-0 bg-gradient-to-t from-zc-ink/70 via-transparent to-transparent" />
      <div className="absolute bottom-3 left-3 flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-white/12 text-white ring-1 ring-white/15">
          <TypeGlyph type={file.type} size={14} />
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/70">{t('lib.preview', 'Preview')} · {file.size}</span>
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------- Folder row (list) */
function FolderRow({ folder, count, onOpen }) {
  const { t, td } = useLang()
  return (
    <button
      onClick={() => onOpen(folder)}
      className={cn('group grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-zc-canvas/70 sm:gap-4', LIST_GRID_SM)}
    >
      <FolderIconTile size="sm" />
      <div className="min-w-0">
        <p className="truncate text-[13.5px] font-semibold text-zc-text">{td(folder.name)}</p>
        <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-wide text-zc-text-3">{t('lib.folder', 'Folder')} · {count} {count === 1 ? t('lib.item', 'item') : t('lib.items', 'items')}</p>
      </div>
      <div className="hidden sm:block"><TagMono tone="amber"><Folder size={10} /> {t('lib.folder', 'Folder')}</TagMono></div>
      <div className="hidden text-[12.5px] text-zc-text-3 sm:block">—</div>
      <div className="hidden text-[12.5px] text-zc-text-3 sm:block">—</div>
      <div className="hidden text-[12.5px] text-zc-text-3 sm:block">—</div>
      <div className="flex items-center justify-end">
        <ChevronRight size={16} className="text-zc-text-3 transition-transform group-hover:translate-x-0.5" />
      </div>
    </button>
  )
}

/* ----------------------------------------------------------------- File row (list) */
function FileRow({ file, onOpen, onShare, onDelete, onDownload }) {
  const { t, td } = useLang()
  const agent = file.agent ? agentById(file.agent) : null
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(file)}
      onKeyDown={(e) => (e.key === 'Enter' ? onOpen(file) : null)}
      className={cn('group grid cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3 transition-colors hover:bg-zc-canvas/70 sm:gap-4', LIST_GRID_SM)}
    >
      <TypeIconTile type={file.type} size="sm" />

      <div className="min-w-0">
        <p className="truncate text-[13.5px] font-semibold text-zc-text">{td(file.name)}</p>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10.5px] uppercase tracking-wide text-zc-text-3">{td(file.type)}</span>
          {file.tags.slice(0, 2).map((tag) => (
            <Tag key={tag}>{td(tag)}</Tag>
          ))}
          {file.tags.length > 2 && <span className="text-[11px] text-zc-text-3">+{file.tags.length - 2}</span>}
        </div>
      </div>

      <div className="hidden items-center sm:flex">
        <SourcePill source={file.source} />
      </div>

      <div className="hidden min-w-0 items-center gap-2 sm:flex">
        {agent ? (
          <>
            <AgentAvatar agent={agent} size={24} rounded="rounded-lg" />
            <span className="truncate text-[12.5px] text-zc-text-2">{agent.name}</span>
          </>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[12.5px] text-zc-text-3">
            <Avatar initials="DW" size={20} /> {t('lib.you', 'You')}
          </span>
        )}
      </div>

      <div className="hidden text-[12.5px] text-zc-text-2 sm:block">{file.size}</div>

      <div className="hidden text-[12.5px] text-zc-text-2 sm:block">{file.date}</div>

      <div className="flex items-center justify-end gap-1">
        <span className="opacity-0 transition-opacity group-hover:opacity-100">
          <IconButton icon={Download} size={15} onClick={(e) => { e.stopPropagation(); onDownload(file) }} />
        </span>
        <span className="opacity-0 transition-opacity group-hover:opacity-100">
          <IconButton icon={Share2} size={15} onClick={(e) => { e.stopPropagation(); onShare(file) }} />
        </span>
        <span className="opacity-0 transition-opacity group-hover:opacity-100">
          <IconButton icon={Trash2} size={15} className="hover:text-zc-red" onClick={(e) => { e.stopPropagation(); onDelete(file) }} />
        </span>
        <ChevronRight size={16} className="text-zc-text-3 sm:hidden" />
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------- Folder card (grid) */
function FolderCard({ folder, count, onOpen }) {
  const { t, td } = useLang()
  return (
    <button
      onClick={() => onOpen(folder)}
      className="group flex items-center gap-3 rounded-2xl border border-zc-line bg-zc-paper p-4 text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-zc-line-strong hover:shadow-card-lg"
    >
      <FolderIconTile size="lg" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-semibold text-zc-text">{td(folder.name)}</p>
        <p className="mt-0.5 text-[11.5px] text-zc-text-3">{count} {count === 1 ? t('lib.item', 'item') : t('lib.items', 'items')}</p>
      </div>
      <ChevronRight size={16} className="shrink-0 text-zc-text-3 transition-transform group-hover:translate-x-0.5" />
    </button>
  )
}

/* ----------------------------------------------------------------- File card (grid) */
function FileCard({ file, onOpen, onShare, onDelete }) {
  const { t, td } = useLang()
  const agent = file.agent ? agentById(file.agent) : null
  const isMedia = file.type === 'Images' || file.type === 'Videos'
  return (
    <Card hover className="group flex cursor-pointer flex-col overflow-hidden" onClick={() => onOpen(file)}>
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-zc-canvas-2">
        {isMedia ? (
          <>
            <img src="/agents/module-library.png" alt="" className="h-full w-full object-cover opacity-90" />
            <div className="absolute inset-0 bg-gradient-to-t from-zc-ink/55 to-transparent" />
            <span className="absolute bottom-2.5 right-2.5 grid h-7 w-7 place-items-center rounded-lg bg-white/15 text-white ring-1 ring-white/15">
              {file.type === 'Videos' ? <Video size={14} /> : <ImageIcon size={14} />}
            </span>
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <TypeIconTile type={file.type} size="lg" />
          </div>
        )}
        <div className="absolute left-2.5 top-2.5">
          <SourcePill source={file.source} />
        </div>
        <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={(e) => { e.stopPropagation(); onShare(file) }}
            aria-label={t('lib.share', 'Share')}
            className="grid h-7 w-7 place-items-center rounded-lg bg-zc-paper/90 text-zc-text-2 shadow-card ring-1 ring-zc-line backdrop-blur hover:text-zc-text"
          >
            <Share2 size={13} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(file) }}
            aria-label={t('lib.delete', 'Delete')}
            className="grid h-7 w-7 place-items-center rounded-lg bg-zc-paper/90 text-zc-text-2 shadow-card ring-1 ring-zc-line backdrop-blur hover:text-zc-red"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <p className="line-clamp-2 text-[13px] font-semibold leading-snug text-zc-text">{td(file.name)}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <div className="flex min-w-0 items-center gap-1.5">
            {agent ? (
              <AgentAvatar agent={agent} size={20} rounded="rounded-md" />
            ) : (
              <span className="grid h-5 w-5 place-items-center rounded-md bg-zc-canvas-2 text-zc-text-3"><UploadCloud size={11} /></span>
            )}
            <span className="truncate text-[11.5px] text-zc-text-2">{agent ? agent.name : t('lib.you', 'You')}</span>
          </div>
          <span className="shrink-0 font-mono text-[10.5px] text-zc-text-3">{file.size}</span>
        </div>
      </div>
    </Card>
  )
}

/* ----------------------------------------------------------------- New folder modal */
function NewFolderModal({ onConfirm, onCancel, location }) {
  const { t } = useLang()
  const [name, setName] = useState('')
  return (
    <>
      <div className="space-y-4 px-6 py-5">
        <div className="flex items-center gap-3 rounded-xl border border-zc-line bg-zc-canvas/50 p-3.5">
          <FolderIconTile size="md" />
          <p className="text-[12.5px] leading-relaxed text-zc-text-2">
            {t('lib.newFolderInfoPre', 'New folder will be created in')} <Emph>{location}</Emph>. {t('lib.newFolderInfoPost', 'Drag files into it or move agent deliverables here later.')}
          </p>
        </div>
        <Field label={t('lib.folderNameLabel', 'Folder name')} required>
          <Input autoFocus placeholder={t('lib.folderNamePlaceholder', 'e.g. Q3 Launch Assets')} value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => (e.key === 'Enter' && name.trim() ? onConfirm(name.trim()) : null)} />
        </Field>
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-zc-line bg-zc-canvas/60 px-6 py-3.5">
        <Button variant="ghost" onClick={onCancel}>{t('lib.cancel', 'Cancel')}</Button>
        <Button variant="red" icon={FolderPlus} disabled={!name.trim()} onClick={() => onConfirm(name.trim())}>{t('lib.createFolder', 'Create folder')}</Button>
      </div>
    </>
  )
}

/* ----------------------------------------------------------------- Upload modal body (self-contained state) */
function UploadModal({ onConfirm, onCancel, location }) {
  const { t } = useLang()
  const [fileType, setFileType] = useState('Documents')
  const [tags, setTags] = useState(new Set())
  const [name, setName] = useState('')
  const [hover, setHover] = useState(false)

  const toggleTag = (tag) => {
    const n = new Set(tags)
    n.has(tag) ? n.delete(tag) : n.add(tag)
    setTags(n)
  }

  return (
    <>
      <div className="space-y-5 px-6 py-5">
        <div
          onDragOver={(e) => { e.preventDefault(); setHover(true) }}
          onDragLeave={() => setHover(false)}
          onDrop={(e) => { e.preventDefault(); setHover(false); setName('dropped-asset.pdf') }}
          className={cn(
            'flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors',
            hover ? 'border-zc-red/60 bg-zc-red-50' : 'border-zc-line-strong bg-zc-canvas/60',
          )}
        >
          <span className={cn('mb-3 grid h-12 w-12 place-items-center rounded-2xl', hover ? 'bg-zc-red text-white' : 'bg-zc-paper text-zc-text-2 ring-1 ring-zc-line')}>
            <UploadCloud size={22} />
          </span>
          <p className="text-[14px] font-semibold text-zc-text">{name || t('lib.dragDrop', 'Drag & drop files here')}</p>
          <p className="mt-1 text-[12.5px] text-zc-text-2">{t('lib.dragDropHint', 'or browse from your computer · up to 500 MB each')}</p>
          <button
            onClick={() => setName('Q2 Returns Analysis.xlsx')}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-zc-line bg-zc-paper px-3 py-1.5 text-[12.5px] font-semibold text-zc-text transition-colors hover:bg-zc-canvas"
          >
            <FolderInput size={14} /> {t('lib.chooseFile', 'Choose file')}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label={t('lib.fileTypeLabel', 'File type')}>
            <Select value={fileType} onChange={(e) => setFileType(e.target.value)}>
              {FILE_TYPES.map((ft) => (
                <option key={ft} value={ft}>{ft}</option>
              ))}
            </Select>
          </Field>
          <Field label={t('lib.visibilityLabel', 'Visibility')}>
            <Select defaultValue="Workspace">
              <option value="Workspace">{t('lib.visWorkspace', 'Workspace')}</option>
              <option value="Admins only">{t('lib.visAdmins', 'Admins only')}</option>
              <option value="Private to me">{t('lib.visPrivate', 'Private to me')}</option>
            </Select>
          </Field>
        </div>

        <Field label={t('lib.tagsLabel', 'Tags')} hint={t('lib.tagsHint', 'Tags help agents find the right context for tasks.')}>
          <div className="flex flex-wrap gap-1.5">
            {FILE_TAGS.map((tag) => {
              const on = tags.has(tag)
              return (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[12px] font-medium transition-colors',
                    on ? 'border-zc-red/40 bg-zc-red-50 text-zc-red' : 'border-zc-line bg-zc-paper text-zc-text-2 hover:bg-zc-canvas',
                  )}
                >
                  {on ? <Check size={11} /> : <TagIcon size={11} />} {tag}
                </button>
              )
            })}
          </div>
        </Field>

        <div className="flex items-center gap-2 rounded-lg bg-zc-canvas/70 px-3 py-2.5 text-[12px] text-zc-text-2">
          <Lock size={14} className="shrink-0 text-zc-text-3" />
          {t('lib.uploadLockNote', 'Files stay in your workspace. Agents read them only when you grant a task context.')}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-zc-line bg-zc-canvas/60 px-6 py-3.5">
        <span className="text-[12px] text-zc-text-3">{t('lib.uploadingTo', 'Uploading to')} {location}</span>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onCancel}>{t('lib.cancel', 'Cancel')}</Button>
          <Button variant="red" icon={Upload} onClick={() => onConfirm({ name, type: fileType, tags: [...tags] })}>{t('lib.upload', 'Upload')}</Button>
        </div>
      </div>
    </>
  )
}

/* ----------------------------------------------------------------- Share modal body (self-contained state) */
function ShareModal({ file, onConfirm, onCancel }) {
  const { t, td } = useLang()
  const { toast } = useOverlay()
  const [perm, setPerm] = useState('anyone')
  const [copied, setCopied] = useState(false)
  const link = `https://share.zooclaw.ai/f/${file.id}-${file.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 18)}`
  const PERMS = [
    { id: 'anyone', icon: Globe, label: t('lib.permAnyone', 'Anyone with the link'), desc: t('lib.permAnyoneDesc', 'View-only, no sign-in required') },
    { id: 'password', icon: Lock, label: t('lib.permPassword', 'Password protected'), desc: t('lib.permPasswordDesc', 'Recipients enter a passcode to view') },
    { id: 'expires', icon: CalendarClock, label: t('lib.permExpires', 'Expires in 7 days'), desc: t('lib.permExpiresDesc', 'Link auto-revokes on Jun 8') },
  ]
  const permLabel = PERMS.find((p) => p.id === perm).label

  return (
    <>
      <div className="space-y-5 px-6 py-5">
        <div className="flex items-center gap-3 rounded-xl border border-zc-line bg-zc-canvas/50 p-3">
          <TypeIconTile type={file.type} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-zc-text">{td(file.name)}</p>
            <p className="text-[11.5px] text-zc-text-3">{td(file.type)} · {file.size}</p>
          </div>
        </div>

        <Field label={t('lib.shareableLink', 'Shareable link')}>
          <div className="flex gap-2">
            <Input readOnly value={link} className="font-mono text-[12px] text-zc-text-2" onFocus={(e) => e.target.select()} />
            <Button
              variant="secondary"
              icon={copied ? Check : Copy}
              onClick={() => { setCopied(true); toast({ title: t('lib.toastLinkCopiedTitle', 'Link copied'), desc: t('lib.toastLinkCopiedDesc', 'The share link is on your clipboard.'), tone: 'success' }); setTimeout(() => setCopied(false), 1600) }}
            >
              {copied ? t('lib.copied', 'Copied') : t('lib.copy', 'Copy')}
            </Button>
          </div>
        </Field>

        <Field label={t('lib.linkPermission', 'Link permission')}>
          <div className="space-y-2">
            {PERMS.map((p) => {
              const on = perm === p.id
              return (
                <button
                  key={p.id}
                  onClick={() => setPerm(p.id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors',
                    on ? 'border-zc-red/40 bg-zc-red-50' : 'border-zc-line bg-zc-paper hover:bg-zc-canvas',
                  )}
                >
                  <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-lg', on ? 'bg-zc-red text-white' : 'bg-zc-canvas-2 text-zc-text-2')}>
                    <p.icon size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={cn('text-[13px] font-semibold', on ? 'text-zc-red' : 'text-zc-text')}>{p.label}</p>
                    <p className="text-[11.5px] text-zc-text-2">{p.desc}</p>
                  </div>
                  <span
                    className={cn('grid place-items-center rounded-full border-2', on ? 'border-zc-red bg-zc-red text-white' : 'border-zc-line-strong')}
                    style={{ width: 18, height: 18 }}
                  >
                    {on && <Check size={11} />}
                  </span>
                </button>
              )
            })}
          </div>
        </Field>

        {perm === 'password' && (
          <Field label={t('lib.setPasscode', 'Set passcode')}>
            <Input placeholder={t('lib.passcodePlaceholder', 'e.g. spring-2026')} />
          </Field>
        )}
        {perm === 'expires' && (
          <div className="flex items-center gap-2 rounded-lg bg-zc-canvas/70 px-3 py-2.5 text-[12px] text-zc-text-2">
            <CalendarClock size={14} className="shrink-0 text-zc-text-3" />
            {t('lib.expiresNote', 'This link stops working automatically after 7 days — good for time-boxed buyer or partner reviews.')}
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-zc-line bg-zc-canvas/60 px-6 py-3.5">
        <Button variant="ghost" onClick={onCancel}>{t('lib.cancel', 'Cancel')}</Button>
        <Button variant="red" icon={LinkIcon} onClick={() => onConfirm(permLabel)}>{t('lib.createLink', 'Create link')}</Button>
      </div>
    </>
  )
}

/* ----------------------------------------------------------------- Preview drawer body */
function PreviewBody({ file, onAddTag, onRemoveTag, onAddContext, onDownload }) {
  const { t, td } = useLang()
  const { toast } = useOverlay()
  const agent = file.agent ? agentById(file.agent) : null
  const [tagInput, setTagInput] = useState('')
  const isMedia = file.type === 'Images' || file.type === 'Videos'

  const addTag = () => {
    const v = tagInput.trim()
    if (!v) return
    onAddTag(file.id, v)
    setTagInput('')
    toast({ title: t('lib.toastTagAddedTitle', 'Tag added'), desc: `“${v}” ${t('lib.toastTagAddedToMid', 'added to')} ${file.name}`, tone: 'success' })
  }

  return (
    <div className="space-y-6 px-6 py-5">
      {isMedia ? (
        <ImagePreviewBlock file={file} />
      ) : (
        <div className="flex items-center gap-4 rounded-2xl border border-zc-line bg-zc-canvas/50 px-5 py-6">
          <TypeIconTile type={file.type} size="lg" />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold tracking-tight text-zc-text">{td(file.name)}</p>
            <p className="mt-0.5 text-[12.5px] text-zc-text-2">{td(file.type)} · {file.size}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Button variant="red" icon={FolderInput} onClick={() => onAddContext(file)}>{t('lib.addToTaskContext', 'Add to task context')}</Button>
        <Button variant="secondary" icon={Download} onClick={() => onDownload(file)}>{t('lib.download', 'Download')}</Button>
      </div>

      <Divider />

      <div>
        <Eyebrow className="mb-1">{t('lib.details', 'Details')}</Eyebrow>
        <div className="divide-y divide-zc-line">
          <MetaRow label={t('lib.metaType', 'Type')}>{td(file.type)}</MetaRow>
          <MetaRow label={t('lib.metaSize', 'Size')}>{file.size}</MetaRow>
          <MetaRow label={t('lib.metaSource', 'Source')}><SourcePill source={file.source} /></MetaRow>
          <MetaRow label={t('lib.metaCreatedBy', 'Created by')}>
            {agent ? (
              <span className="inline-flex items-center gap-1.5">
                <AgentAvatar agent={agent} size={20} rounded="rounded-md" /> {agent.name} · {agent.role}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5"><Avatar initials="DW" size={20} /> {t('lib.you', 'You')} · {t('lib.metaUpload', 'Upload')}</span>
            )}
          </MetaRow>
          <MetaRow label={t('lib.metaDate', 'Date')}>{file.date}, 2026</MetaRow>
        </div>
      </div>

      <Divider />

      <div>
        <Eyebrow className="mb-2">{t('lib.tagsLabel', 'Tags')}</Eyebrow>
        <div className="flex flex-wrap items-center gap-1.5">
          {file.tags.length === 0 && <span className="text-[12.5px] text-zc-text-3">{t('lib.noTagsYet', 'No tags yet')}</span>}
          {file.tags.map((tag) => (
            <Tag key={tag} onRemove={() => onRemoveTag(file.id, tag)}>{td(tag)}</Tag>
          ))}
        </div>
        <div className="mt-2.5 flex gap-2">
          <Input
            placeholder={t('lib.addTagPlaceholder', 'Add a tag…')}
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => (e.key === 'Enter' ? addTag() : null)}
          />
          <Button variant="secondary" icon={Plus} onClick={addTag} disabled={!tagInput.trim()}>{t('lib.add', 'Add')}</Button>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {FILE_TAGS.filter((tag) => !file.tags.includes(tag)).slice(0, 5).map((tag) => (
            <button
              key={tag}
              onClick={() => { onAddTag(file.id, tag); toast({ title: t('lib.toastTagAddedTitle', 'Tag added'), desc: `“${tag}” ${t('lib.toastAddedSuffix', 'added')}`, tone: 'success' }) }}
              className="rounded-md border border-dashed border-zc-line px-2 py-0.5 text-[11px] font-medium text-zc-text-3 transition-colors hover:border-zc-red/40 hover:text-zc-red"
            >
              + {tag}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------- Page */
export default function LibraryPage() {
  const { t, td } = useLang()
  const { openModal, openDrawer, confirm, toast } = useOverlay()

  // local, mutable file + folder lists (drive-style)
  const [files, setFiles] = useState(() => FILES.map((f) => ({ ...f, tags: [...f.tags], folder: FILE_FOLDER[f.id] ?? null })))
  const [folders, setFolders] = useState(() => LIBRARY_FOLDERS.map((f) => ({ ...f })))

  // navigation + filters
  const [folder, setFolder] = useState(null) // current folder id (null = root)
  const [tab, setTab] = useState('all') // all | Uploaded | Generated
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState(new Set()) // may include the 'Folders' pseudo-type
  const [tagFilter, setTagFilter] = useState(new Set())
  const [agentFilter, setAgentFilter] = useState('all')
  const [view, setView] = useState('grid')
  const [openFilter, setOpenFilter] = useState(null) // 'type' | 'tags' | null — one dropdown open at a time

  const toggleSet = (setFn, set, v) => {
    const next = new Set(set)
    next.has(v) ? next.delete(v) : next.add(v)
    setFn(next)
  }

  const clearFilters = () => {
    setQuery('')
    setTypeFilter(new Set())
    setTagFilter(new Set())
    setAgentFilter('all')
  }

  // the specialist filter is hidden on the Uploaded tab — drop it there so results aren't
  // silently zeroed out by a filter the user can no longer see or clear inline
  const changeTab = (next) => {
    if (next === 'Uploaded') setAgentFilter('all')
    setTab(next)
  }

  const enterFolder = (fd) => { setFolder(fd.id); setQuery('') }

  // count of direct items inside a folder (subfolders + files)
  const itemCount = (id) =>
    folders.filter((f) => f.parent === id).length + files.filter((f) => f.folder === id).length

  // path from root to current folder
  const path = useMemo(() => {
    const out = []
    let cur = folder
    while (cur) {
      const fd = folders.find((f) => f.id === cur)
      if (!fd) break
      out.unshift(fd)
      cur = fd.parent
    }
    return out
  }, [folder, folders])

  const counts = useMemo(
    () => ({
      all: files.length,
      Uploaded: files.filter((f) => f.source === 'Uploaded').length,
      Generated: files.filter((f) => f.source === 'Generated').length,
    }),
    [files],
  )

  const norm = query.trim().toLowerCase()
  const searching = norm.length > 0

  // 'Folders' is a first-class filterable object alongside file formats
  const hasFolderFilter = typeFilter.has('Folders')
  const fileTypes = useMemo(() => new Set([...typeFilter].filter((t) => t !== 'Folders')), [typeFilter])
  const filesAllowed = !hasFolderFilter || fileTypes.size > 0 // hide files only when 'Folders' is the sole object selected
  const foldersAllowed = typeFilter.size === 0 || hasFolderFilter

  const visibleFiles = useMemo(() => {
    if (!filesAllowed) return []
    const pool = searching ? files : files.filter((f) => f.folder === folder)
    return pool.filter((f) => {
      if (tab !== 'all' && f.source !== tab) return false
      if (norm && !f.name.toLowerCase().includes(norm)) return false
      if (fileTypes.size && !fileTypes.has(f.type)) return false
      if (tagFilter.size && !f.tags.some((t) => tagFilter.has(t))) return false
      if (agentFilter !== 'all') {
        if (agentFilter === '__none') {
          if (f.agent) return false
        } else if (f.agent !== agentFilter) return false
      }
      return true
    })
  }, [files, folder, tab, norm, searching, fileTypes, tagFilter, agentFilter, filesAllowed])

  const visibleFolders = useMemo(() => {
    // folders are containers — they're shown for browsing, not for file-attribute filters
    const showable = foldersAllowed && tab === 'all' && tagFilter.size === 0 && agentFilter === 'all'
    if (!showable) return []
    const pool = searching ? folders.filter((f) => f.name.toLowerCase().includes(norm)) : folders.filter((f) => f.parent === folder)
    return pool
  }, [folders, folder, norm, searching, foldersAllowed, tab, tagFilter, agentFilter])

  const totalBytes = useMemo(() => files.reduce((a, f) => a + sizeToBytes(f.size), 0), [files])
  const filtersActive = !!(query || typeFilter.size || tagFilter.size || agentFilter !== 'all')
  const locationName = searching ? t('lib.searchResults', 'search results') : folder ? td(path[path.length - 1]?.name) : t('lib.libraryRoot', 'Library')

  /* ----- tag mutations ----- */
  const addTagTo = (id, tag) =>
    setFiles((prev) => prev.map((f) => (f.id === id && !f.tags.includes(tag) ? { ...f, tags: [...f.tags, tag] } : f)))
  const removeTagFrom = (id, tag) =>
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, tags: f.tags.filter((t) => t !== tag) } : f)))

  /* ----- actions ----- */
  const handleDelete = (file) =>
    confirm({
      title: `${t('lib.confirmDeletePre', 'Delete')} “${file.name}”?`,
      body: t('lib.confirmDeleteBody', 'This permanently removes the file from your workspace. Agents will lose it as a task context. This cannot be undone.'),
      confirmLabel: t('lib.deleteFile', 'Delete file'),
      tone: 'danger',
      onConfirm: () => {
        setFiles((prev) => prev.filter((f) => f.id !== file.id))
        toast({ title: t('lib.toastFileDeleted', 'File deleted'), desc: file.name, tone: 'success' })
      },
    })

  const handleDownload = (file) => toast({ title: t('lib.toastDownloadStarted', 'Download started'), desc: file.name, tone: 'info' })
  const handleAddContext = (file) => toast({ title: t('lib.toastAddedToContext', 'Added to task context'), desc: `${file.name} ${t('lib.toastAddedToContextDesc', 'is available to your next task.')}`, tone: 'success' })

  const openShare = (file) =>
    openModal({
      title: t('lib.shareFileTitle', 'Share file'),
      subtitle: t('lib.shareFileSubtitle', 'Create a secure link to share outside your workspace.'),
      size: 'md',
      render: (close) => (
        <ShareModal
          file={file}
          onCancel={close}
          onConfirm={(permLabel) => {
            toast({ title: t('lib.toastShareLinkCreated', 'Share link created'), desc: `${file.name} · ${permLabel}`, tone: 'success' })
            close()
          }}
        />
      ),
    })

  const openPreview = (file) =>
    openDrawer({
      title: td(file.name),
      subtitle: `${file.type} · ${file.source}`,
      width: 'lg',
      render: () => (
        <PreviewBody
          file={file}
          onAddTag={addTagTo}
          onRemoveTag={removeTagFrom}
          onAddContext={handleAddContext}
          onDownload={handleDownload}
        />
      ),
      footer: (close) => (
        <div className="flex items-center justify-between gap-2">
          <Button variant="ghost" size="sm" icon={Trash2} className="text-zc-red hover:bg-zc-red-50" onClick={() => { close(); handleDelete(file) }}>
            {t('lib.delete', 'Delete')}
          </Button>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" icon={Share2} onClick={() => openShare(file)}>{t('lib.share', 'Share')}</Button>
            <Button variant="primary" size="sm" onClick={close}>{t('lib.done', 'Done')}</Button>
          </div>
        </div>
      ),
    })

  const openNewFolder = () =>
    openModal({
      title: t('lib.newFolderTitle', 'New folder'),
      subtitle: `${t('lib.createFolderInPre', 'Create a folder in')} ${folder ? td(path[path.length - 1]?.name) : t('lib.libraryRoot', 'Library')}`,
      size: 'sm',
      render: (close) => (
        <NewFolderModal
          location={folder ? td(path[path.length - 1]?.name) : t('lib.libraryRoot', 'Library')}
          onCancel={close}
          onConfirm={(name) => {
            setFolders((prev) => [...prev, { id: 'fd-' + Date.now(), name, parent: folder }])
            toast({ title: t('lib.toastFolderCreated', 'Folder created'), desc: `“${name}” ${t('lib.toastAddedSuffix', 'added')}`, tone: 'success' })
            close()
          }}
        />
      ),
    })

  const openUpload = () =>
    openModal({
      title: t('lib.uploadFilesTitle', 'Upload files'),
      subtitle: t('lib.uploadFilesSubtitle', 'Add documents, sheets, media, or archives for your agents to use.'),
      size: 'lg',
      render: (close) => (
        <UploadModal
          location={folder ? td(path[path.length - 1]?.name) : t('lib.libraryRoot', 'Library')}
          onCancel={close}
          onConfirm={({ name, type, tags }) => {
            const newFile = {
              id: 'up-' + Date.now(),
              name: name || 'Untitled upload.pdf',
              type,
              source: 'Uploaded',
              size: '1.2 MB',
              agent: null,
              date: 'Jun 1',
              tags,
              folder,
            }
            setFiles((prev) => [newFile, ...prev])
            setTab('all')
            toast({ title: t('lib.toastUploadComplete', 'Upload complete'), desc: `${newFile.name} ${t('lib.toastAddedToMid', 'added to')} ${folder ? td(path[path.length - 1]?.name) : t('lib.libraryRoot', 'Library')}`, tone: 'success' })
            close()
          }}
        />
      ),
    })

  const totalResults = visibleFolders.length + visibleFiles.length

  return (
    <div className="mx-auto max-w-wide px-6 py-7 sm:px-8">
      {/* ---------------------------------------------------- merged banner + stats */}
      <div className="relative mb-6 overflow-hidden rounded-2xl bg-zc-ink ring-1 ring-zc-line">
        <img src="/agents/module-library.png" alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-r from-zc-ink via-zc-ink/85 to-zc-ink/40" />
        <div className="relative px-6 py-7 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="zc-eyebrow mb-2 text-white/55">{t('lib.bannerEyebrow', 'File Center · Cloud Drive')}</div>
              <h1 className="text-display-md font-semibold tracking-tight text-white">{t('lib.bannerTitle', 'Library')}</h1>
              <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-white/70">
                {t('lib.bannerDescPre', 'Every')} <Emph className="text-white">{t('lib.bannerDescEmph', 'deliverable')}</Emph> {t('lib.bannerDescPost', 'your agents ship and every source you upload — organized in folders, searchable, ready to reuse as task context.')}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button variant="dark" icon={UploadCloud} onClick={() => toast({ title: t('lib.toastSyncStarted', 'Sync started'), desc: t('lib.toastSyncStartedDesc', 'Pulling new agent deliverables…'), tone: 'info' })}>
                {t('lib.sync', 'Sync')}
              </Button>
              <Button variant="red" icon={Upload} onClick={openUpload}>{t('lib.upload', 'Upload')}</Button>
            </div>
          </div>

          {/* stat tiles merged into the banner */}
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { label: t('lib.statTotalFiles', 'Total files'), value: files.length, sub: t('lib.statTotalFilesSub', 'in workspace') },
              { label: t('lib.statAgentGenerated', 'Agent-generated'), value: counts.Generated, sub: t('lib.statAgentGeneratedSub', 'deliverables') },
              { label: t('lib.statUploaded', 'Uploaded'), value: counts.Uploaded, sub: t('lib.statUploadedSub', 'source files') },
              { label: t('lib.statStorageUsed', 'Storage used'), value: humanSize(totalBytes), sub: t('lib.statStorageUsedSub', 'of 200 GB') },
            ].map((k) => (
              <div key={k.label} className="rounded-xl bg-white/[0.07] px-4 py-3 ring-1 ring-white/10 backdrop-blur-sm">
                <p className="text-[20px] font-semibold tracking-tight text-white">{k.value}</p>
                <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-wider text-white/55">{k.label}</p>
                <p className="text-[11px] text-white/40">{k.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------- breadcrumb */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <nav className="flex min-w-0 items-center gap-1 text-[13px]">
          <button
            onClick={() => { setFolder(null); setQuery('') }}
            className={cn('inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-medium transition-colors hover:bg-zc-canvas', folder || searching ? 'text-zc-text-2 hover:text-zc-text' : 'text-zc-text')}
          >
            <Home size={14} /> {t('lib.breadcrumbLibrary', 'Library')}
          </button>
          {!searching && path.map((fd, i) => (
            <span key={fd.id} className="flex min-w-0 items-center gap-1">
              <ChevronRight size={14} className="shrink-0 text-zc-text-3" />
              <button
                onClick={() => setFolder(fd.id)}
                className={cn('truncate rounded-md px-2 py-1 font-medium transition-colors hover:bg-zc-canvas', i === path.length - 1 ? 'text-zc-text' : 'text-zc-text-2 hover:text-zc-text')}
              >
                {td(fd.name)}
              </button>
            </span>
          ))}
          {searching && (
            <span className="flex items-center gap-1">
              <ChevronRight size={14} className="shrink-0 text-zc-text-3" />
              <span className="truncate px-2 py-1 font-medium text-zc-text">{t('lib.searchCrumb', 'Search')} “{query}”</span>
            </span>
          )}
        </nav>
        <Button variant="secondary" size="sm" icon={FolderPlus} onClick={openNewFolder} className="shrink-0">{t('lib.newFolderBtn', 'New folder')}</Button>
      </div>

      {/* ---------------------------------------------------- tabs */}
      <Tabs
        className="mb-4"
        value={tab}
        onChange={changeTab}
        tabs={[
          { value: 'all', label: t('lib.tabAll', 'All'), count: counts.all },
          { value: 'Uploaded', label: t('lib.tabUploaded', 'Uploaded'), count: counts.Uploaded },
          { value: 'Generated', label: t('lib.tabGenerated', 'Generated'), count: counts.Generated },
        ]}
      />

      {/* ---------------------------------------------------- filter bar (search + creator + compact filters + view) */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zc-text-3" />
          <Input className="pl-9" placeholder={t('lib.searchPlaceholder', 'Search all files & folders…')} value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        {/* specialist filter — only meaningful for agent-generated files, so hide it on the Uploaded tab */}
        {tab !== 'Uploaded' && (
          <SpecialistDropdown
            value={agentFilter}
            onChange={setAgentFilter}
            agents={ALL_AGENTS}
            open={openFilter === 'specialist'}
            onOpen={(o) => setOpenFilter(o ? 'specialist' : null)}
          />
        )}

        {/* compact multi-select dropdowns — folders stay a first-class filterable object */}
        <FilterDropdown
          label={t('lib.filterType', 'Type')}
          icon={Filter}
          options={TYPE_OPTIONS}
          selected={typeFilter}
          onToggle={(v) => toggleSet(setTypeFilter, typeFilter, v)}
          open={openFilter === 'type'}
          onOpen={(o) => setOpenFilter(o ? 'type' : null)}
          renderOption={(o) => (
            <span className="flex min-w-0 items-center gap-1.5">
              {o === 'Folders' ? <Folder size={13} className="shrink-0" /> : <TypeGlyph type={o} size={13} className="shrink-0" />}
              <span className="truncate">{o === 'Folders' ? t('lib.optionFolders', 'Folders') : td(o)}</span>
            </span>
          )}
        />
        <FilterDropdown
          label={t('lib.filterTags', 'Tags')}
          icon={TagIcon}
          options={FILE_TAGS}
          selected={tagFilter}
          onToggle={(v) => toggleSet(setTagFilter, tagFilter, v)}
          open={openFilter === 'tags'}
          onOpen={(o) => setOpenFilter(o ? 'tags' : null)}
          renderOption={(o) => <span className="truncate">{td(o)}</span>}
        />
        {filtersActive && (
          <Button variant="ghost" size="sm" icon={X} onClick={clearFilters}>{t('lib.clear', 'Clear')}</Button>
        )}

        <Segmented
          className="ml-auto"
          value={view}
          onChange={setView}
          options={[
            { value: 'grid', label: <span className="flex items-center gap-1.5"><LayoutGrid size={14} />{t('lib.viewGrid', 'Grid')}</span> },
            { value: 'list', label: <span className="flex items-center gap-1.5"><List size={14} />{t('lib.viewList', 'List')}</span> },
          ]}
        />
      </div>

      {/* ---------------------------------------------------- result meta */}
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[12.5px] text-zc-text-2">
          {visibleFolders.length > 0 && (
            <>
              <span className="font-semibold text-zc-text">{visibleFolders.length}</span> {visibleFolders.length === 1 ? t('lib.folderSingular', 'folder') : t('lib.foldersPlural', 'folders')}
              <span className="text-zc-text-3"> · </span>
            </>
          )}
          <span className="font-semibold text-zc-text">{visibleFiles.length}</span> {visibleFiles.length === 1 ? t('lib.fileSingular', 'file') : t('lib.filesPlural', 'files')}
          {searching ? <span className="text-zc-text-3"> · {t('lib.acrossAllFolders', 'across all folders')}</span> : filtersActive && <span className="text-zc-text-3"> · {t('lib.filtered', 'filtered')}</span>}
        </p>
        <span className="font-mono text-[10.5px] uppercase tracking-wide text-zc-text-3">{t('lib.inLocation', 'In')} {locationName}</span>
      </div>

      {/* ---------------------------------------------------- listing */}
      {totalResults === 0 ? (
        <Card className="py-2">
          <EmptyState
            icon={filtersActive ? Filter : UploadCloud}
            title={filtersActive ? t('lib.emptyFiltersTitle', 'Nothing matches your filters') : folder ? t('lib.emptyFolderTitle', 'This folder is empty') : t('lib.emptyLibraryTitle', 'Your Library is empty')}
            body={filtersActive ? t('lib.emptyFiltersBody', 'Try removing a filter or searching a different name.') : t('lib.emptyLibraryBody', 'Upload a source file, create a folder, or let an agent ship its first deliverable.')}
            action={
              filtersActive ? (
                <Button variant="secondary" icon={X} onClick={clearFilters}>{t('lib.clearFilters', 'Clear filters')}</Button>
              ) : (
                <Button variant="red" icon={Upload} onClick={openUpload}>{t('lib.uploadAFile', 'Upload a file')}</Button>
              )
            }
          />
        </Card>
      ) : view === 'grid' ? (
        <div className="space-y-6">
          {visibleFolders.length > 0 && (
            <div>
              <Eyebrow className="mb-2.5">{t('lib.sectionFolders', 'Folders')}</Eyebrow>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {visibleFolders.map((fd) => (
                  <FolderCard key={fd.id} folder={fd} count={itemCount(fd.id)} onOpen={enterFolder} />
                ))}
              </div>
            </div>
          )}
          {visibleFiles.length > 0 && (
            <div>
              {visibleFolders.length > 0 && <Eyebrow className="mb-2.5">{t('lib.sectionFiles', 'Files')}</Eyebrow>}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {visibleFiles.map((f) => (
                  <FileCard key={f.id} file={f} onOpen={openPreview} onShare={openShare} onDelete={handleDelete} />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className={cn('hidden items-center gap-4 border-b border-zc-line bg-zc-canvas/50 px-4 py-2.5 sm:grid', LIST_GRID)}>
            <span />
            <span className="zc-eyebrow text-zc-text-3">{t('lib.colName', 'Name')}</span>
            <span className="zc-eyebrow text-zc-text-3">{t('lib.colSource', 'Source')}</span>
            <span className="zc-eyebrow text-zc-text-3">{t('lib.colCreator', 'Creator')}</span>
            <span className="zc-eyebrow text-zc-text-3">{t('lib.colSize', 'Size')}</span>
            <span className="zc-eyebrow text-zc-text-3">{t('lib.colDate', 'Date')}</span>
            <span />
          </div>
          <div className="divide-y divide-zc-line">
            {visibleFolders.map((fd) => (
              <FolderRow key={fd.id} folder={fd} count={itemCount(fd.id)} onOpen={enterFolder} />
            ))}
            {visibleFiles.map((f) => (
              <FileRow
                key={f.id}
                file={f}
                onOpen={openPreview}
                onShare={openShare}
                onDelete={handleDelete}
                onDownload={handleDownload}
              />
            ))}
          </div>
        </Card>
      )}

      {/* ---------------------------------------------------- footer hint */}
      <div className="mt-8 flex flex-col items-start justify-between gap-3 rounded-2xl border border-zc-line bg-zc-canvas/40 px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-zc-red-50 text-zc-red ring-1 ring-zc-line">
            <Sparkles size={16} />
          </span>
          <div>
            <p className="text-[13px] font-semibold text-zc-text">{t('lib.footerTitle', 'Files become agent memory')}</p>
            <p className="text-[12px] text-zc-text-2">{t('lib.footerDesc', 'Tag a file, then attach it as context when you create a task.')}</p>
          </div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={FolderInput}
          onClick={() => toast({ title: t('lib.toastOpenTaskCenter', 'Open Task Center'), desc: t('lib.toastOpenTaskCenterDesc', 'Attach Library files when creating a task.'), tone: 'info' })}
        >
          {t('lib.newTaskWithFiles', 'New task with files')}
        </Button>
      </div>
    </div>
  )
}
