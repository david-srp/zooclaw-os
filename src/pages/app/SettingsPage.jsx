import { useState } from 'react'
import {
  Building2, Users, ShieldCheck, Bell, AlertTriangle, Trash2, UserPlus, UserMinus,
  Mail, KeyRound, Lock, Globe, LifeBuoy, Clock, ScrollText, History,
  Crown, Send, Info, Network, Sparkles, ArrowUpRight, RotateCcw, Smartphone,
  Monitor, CheckCircle2, Fingerprint, Check, ChevronRight, Server, MapPin,
} from 'lucide-react'
import {
  Button, IconButton, Card, Divider, Eyebrow, Emph, Pill, Tag, Badge,
  StatusDot, Avatar, Field, Input, Select, Toggle, Segmented, EmptyState, cn,
} from '../../components/ui.jsx'
import { useOverlay } from '../../components/overlay.jsx'
import { Mark } from '../../components/brand.jsx'
import { ACCOUNT } from '../../lib/data.js'
import { planById, WORK_LABEL } from '../../lib/pricing.js'
import { useLang } from '../../lib/i18n.jsx'

/* ------------------------------------------------------------------ data */

const SECTIONS = [
  { id: 'organization', label: 'Organization', icon: Building2, sub: 'Profile, identity & branding' },
  { id: 'members', label: 'Members', icon: Users, sub: 'Teammates & roles' },
  { id: 'security', label: 'Security', icon: ShieldCheck, sub: 'Access, governance & data' },
  { id: 'notifications', label: 'Notifications', icon: Bell, sub: 'Email & in-app alerts' },
  { id: 'danger', label: 'Danger', icon: AlertTriangle, sub: 'Irreversible actions' },
]

const ROLES = [
  { value: 'Admin', label: 'Admin', desc: 'Full control — billing, members, security, all agents.' },
  { value: 'Member', label: 'Member', desc: 'Create & run tasks, hire agents, view deliverables.' },
  { value: 'Viewer', label: 'Viewer', desc: 'Read-only access to dashboards and deliverables.' },
]

const INITIAL_MEMBERS = [
  { id: 'm0', name: ACCOUNT.user.name, email: ACCOUNT.user.email, initials: ACCOUNT.user.initials, role: 'Admin', you: true, status: 'active', last: 'Online now' },
  { id: 'm1', name: 'Priya Raman', email: 'priya@meridiangoods.com', initials: 'PR', role: 'Member', you: false, status: 'active', last: '2 hr ago' },
  { id: 'm2', name: 'Marcus Hale', email: 'marcus@meridiangoods.com', initials: 'MH', role: 'Member', you: false, status: 'active', last: 'Yesterday' },
  { id: 'm3', name: 'Sofia Nguyen', email: 'sofia@meridiangoods.com', initials: 'SN', role: 'Viewer', you: false, status: 'invited', last: 'Invite sent · May 28' },
]

const AUDIT_LOG = [
  { id: 'a1', actor: 'Dana Whitfield', initials: 'DW', action: 'Enabled “Mask sensitive data before the LLM”', target: 'Security', time: 'Today · 09:41', ip: '73.222.10.4', tone: 'security' },
  { id: 'a2', actor: 'An agent', initials: 'AG', action: 'Read connector · ad platform (scoped, masked)', target: 'Connectors', time: 'Today · 08:35', ip: 'workspace', tone: 'agent' },
  { id: 'a3', actor: 'Priya Raman', initials: 'PR', action: 'Approved 5 review replies', target: 'Task Center', time: 'Yesterday · 17:22', ip: '104.18.2.9', tone: 'approve' },
  { id: 'a4', actor: 'System', initials: 'SY', action: 'A connector token expired', target: 'Connectors', time: 'Yesterday · 15:10', ip: '—', tone: 'error' },
  { id: 'a5', actor: 'Dana Whitfield', initials: 'DW', action: 'Invited sofia@meridiangoods.com as Viewer', target: 'Members', time: 'May 28 · 11:04', ip: '73.222.10.4', tone: 'member' },
  { id: 'a6', actor: 'Marcus Hale', initials: 'MH', action: 'Signed in via SSO (Okta)', target: 'Authentication', time: 'May 28 · 09:00', ip: '198.51.100.7', tone: 'auth' },
]

const SESSIONS = [
  { id: 's1', device: 'MacBook Pro · Chrome', where: 'Seattle, US', ip: '73.222.10.4', when: 'Active now', current: true, icon: Monitor },
  { id: 's2', device: 'iPhone 16 · ZooClaw iOS', where: 'Seattle, US', ip: '73.222.11.0', when: '2 hr ago', current: false, icon: Smartphone },
  { id: 's3', device: 'iPad · Safari', where: 'Portland, US', ip: '24.18.220.5', when: 'Yesterday', current: false, icon: Monitor },
]

const NOTIF_EVENTS = [
  { id: 'approvals', label: 'Approvals needed', desc: 'An agent prepared work and is waiting for your sign-off.', critical: true },
  { id: 'deliverables', label: 'Deliverables shipped', desc: 'A report, sheet, or asset was generated and saved to your Library.' },
  { id: 'connectors', label: 'Connector errors', desc: 'A data source failed to sync or a token expired.', critical: true },
  { id: 'usage', label: 'Usage alerts', desc: 'Work Hours pool thresholds (75% / 90% / depleted).' },
]

/* ------------------------------------------------------------------ small bits */

function SettingRow({ icon: Icon, title, desc, control, badge, className }) {
  return (
    <div className={cn('flex items-start justify-between gap-5 py-4', className)}>
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-zc-canvas-2 text-zc-text-2">
            <Icon size={15} />
          </span>
        )}
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[13.5px] font-semibold tracking-tight text-zc-text">
            {title}
            {badge}
          </p>
          {desc && <p className="mt-0.5 max-w-md text-[12.5px] leading-relaxed text-zc-text-2">{desc}</p>}
        </div>
      </div>
      <div className="shrink-0 pt-0.5">{control}</div>
    </div>
  )
}

function CardHead({ eyebrow, title, sub, action }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-zc-line px-6 py-5">
      <div>
        {eyebrow && <Eyebrow className="mb-1.5">{eyebrow}</Eyebrow>}
        <h3 className="text-[16px] font-semibold tracking-tight text-zc-text">{title}</h3>
        {sub && <p className="mt-1 max-w-lg text-[13px] text-zc-text-2">{sub}</p>}
      </div>
      {action}
    </div>
  )
}

function RolePill({ role }) {
  const tone = role === 'Admin' ? 'red' : role === 'Viewer' ? 'outline' : 'neutral'
  return (
    <Pill tone={tone}>
      {role === 'Admin' && <Crown size={11} />}
      {role}
    </Pill>
  )
}

/* ------------------------------------------------------------------ drawer / modal bodies */

function AuditLogBody() {
  const { t } = useLang()
  const TONE = {
    security: { dot: '#D53A49', icon: ShieldCheck },
    agent: { dot: '#56544E', icon: Sparkles },
    approve: { dot: '#3E9B6B', icon: Check },
    error: { dot: '#C5333F', icon: AlertTriangle },
    member: { dot: '#C98A1E', icon: Users },
    auth: { dot: '#0A0809', icon: Fingerprint },
  }
  return (
    <div className="px-6 py-5">
      <div className="grid grid-cols-3 gap-3">
        {[
          { k: t('set.auditEvents30d', 'Events (30d)'), v: '1,284' },
          { k: t('set.auditActors', 'Actors'), v: '7' },
          { k: t('set.auditRetention', 'Retention'), v: '1 yr' },
        ].map((s) => (
          <div key={s.k} className="rounded-xl border border-zc-line bg-zc-canvas/50 px-3.5 py-3">
            <div className="zc-eyebrow mb-1">{s.k}</div>
            <div className="text-[18px] font-semibold tracking-tight text-zc-text">{s.v}</div>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <Eyebrow>{t('set.recentActivity', 'Recent activity')}</Eyebrow>
          <span className="font-mono text-[10.5px] uppercase tracking-wide text-zc-text-3">UTC-7</span>
        </div>
        <ol className="relative">
          <span className="absolute bottom-2 left-[15px] top-2 w-px bg-zc-line" />
          {AUDIT_LOG.map((e) => {
            const t = TONE[e.tone] || TONE.agent
            const Ic = t.icon
            return (
              <li key={e.id} className="relative flex gap-3.5 pb-5 last:pb-0">
                <span className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-zc-paper ring-1 ring-zc-line">
                  <Ic size={14} style={{ color: t.dot }} />
                </span>
                <div className="min-w-0 flex-1 rounded-xl border border-zc-line bg-zc-paper px-3.5 py-2.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[12.5px] font-semibold text-zc-text">{e.actor}</span>
                    <span className="shrink-0 font-mono text-[10.5px] text-zc-text-3">{e.time}</span>
                  </div>
                  <p className="mt-0.5 text-[12.5px] leading-relaxed text-zc-text-2">{e.action}</p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <Tag>{e.target}</Tag>
                    <span className="font-mono text-[10px] text-zc-text-3">{t('set.ipPrefix', 'ip')} {e.ip}</span>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

function SsoConfigBody({ provider, setProvider }) {
  const { t } = useLang()
  const PROVIDERS = ['Okta', 'Azure AD / Entra ID', 'Google Workspace', 'OneLogin', 'Custom SAML']
  return (
    <div className="space-y-5 px-6 py-5">
      <div className="rounded-xl border border-zc-line bg-zc-canvas/50 p-4">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-zc-ink text-white"><Fingerprint size={16} /></span>
          <div>
            <p className="text-[13.5px] font-semibold text-zc-text">{t('set.ssoSamlOidc', 'SAML / OIDC single sign-on')}</p>
            <p className="text-[12px] text-zc-text-2">{t('set.ssoSamlOidcDesc', 'Members sign in through your identity provider. Provisioning via SCIM.')}</p>
          </div>
        </div>
      </div>

      <Field label={t('set.identityProvider', 'Identity provider')} required>
        <Select value={provider} onChange={(e) => setProvider(e.target.value)}>
          {PROVIDERS.map((p) => <option key={p}>{p}</option>)}
        </Select>
      </Field>
      <Field label={t('set.signInUrl', 'Sign-in URL (SSO endpoint)')} required>
        <Input defaultValue="https://meridian.okta.com/app/zooclaw/sso/saml" />
      </Field>
      <Field label={t('set.issuerEntityId', 'Issuer / Entity ID')}>
        <Input defaultValue="http://www.okta.com/exk1a2b3c4MERIDIAN" />
      </Field>
      <Field label={t('set.signingCert', 'x509 signing certificate')} hint={t('set.signingCertHint', 'Paste the PEM block from your IdP.')}>
        <textarea
          rows={4}
          defaultValue={'-----BEGIN CERTIFICATE-----\nMIIDpDCCAoygAwIBAgIGAY3...\n-----END CERTIFICATE-----'}
          className="w-full resize-none rounded-lg border border-zc-line bg-zc-paper px-3 py-2 font-mono text-[11.5px] leading-relaxed text-zc-text-2 focus:border-zc-red/50 focus:outline-none focus:ring-2 focus:ring-zc-red/15"
        />
      </Field>

      <div className="rounded-xl border border-zc-line">
        <div className="flex items-center justify-between px-4 py-3">
          <span className="flex items-center gap-2 text-[12.5px] text-zc-text-2"><Network size={14} className="text-zc-text-3" />{t('set.acsReplyUrl', 'ACS (reply) URL')}</span>
          <code className="font-mono text-[11px] text-zc-text">https://app.zooclaw.com/sso/acs</code>
        </div>
        <Divider />
        <div className="flex items-center justify-between px-4 py-3">
          <span className="flex items-center gap-2 text-[12.5px] text-zc-text-2"><KeyRound size={14} className="text-zc-text-3" />{t('set.spEntityId', 'SP Entity ID')}</span>
          <code className="font-mono text-[11px] text-zc-text">zooclaw-os</code>
        </div>
      </div>
    </div>
  )
}

/* ================================================================== PAGE */

export default function SettingsPage() {
  const { t } = useLang()
  const { openDrawer, openModal, confirm, toast } = useOverlay()
  const [section, setSection] = useState('organization')
  const SECTION_LABELS = {
    organization: { label: t('set.tabOrganization', 'Organization'), sub: t('set.tabOrganizationSub', 'Profile, identity & branding') },
    members: { label: t('set.tabMembers', 'Members'), sub: t('set.tabMembersSub', 'Teammates & roles') },
    security: { label: t('set.tabSecurity', 'Security'), sub: t('set.tabSecuritySub', 'Access, governance & data') },
    notifications: { label: t('set.tabNotifications', 'Notifications'), sub: t('set.tabNotificationsSub', 'Email & in-app alerts') },
    danger: { label: t('set.tabDanger', 'Danger'), sub: t('set.tabDangerSub', 'Irreversible actions') },
  }

  /* ----- organization state */
  const [orgName, setOrgName] = useState(ACCOUNT.org)
  const [vertical, setVertical] = useState(ACCOUNT.vertical)
  const [orgWebsite, setOrgWebsite] = useState('meridiangoods.com')
  const plan = planById(ACCOUNT.plan)

  /* ----- members state */
  const [members, setMembers] = useState(INITIAL_MEMBERS)
  const setRole = (id, role) => setMembers((ms) => ms.map((m) => (m.id === id ? { ...m, role } : m)))
  const removeMember = (m) =>
    confirm({
      title: `${t('set.removeMemberTitle', 'Remove')} ${m.name}?`,
      body: `${m.name} ${t('set.removeMemberBody', 'will immediately lose access to')} ${orgName}. ${t('set.removeMemberBody2', 'Tasks they created keep running. This cannot be undone.')}`,
      confirmLabel: t('set.removeMemberConfirm', 'Remove member'),
      tone: 'danger',
      onConfirm: () => {
        setMembers((ms) => ms.filter((x) => x.id !== m.id))
        toast({ title: t('set.memberRemovedTitle', 'Member removed'), desc: `${m.name} ${t('set.memberRemovedDesc', 'no longer has access.')}`, tone: 'success' })
      },
    })

  /* ----- security state */
  const [sso, setSso] = useState(false)
  const [provider, setProvider] = useState('Okta')
  const [maskData, setMaskData] = useState(true)
  const [region, setRegion] = useState('US')
  const [supportAccess, setSupportAccess] = useState(false)
  const [supportExpiry, setSupportExpiry] = useState('72h')
  const [enforce2fa, setEnforce2fa] = useState(true)
  const [ipAllow, setIpAllow] = useState(false)

  /* ----- notifications state */
  const [notif, setNotif] = useState({
    approvals: { email: true, app: true },
    deliverables: { email: false, app: true },
    connectors: { email: true, app: true },
    usage: { email: true, app: false },
  })
  const toggleNotif = (ev, ch) =>
    setNotif((n) => ({ ...n, [ev]: { ...n[ev], [ch]: !n[ev][ch] } }))

  /* ----- actions */
  const saveOrg = () =>
    toast({ title: t('set.orgUpdatedTitle', 'Organization updated'), desc: `${t('set.orgUpdatedDesc', 'Saved changes for')} ${orgName}.`, tone: 'success' })

  const openInvite = () =>
    openModal({
      title: t('set.inviteTeammate', 'Invite a teammate'),
      subtitle: `${t('set.inviteSubtitle', "They'll join")} ${orgName} ${t('set.inviteSubtitle2', 'with the role you choose.')}`,
      size: 'md',
      render: (close) => <InviteBody onDone={close} onInvite={addMember} orgName={orgName} />,
    })

  const addMember = (email, role) => {
    const initials = (email[0] + (email[1] || 'x')).toUpperCase()
    setMembers((ms) => [
      ...ms,
      { id: 'm' + Date.now(), name: email.split('@')[0], email, initials, role, you: false, status: 'invited', last: t('set.inviteJustSent', 'Invite just sent') },
    ])
    toast({ title: t('set.inviteSentTitle', 'Invite sent'), desc: `${email} ${t('set.inviteSentDesc', 'invited as')} ${role}.`, tone: 'success' })
  }

  const openAuditLog = () =>
    openDrawer({
      title: t('set.auditLog', 'Audit log'),
      subtitle: t('set.auditLogSubtitle', 'Every privileged action by people and agents, with full attribution.'),
      width: 'lg',
      render: () => <AuditLogBody />,
      footer: (close) => (
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-zc-text-3">{t('set.auditExportNote', 'Exports available as JSON / CSV · SIEM streaming on Command.')}</span>
          <div className="flex gap-2">
            <Button variant="secondary" icon={ArrowUpRight} onClick={() => toast({ title: t('set.exportQueuedTitle', 'Export queued'), desc: t('set.exportQueuedDesc', 'CSV will be emailed to you.'), tone: 'info' })}>{t('set.export', 'Export')}</Button>
            <Button variant="primary" onClick={close}>{t('set.done', 'Done')}</Button>
          </div>
        </div>
      ),
    })

  const openSsoConfig = () =>
    openDrawer({
      title: t('set.configureSso', 'Configure SSO'),
      subtitle: t('set.configureSsoSubtitle', 'Connect your identity provider for SAML / OIDC sign-in.'),
      width: 'md',
      render: () => <SsoConfigBody provider={provider} setProvider={setProvider} />,
      footer: (close) => (
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={close}>{t('set.cancel', 'Cancel')}</Button>
          <Button variant="red" icon={CheckCircle2} onClick={() => { setSso(true); toast({ title: t('set.ssoEnabledTitle', 'SSO enabled'), desc: `${provider} ${t('set.ssoEnabledDesc', 'connected. Members can now sign in via SSO.')}`, tone: 'success' }); close() }}>
            {t('set.saveAndEnable', 'Save & enable')}
          </Button>
        </div>
      ),
    })

  const onToggleSso = (next) => {
    if (next) { openSsoConfig(); return }
    confirm({
      title: t('set.disableSsoTitle', 'Disable single sign-on?'),
      body: t('set.disableSsoBody', 'Members will fall back to email + password sign-in. Active SSO sessions stay valid until they expire.'),
      confirmLabel: t('set.disableSsoConfirm', 'Disable SSO'),
      tone: 'danger',
      onConfirm: () => { setSso(false); toast({ title: t('set.ssoDisabledTitle', 'SSO disabled'), tone: 'info' }) },
    })
  }

  const openSessions = () =>
    openDrawer({
      title: t('set.activeSessions', 'Active sessions'),
      subtitle: t('set.activeSessionsSubtitle', 'Devices currently signed in to your account.'),
      width: 'md',
      render: () => (
        <div className="px-6 py-5">
          <div className="overflow-hidden rounded-xl border border-zc-line">
            {SESSIONS.map((s, i) => (
              <div key={s.id} className={cn('flex items-center justify-between gap-4 px-4 py-3.5', i > 0 && 'border-t border-zc-line')}>
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-zc-canvas-2 text-zc-text-2"><s.icon size={16} /></span>
                  <div>
                    <p className="flex items-center gap-2 text-[13px] font-medium text-zc-text">
                      {s.device}
                      {s.current && <Pill tone="red">{t('set.thisDevice', 'This device')}</Pill>}
                    </p>
                    <p className="font-mono text-[11px] text-zc-text-3">{s.where} · {s.ip} · {s.when}</p>
                  </div>
                </div>
                {!s.current && (
                  <Button variant="danger" size="sm" onClick={() => toast({ title: t('set.sessionRevokedTitle', 'Session revoked'), desc: `${s.device} ${t('set.sessionRevokedDesc', 'signed out.')}`, tone: 'success' })}>{t('set.revoke', 'Revoke')}</Button>
                )}
              </div>
            ))}
          </div>
        </div>
      ),
      footer: (close) => (
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={close}>{t('set.close', 'Close')}</Button>
          <Button variant="primary" icon={Lock} onClick={() => { toast({ title: t('set.allSessionsRevoked', 'All other sessions revoked'), tone: 'success' }); close() }}>{t('set.signOutEverywhere', 'Sign out everywhere else')}</Button>
        </div>
      ),
    })

  const onToggleSupport = (next) => {
    if (next) {
      setSupportAccess(true)
      toast({ title: t('set.supportGrantedTitle', 'Support access granted'), desc: `${t('set.supportGrantedDesc', 'ZooClaw support can debug for')} ${supportExpiry}. ${t('set.supportGrantedDesc2', 'Revoke any time.')}`, tone: 'info' })
    } else {
      setSupportAccess(false)
      toast({ title: t('set.supportRevokedTitle', 'Support access revoked'), tone: 'success' })
    }
  }

  const deleteOrg = () =>
    openModal({
      title: t('set.deleteOrg', 'Delete organization'),
      subtitle: t('set.deleteOrgSubtitle', 'This permanently destroys everything in this workspace.'),
      size: 'md',
      render: (close) => <DeleteOrgBody orgName={orgName} onClose={close} onConfirmed={() => {
        toast({ title: t('set.deletionScheduledTitle', 'Deletion scheduled'), desc: `${orgName} ${t('set.deletionScheduledDesc', 'will be permanently deleted in 24 hours.')}`, tone: 'error' })
      }} />,
    })

  /* ---------------------------------------------------------------- render */

  return (
    <div className="mx-auto max-w-content px-6 py-7 sm:px-8">
      {/* header */}
      <div className="mb-7">
        <Eyebrow className="mb-2">{t('set.workspaceEyebrow', 'Workspace')} · {plan?.name} {t('set.planWord', 'plan')}</Eyebrow>
        <h1 className="text-display-md font-semibold tracking-tight text-zc-text">{t('set.title', 'Settings')}</h1>
        <p className="mt-2 max-w-xl text-[14px] text-zc-text-2">
          {t('set.descLead', 'Configure your organization, control access, and keep your data')} <Emph>{t('set.descGoverned', 'governed')}</Emph> {t('set.descTail', '— the way modern operations teams need it.')}
        </p>
      </div>

      <div className="grid gap-7 lg:grid-cols-[232px_minmax(0,1fr)]">
        {/* sticky sub-nav */}
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <nav className="space-y-1">
            {SECTIONS.map((s) => {
              const active = s.id === section
              const danger = s.id === 'danger'
              return (
                <button
                  key={s.id}
                  onClick={() => setSection(s.id)}
                  className={cn(
                    'group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                    active
                      ? danger ? 'bg-zc-red-50 text-zc-red' : 'bg-zc-paper text-zc-text shadow-card ring-1 ring-zc-line'
                      : 'text-zc-text-2 hover:bg-zc-paper hover:text-zc-text',
                  )}
                >
                  <span className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-lg', active ? danger ? 'bg-zc-red/10 text-zc-red' : 'bg-zc-canvas-2 text-zc-text' : 'text-zc-text-3 group-hover:text-zc-text-2')}>
                    <s.icon size={15} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13.5px] font-semibold tracking-tight">{SECTION_LABELS[s.id]?.label ?? s.label}</span>
                    <span className={cn('block truncate text-[11px]', active && !danger ? 'text-zc-text-3' : 'text-zc-text-3')}>{SECTION_LABELS[s.id]?.sub ?? s.sub}</span>
                  </span>
                </button>
              )
            })}
          </nav>

          <div className="mt-4 rounded-xl border border-zc-line bg-zc-canvas/50 p-3.5">
            <div className="flex items-center gap-2 text-[12px] font-semibold text-zc-text">
              <LifeBuoy size={14} className="text-zc-text-3" />
              {t('set.needHand', 'Need a hand?')}
            </div>
            <p className="mt-1 text-[11.5px] leading-relaxed text-zc-text-2">{t('set.needHandDesc', 'Grant time-limited debug access under Security, or reach your success manager.')}</p>
            <button onClick={() => toast({ title: t('set.openingSupportTitle', 'Opening support'), desc: t('set.openingSupportDesc', 'Your success manager has been pinged.'), tone: 'info' })} className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-zc-red hover:underline">
              {t('set.contactSupport', 'Contact support')} <ChevronRight size={13} />
            </button>
          </div>
        </aside>

        {/* section content */}
        <div className="min-w-0">
          {section === 'organization' && (
            <OrganizationSection
              orgName={orgName} setOrgName={setOrgName}
              vertical={vertical} setVertical={setVertical}
              orgWebsite={orgWebsite} setOrgWebsite={setOrgWebsite}
              plan={plan} onSave={saveOrg} toast={toast}
            />
          )}

          {section === 'members' && (
            <MembersSection
              members={members} setRole={setRole} removeMember={removeMember}
              onInvite={openInvite}
              onOpenMember={(m) => openDrawer({
                title: m.name, subtitle: m.email, width: 'md',
                render: () => <MemberDrawerBody m={m} />,
                footer: (close) => (
                  <div className="flex justify-end gap-2">
                    {!m.you && <Button variant="danger" icon={UserMinus} onClick={() => { close(); removeMember(m) }}>{t('set.remove', 'Remove')}</Button>}
                    <Button variant="primary" onClick={close}>{t('set.done', 'Done')}</Button>
                  </div>
                ),
              })}
            />
          )}

          {section === 'security' && (
            <SecuritySection
              sso={sso} onToggleSso={onToggleSso} provider={provider} onOpenSso={openSsoConfig}
              maskData={maskData} setMaskData={setMaskData}
              region={region} setRegion={setRegion}
              enforce2fa={enforce2fa} setEnforce2fa={setEnforce2fa}
              ipAllow={ipAllow} setIpAllow={setIpAllow}
              supportAccess={supportAccess} onToggleSupport={onToggleSupport}
              supportExpiry={supportExpiry} setSupportExpiry={setSupportExpiry}
              onAuditLog={openAuditLog} onSessions={openSessions} toast={toast}
            />
          )}

          {section === 'notifications' && (
            <NotificationsSection notif={notif} toggleNotif={toggleNotif} toast={toast} />
          )}

          {section === 'danger' && (
            <DangerSection orgName={orgName} onDelete={deleteOrg} toast={toast} confirm={confirm} />
          )}
        </div>
      </div>
    </div>
  )
}

/* ================================================================== Organization */

function OrganizationSection({ orgName, setOrgName, vertical, setVertical, orgWebsite, setOrgWebsite, plan, onSave, toast }) {
  const { t } = useLang()
  return (
    <div className="space-y-6">
      <Card>
        <CardHead eyebrow={t('set.profile', 'Profile')} title={t('set.organization', 'Organization')} sub={t('set.organizationSub', 'How your workspace is identified across ZooClaw and on every deliverable.')} />
        <div className="p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t('set.orgName', 'Organization name')} required>
              <Input value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="Acme Goods" />
            </Field>
            <Field label={t('set.website', 'Website')}>
              <Input value={orgWebsite} onChange={(e) => setOrgWebsite(e.target.value)} placeholder="example.com" />
            </Field>
            <Field label={t('set.vertical', 'Vertical')} hint={t('set.verticalHint', 'Used to tune agent defaults and benchmarks.')} className="sm:col-span-2">
              <Select value={vertical} onChange={(e) => setVertical(e.target.value)}>
                {[ACCOUNT.vertical, 'Professional Services', 'Commerce & Retail', 'Healthcare', 'Operations', 'Other'].filter((v, i, a) => v && a.indexOf(v) === i).map((v) => <option key={v}>{v}</option>)}
              </Select>
            </Field>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-zc-line bg-zc-canvas/40 px-6 py-3.5">
          <span className="text-[12px] text-zc-text-3">{t('set.orgFootNote', 'Changes apply to new deliverables immediately.')}</span>
          <Button variant="red" icon={CheckCircle2} onClick={onSave}>{t('set.saveChanges', 'Save changes')}</Button>
        </div>
      </Card>

      <Card>
        <CardHead eyebrow={t('set.branding', 'Branding')} title={t('set.logoIdentity', 'Logo & identity')} sub={t('set.logoIdentitySub', 'Add a mark for deliverable headers, the sign-in page, and share links.')} />
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="relative grid h-16 w-16 place-items-center overflow-hidden rounded-2xl bg-zc-ink ring-1 ring-zc-line">
              <div className="absolute inset-0 opacity-[0.10]" style={{ backgroundImage: 'radial-gradient(circle at 30% 20%, #D53A49 0, transparent 55%)' }} />
              <Mark theme="dark" size={28} className="relative" />
            </div>
            <div>
              <p className="text-[13.5px] font-semibold text-zc-text">{orgName}</p>
              <p className="text-[12px] text-zc-text-2">{t('set.logoSpec', 'SVG or PNG · square · up to 2 MB')}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => toast({ title: t('set.logoUploadedTitle', 'Logo uploaded'), desc: t('set.logoUploadedDesc', 'Applied to deliverable headers.'), tone: 'success' })}>{t('set.uploadLogo', 'Upload logo')}</Button>
            <Button variant="ghost" icon={RotateCcw} onClick={() => toast({ title: t('set.resetDefaultMark', 'Reset to default mark'), tone: 'info' })}>{t('set.reset', 'Reset')}</Button>
          </div>
        </div>
      </Card>

      <Card>
        <CardHead eyebrow={t('set.workspaceEyebrow', 'Workspace')} title={t('set.planRegion', 'Plan & region')} />
        <div className="px-6">
          <SettingRow icon={Sparkles} title={`${plan?.name} ${t('set.planWord', 'plan')}`} desc={`${plan?.employees} ${t('set.digitalEmployees', 'digital employees')} · ${plan?.hours} ${WORK_LABEL} / ${t('set.perMonth', 'month')} · ${plan?.compute.class} ${t('set.compute', 'compute.')}`}
            control={<Button as="a" href="#" variant="secondary" size="sm" iconRight={ArrowUpRight} onClick={(e) => { e.preventDefault(); toast({ title: t('set.openingBilling', 'Opening billing'), tone: 'info' }) }}>{t('set.manage', 'Manage')}</Button>}
          />
          <Divider />
          <SettingRow icon={Server} title={t('set.workspaceStorage', 'Workspace storage')} desc={`${plan?.compute.storage} ${t('set.storageDesc', 'included · used for files, deliverables and caches.')}`}
            control={<Pill tone="neutral">{plan?.compute.vcpu}</Pill>}
          />
        </div>
      </Card>
    </div>
  )
}

/* ================================================================== Members */

function MembersSection({ members, setRole, removeMember, onInvite, onOpenMember }) {
  const { t } = useLang()
  const seats = members.length
  const ROLE_LABELS = {
    Admin: t('set.roleAdmin', 'Admin'),
    Member: t('set.roleMember', 'Member'),
    Viewer: t('set.roleViewer', 'Viewer'),
  }
  return (
    <Card>
      <CardHead
        eyebrow={`${seats} ${seats === 1 ? t('set.member', 'member') : t('set.members', 'members')}`}
        title={t('set.membersRoles', 'Members & roles')}
        sub={t('set.membersRolesSub', 'Control who can run agents, approve work, and change settings.')}
        action={<Button variant="red" icon={UserPlus} onClick={onInvite}>{t('set.inviteMember', 'Invite member')}</Button>}
      />

      {/* table head */}
      <div className="hidden grid-cols-[minmax(0,1fr)_150px_120px_44px] items-center gap-3 border-b border-zc-line px-6 py-2.5 sm:grid">
        {[t('set.thMember', 'Member'), t('set.thRole', 'Role'), t('set.thLastActive', 'Last active'), ''].map((h, i) => (
          <span key={i} className="zc-eyebrow">{h}</span>
        ))}
      </div>

      <div>
        {members.map((m, i) => (
          <div
            key={m.id}
            className={cn('grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-6 py-3.5 transition-colors hover:bg-zc-canvas/40 sm:grid-cols-[minmax(0,1fr)_150px_120px_44px]', i > 0 && 'border-t border-zc-line')}
          >
            <button onClick={() => onOpenMember(m)} className="flex min-w-0 items-center gap-3 text-left">
              <Avatar initials={m.initials} size={36} />
              <div className="min-w-0">
                <p className="flex items-center gap-2 truncate text-[13.5px] font-semibold tracking-tight text-zc-text">
                  {m.name}
                  {m.you && <span className="rounded bg-zc-canvas-2 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zc-text-3">{t('set.you', 'You')}</span>}
                  {m.status === 'invited' && <Pill tone="outline">{t('set.invited', 'Invited')}</Pill>}
                </p>
                <p className="truncate text-[12px] text-zc-text-2">{m.email}</p>
              </div>
            </button>

            <div className="hidden sm:block">
              {m.you ? (
                <RolePill role={m.role} />
              ) : (
                <Select value={m.role} onChange={(e) => setRole(m.id, e.target.value)} className="h-8 py-0 text-[12.5px]">
                  {ROLES.map((r) => <option key={r.value} value={r.value}>{ROLE_LABELS[r.value] ?? r.label}</option>)}
                </Select>
              )}
            </div>

            <span className="hidden text-[12px] text-zc-text-2 sm:block">{m.last}</span>

            <div className="flex items-center justify-end gap-1">
              <div className="sm:hidden"><RolePill role={m.role} /></div>
              {!m.you && (
                <IconButton icon={UserMinus} size={15} onClick={() => removeMember(m)} className="hover:text-zc-red" />
              )}
            </div>
          </div>
        ))}
        {members.length === 0 && (
          <EmptyState icon={Users} title={t('set.noMembersTitle', 'No members yet')} body={t('set.noMembersBody', 'Invite your team to collaborate on agents and deliverables.')} action={<Button variant="red" icon={UserPlus} onClick={onInvite}>{t('set.inviteMember', 'Invite member')}</Button>} />
        )}
      </div>

      <div className="flex items-center gap-2 border-t border-zc-line bg-zc-canvas/40 px-6 py-3.5 text-[12px] text-zc-text-3">
        <Info size={13} />
        {t('set.membersFootNote', 'Roles take effect immediately. Admins can change roles and remove anyone but themselves.')}
      </div>
    </Card>
  )
}

function MemberDrawerBody({ m }) {
  const { t } = useLang()
  const role = ROLES.find((r) => r.value === m.role) || ROLES[1]
  const ROLE_DESCS = {
    Admin: t('set.roleAdminDesc', 'Full control — billing, members, security, all agents.'),
    Member: t('set.roleMemberDesc', 'Create & run tasks, hire agents, view deliverables.'),
    Viewer: t('set.roleViewerDesc', 'Read-only access to dashboards and deliverables.'),
  }
  return (
    <div className="px-6 py-5">
      <div className="flex items-center gap-4 rounded-2xl border border-zc-line bg-zc-canvas/50 p-4">
        <Avatar initials={m.initials} size={48} />
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-zc-text">{m.name}{m.you && <Pill tone="neutral">{t('set.you', 'You')}</Pill>}</p>
          <p className="text-[12.5px] text-zc-text-2">{m.email}</p>
          <div className="mt-1.5"><RolePill role={m.role} /></div>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-zc-line">
        <div className="px-4">
          {[
            { icon: Crown, k: t('set.thRole', 'Role'), v: m.role },
            { icon: ShieldCheck, k: t('set.status', 'Status'), v: m.status === 'invited' ? t('set.invitationPending', 'Invitation pending') : t('set.active', 'Active') },
            { icon: Clock, k: t('set.thLastActive', 'Last active'), v: m.last },
            { icon: Fingerprint, k: t('set.twoFactor', 'Two-factor'), v: m.status === 'invited' ? t('set.notSet', 'Not set') : t('set.enabled', 'Enabled') },
          ].map((row, i) => (
            <div key={row.k}>
              {i > 0 && <Divider />}
              <div className="flex items-center justify-between py-3">
                <span className="flex items-center gap-2 text-[12.5px] text-zc-text-2"><row.icon size={14} className="text-zc-text-3" />{row.k}</span>
                <span className="text-[12.5px] font-medium text-zc-text">{row.v}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <Eyebrow className="mb-2">{t('set.whatCanDoPre', 'What')} {m.role} {t('set.whatCanDoPost', 'can do')}</Eyebrow>
        <p className="text-[13px] leading-relaxed text-zc-text-2">{ROLE_DESCS[m.role] ?? role.desc}</p>
      </div>
    </div>
  )
}

function InviteBody({ onDone, onInvite, orgName }) {
  const { t } = useLang()
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('Member')
  const valid = /.+@.+\..+/.test(email)
  const submit = () => { if (!valid) return; onInvite(email, role); onDone() }
  const ROLE_LABELS = {
    Admin: t('set.roleAdmin', 'Admin'),
    Member: t('set.roleMember', 'Member'),
    Viewer: t('set.roleViewer', 'Viewer'),
  }
  const ROLE_DESCS = {
    Admin: t('set.roleAdminDesc', 'Full control — billing, members, security, all agents.'),
    Member: t('set.roleMemberDesc', 'Create & run tasks, hire agents, view deliverables.'),
    Viewer: t('set.roleViewerDesc', 'Read-only access to dashboards and deliverables.'),
  }
  return (
    <div className="flex flex-col">
      <div className="space-y-5 px-6 py-5">
        <Field label={t('set.emailAddress', 'Email address')} required>
          <Input type="email" placeholder="teammate@meridiangoods.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label={t('set.thRole', 'Role')} required hint={ROLE_DESCS[role]}>
          <Segmented value={role} onChange={setRole} options={ROLES.map((r) => ({ value: r.value, label: ROLE_LABELS[r.value] ?? r.label }))} className="w-full" />
        </Field>
        <div className="flex items-start gap-2.5 rounded-xl border border-zc-line bg-zc-canvas/50 p-3.5">
          <Mail size={15} className="mt-0.5 text-zc-text-3" />
          <p className="text-[12.5px] leading-relaxed text-zc-text-2">
            {t('set.inviteEmailPre', "We'll email an invite to join")} <span className="font-medium text-zc-text">{orgName}</span>. {t('set.inviteEmailPost', 'It expires in 7 days.')}
          </p>
        </div>
      </div>
      <div className="flex justify-end gap-2 border-t border-zc-line bg-zc-canvas/60 px-6 py-3.5">
        <Button variant="ghost" onClick={onDone}>{t('set.cancel', 'Cancel')}</Button>
        <Button variant="red" icon={Send} disabled={!valid} onClick={submit}>{t('set.sendInvite', 'Send invite')}</Button>
      </div>
    </div>
  )
}

/* ================================================================== Security */

function SecuritySection({
  sso, onToggleSso, provider, onOpenSso, maskData, setMaskData, region, setRegion,
  enforce2fa, setEnforce2fa, ipAllow, setIpAllow,
  supportAccess, onToggleSupport, supportExpiry, setSupportExpiry,
  onAuditLog, onSessions, toast,
}) {
  const { t } = useLang()
  return (
    <div className="space-y-6">
      {/* Access */}
      <Card>
        <CardHead eyebrow={t('set.access', 'Access')} title={t('set.authentication', 'Authentication')} sub={t('set.authenticationSub', 'How your team proves who they are.')} />
        <div className="px-6">
          <SettingRow
            icon={Fingerprint}
            title={t('set.sso', 'Single sign-on (SSO)')}
            badge={sso && <Pill tone="red">{provider} · {t('set.on', 'On')}</Pill>}
            desc={t('set.ssoDesc', 'Require members to sign in through your SAML / OIDC identity provider.')}
            control={
              <div className="flex items-center gap-2">
                {sso && <Button variant="ghost" size="sm" onClick={onOpenSso}>{t('set.configure', 'Configure')}</Button>}
                <Toggle checked={sso} onChange={onToggleSso} />
              </div>
            }
          />
          <Divider />
          <SettingRow
            icon={Smartphone}
            title={t('set.enforce2fa', 'Enforce two-factor for everyone')}
            desc={t('set.enforce2faDesc', 'Members without 2FA are prompted to enroll at next sign-in.')}
            control={<Toggle checked={enforce2fa} onChange={(v) => { setEnforce2fa(v); toast({ title: v ? t('set.2faOnTitle', '2FA enforcement on') : t('set.2faOffTitle', '2FA enforcement off'), tone: v ? 'success' : 'info' }) }} />}
          />
          <Divider />
          <SettingRow
            icon={Network}
            title={t('set.ipAllowlist', 'IP allowlist')}
            desc={t('set.ipAllowlistDesc', 'Restrict workspace access to a set of trusted networks.')}
            control={<Toggle checked={ipAllow} onChange={(v) => { setIpAllow(v); toast({ title: v ? t('set.ipAllowEnabledTitle', 'IP allowlist enabled') : t('set.ipAllowDisabledTitle', 'IP allowlist disabled'), desc: v ? t('set.ipAllowEnabledDesc', 'Only listed ranges may sign in.') : undefined, tone: 'info' }) }} />}
          />
          <Divider />
          <SettingRow
            icon={Monitor}
            title={t('set.activeSessions', 'Active sessions')}
            desc={t('set.activeSessionsDesc', 'Review and revoke devices currently signed in to your account.')}
            control={<Button variant="secondary" size="sm" onClick={onSessions}>{t('set.manage', 'Manage')}</Button>}
          />
        </div>
      </Card>

      {/* Data governance */}
      <Card>
        <CardHead eyebrow={t('set.dataGovernance', 'Data governance')} title={t('set.whatAgentsSee', 'What agents see')} sub={t('set.whatAgentsSeeSub', 'Controls that decide how your data reaches the models behind every agent.')} />
        <div className="px-6">
          <SettingRow
            icon={Lock}
            title={t('set.maskData', 'Mask sensitive data before the LLM')}
            badge={maskData && <Pill tone="red">{t('set.recommended', 'Recommended')}</Pill>}
            desc={t('set.maskDataDesc', 'Redact PII, payouts, and customer contacts in-flight. Agents reason over tokens, not raw values — masked fields never leave your region.')}
            control={<Toggle checked={maskData} onChange={(v) => { setMaskData(v); v ? toast({ title: t('set.maskOnTitle', 'Data masking on'), tone: 'success' }) : toast({ title: t('set.maskOffTitle', 'Data masking off'), desc: t('set.maskOffDesc', 'Agents will see raw values.'), tone: 'error' }) }} />}
          />
          <Divider />
          <SettingRow
            icon={MapPin}
            title={t('set.dataResidency', 'Data residency region')}
            desc={t('set.dataResidencyDesc', 'Where your workspace data, files, and logs are stored and processed.')}
            control={
              <Select value={region} onChange={(e) => { setRegion(e.target.value); toast({ title: `${t('set.regionSetTo', 'Region set to')} ${e.target.value === 'US' ? t('set.unitedStates', 'United States') : t('set.europeanUnion', 'European Union')}`, desc: t('set.regionSetDesc', 'Applies to new data; existing data migrates within 24h.'), tone: 'info' }) }} className="h-9 w-44 text-[12.5px]">
                <option value="US">{t('set.regionUs', 'United States (us-east)')}</option>
                <option value="EU">{t('set.regionEu', 'European Union (eu-central)')}</option>
              </Select>
            }
          />
          <Divider />
          <SettingRow
            icon={ScrollText}
            title={t('set.auditLog', 'Audit log')}
            desc={t('set.auditLogDesc', 'An immutable record of every privileged action by people and agents.')}
            control={<Button variant="secondary" size="sm" icon={History} onClick={onAuditLog}>{t('set.view', 'View')}</Button>}
          />
        </div>
      </Card>

      {/* Temporary support access */}
      <Card className={cn(supportAccess && 'ring-1 ring-zc-red/30')}>
        <CardHead eyebrow={t('set.vendorAccess', 'Vendor access')} title={t('set.tempSupport', 'Temporary support access')} sub={t('set.tempSupportSub', 'Grant ZooClaw support time-limited, read-mostly access to debug your workspace. Fully audited, auto-revokes at expiry.')} />
        <div className="px-6 py-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className={cn('mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg', supportAccess ? 'bg-zc-red-50 text-zc-red' : 'bg-zc-canvas-2 text-zc-text-2')}>
                <LifeBuoy size={16} />
              </span>
              <div>
                <p className="flex items-center gap-2 text-[13.5px] font-semibold text-zc-text">
                  {supportAccess ? t('set.supportLive', 'Support access is live') : t('set.supportOff', 'Support access is off')}
                  {supportAccess && <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zc-red"><StatusDot status="working" pulse />{supportExpiry} {t('set.window', 'window')}</span>}
                </p>
                <p className="mt-0.5 max-w-md text-[12.5px] leading-relaxed text-zc-text-2">
                  {supportAccess
                    ? t('set.supportLiveDesc', 'Our engineers can inspect your config and logs. Sensitive data stays masked. Every action is logged to your audit trail.')
                    : t('set.supportOffDesc', 'When enabled, support gets scoped access for the window you choose, then it expires automatically.')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Select value={supportExpiry} onChange={(e) => setSupportExpiry(e.target.value)} disabled={supportAccess} className="h-9 w-24 text-[12.5px]">
                <option value="24h">{t('set.hours24', '24 hours')}</option>
                <option value="72h">{t('set.hours72', '72 hours')}</option>
                <option value="7d">{t('set.days7', '7 days')}</option>
              </Select>
              <Toggle checked={supportAccess} onChange={onToggleSupport} />
            </div>
          </div>
          {supportAccess && (
            <div className="mt-4 flex items-center justify-between rounded-xl border border-zc-red/20 bg-zc-red-50/60 px-4 py-2.5">
              <span className="flex items-center gap-2 text-[12px] text-zc-red"><Clock size={13} />{t('set.expiresAuto', 'Expires automatically · masked fields stay hidden')}</span>
              <button onClick={() => onToggleSupport(false)} className="text-[12px] font-semibold text-zc-red hover:underline">{t('set.revokeNow', 'Revoke now')}</button>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

/* ================================================================== Notifications */

function NotificationsSection({ notif, toggleNotif, toast }) {
  const { t } = useLang()
  const NOTIF_LABELS = {
    approvals: { label: t('set.notifApprovals', 'Approvals needed'), desc: t('set.notifApprovalsDesc', 'An agent prepared work and is waiting for your sign-off.') },
    deliverables: { label: t('set.notifDeliverables', 'Deliverables shipped'), desc: t('set.notifDeliverablesDesc', 'A report, sheet, or asset was generated and saved to your Library.') },
    connectors: { label: t('set.notifConnectors', 'Connector errors'), desc: t('set.notifConnectorsDesc', 'A data source failed to sync or a token expired.') },
    usage: { label: t('set.notifUsage', 'Usage alerts'), desc: t('set.notifUsageDesc', 'Work Hours pool thresholds (75% / 90% / depleted).') },
  }
  return (
    <div className="space-y-6">
      <Card>
        <CardHead eyebrow={t('set.alerts', 'Alerts')} title={t('set.notifications', 'Notifications')} sub={t('set.notificationsSub', 'Choose how each event reaches you. Critical events are recommended on at least one channel.')} />

        <div className="grid grid-cols-[minmax(0,1fr)_72px_72px] items-center gap-3 border-b border-zc-line px-6 py-2.5">
          <span className="zc-eyebrow">{t('set.thEvent', 'Event')}</span>
          <span className="zc-eyebrow flex items-center justify-end gap-1"><Mail size={12} />{t('set.email', 'Email')}</span>
          <span className="zc-eyebrow flex items-center justify-end gap-1"><Bell size={12} />{t('set.inApp', 'In-app')}</span>
        </div>

        <div className="px-6">
          {NOTIF_EVENTS.map((ev, i) => (
            <div key={ev.id} className={cn('grid grid-cols-[minmax(0,1fr)_72px_72px] items-center gap-3 py-4', i > 0 && 'border-t border-zc-line')}>
              <div className="min-w-0 pr-2">
                <p className="flex items-center gap-2 text-[13.5px] font-semibold tracking-tight text-zc-text">
                  {NOTIF_LABELS[ev.id]?.label ?? ev.label}
                  {ev.critical && <Pill tone="outline">{t('set.critical', 'Critical')}</Pill>}
                </p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-zc-text-2">{NOTIF_LABELS[ev.id]?.desc ?? ev.desc}</p>
              </div>
              <div className="flex justify-end">
                <Toggle checked={notif[ev.id].email} onChange={() => toggleNotif(ev.id, 'email')} />
              </div>
              <div className="flex justify-end">
                <Toggle checked={notif[ev.id].app} onChange={() => toggleNotif(ev.id, 'app')} />
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-zc-line bg-zc-canvas/40 px-6 py-3.5">
          <span className="text-[12px] text-zc-text-3">{t('set.prefsAutoSave', 'Preferences save automatically.')}</span>
          <Button variant="ghost" size="sm" onClick={() => toast({ title: t('set.testNotifTitle', 'Test notification sent'), desc: t('set.testNotifDesc', 'Check your inbox and the bell menu.'), tone: 'info' })}>{t('set.sendTest', 'Send a test')}</Button>
        </div>
      </Card>

      <Card>
        <CardHead eyebrow={t('set.delivery', 'Delivery')} title={t('set.digestQuietHours', 'Digest & quiet hours')} />
        <div className="px-6">
          <SettingRow
            icon={Clock}
            title={t('set.dailyDigest', 'Daily operations digest')}
            desc={t('set.dailyDigestDesc', 'A single morning email summarizing overnight agent activity.')}
            control={<Select className="h-9 w-32 text-[12.5px]" defaultValue="07:00" onChange={(e) => toast({ title: `${t('set.digestSetTo', 'Digest set to')} ${e.target.value}`, tone: 'success' })}>{[t('set.digestOff', 'Off'), '06:00', '07:00', '08:00', '09:00'].map((opt) => <option key={opt}>{opt}</option>)}</Select>}
          />
          <Divider />
          <SettingRow
            icon={Smartphone}
            title={t('set.muteOvernight', 'Mute non-critical alerts overnight')}
            desc={t('set.muteOvernightDesc', 'Approvals and connector errors still come through.')}
            control={<Toggle checked onChange={() => toast({ title: t('set.quietHoursUpdated', 'Quiet hours updated'), tone: 'info' })} />}
          />
        </div>
      </Card>
    </div>
  )
}

/* ================================================================== Danger */

function DangerSection({ orgName, onDelete, toast, confirm }) {
  const { t } = useLang()
  return (
    <div className="space-y-6">
      <Card>
        <CardHead eyebrow={t('set.reversible', 'Reversible')} title={t('set.workspaceControls', 'Workspace controls')} />
        <div className="px-6">
          <SettingRow
            icon={RotateCcw}
            title={t('set.resetMemory', 'Reset all agent memory')}
            desc={t('set.resetMemoryDesc', 'Clears learned context and conversation history. Agents keep their skills and connectors.')}
            control={<Button variant="secondary" size="sm" onClick={() => confirm({
              title: t('set.resetMemoryConfirmTitle', 'Reset agent memory?'),
              body: t('set.resetMemoryConfirmBody', 'All agents will forget learned context and past conversations. Skills, connectors, and scheduled tasks are kept.'),
              confirmLabel: t('set.resetMemoryConfirmLabel', 'Reset memory'),
              onConfirm: () => toast({ title: t('set.memoryResetTitle', 'Agent memory reset'), desc: t('set.memoryResetDesc', 'All agents start fresh.'), tone: 'success' }),
            })}>{t('set.reset', 'Reset')}</Button>}
          />
          <Divider />
          <SettingRow
            icon={ArrowUpRight}
            title={t('set.exportData', 'Export all workspace data')}
            desc={t('set.exportDataDesc', 'Download files, deliverables, task history, and the audit log as a portable archive.')}
            control={<Button variant="secondary" size="sm" icon={ArrowUpRight} onClick={() => toast({ title: t('set.exportStartedTitle', 'Export started'), desc: t('set.exportStartedDesc', "We'll email a download link within an hour."), tone: 'info' })}>{t('set.export', 'Export')}</Button>}
          />
        </div>
      </Card>

      <Card className="border-zc-red/40 bg-zc-red-50/30">
        <div className="border-b border-zc-red/30 px-6 py-5">
          <Eyebrow className="mb-1.5 text-zc-red">{t('set.irreversible', 'Irreversible')}</Eyebrow>
          <h3 className="flex items-center gap-2 text-[16px] font-semibold tracking-tight text-zc-text">
            <AlertTriangle size={16} className="text-zc-red" />
            {t('set.dangerZone', 'Danger zone')}
          </h3>
          <p className="mt-1 max-w-lg text-[13px] text-zc-text-2">{t('set.dangerZonePre', 'These actions permanently affect')} <span className="font-medium text-zc-text">{orgName}</span>. {t('set.dangerZonePost', 'Proceed with care.')}</p>
        </div>

        <div className="px-6">
          <SettingRow
            icon={Trash2}
            title={t('set.deleteOrg', 'Delete organization')}
            desc={t('set.deleteOrgDesc', 'Permanently delete this workspace, every agent, deliverable, file, connector, and member. This cannot be undone.')}
            control={<Button variant="danger" icon={Trash2} onClick={onDelete}>{t('set.deleteOrg', 'Delete organization')}</Button>}
          />
        </div>
      </Card>
    </div>
  )
}

function DeleteOrgBody({ orgName, onClose, onConfirmed }) {
  const { t } = useLang()
  const [confirmText, setConfirmText] = useState('')
  const match = confirmText.trim() === orgName
  return (
    <div className="flex flex-col">
      <div className="space-y-4 px-6 py-5">
        <div className="flex items-start gap-3 rounded-xl border border-zc-red/30 bg-zc-red-50/60 p-4">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-zc-red" />
          <div>
            <p className="text-[13px] font-semibold text-zc-text">{t('set.deleteWarnTitle', 'This permanently destroys everything.')}</p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-zc-text-2">{t('set.deleteWarnPre', 'Agents, deliverables, files, connectors, task history, and all member access for')} <span className="font-semibold text-zc-text">{orgName}</span> {t('set.deleteWarnPost', 'will be deleted. Billing stops at end of cycle.')}</p>
          </div>
        </div>

        <ul className="space-y-2">
          {[t('set.deleteItem1', '6 hired digital employees decommissioned'), t('set.deleteItem2', '16 files & deliverables erased'), t('set.deleteItem3', '12 connected data sources disconnected'), t('set.deleteItem4', '4 members lose access immediately')].map((x) => (
            <li key={x} className="flex items-center gap-2 text-[12.5px] text-zc-text-2">
              <span className="grid h-4 w-4 place-items-center rounded-full bg-zc-red-50 text-zc-red"><Trash2 size={10} /></span>
              {x}
            </li>
          ))}
        </ul>

        <Field label={<span>{t('set.typePre', 'Type')} <span className="font-mono text-zc-red">{orgName}</span> {t('set.typePost', 'to confirm')}</span>} required>
          <Input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} placeholder={orgName} autoFocus />
        </Field>
      </div>

      <div className="flex justify-end gap-2 border-t border-zc-line bg-zc-canvas/60 px-6 py-3.5">
        <Button variant="ghost" onClick={onClose}>{t('set.cancel', 'Cancel')}</Button>
        <Button variant="red" icon={Trash2} disabled={!match} onClick={() => { onConfirmed(); onClose() }}>{t('set.permanentlyDelete', 'Permanently delete')}</Button>
      </div>
    </div>
  )
}
