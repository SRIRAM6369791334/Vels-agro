import { useState } from 'react'
import { usePartner } from '../partner'
import { Store, Wrench, Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react'

export default function Login() {
  const [role, setRole] = useState('dealer') // 'dealer' | 'mechanic'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const { signIn } = usePartner()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [rememberMe, setRemember] = useState(false)

  const handleLogin = async (event) => {
    event.preventDefault()
    if (busy) return
    setError('')
    setBusy(true)
    try {
      await signIn({ email: email.trim(), password, role, rememberMe })
    } catch (err) {
      setError(err.status === 401 ? 'Check your email, password and selected role. Only approved, active accounts can sign in.' :
        err.status === 429 ? 'Too many sign-in attempts. Please try again later.' : 'Unable to sign in. Please check your connection and retry.')
    } finally { setBusy(false) }
  }

  return (
    <div className="vels-login-page">
      {/* 1. Ken-Burns Animated Photographic Background */}
      <div className="vels-login-bg" />

      {/* 2. Ambient Dual Scrim Layer */}
      <div className="vels-login-scrim" />

      {/* 3. Authentic Vels Branded Glass Card */}
      <div className="vels-login-card">
        {/* Brand Mark */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            width: 74,
            height: 74,
            margin: '0 auto 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            background: 'var(--surface)',
            border: '1px solid var(--line-2)',
            boxShadow: '0 8px 24px -6px rgba(0, 0, 0, 0.12)',
            padding: 8
          }}>
            <img src="/brand/vels_logo_512.png" alt="Vels Agro Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text)', margin: 0, letterSpacing: '-0.02em' }}>
            Vels Agro Machinery
          </h1>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4, fontWeight: 600 }}>
            {role === 'dealer' ? 'Authorized Dealer Portal' : 'Certified Mechanic Partner Hub'}
          </p>
        </div>

        {/* Dual Role Selector Tabs */}
        <div style={{
          display: 'flex',
          background: 'var(--surface-2)',
          border: '1px solid var(--line)',
          borderRadius: 999,
          padding: 4,
          marginBottom: 24
        }}>
          <button
            type="button"
            disabled={busy} onClick={() => setRole('dealer')}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              height: 38,
              borderRadius: 999,
              fontSize: 13,
              fontWeight: 700,
              border: 0,
              cursor: 'pointer',
              background: role === 'dealer' ? 'var(--primary)' : 'transparent',
              color: role === 'dealer' ? 'var(--on-primary)' : 'var(--muted)',
              boxShadow: role === 'dealer' ? '0 4px 12px -4px var(--primary)' : 'none',
              transition: 'all 0.2s var(--ease)'
            }}
          >
            <Store size={15} />
            Dealer Sign In
          </button>

          <button
            type="button"
            disabled={busy} onClick={() => setRole('mechanic')}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              height: 38,
              borderRadius: 999,
              fontSize: 13,
              fontWeight: 700,
              border: 0,
              cursor: 'pointer',
              background: role === 'mechanic' ? 'var(--primary)' : 'transparent',
              color: role === 'mechanic' ? 'var(--on-primary)' : 'var(--muted)',
              boxShadow: role === 'mechanic' ? '0 4px 12px -4px var(--primary)' : 'none',
              transition: 'all 0.2s var(--ease)'
            }}
          >
            <Wrench size={15} />
            Mechanic Hub
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin}>
          {error && <p role="alert" style={{color:"var(--bad)",marginBottom:14}}>{error}</p>}
          <div className="field">
            <label>Partner Registered Email</label>
            <div style={{ position: 'relative' }}>
              <input
                type="email" autoComplete="username" aria-label="Email"
                required
                placeholder={role === 'dealer' ? 'dealer.operations@velsagro.com' : 'mechanic.partner@velsagro.com'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: 40 }}
              />
              <Mail size={16} color="var(--muted)" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <div className="field">
            <label>Security Password</label>
            <div style={{ position: 'relative' }}>
              <input
                autoComplete="current-password" aria-label="Password" type={showPassword ? 'text' : 'password'}
                required
                placeholder="Enter your security password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: 40, paddingRight: 40 }}
              />
              <Lock size={16} color="var(--muted)" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, fontSize: 13 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: 'var(--muted)', fontWeight: 600 }}>
              <input type="checkbox" checked={rememberMe} onChange={e => setRemember(e.target.checked)} style={{ accentColor: 'var(--primary)' }} />
              Remember on this terminal
            </label>
            <button type="button" onClick={() => setError("Contact your administrator for password help.")}>Forgot password?</button>
          </div>

          <button
            type="submit" disabled={busy}
            className="btn btn--primary"
            style={{ width: '100%', height: 48, fontSize: 15, borderRadius: 14 }}
          >
            Access {role === 'dealer' ? 'Dealer Portal' : 'Mechanic Network'}
            <ArrowRight size={17} />
          </button>
        </form>

        {/* Security badge */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 24, fontSize: 12, color: 'var(--muted)' }}>
          <ShieldCheck size={15} color="var(--good)" />
          <span>Protected by Vels Enterprise Security Core</span>
        </div>
      </div>
    </div>
  )
}
