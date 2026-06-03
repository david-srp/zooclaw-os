import { cn } from './ui.jsx'

// ZooClaw wordmark. theme='light' -> black mark for light surfaces; 'dark' -> white mark.
export function Wordmark({ theme = 'light', tag = true, tagText = 'for Cross-Border Commerce', height = 20, className }) {
  const src = theme === 'dark' ? '/brand/zooclaw-logo-white.svg' : '/brand/zooclaw-logo-black.svg'
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <img src={src} alt="ZooClaw" style={{ height }} className="block w-auto" />
      {tag && (
        <>
          <span className={cn('h-3.5 w-px', theme === 'dark' ? 'bg-white/25' : 'bg-zc-line-strong')} />
          <span className={cn('font-mono text-[10px] font-semibold uppercase tracking-[0.12em]', theme === 'dark' ? 'text-white/55' : 'text-zc-text-3')}>{tagText}</span>
        </>
      )}
    </span>
  )
}

export function Mark({ theme = 'light', size = 26, className }) {
  const src = theme === 'dark' ? '/brand/zooclaw-mark-white.png' : '/brand/zooclaw-mark-black.png'
  return <img src={src} alt="ZooClaw" style={{ height: size, width: size }} className={cn('object-contain', className)} />
}
