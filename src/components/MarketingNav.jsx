import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X, ArrowRight } from 'lucide-react'
import { Wordmark } from './brand.jsx'
import { Button, cn } from './ui.jsx'
import { scrollToId } from '../lib/scroll.js'
import { useLang, LANGS } from '../lib/i18n.jsx'

const LINKS = [
  { key: 'mnav.problem', label: 'The problem', href: '#problem' },
  { key: 'mnav.team', label: 'Your team', href: '#employees' },
  { key: 'mnav.how', label: 'How it works', href: '#how' },
  { key: 'mnav.pricing', label: 'Pricing', href: '#pricing' },
  { key: 'mnav.security', label: 'Security', href: '#security' },
]

function LangToggle({ lang, setLang, className }) {
  return (
    <div className={cn('flex items-center gap-0.5 rounded-lg bg-zc-canvas p-0.5 ring-1 ring-zc-line', className)}>
      {LANGS.map((l) => (
        <button
          key={l.id}
          onClick={() => setLang(l.id)}
          title={l.name}
          className={cn(
            'rounded-md px-2 py-1 text-[12px] font-semibold transition-colors',
            lang === l.id ? 'bg-zc-paper text-zc-text shadow-sm ring-1 ring-zc-line' : 'text-zc-text-3 hover:text-zc-text',
          )}
        >
          {l.label}
        </button>
      ))}
    </div>
  )
}

export default function MarketingNav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { t, lang, setLang } = useLang()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={cn('fixed inset-x-0 top-0 z-50 transition-all duration-300', scrolled ? 'border-b border-zc-line bg-zc-paper/85 backdrop-blur-xl' : 'border-b border-transparent bg-transparent')}>
      <div className="mx-auto flex h-16 max-w-wide items-center justify-between px-6 sm:px-10">
        <Link to="/" className="shrink-0">
          <Wordmark height={19} tag tagText="for Cross-Border Commerce" className="hidden sm:inline-flex" />
          <Wordmark height={19} tag={false} className="sm:hidden" />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {LINKS.map((l) => (
            <button key={l.href} onClick={() => scrollToId(l.href.slice(1))} className="text-[13.5px] font-medium text-zc-text-2 transition-colors hover:text-zc-text">
              {t(l.key, l.label)}
            </button>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <LangToggle lang={lang} setLang={setLang} />
          <Button as={Link} to="/app" variant="ghost" size="sm">
            {t('mnav.openWorkspace', 'Open workspace')}
          </Button>
          <Button onClick={() => scrollToId('pricing')} variant="red" size="sm" iconRight={ArrowRight}>
            {t('mnav.hireTeam', 'Hire your team')}
          </Button>
        </div>

        <button className="grid h-9 w-9 place-items-center rounded-lg text-zc-text md:hidden" onClick={() => setOpen((v) => !v)} aria-label={t('mnav.menu', 'Menu')}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-zc-line bg-zc-paper px-6 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {LINKS.map((l) => (
              <button key={l.href} onClick={() => { setOpen(false); scrollToId(l.href.slice(1)) }} className="block w-full rounded-lg px-2 py-2.5 text-left text-[14px] font-medium text-zc-text-2 hover:bg-zc-canvas">
                {t(l.key, l.label)}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-col gap-2">
            <LangToggle lang={lang} setLang={setLang} className="self-start" />
            <Button as={Link} to="/app" variant="secondary" size="md">{t('mnav.openWorkspace', 'Open workspace')}</Button>
            <Button variant="red" size="md" onClick={() => { setOpen(false); scrollToId('pricing') }}>{t('mnav.hireTeam', 'Hire your team')}</Button>
          </div>
        </div>
      )}
    </header>
  )
}
