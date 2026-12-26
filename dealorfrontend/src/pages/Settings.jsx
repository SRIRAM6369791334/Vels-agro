import { useWorkspace, date } from '../Workspace'
import { usePartner, partnerApi } from '../partner'
import { useEffect, useState } from 'react'
import {
  User,
  Key,
  Lock,
  Sun,
  Moon,
  Laptop,
  Check,
  X,
  Eye,
  EyeOff,
  AlertTriangle,
  Smartphone,
  CheckCircle,
  Phone,
  Sparkles,
} from 'lucide-react'

// ============================================================================
// ACCENT COLOR DEFINITIONS (Exact Vels Admin Panel Swatches)
// ============================================================================
const ACCENT_PRESETS = [
  { id: 'pine', name: 'Pine', light: '#1f8a5c', dark: '#6fd6a1', rgb: '31 138 92' },
  { id: 'terracotta', name: 'Terracotta', light: '#b9531f', dark: '#ffa77a', rgb: '185 83 31' },
  { id: 'ochre', name: 'Ochre', light: '#d97706', dark: '#fbbf24', rgb: '217 119 6' },
  { id: 'cobalt', name: 'Cobalt', light: '#3b5bdb', dark: '#9bb1ff', rgb: '59 91 219' },
  { id: 'ocean', name: 'Ocean', light: '#1f7f99', dark: '#7fd0e6', rgb: '31 127 153' },
  { id: 'graphite', name: 'Graphite', light: '#50505c', dark: '#c9c9d3', rgb: '80 80 92' },
  { id: 'teal', name: 'Teal', light: '#0d9488', dark: '#2dd4bf', rgb: '13 148 136' },
]

export default function Settings() {
  const { registration, dealership, settlementAccounts } = useWorkspace()

  // Toast Notification state
  const [toast, setToast] = useState(null)
  const triggerToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3600)
  }

  // --------------------------------------------------------------------------
  // 1. ACCOUNT PROFILE STATE
  // --------------------------------------------------------------------------
  const { user } = usePartner()
  const profile = {
    name: user.fullName, email: user.email, jobTitle: user.jobTitle || user.roleLabel,
    phone: user.phone || '', role: user.roleLabel,
    initials: user.fullName.trim().split(/\s+/).map(n=>n[0]).slice(0,2).join('').toUpperCase(),
    accountTier: user.accountTier || user.roleLabel, securityProtocol: 'Approved partner session'
  }

  // Password Change state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [showPasswords, setShowPasswords] = useState({ current: false, new: false, confirm: false })
  // Password strength derived value
  const passwordStrength = (() => {
    let score = 0
    const pwd = passwordData.newPassword
    if (pwd.length >= 8) score += 1
    if (/[A-Z]/.test(pwd)) score += 1
    if (/[0-9]/.test(pwd)) score += 1
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1
    return score
  })()
  const [sessions, setSessions] = useState([])
  useEffect(() => {
    let active = true
    partnerApi('sessions').then(rows => {
      if (active) setSessions(rows.map(row => ({...row, device: row.device || 'Browser', created: new Date(row.created).toLocaleString()})))
    }).catch(() => { if (active) setToast({msg:'Unable to load sessions', type:'error'}) })
    return () => { active = false }
  }, [])

  // Appearance: Theme (light / dark / system)
  const [theme, setTheme] = useState(() => {
    return document.documentElement.dataset.theme || localStorage.getItem('Vels:theme') || 'light'
  })

  // Appearance: Accent Color
  const [accent, setAccent] = useState(() => {
    return document.documentElement.dataset.accent || localStorage.getItem('Vels:accent') || 'terracotta'
  })
  const [customAccentColor, setCustomAccentColor] = useState('#b9531f')

  // Apply Theme
  const handleThemeChange = (newTheme) => {
    setTheme(newTheme)
    if (newTheme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      document.documentElement.dataset.theme = prefersDark ? 'dark' : 'light'
    } else {
      document.documentElement.dataset.theme = newTheme
    }
    localStorage.setItem('Vels:theme', newTheme)
    triggerToast(`Theme switched to ${newTheme} mode`)
  }

  // Apply Accent Color
  const handleAccentChange = (accentId, customHex = null) => {
    setAccent(accentId)
    document.documentElement.dataset.accent = accentId
    localStorage.setItem('Vels:accent', accentId)

    let primaryColor = '#b9531f'
    let pineColor = '#1f8a5c'
    if (accentId === 'custom' && customHex) {
      primaryColor = customHex
      pineColor = customHex
      setCustomAccentColor(customHex)
    } else {
      const found = ACCENT_PRESETS.find((p) => p.id === accentId)
      if (found) {
        primaryColor = theme === 'dark' ? found.dark : found.light
        pineColor = primaryColor
      }
    }

    document.documentElement.style.setProperty('--primary', primaryColor)
    document.documentElement.style.setProperty('--pine', pineColor)
    triggerToast(`Accent palette updated to ${accentId.toUpperCase()}`)
  }


  // Update Password Handler
  const handleUpdatePassword = async (e) => {
    e.preventDefault()
    if (!passwordData.currentPassword) {
      triggerToast('Please enter your current password', 'error')
      return
    }
    if (passwordData.newPassword.length < 8) {
      triggerToast('New password must be at least 8 characters long', 'error')
      return
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      triggerToast('New password and confirmation do not match', 'error')
      return
    }
    try {
      await partnerApi('password','PUT', passwordData)
      setSessions(prev => prev.filter(s => s.isCurrent))
    } catch (error) { triggerToast(error.message,'error'); return }
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
    triggerToast('Password changed. Other sessions signed out.')
  }

  // Revoke Single Session
  const handleRevokeSession = async (sessionId) => {
    try { await partnerApi('sessions/'+sessionId,'DELETE') }
    catch (error) { triggerToast(error.message,'error'); return }
    setSessions((prev) => prev.filter((s) => s.id !== sessionId))
    triggerToast('Selected session revoked and logged out.')
  }

  // Revoke All Other Sessions
  const handleRevokeOtherSessions = async () => {
    try { await partnerApi('sessions/others','DELETE') }
    catch (error) { triggerToast(error.message,'error'); return }
    setSessions((prev) => prev.filter((s) => s.isCurrent))
    triggerToast('All other remote device sessions terminated successfully.')
  }

  // --------------------------------------------------------------------------
  return (
    <div className="settings-page" style={{paddingBottom:40}}>
      <div className="head"><div><div className="head__eyebrow">{user.roleLabel} portal</div><h1 className="head__title">Account settings</h1></div></div>
        <div className="bento-grid">
          {/* Left Column: Profile Card + Active Sessions */}
          <div className="bento-col-7" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Profile Card */}
            <div className="bento-card" style={{ borderRadius: 20, padding: 22 }}>
              <div className="card__head" style={{ marginBottom: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h2 className="card__title" style={{ fontSize: 18, fontWeight: 700 }}>
                    Profile Details
                  </h2>
                  <p className="card__sub" style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                    How teammates, mechanics and Vels HQ identify your hub
                  </p>
                </div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '4px 10px',
                    borderRadius: 999,
                    background: 'color-mix(in srgb, var(--pine) 12%, transparent)',
                    color: 'var(--pine)',
                    fontSize: 12,
                    fontWeight: 700
                  }}
                >
                  <User size={13} />
                  <span>{user.roleLabel}</span>
                </div>
              </div>

              {/* Profile Avatar & Details Hero */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: 16,
                  borderRadius: 16,
                  background: 'linear-gradient(120deg, color-mix(in srgb, var(--primary) 8%, var(--surface-2)), var(--surface-2))',
                  marginBottom: 20
                }}
              >
                <div
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: '50%',
                    background: 'var(--primary)',
                    color: 'var(--on-primary, #ffffff)',
                    fontSize: 22,
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 0 4px var(--surface), 0 8px 18px -6px var(--primary)'
                  }}
                >
                  {profile.initials}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text)' }}>
                    {profile.name}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                    {profile.jobTitle} · <b>{profile.role}</b>
                  </div>
                </div>
              </div>

              {/* Profile Form */}
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px', marginBottom: 16 }}>
                  {/* Full Name */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text)' }}>
                      Full Name
                    </label>
                    <input
                      type="text"
                      className="input-field"
                      value={profile.name}
                      readOnly
                      style={{
                        padding: '10px 14px',
                        borderRadius: 12,
                        border: '1px solid var(--line-2)',
                        background: 'var(--surface-2)',
                        color: 'var(--text)',
                        fontSize: 14,
                        fontWeight: 600,
                        outline: 'none'
                      }}
                    />
                  </div>

                  {/* Work Email (Read-only permanent identity) */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Lock size={12} color="var(--muted)" /> Work Email (Identity)
                    </label>
                    <input
                      type="email"
                      value={profile.email}
                      readOnly
                      title="Permanent login identity cannot be modified"
                      style={{
                        padding: '10px 14px',
                        borderRadius: 12,
                        border: '1px solid var(--line-2)',
                        background: 'var(--surface-2)',
                        color: 'var(--muted)',
                        fontSize: 14,
                        fontWeight: 600,
                        cursor: 'not-allowed',
                        outline: 'none',
                        opacity: 0.85
                      }}
                    />
                    <small style={{ fontSize: 11, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      🔒 Permanent portal login identifier
                    </small>
                  </div>

                  {/* Job Title */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text)' }}>
                      Job Title
                    </label>
                    <input
                      type="text"
                      value={profile.jobTitle}
                      readOnly
                      style={{
                        padding: '10px 14px',
                        borderRadius: 12,
                        border: '1px solid var(--line-2)',
                        background: 'var(--surface-2)',
                        color: 'var(--text)',
                        fontSize: 14,
                        fontWeight: 600,
                        outline: 'none'
                      }}
                    />
                  </div>

                  {/* Phone Number */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text)' }}>
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={profile.phone}
                      readOnly
                      style={{
                        padding: '10px 14px',
                        borderRadius: 12,
                        border: '1px solid var(--line-2)',
                        background: 'var(--surface-2)',
                        color: 'var(--text)',
                        fontSize: 14,
                        fontWeight: 600,
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>

                <small>Contact your administrator to update your account details.</small>
              </div>
            </div>

            {/* Password Change Card */}
            <div className="bento-card" style={{ borderRadius: 20, padding: 22 }}>
              <div className="card__head" style={{ marginBottom: 16 }}>
                <div>
                  <h2 className="card__title" style={{ fontSize: 17, fontWeight: 700 }}>
                    Security & Password Change
                  </h2>
                  <p className="card__sub" style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                    Update your dealer master access passphrase
                  </p>
                </div>
              </div>

              <form onSubmit={handleUpdatePassword}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 14 }}>
                  {/* Current Password */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>
                      Current Password
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showPasswords.current ? 'text' : 'password'}
                        value={passwordData.currentPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                        placeholder="••••••••"
                        style={{
                          width: '100%',
                          padding: '9px 34px 9px 12px',
                          borderRadius: 12,
                          border: '1px solid var(--line-2)',
                          background: 'var(--surface-2)',
                          color: 'var(--text)',
                          fontSize: 13,
                          outline: 'none'
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords((p) => ({ ...p, current: !p.current }))}
                        style={{
                          position: 'absolute',
                          right: 8,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          border: 'none',
                          background: 'transparent',
                          cursor: 'pointer',
                          color: 'var(--muted)'
                        }}
                      >
                        {showPasswords.current ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>

                  {/* New Password */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>
                      New Password
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showPasswords.new ? 'text' : 'password'}
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                        placeholder="Min 8 chars"
                        style={{
                          width: '100%',
                          padding: '9px 34px 9px 12px',
                          borderRadius: 12,
                          border: '1px solid var(--line-2)',
                          background: 'var(--surface-2)',
                          color: 'var(--text)',
                          fontSize: 13,
                          outline: 'none'
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords((p) => ({ ...p, new: !p.new }))}
                        style={{
                          position: 'absolute',
                          right: 8,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          border: 'none',
                          background: 'transparent',
                          cursor: 'pointer',
                          color: 'var(--muted)'
                        }}
                      >
                        {showPasswords.new ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>
                      Confirm Password
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showPasswords.confirm ? 'text' : 'password'}
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                        placeholder="Re-enter password"
                        style={{
                          width: '100%',
                          padding: '9px 34px 9px 12px',
                          borderRadius: 12,
                          border: '1px solid var(--line-2)',
                          background: 'var(--surface-2)',
                          color: 'var(--text)',
                          fontSize: 13,
                          outline: 'none'
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords((p) => ({ ...p, confirm: !p.confirm }))}
                        style={{
                          position: 'absolute',
                          right: 8,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          border: 'none',
                          background: 'transparent',
                          cursor: 'pointer',
                          color: 'var(--muted)'
                        }}
                      >
                        {showPasswords.confirm ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Password Strength Meter */}
                {passwordData.newPassword && (
                  <div style={{ marginBottom: 14, background: 'var(--surface-2)', padding: '10px 14px', borderRadius: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>
                        Password Strength
                      </span>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 800,
                          color:
                            passwordStrength <= 1
                              ? 'var(--bad, #dc2626)'
                              : passwordStrength === 2
                              ? 'var(--ochre, #d97706)'
                              : 'var(--good, #16a34a)'
                        }}
                      >
                        {passwordStrength <= 1 && 'Weak'}
                        {passwordStrength === 2 && 'Fair'}
                        {passwordStrength === 3 && 'Good'}
                        {passwordStrength === 4 && 'Strong (Recommended)'}
                      </span>
                    </div>
                    <div style={{ height: 6, width: '100%', background: 'var(--line)', borderRadius: 999, overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${(passwordStrength / 4) * 100}%`,
                          background:
                            passwordStrength <= 1
                              ? 'var(--bad, #dc2626)'
                              : passwordStrength === 2
                              ? 'var(--ochre, #d97706)'
                              : 'var(--good, #16a34a)',
                          transition: 'width 0.3s ease, background 0.3s ease'
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: 14, marginTop: 8, fontSize: 11, color: 'var(--muted)' }}>
                      <span>✓ 8+ chars</span>
                      <span>✓ Uppercase</span>
                      <span>✓ Numbers</span>
                      <span>✓ Symbols</span>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="submit"
                    className="btn btn--outline btn--sm"
                    disabled={!passwordData.currentPassword || !passwordData.newPassword}
                  >
                    <Key size={14} /> Update Password
                  </button>
                </div>
              </form>
            </div>

            {/* Active Sessions Card (Where you're signed in) */}
            <div className="bento-card" style={{ borderRadius: 20, padding: 22 }}>
              <div
                className="card__head"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 16
                }}
              >
                <div>
                  <h2 className="card__title" style={{ fontSize: 17, fontWeight: 700 }}>
                    Where You’re Signed In
                  </h2>
                  <p className="card__sub" style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                    {sessions.length} active sessions registered across devices
                  </p>
                </div>

                {sessions.length > 1 && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={handleRevokeOtherSessions}
                    style={{ color: 'var(--bad, #dc2626)', fontSize: 12.5 }}
                  >
                    Sign out other sessions
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {sessions.map((sess) => (
                  <div
                    key={sess.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      borderRadius: 14,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--line-2)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 10,
                          background: sess.isCurrent
                            ? 'color-mix(in srgb, var(--pine) 15%, transparent)'
                            : 'var(--line)',
                          color: sess.isCurrent ? 'var(--pine)' : 'var(--muted)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        {sess.device.includes('Android') ? <Smartphone size={18} /> : <Laptop size={18} />}
                      </div>

                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span>{sess.device}</span>
                          {sess.isCurrent && (
                            <span
                              style={{
                                fontSize: 10,
                                fontWeight: 800,
                                padding: '1px 6px',
                                borderRadius: 999,
                                background: 'color-mix(in srgb, var(--pine) 15%, transparent)',
                                color: 'var(--pine)'
                              }}
                            >
                              This device
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                          IP: <b>{sess.ip}</b> · {sess.location} · <i>{sess.created}</i>
                        </div>
                      </div>
                    </div>

                    <div>
                      {sess.isCurrent ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: 999,
                            background: 'color-mix(in srgb, var(--good) 15%, transparent)',
                            color: 'var(--good)'
                          }}
                        >
                          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--good)' }} />
                          Active Now
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn--outline btn--sm"
                          onClick={() => handleRevokeSession(sess.id)}
                          style={{ fontSize: 12, padding: '4px 10px', color: 'var(--bad, #dc2626)', borderColor: 'var(--line)' }}
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Privileges Card + Appearance Card */}
          <div className="bento-col-5" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <section className="live-panel">
              <h2>{user.roleLabel} registration</h2>
              <p>{[registration.address,registration.area,registration.pincode].filter(Boolean).join(', ')}</p>
              {registration.gstin && <p>GSTIN · {registration.gstin}</p>}
              <p>Referral code · {registration.referralCode}</p>
              {registration.approvedAt && <p>Approved {date(registration.approvedAt)}</p>}
              {dealership && <p>{dealership.tradeName} · {dealership.dealerCode} · {dealership.city}</p>}
              <h3>Settlement accounts</h3>
              {settlementAccounts.length ? settlementAccounts.map((a,i)=><p key={i}>{[a.bankName,a.branch,a.accountType].filter(Boolean).join(' · ')}</p>) : <p>No settlement account linked.</p>}
            </section>

            {/* Appearance Card (Theme & Accent Color Swatches) */}
            <div className="bento-card" style={{ borderRadius: 20, padding: 22 }}>
              <div className="card__head" style={{ marginBottom: 16 }}>
                <div>
                  <h2 className="card__title" style={{ fontSize: 17, fontWeight: 700 }}>
                    Appearance & Theme
                  </h2>
                  <p className="card__sub" style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                    Applied across your workstation & saved locally
                  </p>
                </div>
              </div>

              {/* Theme Selector (Light / Dark / System) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 20 }}>
                {[
                  { id: 'light', name: 'Light', icon: Sun },
                  { id: 'dark', name: 'Dark', icon: Moon },
                  { id: 'system', name: 'System', icon: Laptop }
                ].map((th) => {
                  const isSelected = theme === th.id
                  const Icon = th.icon
                  return (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => handleThemeChange(th.id)}
                      style={{
                        padding: '12px 8px',
                        borderRadius: 14,
                        border: isSelected ? '2px solid var(--primary)' : '1px solid var(--line-2)',
                        background: isSelected
                          ? 'color-mix(in srgb, var(--primary) 8%, var(--surface))'
                          : 'var(--surface-2)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 6,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <Icon size={20} color={isSelected ? 'var(--primary)' : 'var(--muted)'} />
                      <span style={{ fontSize: 12, fontWeight: 700, color: isSelected ? 'var(--text)' : 'var(--muted)' }}>
                        {th.name}
                      </span>
                      {isSelected && (
                        <span style={{ width: 16, height: 16, borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Check size={10} style={{ strokeWidth: 3 }} />
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Accent Color Swatches */}
              <div style={{ borderTop: '1px solid var(--line)', paddingTop: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
                  <b style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>
                    Accent Color
                  </b>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)' }}>
                    {accent.toUpperCase()}
                  </span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 14 }}>
                  Buttons, highlights, active tabs, and chart telemetry
                </p>

                {/* Color Swatch Circles */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  {ACCENT_PRESETS.map((p) => {
                    const isSelected = accent === p.id
                    const swatchColor = theme === 'dark' ? p.dark : p.light
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleAccentChange(p.id)}
                        title={p.name}
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          background: swatchColor,
                          border: isSelected ? '3px solid var(--surface)' : '2px solid transparent',
                          boxShadow: isSelected
                            ? `0 0 0 2px ${swatchColor}, 0 4px 10px rgba(0,0,0,0.18)`
                            : 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#ffffff',
                          transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                          transform: isSelected ? 'scale(1.15)' : 'scale(1)'
                        }}
                      >
                        {isSelected && <Check size={16} style={{ strokeWidth: 3 }} />}
                      </button>
                    )
                  })}

                  {/* Custom Color Swatch */}
                  <label
                    title="Custom Accent Color"
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      background: customAccentColor,
                      border: accent === 'custom' ? '3px solid var(--surface)' : '2px dashed var(--muted)',
                      boxShadow: accent === 'custom'
                        ? `0 0 0 2px ${customAccentColor}, 0 4px 10px rgba(0,0,0,0.18)`
                        : 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ffffff',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                  >
                    {accent === 'custom' ? (
                      <Check size={16} style={{ strokeWidth: 3 }} />
                    ) : (
                      <Sparkles size={14} color="#fff" />
                    )}
                    <input
                      type="color"
                      value={customAccentColor}
                      onChange={(e) => handleAccentChange('custom', e.target.value)}
                      style={{
                        position: 'absolute',
                        opacity: 0,
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        cursor: 'pointer'
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 9999,
            background: toast.type === 'error' ? 'var(--bad, #dc2626)' : 'var(--text)',
            color: 'var(--bg, #ffffff)',
            padding: '12px 20px',
            borderRadius: 14,
            fontSize: 13.5,
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            boxShadow: '0 12px 30px rgba(0,0,0,0.22)',
            animation: 'fadeInUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
        >
          {toast.type === 'error' ? <AlertTriangle size={18} /> : <CheckCircle size={18} color="var(--primary)" />}
          <span>{toast.msg}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'inherit',
              cursor: 'pointer',
              marginLeft: 8,
              opacity: 0.7
            }}
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  )
}
