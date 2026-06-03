import clsx from 'clsx'
import { STATUS_META } from '../lib/agents.js'

export const cn = (...a) => clsx(...a)

/* ----------------------------------------------------------------- Button */
const BTN_VARIANT = {
  primary: 'bg-zc-ink text-white hover:bg-zc-ink-800 disabled:bg-zc-text-3',
  red: 'bg-zc-red text-white hover:bg-zc-red-700 disabled:bg-zc-red/50',
  secondary: 'bg-zc-paper text-zc-text border border-zc-line-strong hover:bg-zc-canvas',
  ghost: 'text-zc-text-2 hover:bg-zc-canvas hover:text-zc-text',
  subtle: 'bg-zc-canvas-2 text-zc-text hover:bg-zc-line',
  danger: 'bg-zc-red-50 text-zc-red hover:bg-zc-red-100',
  dark: 'bg-white/10 text-white border border-white/15 hover:bg-white/15',
}
const BTN_SIZE = {
  sm: 'h-8 px-3 text-[12.5px] gap-1.5 rounded-lg',
  md: 'h-9.5 px-3.5 text-[13.5px] gap-2 rounded-lg',
  lg: 'h-11 px-5 text-[14.5px] gap-2 rounded-xl',
}
export function Button({ variant = 'primary', size = 'md', icon: Icon, iconRight: IconRight, className, children, as: As = 'button', ...rest }) {
  return (
    <As
      className={cn(
        'inline-flex select-none items-center justify-center font-semibold tracking-tight transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zc-red/40 focus-visible:ring-offset-1 disabled:cursor-not-allowed',
        BTN_VARIANT[variant],
        BTN_SIZE[size],
        className,
      )}
      {...rest}
    >
      {Icon && <Icon size={size === 'lg' ? 17 : 15} className="shrink-0" />}
      {children}
      {IconRight && <IconRight size={size === 'lg' ? 17 : 15} className="shrink-0" />}
    </As>
  )
}

export function IconButton({ icon: Icon, size = 16, className, active, ...rest }) {
  return (
    <button
      className={cn(
        'grid place-items-center rounded-lg p-2 text-zc-text-2 transition-colors hover:bg-zc-canvas hover:text-zc-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zc-red/40',
        active && 'bg-zc-canvas text-zc-text',
        className,
      )}
      {...rest}
    >
      <Icon size={size} />
    </button>
  )
}

/* ----------------------------------------------------------------- Surfaces */
export function Card({ className, hover, children, ...rest }) {
  return (
    <div
      className={cn('rounded-2xl border border-zc-line bg-zc-paper shadow-card', hover && 'transition-shadow duration-200 hover:shadow-card-lg', className)}
      {...rest}
    >
      {children}
    </div>
  )
}

export function Divider({ className, vertical }) {
  return vertical ? <div className={cn('w-px self-stretch bg-zc-line', className)} /> : <div className={cn('h-px w-full bg-zc-line', className)} />
}

/* ----------------------------------------------------------------- Type bits */
export function Eyebrow({ children, className }) {
  return <div className={cn('zc-eyebrow', className)}>{children}</div>
}
// red italic serif emphasis word (landing headlines)
export function Emph({ children, className }) {
  return <em className={cn('zc-emph not-italic font-serif italic', className)}>{children}</em>
}

export function SectionHeading({ eyebrow, title, sub, action, className, size = 'sm' }) {
  const display = size === 'display'
  return (
    <div className={cn('flex items-end justify-between gap-4', className)}>
      <div>
        {eyebrow && <Eyebrow className="mb-2.5">{eyebrow}</Eyebrow>}
        {display ? (
          <h2 className="text-display-md font-black leading-[1.02] tracking-tightest text-zc-text">{title}</h2>
        ) : (
          <h2 className="text-[22px] font-semibold tracking-tight text-zc-text">{title}</h2>
        )}
        {sub && <p className={cn('max-w-xl text-zc-text-2', display ? 'mt-3 text-[14.5px] leading-relaxed' : 'mt-1 text-[13.5px]')}>{sub}</p>}
      </div>
      {action}
    </div>
  )
}

/* ----------------------------------------------------------------- Pills / tags */
export function Pill({ children, className, tone = 'neutral' }) {
  const tones = {
    neutral: 'bg-zc-canvas-2 text-zc-text-2',
    red: 'bg-zc-red-50 text-zc-red',
    dark: 'bg-zc-ink text-white',
    outline: 'border border-zc-line text-zc-text-3',
  }
  return <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-tight', tones[tone], className)}>{children}</span>
}

// Refined mono micro-label — for accents (Best value), sources (Generated), states.
export function TagMono({ children, tone = 'neutral', className }) {
  const tones = {
    neutral: 'bg-zc-canvas-2 text-zc-text-3',
    line: 'border border-zc-line text-zc-text-3',
    red: 'bg-zc-red-50 text-zc-red',
    solid: 'bg-zc-red text-white',
    emerald: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    glass: 'bg-white/12 text-white backdrop-blur-sm',
  }
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-[5px] px-1.5 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-[0.1em]', tones[tone], className)}>
      {children}
    </span>
  )
}

export function Tag({ children, className, onRemove }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-md border border-zc-line bg-zc-canvas px-2 py-0.5 text-[11.5px] font-medium text-zc-text-2', className)}>
      {children}
      {onRemove && (
        <button onClick={onRemove} className="text-zc-text-3 hover:text-zc-red">
          ×
        </button>
      )}
    </span>
  )
}

export function Badge({ children, className }) {
  return <span className={cn('inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-zc-red px-1.5 text-[11px] font-bold text-white', className)}>{children}</span>
}

export function Kbd({ children }) {
  return <kbd className="rounded border border-zc-line bg-zc-canvas px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-zc-text-2">{children}</kbd>
}

/* ----------------------------------------------------------------- Status */
export function StatusDot({ status, pulse }) {
  const m = STATUS_META[status] || STATUS_META.idle
  return (
    <span className="relative inline-flex h-2 w-2">
      {pulse && status === 'working' && <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" style={{ background: m.dot }} />}
      <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: m.dot }} />
    </span>
  )
}

export function StatusPill({ status, className }) {
  const m = STATUS_META[status] || STATUS_META.idle
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-md px-1.5 py-[3px] text-[10.5px] font-semibold tracking-tight', className)} style={{ background: m.soft, color: m.text }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: m.dot }} />
      {m.label}
    </span>
  )
}

/* ----------------------------------------------------------------- Avatars */
export function Avatar({ initials, src, size = 36, className }) {
  if (src) return <img src={src} alt="" className={cn('rounded-full object-cover', className)} style={{ width: size, height: size }} />
  return (
    <span
      className={cn('inline-grid shrink-0 place-items-center rounded-full bg-zc-ink font-semibold text-white', className)}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials}
    </span>
  )
}

// Employee headshot thumbnail used for agents (falls back to scene render)
export function AgentAvatar({ agent, size = 40, rounded = 'rounded-xl', className, scene = false }) {
  const src = scene ? agent.render : agent.avatar || agent.render
  return (
    <span className={cn('relative block shrink-0 overflow-hidden bg-zc-canvas-2 ring-1 ring-zc-line', rounded, className)} style={{ width: size, height: size }}>
      <img src={src} alt={agent.name} className="h-full w-full object-cover" />
    </span>
  )
}

/* ----------------------------------------------------------------- Form fields */
export function Field({ label, hint, children, required, className }) {
  return (
    <label className={cn('block', className)}>
      {label && (
        <span className="mb-1.5 flex items-center gap-1 text-[12.5px] font-medium text-zc-text">
          {label}
          {required && <span className="text-zc-red">*</span>}
        </span>
      )}
      {children}
      {hint && <span className="mt-1 block text-[11.5px] text-zc-text-3">{hint}</span>}
    </label>
  )
}

const INPUT_BASE =
  'w-full rounded-lg border border-zc-line bg-zc-paper px-3 py-2 text-[13.5px] text-zc-text placeholder:text-zc-text-3 transition-colors focus:border-zc-red/50 focus:outline-none focus:ring-2 focus:ring-zc-red/15'

export function Input({ className, ...rest }) {
  return <input className={cn(INPUT_BASE, 'h-9.5', className)} {...rest} />
}
export function Textarea({ className, rows = 4, ...rest }) {
  return <textarea rows={rows} className={cn(INPUT_BASE, 'resize-none leading-relaxed', className)} {...rest} />
}
export function Select({ className, children, ...rest }) {
  return (
    <select className={cn(INPUT_BASE, 'h-9.5 appearance-none bg-[length:16px] bg-[right_0.6rem_center] bg-no-repeat pr-9', className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%238B897F' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")" }} {...rest}>
      {children}
    </select>
  )
}

export function Toggle({ checked, onChange, className }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange?.(!checked)}
      className={cn('relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors', checked ? 'bg-zc-red' : 'bg-zc-line-strong', className)}
    >
      <span className={cn('inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform', checked ? 'translate-x-4' : 'translate-x-0.5')} />
    </button>
  )
}

export function Checkbox({ checked, onChange, className }) {
  return (
    <button
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange?.(!checked)}
      className={cn('grid h-4.5 w-4.5 place-items-center rounded-[5px] border transition-colors', checked ? 'border-zc-red bg-zc-red text-white' : 'border-zc-line-strong bg-zc-paper text-transparent', className)}
      style={{ width: 18, height: 18 }}
    >
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </button>
  )
}

export function Segmented({ options, value, onChange, size = 'md', className }) {
  const pad = size === 'sm' ? 'px-2.5 py-1 text-[12px]' : 'px-3 py-1.5 text-[13px]'
  return (
    <div className={cn('inline-flex rounded-lg border border-zc-line bg-zc-canvas p-0.5', className)}>
      {options.map((o) => {
        const val = typeof o === 'string' ? o : o.value
        const label = typeof o === 'string' ? o : o.label
        const active = val === value
        return (
          <button
            key={val}
            onClick={() => onChange?.(val)}
            className={cn('rounded-[7px] font-medium tracking-tight transition-colors', pad, active ? 'bg-zc-paper text-zc-text shadow-sm' : 'text-zc-text-2 hover:text-zc-text')}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

export function Tabs({ tabs, value, onChange, className }) {
  return (
    <div className={cn('flex items-center gap-6 border-b border-zc-line', className)}>
      {tabs.map((t) => {
        const val = typeof t === 'string' ? t : t.value
        const label = typeof t === 'string' ? t : t.label
        const count = typeof t === 'object' ? t.count : undefined
        const active = val === value
        return (
          <button
            key={val}
            onClick={() => onChange?.(val)}
            className={cn('relative -mb-px flex items-center gap-2 border-b-2 pb-3 pt-1 text-[13.5px] font-medium transition-colors', active ? 'border-zc-red text-zc-text' : 'border-transparent text-zc-text-2 hover:text-zc-text')}
          >
            {label}
            {count != null && <span className="rounded-full bg-zc-canvas-2 px-1.5 text-[11px] font-semibold text-zc-text-2">{count}</span>}
          </button>
        )
      })}
    </div>
  )
}

/* ----------------------------------------------------------------- Data viz bits */
export function KPI({ label, value, delta, deltaTone = 'up', className }) {
  return (
    <div className={cn('', className)}>
      <div className="zc-eyebrow mb-1.5">{label}</div>
      <div className="flex items-baseline gap-2">
        <span className="text-[26px] font-semibold tracking-tight text-zc-text">{value}</span>
        {delta && <span className={cn('text-[12.5px] font-semibold', deltaTone === 'up' ? 'text-emerald-600' : 'text-zc-red')}>{delta}</span>}
      </div>
    </div>
  )
}

export function ProgressBar({ value, tone = 'red', className, height = 6 }) {
  const tones = { red: 'bg-zc-red', ink: 'bg-zc-ink', green: 'bg-emerald-500', amber: 'bg-amber-500' }
  return (
    <div className={cn('w-full overflow-hidden rounded-full bg-zc-canvas-2', className)} style={{ height }}>
      <div className={cn('h-full rounded-full transition-all', tones[tone])} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

export function EmptyState({ icon: Icon, title, body, action, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-14 text-center', className)}>
      {Icon && (
        <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-zc-canvas-2 text-zc-text-3">
          <Icon size={20} />
        </div>
      )}
      <p className="text-[14px] font-semibold text-zc-text">{title}</p>
      {body && <p className="mt-1 max-w-xs text-[13px] text-zc-text-2">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Spinner({ size = 16, className }) {
  return (
    <svg className={cn('animate-spin text-zc-text-3', className)} width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
