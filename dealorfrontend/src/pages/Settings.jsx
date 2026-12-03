import { useState } from 'react'
import {
  User,
  Building2,
  Landmark,
  Bell,
  Key,
  Lock,
  Sun,
  Moon,
  Laptop,
  Check,
  X,
  Eye,
  EyeOff,
  Copy,
  AlertTriangle,
  Smartphone,
  Mail,
  MessageSquare,
  CheckCircle,
  ShieldCheck,
  Phone,
  Send,
  Clock,
  Sparkles,
  DollarSign,
  Save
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
  // Active Subtab: 'account' | 'dealership' | 'payout' | 'notifications'
  const [activeTab, setActiveTab] = useState('account')

  // Toast Notification state
  const [toast, setToast] = useState(null)
  const triggerToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3600)
  }

  // --------------------------------------------------------------------------
  // 1. ACCOUNT PROFILE STATE
  // --------------------------------------------------------------------------
  const [profile, setProfile] = useState({
    name: 'Vels Partner',
    email: 'dealer.hub@velsagro.com',
    jobTitle: 'Regional Dealer & Service Hub Principal',
    phone: '+91 98402 33411',
    role: 'Principal Dealer & Super Administrator',
    initials: 'VP',
    accountTier: 'Tier 1 Dealer Hub (Full Spares, Orders & Commission Access)',
    securityProtocol: 'JWT Bearer + SHA-256 Auth Shield'
  })
  const [originalProfile, setOriginalProfile] = useState({ ...profile })
  const isProfileDirty = JSON.stringify(profile) !== JSON.stringify(originalProfile)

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
  const [sessions, setSessions] = useState([
    {
      id: 'sess-1',
      device: 'Windows 11 Workstation · Chrome 130',
      ip: '192.168.1.42 (Coimbatore Hub)',
      location: 'Coimbatore, Tamil Nadu',
      created: '2 hours ago',
      isCurrent: true
    },
    {
      id: 'sess-2',
      device: 'Android 14 · Vels Hub Mobile App',
      ip: '106.198.44.12 (Salem Road Depot)',
      location: 'Salem, Tamil Nadu',
      created: 'Yesterday at 6:30 PM',
      isCurrent: false
    },
    {
      id: 'sess-3',
      device: 'macOS Sonoma · Safari 18',
      ip: '157.48.21.90 (Chennai HQ)',
      location: 'Chennai, Tamil Nadu',
      created: '3 days ago',
      isCurrent: false
    }
  ])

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


  // Save Profile Handler
  const handleSaveProfile = (e) => {
    e.preventDefault()
    // derive initials
    const initials = profile.name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase()
    const updated = { ...profile, initials }
    setProfile(updated)
    setOriginalProfile(updated)
    triggerToast('Account profile successfully updated!')
  }

  // Update Password Handler
  const handleUpdatePassword = (e) => {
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
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
    triggerToast('Password changed successfully and encrypted!')
  }

  // Revoke Single Session
  const handleRevokeSession = (sessionId) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId))
    triggerToast('Selected session revoked and logged out.')
  }

  // Revoke All Other Sessions
  const handleRevokeOtherSessions = () => {
    setSessions((prev) => prev.filter((s) => s.isCurrent))
    triggerToast('All other remote device sessions terminated successfully.')
  }

  // --------------------------------------------------------------------------
  // 2. DEALERSHIP & WORKSHOP PROFILE STATE
  // --------------------------------------------------------------------------
  const [dealership, setDealership] = useState({
    dealerCode: 'VELS-DLR-TN-042',
    tradeName: 'Vels Agro Machinery & Equipment Hub',
    legalName: 'Vels Agro Equipments Private Limited',
    gstin: '33AAAAA0000A1Z5',
    category: 'Grade-A 3S Facility (Sales, Service & Spares)',
    address: 'SF No. 402/1A, Pollachi Main Road, Kinathukadavu',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    pin: '642109',
    hubPhone: '+91 422 261 9000',
    hubEmail: 'dealership@velsagrohub.in',
    territory: 'Coimbatore, Tiruppur, Erode & Nilgiris Agri Belts',
    serviceBays: '6 Heavy Tractor Bays + 2 Harvester Lifts',
    sparesArea: '4,500 sq.ft High-Density Spare Parts Depot',
    certification: 'Vels Gold Partner 2026-2027',
    workingHours: 'Mon - Sat: 8:00 AM - 7:30 PM (Sun: Emergency breakdown)',
    emergencyHotline: '1800 425 9090'
  })
  const [originalDealership, setOriginalDealership] = useState({ ...dealership })
  const isDealershipDirty = JSON.stringify(dealership) !== JSON.stringify(originalDealership)

  const handleSaveDealership = (e) => {
    e.preventDefault()
    setOriginalDealership({ ...dealership })
    triggerToast('Dealership & Workshop credentials saved successfully!')
  }

  // --------------------------------------------------------------------------
  // 3. PAYOUT & BANK ACCOUNT STATE
  // --------------------------------------------------------------------------
  const [payout, setPayout] = useState({
    accountNumber: '982400192830114',
    showFullNumber: false,
    holderName: 'Vels Agro Equipments Pvt Ltd - Dealer Clearing',
    bankName: 'HDFC Bank Ltd',
    branch: 'Pollachi Main Road Branch, Coimbatore',
    ifsc: 'HDFC0001842',
    accountType: 'Current Account (Overdraft & Auto-Sweep Active)',
    upiId: 'velshub@hdfcbank',
    autoSchedule: 'Daily Instant Settlement (7:00 PM)',
    minThreshold: '₹500',
    settlementBalance: '₹1,84,520',
    pendingCommission: '₹14,250',
    mechanicsCount: 14,
    totalSettledThisYear: '₹4,28,900'
  })
  const [originalPayout, setOriginalPayout] = useState({ ...payout })
  const isPayoutDirty = JSON.stringify(payout) !== JSON.stringify(originalPayout)

  const handleSavePayout = (e) => {
    e.preventDefault()
    setOriginalPayout({ ...payout })
    triggerToast('Bank account & UPI commission payout details saved!')
  }

  const handleInstantSettlement = () => {
    triggerToast(`Initiated instant bank transfer of ${payout.settlementBalance} to ${payout.bankName}!`)
  }

  const handleDisburseMechanicCommissions = () => {
    triggerToast(`Disbursed ${payout.pendingCommission} via UPI ID to ${payout.mechanicsCount} registered mechanics!`)
  }

  // --------------------------------------------------------------------------
  // 4. NOTIFICATIONS STATE
  // --------------------------------------------------------------------------
  const [notifications, setNotifications] = useState({
    whatsappUpdates: true,
    smsAlerts: true,
    emailInvoices: true,
    mechanicCommissions: true,
    lowStockWarnings: true,
    harvestPromotions: false,
    destinationWhatsapp: '+91 98402 33411',
    destinationSms: '+91 98402 33411',
    destinationEmail: 'billing@velsagrohub.in',
    digestEnabled: true,
    digestTime: '07:00'
  })
  const [notifFilter, setNotifFilter] = useState('all') // 'all' | 'active' | 'muted'

  const toggleNotif = (key) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }))
    triggerToast(`Notification channel updated.`)
  }

  const handleSendTestNotification = () => {
    triggerToast(`Test alert successfully dispatched to WhatsApp, SMS & Email!`)
  }

  // Subtabs configuration
  const subtabs = [
    { id: 'account', label: 'Account Profile', icon: User, badge: null },
    { id: 'dealership', label: 'Dealership & Workshop', icon: Building2, badge: 'Verified' },
    { id: 'payout', label: 'Payout & Bank Account', icon: Landmark, badge: 'Active' },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: '6 Live' }
  ]

  return (
    <div className="settings-page" style={{ paddingBottom: 40 }}>
      {/* ====================================================================
          PAGE HEADER (VELS ADMIN EXACT HEAD)
         ==================================================================== */}
      <div className="head" style={{ marginBottom: 20 }}>
        <div>
          <div className="head__eyebrow">
            {activeTab === 'account' && 'User Account — Your live profile, appearance and security credentials'}
            {activeTab === 'dealership' && 'Dealership Details — Commercial workshop registration & geographical footprint'}
            {activeTab === 'payout' && 'Settlements & Mechanics Disbursal — Bank clearance and referral commissions'}
            {activeTab === 'notifications' && 'Alert Preferences — Dispatch notifications, mechanic commissions & customer delivery alerts'}
          </div>
          <h1 className="head__title">
            Portal <em>Settings & Configuration</em>
          </h1>
        </div>

        <div className="head__actions">
          {activeTab === 'account' && isProfileDirty && (
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={handleSaveProfile}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Save size={15} /> Save Profile
            </button>
          )}
          {activeTab === 'dealership' && isDealershipDirty && (
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={handleSaveDealership}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Save size={15} /> Save Dealership
            </button>
          )}
          {activeTab === 'payout' && (
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={handleInstantSettlement}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Landmark size={15} /> Instant Settlement
            </button>
          )}
          {activeTab === 'notifications' && (
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={handleSendTestNotification}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Send size={15} /> Send Test Alert
            </button>
          )}
        </div>
      </div>

      {/* ====================================================================
          SUBTABS NAVIGATION TRACK (VELS EXACT SUBTAB PILL TRACK)
         ==================================================================== */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          background: 'var(--surface-2)',
          padding: '6px',
          borderRadius: '16px',
          marginBottom: '24px',
          border: '1px solid var(--line-2)',
          overflowX: 'auto',
          boxShadow: 'var(--shadow-inset, inset 0 1px 3px rgba(0,0,0,0.04))'
        }}
      >
        {subtabs.map((tab) => {
          const isActive = activeTab === tab.id
          const TabIcon = tab.icon
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '9px 18px',
                borderRadius: '12px',
                border: 'none',
                background: isActive ? 'var(--surface)' : 'transparent',
                color: isActive ? 'var(--primary)' : 'var(--muted)',
                fontWeight: isActive ? 700 : 600,
                fontSize: '13.5px',
                cursor: 'pointer',
                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                boxShadow: isActive ? '0 2px 8px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)' : 'none',
                whiteSpace: 'nowrap'
              }}
            >
              <TabIcon size={16} style={{ strokeWidth: isActive ? 2.4 : 1.8 }} />
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: '999px',
                    background: isActive
                      ? 'color-mix(in srgb, var(--primary) 14%, transparent)'
                      : 'var(--line)',
                    color: isActive ? 'var(--primary)' : 'var(--muted)',
                    marginLeft: 4
                  }}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* ====================================================================
          SUBTAB 1: ACCOUNT PROFILE
         ==================================================================== */}
      {activeTab === 'account' && (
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
                  <span>Admin</span>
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
              <form onSubmit={handleSaveProfile}>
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
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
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
                      onChange={(e) => setProfile({ ...profile, jobTitle: e.target.value })}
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
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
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

                {/* Form Action Footer */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: 12,
                    borderTop: '1px solid var(--line)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: isProfileDirty ? 'var(--ochre)' : 'var(--muted)', fontWeight: 600 }}>
                    {isProfileDirty ? (
                      <>
                        <AlertTriangle size={15} /> Unsaved changes
                      </>
                    ) : (
                      <>
                        <CheckCircle size={15} color="var(--good)" /> All changes saved
                      </>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    {isProfileDirty && (
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => setProfile({ ...originalProfile })}
                      >
                        Discard
                      </button>
                    )}
                    <button
                      type="submit"
                      className="btn btn--primary btn--sm"
                      disabled={!isProfileDirty}
                      style={{ opacity: isProfileDirty ? 1 : 0.6 }}
                    >
                      <Save size={14} /> Save Profile
                    </button>
                  </div>
                </div>
              </form>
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
            {/* Privileges & Security Card */}
            <div className="bento-card" style={{ borderRadius: 20, padding: 22 }}>
              <div className="card__head" style={{ marginBottom: 16 }}>
                <div>
                  <h2 className="card__title" style={{ fontSize: 17, fontWeight: 700 }}>
                    Privileges & Security
                  </h2>
                  <p className="card__sub" style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                    Authorized dealer license & encryption
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ padding: '10px 12px', borderRadius: 12, background: 'var(--surface-2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <b style={{ fontSize: 13, display: 'block', color: 'var(--text)' }}>Account Tier</b>
                    <small style={{ fontSize: 11.5, color: 'var(--muted)' }}>Tier 1 Super Admin Portal</small>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: 'color-mix(in srgb, var(--pine) 15%, transparent)', color: 'var(--pine)' }}>
                    Tier 1
                  </span>
                </div>

                <div style={{ padding: '10px 12px', borderRadius: 12, background: 'var(--surface-2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <b style={{ fontSize: 13, display: 'block', color: 'var(--text)' }}>Two-Factor Authentication</b>
                    <small style={{ fontSize: 11.5, color: 'var(--muted)' }}>Verified via SMS & WhatsApp</small>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: 'color-mix(in srgb, var(--good) 15%, transparent)', color: 'var(--good)' }}>
                    Enabled
                  </span>
                </div>

                <div style={{ padding: '10px 12px', borderRadius: 12, background: 'var(--surface-2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <b style={{ fontSize: 13, display: 'block', color: 'var(--text)' }}>Session Protocol</b>
                    <small style={{ fontSize: 11.5, color: 'var(--muted)' }}>JWT Bearer + AES-256 Bit</small>
                  </div>
                  <ShieldCheck size={18} color="var(--primary)" />
                </div>
              </div>
            </div>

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
      )}

      {/* ====================================================================
          SUBTAB 2: DEALERSHIP & WORKSHOP PROFILE
         ==================================================================== */}
      {activeTab === 'dealership' && (
        <div className="bento-grid">
          {/* Left Column: Commercial Registration & Workshop Address */}
          <div className="bento-col-7" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Dealership Details Card */}
            <div className="bento-card" style={{ borderRadius: 20, padding: 22 }}>
              <div className="card__head" style={{ marginBottom: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h2 className="card__title" style={{ fontSize: 18, fontWeight: 700 }}>
                    Dealership & Legal Entity
                  </h2>
                  <p className="card__sub" style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                    Official commercial credentials printed on invoices & spares dispatches
                  </p>
                </div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '4px 10px',
                    borderRadius: 999,
                    background: 'color-mix(in srgb, var(--primary) 12%, transparent)',
                    color: 'var(--primary)',
                    fontSize: 12,
                    fontWeight: 700
                  }}
                >
                  <Building2 size={13} />
                  <span>3S Facility</span>
                </div>
              </div>

              <form onSubmit={handleSaveDealership}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, marginBottom: 16 }}>
                  {/* Dealer Code */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text)' }}>
                      Dealer Code (Assigned by HQ)
                    </label>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <input
                        type="text"
                        value={dealership.dealerCode}
                        readOnly
                        style={{
                          flex: 1,
                          padding: '10px 14px',
                          borderRadius: 12,
                          border: '1px solid var(--line-2)',
                          background: 'var(--surface-2)',
                          color: 'var(--primary)',
                          fontSize: 14,
                          fontWeight: 800,
                          letterSpacing: '0.04em',
                          outline: 'none'
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn--outline btn--sm"
                        onClick={() => {
                          navigator.clipboard.writeText(dealership.dealerCode)
                          triggerToast('Dealer Code copied to clipboard!')
                        }}
                        title="Copy Dealer Code"
                      >
                        <Copy size={14} />
                      </button>
                    </div>
                  </div>

                  {/* GSTIN */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 6 }}>
                      GSTIN (Goods & Services Tax)
                      <span style={{ fontSize: 10, color: 'var(--good)', fontWeight: 800 }}>✓ Verified</span>
                    </label>
                    <input
                      type="text"
                      value={dealership.gstin}
                      onChange={(e) => setDealership({ ...dealership, gstin: e.target.value.toUpperCase() })}
                      style={{
                        padding: '10px 14px',
                        borderRadius: 12,
                        border: '1px solid var(--line-2)',
                        background: 'var(--surface-2)',
                        color: 'var(--text)',
                        fontSize: 14,
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                        outline: 'none'
                      }}
                    />
                  </div>

                  {/* Dealership Trade Name */}
                  <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text)' }}>
                      Dealership Trade Name
                    </label>
                    <input
                      type="text"
                      value={dealership.tradeName}
                      onChange={(e) => setDealership({ ...dealership, tradeName: e.target.value })}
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

                  {/* Registered Legal Entity Name */}
                  <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text)' }}>
                      Registered Legal Entity
                    </label>
                    <input
                      type="text"
                      value={dealership.legalName}
                      onChange={(e) => setDealership({ ...dealership, legalName: e.target.value })}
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

                {/* Section Separator */}
                <div style={{ borderTop: '1px solid var(--line)', margin: '18px 0 16px', paddingTop: 14 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4, color: 'var(--text)' }}>
                    Workshop & Spares Depot Location
                  </h3>
                  <p style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 14 }}>
                    Address used for lorry transport dispatches, mechanic walk-ins, and parts pickup
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                    {/* Workshop Address */}
                    <div style={{ gridColumn: 'span 3', display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>
                        Workshop / Stockroom Street Address
                      </label>
                      <input
                        type="text"
                        value={dealership.address}
                        onChange={(e) => setDealership({ ...dealership, address: e.target.value })}
                        style={{
                          padding: '10px 14px',
                          borderRadius: 12,
                          border: '1px solid var(--line-2)',
                          background: 'var(--surface-2)',
                          color: 'var(--text)',
                          fontSize: 13.5,
                          fontWeight: 600,
                          outline: 'none'
                        }}
                      />
                    </div>

                    {/* City */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>City</label>
                      <input
                        type="text"
                        value={dealership.city}
                        onChange={(e) => setDealership({ ...dealership, city: e.target.value })}
                        style={{
                          padding: '10px 14px',
                          borderRadius: 12,
                          border: '1px solid var(--line-2)',
                          background: 'var(--surface-2)',
                          color: 'var(--text)',
                          fontSize: 13.5,
                          fontWeight: 600,
                          outline: 'none'
                        }}
                      />
                    </div>

                    {/* State */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>State</label>
                      <select
                        value={dealership.state}
                        onChange={(e) => setDealership({ ...dealership, state: e.target.value })}
                        style={{
                          padding: '10px 14px',
                          borderRadius: 12,
                          border: '1px solid var(--line-2)',
                          background: 'var(--surface-2)',
                          color: 'var(--text)',
                          fontSize: 13.5,
                          fontWeight: 600,
                          outline: 'none'
                        }}
                      >
                        <option value="Tamil Nadu">Tamil Nadu</option>
                        <option value="Karnataka">Karnataka</option>
                        <option value="Kerala">Kerala</option>
                        <option value="Andhra Pradesh">Andhra Pradesh</option>
                        <option value="Telangana">Telangana</option>
                        <option value="Maharashtra">Maharashtra</option>
                      </select>
                    </div>

                    {/* PIN Code */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>Postal PIN</label>
                      <input
                        type="text"
                        value={dealership.pin}
                        onChange={(e) => setDealership({ ...dealership, pin: e.target.value })}
                        style={{
                          padding: '10px 14px',
                          borderRadius: 12,
                          border: '1px solid var(--line-2)',
                          background: 'var(--surface-2)',
                          color: 'var(--text)',
                          fontSize: 13.5,
                          fontWeight: 700,
                          outline: 'none'
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Form Footer */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: 14,
                    borderTop: '1px solid var(--line)'
                  }}
                >
                  <div style={{ fontSize: 13, color: isDealershipDirty ? 'var(--ochre)' : 'var(--muted)', fontWeight: 600 }}>
                    {isDealershipDirty ? '● Unsaved changes pending' : '✓ Dealership profile current'}
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    {isDealershipDirty && (
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => setDealership({ ...originalDealership })}
                      >
                        Discard
                      </button>
                    )}
                    <button
                      type="submit"
                      className="btn btn--primary btn--sm"
                      disabled={!isDealershipDirty}
                      style={{ opacity: isDealershipDirty ? 1 : 0.6 }}
                    >
                      <Save size={14} /> Save Dealership Profile
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Right Column: Workshop Capacity & Operational Telemetry */}
          <div className="bento-col-5" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Workshop Capacity Card */}
            <div className="bento-card" style={{ borderRadius: 20, padding: 22 }}>
              <div className="card__head" style={{ marginBottom: 16 }}>
                <div>
                  <h2 className="card__title" style={{ fontSize: 17, fontWeight: 700 }}>
                    Facility & Bay Infrastructure
                  </h2>
                  <p className="card__sub" style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                    Authorizations for heavy machinery repairs & parts storage
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ padding: '12px 14px', borderRadius: 12, background: 'var(--surface-2)' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>
                    Service Bays Capacity
                  </span>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginTop: 2 }}>
                    {dealership.serviceBays}
                  </div>
                </div>

                <div style={{ padding: '12px 14px', borderRadius: 12, background: 'var(--surface-2)' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>
                    Parts Depot & Stockroom
                  </span>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginTop: 2 }}>
                    {dealership.sparesArea}
                  </div>
                </div>

                <div style={{ padding: '12px 14px', borderRadius: 12, background: 'var(--surface-2)' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>
                    Service Territory Assigned
                  </span>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginTop: 2 }}>
                    {dealership.territory}
                  </div>
                </div>
              </div>
            </div>

            {/* Operational Schedule & Emergency Hotline */}
            <div className="bento-card" style={{ borderRadius: 20, padding: 22 }}>
              <div className="card__head" style={{ marginBottom: 14 }}>
                <div>
                  <h2 className="card__title" style={{ fontSize: 17, fontWeight: 700 }}>
                    Working Hours & Breakdown Desk
                  </h2>
                  <p className="card__sub" style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                    Tractor breakdown assistance helpline
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--text)' }}>
                  <Clock size={16} color="var(--primary)" />
                  <span>{dealership.workingHours}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--text)' }}>
                  <Phone size={16} color="var(--good)" />
                  <span>Toll-Free Hotline: <b>{dealership.emergencyHotline}</b></span>
                </div>

                <div
                  style={{
                    marginTop: 10,
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: 'color-mix(in srgb, var(--primary) 10%, transparent)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 12,
                    color: 'var(--primary)',
                    fontWeight: 600
                  }}
                >
                  <Sparkles size={16} />
                  <span>Harvest Season Emergency Overnight Dispatch Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          SUBTAB 3: PAYOUT & BANK ACCOUNT
         ==================================================================== */}
      {activeTab === 'payout' && (
        <div className="bento-grid">
          {/* Left Column: Settlement Bank Account & Mechanic UPI */}
          <div className="bento-col-7" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Bank Details Card */}
            <div className="bento-card" style={{ borderRadius: 20, padding: 22 }}>
              <div className="card__head" style={{ marginBottom: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h2 className="card__title" style={{ fontSize: 18, fontWeight: 700 }}>
                    Dealership Clearing Bank Account
                  </h2>
                  <p className="card__sub" style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                    Primary settlement account for customer payments, tractor subsidies & rebates
                  </p>
                </div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '4px 10px',
                    borderRadius: 999,
                    background: 'color-mix(in srgb, var(--good) 12%, transparent)',
                    color: 'var(--good)',
                    fontSize: 12,
                    fontWeight: 700
                  }}
                >
                  <CheckCircle size={13} />
                  <span>Auto-Settlement Ready</span>
                </div>
              </div>

              <form onSubmit={handleSavePayout}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, marginBottom: 16 }}>
                  {/* Account Number */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text)' }}>
                      Payout Account Number
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={payout.showFullNumber ? 'text' : 'password'}
                        value={payout.accountNumber}
                        onChange={(e) => setPayout({ ...payout, accountNumber: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '10px 36px 10px 14px',
                          borderRadius: 12,
                          border: '1px solid var(--line-2)',
                          background: 'var(--surface-2)',
                          color: 'var(--text)',
                          fontSize: 14,
                          fontWeight: 700,
                          letterSpacing: payout.showFullNumber ? '0.05em' : '0.15em',
                          outline: 'none'
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setPayout((p) => ({ ...p, showFullNumber: !p.showFullNumber }))}
                        style={{
                          position: 'absolute',
                          right: 10,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          border: 'none',
                          background: 'transparent',
                          cursor: 'pointer',
                          color: 'var(--muted)'
                        }}
                      >
                        {payout.showFullNumber ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  {/* IFSC Code */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 6 }}>
                      Bank IFSC Code
                      <span style={{ fontSize: 10, color: 'var(--good)', fontWeight: 800 }}>✓ Verified</span>
                    </label>
                    <input
                      type="text"
                      value={payout.ifsc}
                      onChange={(e) => setPayout({ ...payout, ifsc: e.target.value.toUpperCase() })}
                      style={{
                        padding: '10px 14px',
                        borderRadius: 12,
                        border: '1px solid var(--line-2)',
                        background: 'var(--surface-2)',
                        color: 'var(--text)',
                        fontSize: 14,
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                        outline: 'none'
                      }}
                    />
                  </div>

                  {/* Account Holder Name */}
                  <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text)' }}>
                      Account Holder Name
                    </label>
                    <input
                      type="text"
                      value={payout.holderName}
                      onChange={(e) => setPayout({ ...payout, holderName: e.target.value })}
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

                  {/* Bank Name */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text)' }}>
                      Bank Name
                    </label>
                    <input
                      type="text"
                      value={payout.bankName}
                      onChange={(e) => setPayout({ ...payout, bankName: e.target.value })}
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

                  {/* Account Type */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text)' }}>
                      Account Classification
                    </label>
                    <select
                      value={payout.accountType}
                      onChange={(e) => setPayout({ ...payout, accountType: e.target.value })}
                      style={{
                        padding: '10px 14px',
                        borderRadius: 12,
                        border: '1px solid var(--line-2)',
                        background: 'var(--surface-2)',
                        color: 'var(--text)',
                        fontSize: 13.5,
                        fontWeight: 600,
                        outline: 'none'
                      }}
                    >
                      <option value="Current Account (Overdraft & Auto-Sweep Active)">Current Account (Commercial)</option>
                      <option value="Escrow Settlement Account">Escrow Clearing Account</option>
                      <option value="Cash Credit / Overdraft Facility">Cash Credit (CC/OD)</option>
                    </select>
                  </div>
                </div>

                {/* Mechanic Commission UPI Section */}
                <div style={{ borderTop: '1px solid var(--line)', margin: '18px 0 16px', paddingTop: 14 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4, color: 'var(--text)' }}>
                    Mechanic Commission Disbursal Channel (UPI / IMPS)
                  </h3>
                  <p style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 14 }}>
                    Auto-releases loyalty cash and referral commissions directly to mechanic UPI IDs
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                    {/* UPI ID */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>
                        Hub Disbursal UPI ID
                      </label>
                      <input
                        type="text"
                        value={payout.upiId}
                        onChange={(e) => setPayout({ ...payout, upiId: e.target.value })}
                        placeholder="e.g. velshub@hdfcbank"
                        style={{
                          padding: '10px 14px',
                          borderRadius: 12,
                          border: '1px solid var(--line-2)',
                          background: 'var(--surface-2)',
                          color: 'var(--text)',
                          fontSize: 14,
                          fontWeight: 700,
                          outline: 'none'
                        }}
                      />
                    </div>

                    {/* Auto-Payout Schedule */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>
                        Settlement Frequency
                      </label>
                      <select
                        value={payout.autoSchedule}
                        onChange={(e) => setPayout({ ...payout, autoSchedule: e.target.value })}
                        style={{
                          padding: '10px 14px',
                          borderRadius: 12,
                          border: '1px solid var(--line-2)',
                          background: 'var(--surface-2)',
                          color: 'var(--text)',
                          fontSize: 13.5,
                          fontWeight: 600,
                          outline: 'none'
                        }}
                      >
                        <option value="Daily Instant Settlement (7:00 PM)">Daily Instant (7:00 PM)</option>
                        <option value="Weekly Every Monday">Weekly Every Monday</option>
                        <option value="Bi-Weekly (1st & 16th)">Bi-Weekly (1st & 16th)</option>
                        <option value="Manual Approval Only">Manual Release per Claim</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Form Footer */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: 14,
                    borderTop: '1px solid var(--line)'
                  }}
                >
                  <div style={{ fontSize: 13, color: isPayoutDirty ? 'var(--ochre)' : 'var(--muted)', fontWeight: 600 }}>
                    {isPayoutDirty ? '● Unsaved payout updates' : '✓ Bank verified via NPCI penny drop'}
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    {isPayoutDirty && (
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => setPayout({ ...originalPayout })}
                      >
                        Discard
                      </button>
                    )}
                    <button
                      type="submit"
                      className="btn btn--primary btn--sm"
                      disabled={!isPayoutDirty}
                      style={{ opacity: isPayoutDirty ? 1 : 0.6 }}
                    >
                      <Save size={14} /> Save Bank Settings
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Right Column: Virtual Card + Live Settlement Telemetry */}
          <div className="bento-col-5" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Virtual Metallic Settlement Card (Exact Vels Card Aesthetic) */}
            <div
              style={{
                borderRadius: 22,
                aspectRatio: '1.586',
                background: 'radial-gradient(120% 90% at 100% 0%, color-mix(in srgb, var(--primary) 65%, transparent), transparent 60%), linear-gradient(135deg, #18201b, #0f1412)',
                color: '#ffffff',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 20px 40px -15px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.08)',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              {/* Subtle background card watermark */}
              <div
                style={{
                  position: 'absolute',
                  right: -30,
                  bottom: -30,
                  width: 180,
                  height: 180,
                  borderRadius: '50%',
                  border: '20px solid rgba(255,255,255,0.03)',
                  pointerEvents: 'none'
                }}
              />

              {/* Card Top */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {/* Chip */}
                <div
                  style={{
                    width: 44,
                    height: 32,
                    borderRadius: 7,
                    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                    boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.4)'
                  }}
                />
                <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em', fontStyle: 'italic' }}>
                  VELS CLEARING
                </div>
              </div>

              {/* Card Middle: Masked Account Number */}
              <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '0.12em', fontFamily: 'monospace' }}>
                9824 •••• •••• {payout.accountNumber.slice(-4) || '0114'}
              </div>

              {/* Card Bottom */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                  <small style={{ fontSize: 10, textTransform: 'uppercase', opacity: 0.6, letterSpacing: '0.06em', display: 'block' }}>
                    Cardholder / Dealer Hub
                  </small>
                  <b style={{ fontSize: 13, letterSpacing: '0.04em' }}>
                    {payout.holderName.slice(0, 26)}
                  </b>
                </div>
                <div>
                  <small style={{ fontSize: 10, textTransform: 'uppercase', opacity: 0.6, letterSpacing: '0.06em', display: 'block' }}>
                    Valid Thru
                  </small>
                  <b style={{ fontSize: 13 }}>12/29</b>
                </div>
              </div>
            </div>

            {/* Live Settlement Telemetry Card */}
            <div className="bento-card" style={{ borderRadius: 20, padding: 22 }}>
              <div className="card__head" style={{ marginBottom: 14 }}>
                <div>
                  <h2 className="card__title" style={{ fontSize: 17, fontWeight: 700 }}>
                    Settlement Balances
                  </h2>
                  <p className="card__sub" style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                    Real-time dealer revenue & referral clearing
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {/* Available for Settlement */}
                <div style={{ padding: '12px 14px', borderRadius: 14, background: 'var(--surface-2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>
                      Settlement Available
                    </span>
                    <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>
                      {payout.settlementBalance}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={handleInstantSettlement}
                  >
                    Transfer
                  </button>
                </div>

                {/* Mechanic Commission Pending */}
                <div style={{ padding: '12px 14px', borderRadius: 14, background: 'var(--surface-2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>
                      Pending Mechanic Claims
                    </span>
                    <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--ochre)' }}>
                      {payout.pendingCommission}
                    </div>
                    <small style={{ fontSize: 11, color: 'var(--muted)' }}>
                      Across {payout.mechanicsCount} certified mechanics
                    </small>
                  </div>
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={handleDisburseMechanicCommissions}
                  >
                    Disburse
                  </button>
                </div>

                {/* Total Paid Out This FY */}
                <div style={{ padding: '10px 14px', borderRadius: 12, background: 'color-mix(in srgb, var(--pine) 10%, transparent)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--pine)' }}>
                    Total Mechanic Referrals Settled (FY26):
                  </span>
                  <b style={{ fontSize: 14, fontWeight: 800, color: 'var(--pine)' }}>
                    {payout.totalSettledThisYear}
                  </b>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          SUBTAB 4: NOTIFICATIONS
         ==================================================================== */}
      {activeTab === 'notifications' && (
        <div className="bento-grid">
          {/* Left Column: Notification Channel Switches */}
          <div className="bento-col-7" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="bento-card" style={{ borderRadius: 20, padding: 22 }}>
              <div
                className="card__head"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 18
                }}
              >
                <div>
                  <h2 className="card__title" style={{ fontSize: 18, fontWeight: 700 }}>
                    Alert Events & Channels
                  </h2>
                  <p className="card__sub" style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                    Granular toggle controls for WhatsApp, SMS and Email alerts
                  </p>
                </div>

                {/* Filter Pills */}
                <div style={{ display: 'flex', gap: 4, background: 'var(--surface-2)', padding: 3, borderRadius: 10 }}>
                  {['all', 'active', 'muted'].map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setNotifFilter(f)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 8,
                        border: 'none',
                        background: notifFilter === f ? 'var(--surface)' : 'transparent',
                        color: notifFilter === f ? 'var(--primary)' : 'var(--muted)',
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                        textTransform: 'capitalize'
                      }}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notification Items List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {/* 1. WhatsApp Updates */}
                {(notifFilter === 'all' || (notifFilter === 'active' && notifications.whatsappUpdates) || (notifFilter === 'muted' && !notifications.whatsappUpdates)) && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 16px',
                      borderRadius: 14,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--line-2)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0, paddingRight: 12 }}>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 10,
                          background: 'color-mix(in srgb, #25d366 16%, transparent)',
                          color: '#25d366',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        <MessageSquare size={19} />
                      </div>
                      <div>
                        <b style={{ fontSize: 14, color: 'var(--text)', display: 'block' }}>
                          WhatsApp Updates
                        </b>
                        <small style={{ fontSize: 12, color: 'var(--muted)', display: 'block', marginTop: 2 }}>
                          Direct instant WhatsApp updates to customers with lorry dispatch number, driver contact & tracking
                        </small>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleNotif('whatsappUpdates')}
                      style={{
                        width: 44,
                        height: 24,
                        borderRadius: 999,
                        background: notifications.whatsappUpdates ? 'var(--primary)' : 'var(--line)',
                        border: 'none',
                        position: 'relative',
                        cursor: 'pointer',
                        transition: 'background 0.2s ease',
                        flexShrink: 0
                      }}
                    >
                      <div
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          background: '#ffffff',
                          position: 'absolute',
                          top: 3,
                          left: notifications.whatsappUpdates ? 23 : 3,
                          transition: 'left 0.2s ease',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                        }}
                      />
                    </button>
                  </div>
                )}

                {/* 2. SMS Alerts */}
                {(notifFilter === 'all' || (notifFilter === 'active' && notifications.smsAlerts) || (notifFilter === 'muted' && !notifications.smsAlerts)) && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 16px',
                      borderRadius: 14,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--line-2)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0, paddingRight: 12 }}>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 10,
                          background: 'color-mix(in srgb, var(--ochre) 16%, transparent)',
                          color: 'var(--ochre)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        <Smartphone size={19} />
                      </div>
                      <div>
                        <b style={{ fontSize: 14, color: 'var(--text)', display: 'block' }}>
                          SMS Alerts
                        </b>
                        <small style={{ fontSize: 12, color: 'var(--muted)', display: 'block', marginTop: 2 }}>
                          High-priority SMS alerts for OTP authorizations, stockout warnings and emergency breakdown requests
                        </small>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleNotif('smsAlerts')}
                      style={{
                        width: 44,
                        height: 24,
                        borderRadius: 999,
                        background: notifications.smsAlerts ? 'var(--primary)' : 'var(--line)',
                        border: 'none',
                        position: 'relative',
                        cursor: 'pointer',
                        transition: 'background 0.2s ease',
                        flexShrink: 0
                      }}
                    >
                      <div
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          background: '#ffffff',
                          position: 'absolute',
                          top: 3,
                          left: notifications.smsAlerts ? 23 : 3,
                          transition: 'left 0.2s ease',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                        }}
                      />
                    </button>
                  </div>
                )}

                {/* 3. Email Invoices */}
                {(notifFilter === 'all' || (notifFilter === 'active' && notifications.emailInvoices) || (notifFilter === 'muted' && !notifications.emailInvoices)) && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 16px',
                      borderRadius: 14,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--line-2)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0, paddingRight: 12 }}>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 10,
                          background: 'color-mix(in srgb, var(--cobalt, #3b5bdb) 16%, transparent)',
                          color: 'var(--cobalt, #3b5bdb)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        <Mail size={19} />
                      </div>
                      <div>
                        <b style={{ fontSize: 14, color: 'var(--text)', display: 'block' }}>
                          Email Invoices & GST Bills
                        </b>
                        <small style={{ fontSize: 12, color: 'var(--muted)', display: 'block', marginTop: 2 }}>
                          Automated PDF tax invoices, delivery challans and monthly balance statements dispatched to accounts
                        </small>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleNotif('emailInvoices')}
                      style={{
                        width: 44,
                        height: 24,
                        borderRadius: 999,
                        background: notifications.emailInvoices ? 'var(--primary)' : 'var(--line)',
                        border: 'none',
                        position: 'relative',
                        cursor: 'pointer',
                        transition: 'background 0.2s ease',
                        flexShrink: 0
                      }}
                    >
                      <div
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          background: '#ffffff',
                          position: 'absolute',
                          top: 3,
                          left: notifications.emailInvoices ? 23 : 3,
                          transition: 'left 0.2s ease',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                        }}
                      />
                    </button>
                  </div>
                )}

                {/* 4. Mechanic Commissions */}
                {(notifFilter === 'all' || (notifFilter === 'active' && notifications.mechanicCommissions) || (notifFilter === 'muted' && !notifications.mechanicCommissions)) && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 16px',
                      borderRadius: 14,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--line-2)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0, paddingRight: 12 }}>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 10,
                          background: 'color-mix(in srgb, var(--pine) 16%, transparent)',
                          color: 'var(--pine)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        <DollarSign size={19} />
                      </div>
                      <div>
                        <b style={{ fontSize: 14, color: 'var(--text)', display: 'block' }}>
                          Mechanic Referral Disbursal Alerts
                        </b>
                        <small style={{ fontSize: 12, color: 'var(--muted)', display: 'block', marginTop: 2 }}>
                          Notify registered mechanics instantly on WhatsApp & SMS the moment referral commission is credited
                        </small>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleNotif('mechanicCommissions')}
                      style={{
                        width: 44,
                        height: 24,
                        borderRadius: 999,
                        background: notifications.mechanicCommissions ? 'var(--primary)' : 'var(--line)',
                        border: 'none',
                        position: 'relative',
                        cursor: 'pointer',
                        transition: 'background 0.2s ease',
                        flexShrink: 0
                      }}
                    >
                      <div
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          background: '#ffffff',
                          position: 'absolute',
                          top: 3,
                          left: notifications.mechanicCommissions ? 23 : 3,
                          transition: 'left 0.2s ease',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                        }}
                      />
                    </button>
                  </div>
                )}

                {/* 5. Low Spares Stock Warnings */}
                {(notifFilter === 'all' || (notifFilter === 'active' && notifications.lowStockWarnings) || (notifFilter === 'muted' && !notifications.lowStockWarnings)) && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 16px',
                      borderRadius: 14,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--line-2)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0, paddingRight: 12 }}>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 10,
                          background: 'color-mix(in srgb, var(--bad, #dc2626) 16%, transparent)',
                          color: 'var(--bad, #dc2626)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        <AlertTriangle size={19} />
                      </div>
                      <div>
                        <b style={{ fontSize: 14, color: 'var(--text)', display: 'block' }}>
                          Low Spares Inventory Warning
                        </b>
                        <small style={{ fontSize: 12, color: 'var(--muted)', display: 'block', marginTop: 2 }}>
                          Immediate alert when tractor oil filters, hydraulic hoses or fan belts breach critical minimum stock
                        </small>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleNotif('lowStockWarnings')}
                      style={{
                        width: 44,
                        height: 24,
                        borderRadius: 999,
                        background: notifications.lowStockWarnings ? 'var(--primary)' : 'var(--line)',
                        border: 'none',
                        position: 'relative',
                        cursor: 'pointer',
                        transition: 'background 0.2s ease',
                        flexShrink: 0
                      }}
                    >
                      <div
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          background: '#ffffff',
                          position: 'absolute',
                          top: 3,
                          left: notifications.lowStockWarnings ? 23 : 3,
                          transition: 'left 0.2s ease',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                        }}
                      />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Destination Contacts & Morning Digest Preview */}
          <div className="bento-col-5" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Delivery Destinations Card */}
            <div className="bento-card" style={{ borderRadius: 20, padding: 22 }}>
              <div className="card__head" style={{ marginBottom: 16 }}>
                <div>
                  <h2 className="card__title" style={{ fontSize: 17, fontWeight: 700 }}>
                    Alert Destinations
                  </h2>
                  <p className="card__sub" style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                    Verified communication handles for dealer management
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ padding: '10px 12px', borderRadius: 12, background: 'var(--surface-2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <MessageSquare size={16} color="#25d366" />
                    <div>
                      <b style={{ fontSize: 13, color: 'var(--text)', display: 'block' }}>WhatsApp Business</b>
                      <small style={{ fontSize: 12, color: 'var(--muted)' }}>{notifications.destinationWhatsapp}</small>
                    </div>
                  </div>
                  <span style={{ fontSize: 10.5, fontWeight: 700, padding: '2px 7px', borderRadius: 999, background: 'color-mix(in srgb, #25d366 15%, transparent)', color: '#25d366' }}>
                    Verified
                  </span>
                </div>

                <div style={{ padding: '10px 12px', borderRadius: 12, background: 'var(--surface-2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Smartphone size={16} color="var(--ochre)" />
                    <div>
                      <b style={{ fontSize: 13, color: 'var(--text)', display: 'block' }}>SMS Gateway</b>
                      <small style={{ fontSize: 12, color: 'var(--muted)' }}>{notifications.destinationSms}</small>
                    </div>
                  </div>
                  <span style={{ fontSize: 10.5, fontWeight: 700, padding: '2px 7px', borderRadius: 999, background: 'color-mix(in srgb, var(--ochre) 15%, transparent)', color: 'var(--ochre)' }}>
                    Active
                  </span>
                </div>

                <div style={{ padding: '10px 12px', borderRadius: 12, background: 'var(--surface-2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Mail size={16} color="var(--cobalt, #3b5bdb)" />
                    <div>
                      <b style={{ fontSize: 13, color: 'var(--text)', display: 'block' }}>Billing Desk Email</b>
                      <small style={{ fontSize: 12, color: 'var(--muted)' }}>{notifications.destinationEmail}</small>
                    </div>
                  </div>
                  <span style={{ fontSize: 10.5, fontWeight: 700, padding: '2px 7px', borderRadius: 999, background: 'color-mix(in srgb, var(--good) 15%, transparent)', color: 'var(--good)' }}>
                    Primary
                  </span>
                </div>

                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={handleSendTestNotification}
                  style={{ marginTop: 8 }}
                >
                  <Send size={14} /> Dispatch Test Verification Alert
                </button>
              </div>
            </div>

            {/* Daily Operations Digest Card */}
            <div className="bento-card" style={{ borderRadius: 20, padding: 22 }}>
              <div className="card__head" style={{ marginBottom: 14 }}>
                <div>
                  <h2 className="card__title" style={{ fontSize: 17, fontWeight: 700 }}>
                    Morning Operations Digest
                  </h2>
                  <p className="card__sub" style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                    One consolidated summary before workshop bay opening
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
                  Deliver Daily Digest
                </span>
                <button
                  type="button"
                  onClick={() => toggleNotif('digestEnabled')}
                  style={{
                    width: 44,
                    height: 24,
                    borderRadius: 999,
                    background: notifications.digestEnabled ? 'var(--primary)' : 'var(--line)',
                    border: 'none',
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'background 0.2s ease'
                  }}
                >
                  <div
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      background: '#ffffff',
                      position: 'absolute',
                      top: 3,
                      left: notifications.digestEnabled ? 23 : 3,
                      transition: 'left 0.2s ease',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                    }}
                  />
                </button>
              </div>

              {notifications.digestEnabled && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>Delivery Time:</span>
                    <select
                      value={notifications.digestTime}
                      onChange={(e) => setNotifications({ ...notifications, digestTime: e.target.value })}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 10,
                        border: '1px solid var(--line-2)',
                        background: 'var(--surface-2)',
                        color: 'var(--text)',
                        fontSize: 12.5,
                        fontWeight: 700,
                        outline: 'none'
                      }}
                    >
                      <option value="06:30">06:30 AM</option>
                      <option value="07:00">07:00 AM</option>
                      <option value="07:30">07:30 AM</option>
                      <option value="08:00">08:00 AM</option>
                    </select>
                  </div>

                  {/* Digest Preview Box */}
                  <div
                    style={{
                      border: '1px dashed var(--line-2)',
                      borderRadius: 14,
                      padding: '12px 14px',
                      background: 'var(--surface-2)'
                    }}
                  >
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 4 }}>
                      Preview: Tomorrow {notifications.digestTime} AM
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
                      ☀️ Good morning, Vels Partner!
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                      8 Spares Orders to Dispatch · 3 Mechanic Payouts · 2 Tractor Maintenance Appointments Scheduled.
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          FLOATING TOAST NOTIFICATION
         ==================================================================== */}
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
