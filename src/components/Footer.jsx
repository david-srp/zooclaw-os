import { Link } from 'react-router-dom'
import { Wordmark } from './brand.jsx'
import { scrollToId } from '../lib/scroll.js'

// Faithful reproduction of the production zooclaw.ai footer (dark, 5-column).
const PRODUCT = [
  { label: 'Workspace', href: '/app' },
  { label: 'Digital Employees', section: 'employees' },
  { label: 'Task Center', href: '/app/tasks' },
  { label: 'Connectors', href: '/app/customize' },
  { label: 'Pricing', section: 'pricing' },
]
const RESOURCES = ['Blog', 'FAQ', 'ZooEval', 'Help My Claw', 'Specialist Creator Program']
const COMMUNITY = [
  { label: 'Discord', href: 'https://discord.gg/4BTs6mYhhf' },
  { label: 'X', href: 'https://x.com/ZooClawAI' },
  { label: 'YouTube', href: 'https://www.youtube.com/@ZooClawAI' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/zooclaw/' },
]
const LEGAL = ['Privacy Policy', 'Terms of Service']

function Social({ href, children, label }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="text-white/60 transition-opacity hover:text-white">
      {children}
    </a>
  )
}

export default function Footer() {
  return (
    <footer className="zc-dark bg-[#0a0a0f] text-[#f5f4ef]">
      <div className="mx-auto max-w-wide px-6 py-20 sm:px-10">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-6 md:gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-2">
            <Wordmark theme="dark" tag={false} height={26} />
            <p className="mt-4 max-w-[15rem] text-[13.5px] leading-relaxed text-white/60">Build the team you’ve always wanted.</p>
            <div className="mt-6 flex items-center gap-4">
              <Social href="https://discord.gg/4BTs6mYhhf" label="Discord">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.947 2.418-2.157 2.418Z" /></svg>
              </Social>
              <Social href="https://x.com/ZooClawAI" label="X">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817-5.967 6.817H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" /></svg>
              </Social>
              <Social href="https://www.youtube.com/@ZooClawAI" label="YouTube">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.546 15.568V8.432L15.818 12l-6.272 3.568Z" /></svg>
              </Social>
              <Social href="https://www.linkedin.com/company/zooclaw/" label="LinkedIn">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065Zm1.782 13.019H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" /></svg>
              </Social>
            </div>
          </div>

          <FooterCol heading="Product">
            {PRODUCT.map((l) =>
              l.section ? (
                <li key={l.label}><button onClick={() => scrollToId(l.section)} className="text-white/60 transition-colors hover:text-white">{l.label}</button></li>
              ) : (
                <li key={l.label}><Link to={l.href} className="text-white/60 transition-colors hover:text-white">{l.label}</Link></li>
              ),
            )}
          </FooterCol>
          <FooterCol heading="Resources">
            {RESOURCES.map((l) => <li key={l}><a href="#" className="text-white/60 transition-colors hover:text-white">{l}</a></li>)}
          </FooterCol>
          <FooterCol heading="Community">
            {COMMUNITY.map((l) => <li key={l.label}><a href={l.href} target="_blank" rel="noopener noreferrer" className="text-white/60 transition-colors hover:text-white">{l.label}</a></li>)}
          </FooterCol>
          <FooterCol heading="Legal">
            {LEGAL.map((l) => <li key={l}><a href="#" className="text-white/60 transition-colors hover:text-white">{l}</a></li>)}
          </FooterCol>
        </div>

        <div className="mt-14">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-1.5 text-[12px] text-white/70">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.6 }}><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>
            English (US)
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.5 }}><polyline points="6 9 12 15 18 9" /></svg>
          </span>
        </div>

        <div className="mt-8 h-px w-full bg-white/[0.08]" />
        <p className="mt-6 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-white/30">© 2026 Serendipity One Inc. All rights reserved.</p>
      </div>
    </footer>
  )
}

function FooterCol({ heading, children }) {
  return (
    <div>
      <h5 className="mb-4 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-white/40">{heading}</h5>
      <ul className="space-y-2.5 text-[13px]">{children}</ul>
    </div>
  )
}
