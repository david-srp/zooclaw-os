import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import { cn } from './ui.jsx'

/*
  Global overlay system.

  const { openDrawer, openModal, confirm, toast, close } = useOverlay()

  openDrawer({ title, subtitle, width, render: (close) => <JSX/>, footer: (close) => <JSX/> })
  openModal({  title, subtitle, size,  render: (close) => <JSX/>, footer: (close) => <JSX/> })
  confirm({ title, body, confirmLabel, tone:'danger'|'default', onConfirm })
  toast({ title, desc, tone:'success'|'error'|'info' })

  render/footer receive `close()` so content can dismiss itself.
*/

const OverlayCtx = createContext(null)
export const useOverlay = () => useContext(OverlayCtx)

const DRAWER_W = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-xl', xl: 'max-w-3xl', '2xl': 'max-w-5xl' }
const MODAL_W = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }

let _id = 0
const nextId = () => `ov-${++_id}`

export function OverlayProvider({ children }) {
  const [stack, setStack] = useState([])
  const [toasts, setToasts] = useState([])

  const close = useCallback((id) => {
    setStack((s) => (id ? s.filter((o) => o.id !== id) : s.slice(0, -1)))
  }, [])

  const push = useCallback((o) => {
    const id = nextId()
    setStack((s) => [...s, { ...o, id }])
    return id
  }, [])

  const openDrawer = useCallback((o) => push({ ...o, variant: 'drawer' }), [push])
  const openModal = useCallback((o) => push({ ...o, variant: 'modal' }), [push])

  const confirm = useCallback(
    ({ title, body, confirmLabel = 'Confirm', cancelLabel = 'Cancel', tone = 'default', onConfirm }) =>
      push({
        variant: 'confirm',
        title,
        body,
        confirmLabel,
        cancelLabel,
        tone,
        onConfirm,
      }),
    [push],
  )

  const toast = useCallback(({ title, desc, tone = 'success', duration = 3400 }) => {
    const id = nextId()
    setToasts((t) => [...t, { id, title, desc, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), duration)
  }, [])

  // scroll lock + ESC
  useEffect(() => {
    if (stack.length === 0) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') setStack((s) => s.slice(0, -1))
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [stack.length])

  const ctx = { openDrawer, openModal, confirm, toast, close }

  return (
    <OverlayCtx.Provider value={ctx}>
      {children}
      <AnimatePresence>
        {stack.map((o, i) => (
          <OverlayLayer key={o.id} o={o} index={i} onClose={() => close(o.id)} />
        ))}
      </AnimatePresence>
      <ToastStack toasts={toasts} />
    </OverlayCtx.Provider>
  )
}

function OverlayLayer({ o, index, onClose }) {
  const z = 60 + index * 10
  return (
    <div className="fixed inset-0" style={{ zIndex: z }} role="dialog" aria-modal="true">
      <motion.div
        className="absolute inset-0 bg-zc-ink/40 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={onClose}
      />
      {o.variant === 'drawer' && <DrawerPanel o={o} onClose={onClose} />}
      {o.variant === 'modal' && <ModalPanel o={o} onClose={onClose} />}
      {o.variant === 'confirm' && <ConfirmPanel o={o} onClose={onClose} />}
    </div>
  )
}

function PanelHeader({ title, subtitle, onClose }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-zc-line px-6 py-4">
      <div className="min-w-0">
        {title && <h3 className="text-[17px] font-semibold tracking-tight text-zc-text">{title}</h3>}
        {subtitle && <p className="mt-0.5 text-[13px] text-zc-text-2">{subtitle}</p>}
      </div>
      <button
        onClick={onClose}
        className="-mr-1.5 -mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-zc-text-3 transition-colors hover:bg-zc-canvas hover:text-zc-text"
        aria-label="Close"
      >
        <X size={17} />
      </button>
    </div>
  )
}

function DrawerPanel({ o, onClose }) {
  return (
    <motion.div
      className={cn('absolute inset-y-0 right-0 flex w-full flex-col bg-zc-paper shadow-2xl', DRAWER_W[o.width] || DRAWER_W.lg)}
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', stiffness: 380, damping: 38 }}
    >
      <PanelHeader title={o.title} subtitle={o.subtitle} onClose={onClose} />
      <div className="flex-1 overflow-y-auto">{o.render?.(onClose)}</div>
      {o.footer && <div className="border-t border-zc-line bg-zc-canvas/60 px-6 py-3.5">{o.footer(onClose)}</div>}
    </motion.div>
  )
}

function ModalPanel({ o, onClose }) {
  return (
    <div className="absolute inset-0 grid place-items-center p-4 sm:p-6">
      <motion.div
        className={cn('flex max-h-[88vh] w-full flex-col overflow-hidden rounded-2xl bg-zc-paper shadow-2xl', MODAL_W[o.size] || MODAL_W.md)}
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 4 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <PanelHeader title={o.title} subtitle={o.subtitle} onClose={onClose} />
        <div className="flex-1 overflow-y-auto">{o.render?.(onClose)}</div>
        {o.footer && <div className="border-t border-zc-line bg-zc-canvas/60 px-6 py-3.5">{o.footer(onClose)}</div>}
      </motion.div>
    </div>
  )
}

function ConfirmPanel({ o, onClose }) {
  const danger = o.tone === 'danger'
  return (
    <div className="absolute inset-0 grid place-items-center p-4">
      <motion.div
        className="w-full max-w-sm overflow-hidden rounded-2xl bg-zc-paper shadow-2xl"
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.16 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 pb-2 pt-6">
          <div className={cn('mb-3 grid h-10 w-10 place-items-center rounded-full', danger ? 'bg-zc-red-50 text-zc-red' : 'bg-zc-canvas-2 text-zc-text-2')}>
            <AlertTriangle size={18} />
          </div>
          <h3 className="text-[16px] font-semibold tracking-tight text-zc-text">{o.title}</h3>
          {o.body && <p className="mt-1.5 text-[13.5px] leading-relaxed text-zc-text-2">{o.body}</p>}
        </div>
        <div className="flex justify-end gap-2 px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-lg border border-zc-line px-3.5 py-2 text-[13px] font-medium text-zc-text-2 transition-colors hover:bg-zc-canvas"
          >
            {o.cancelLabel}
          </button>
          <button
            onClick={() => {
              o.onConfirm?.()
              onClose()
            }}
            className={cn(
              'rounded-lg px-3.5 py-2 text-[13px] font-semibold text-white transition-colors',
              danger ? 'bg-zc-red hover:bg-zc-red-700' : 'bg-zc-ink hover:bg-zc-ink-800',
            )}
          >
            {o.confirmLabel}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

const TOAST_ICON = { success: CheckCircle2, error: AlertTriangle, info: Info }
const TOAST_TONE = { success: 'text-emerald-600', error: 'text-zc-red', info: 'text-zc-text-2' }

function ToastStack({ toasts }) {
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[200] flex w-80 flex-col gap-2.5">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = TOAST_ICON[t.tone] || Info
          return (
            <motion.div
              key={t.id}
              className="pointer-events-auto flex items-start gap-3 rounded-xl border border-zc-line bg-zc-paper px-4 py-3 shadow-card-lg"
              initial={{ opacity: 0, x: 24, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <Icon size={17} className={cn('mt-0.5 shrink-0', TOAST_TONE[t.tone])} />
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-zc-text">{t.title}</p>
                {t.desc && <p className="mt-0.5 text-[12.5px] text-zc-text-2">{t.desc}</p>}
              </div>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
