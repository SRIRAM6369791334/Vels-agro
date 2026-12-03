import { useState, useEffect, useRef } from 'react'
import {
  Copy,
  Check,
  Share2,
  Users,
  DollarSign,
  TrendingUp,
  Plus,
  MessageSquare,
  Award,
  X
} from 'lucide-react'
import {
  animateCards,
  animateRows,
  playHaptic,
  Counter
} from '../motion'

const initialCodes = [
  {
    id: 'REF-01',
    code: 'VELS-MECH-2026',
    holder: 'Default Portal Master Code',
    role: 'Universal Partner Link',
    commissionRate: '5.0%',
    uses: 64,
    revenue: '₹5,40,200',
    payout: '₹27,010',
    status: 'active',
    created: '2026-01-15'
  },
  {
    id: 'REF-02',
    code: 'RAMESH-VELS-102',
    holder: 'Mech. Ramesh Kumar',
    role: 'Senior Harvester Mechanic',
    commissionRate: '5.0%',
    uses: 18,
    revenue: '₹1,84,300',
    payout: '₹9,215',
    status: 'active',
    created: '2026-03-10'
  },
  {
    id: 'REF-03',
    code: 'SENTHIL-VELS-105',
    holder: 'Mech. Senthil Nathan',
    role: 'Tractor 4WD Hydraulic Specialist',
    commissionRate: '5.0%',
    uses: 12,
    revenue: '₹1,24,000',
    payout: '₹6,200',
    status: 'active',
    created: '2026-05-22'
  },
  {
    id: 'REF-04',
    code: 'SURESH-VELS-108',
    holder: 'Mech. Suresh Babu',
    role: 'Power Tiller & Sprayer Tech',
    commissionRate: '5.0%',
    uses: 9,
    revenue: '₹91,600',
    payout: '₹4,580',
    status: 'active',
    created: '2026-07-04'
  },
  {
    id: 'REF-05',
    code: 'KUMAR-VELS-110',
    holder: 'Mech. Kumaravel',
    role: 'Agro Fleet Overhaul Specialist',
    commissionRate: '4.5%',
    uses: 4,
    revenue: '₹38,000',
    payout: '₹1,710',
    status: 'active',
    created: '2026-08-11'
  }
]

export default function Referrals() {
  const [codes, setCodes] = useState(initialCodes)
  const [copiedCode, setCopiedCode] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newCodeData, setNewCodeData] = useState({
    code: '',
    holder: '',
    role: 'Certified Agro Mechanic',
    commissionRate: '5.0%'
  })
  const containerRef = useRef(null)

  const primaryCode = 'VELS-MECH-2026'
  const shareableUrl = `https://velsagro.com/join?ref=${primaryCode}`

  // Page entrance animation
  useEffect(() => {
    if (!containerRef.current) return
    animateCards('.bento-card--terracotta', { container: containerRef, y: 24, duration: 0.7 })
    animateCards('.stat-box', { container: containerRef, delay: 0.12, stagger: 0.06 })
    animateCards('.table-wrap', { container: containerRef, delay: 0.22 })
    animateRows('.vels-table tbody tr', { container: containerRef, delay: 0.3, stagger: 0.045 })
  }, [])

  const handleCopyCode = (e) => {
    playHaptic(e)
    navigator.clipboard.writeText(primaryCode)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  const handleCopyLink = (e) => {
    playHaptic(e)
    navigator.clipboard.writeText(shareableUrl)
    setCopiedLink(true)
    setTimeout(() => setCopiedLink(false), 2000)
  }

  const handleCreateCode = (e) => {
    e.preventDefault()
    if (!newCodeData.code || !newCodeData.holder) return

    playHaptic(e)
    const newEntry = {
      id: `REF-0${codes.length + 1}`,
      code: newCodeData.code.toUpperCase(),
      holder: newCodeData.holder,
      role: newCodeData.role,
      commissionRate: newCodeData.commissionRate,
      uses: 0,
      revenue: '₹0',
      payout: '₹0',
      status: 'active',
      created: new Date().toISOString().split('T')[0]
    }

    setCodes([newEntry, ...codes])
    setShowCreateModal(false)
    setNewCodeData({
      code: '',
      holder: '',
      role: 'Certified Agro Mechanic',
      commissionRate: '5.0%'
    })
  }

  return (
    <div ref={containerRef}>
      {/* Header */}
      <div className="head">
        <div>
          <div className="head__eyebrow">Affiliate & Partner Network</div>
          <h1 className="head__title">
            Mechanic <em>Referral Codes</em> & Commissions
          </h1>
        </div>

        <div className="head__actions">
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={(e) => {
              playHaptic(e)
              setShowCreateModal(true)
            }}
          >
            <Plus size={16} /> Generate Mechanic Code
          </button>
        </div>
      </div>

      {/* ========================================================
          HERO BANNER (VELS SIGNATURE TERRACOTTA)
         ======================================================== */}
      <div className="bento-card bento-card--terracotta" style={{ marginBottom: 24, padding: 32 }}>
        <div style={{ maxWidth: 650 }}>
          <span className="bento-badge" style={{ marginBottom: 12 }}>
            <Award size={14} /> Certified Partner Program
          </span>
          <h2 style={{ fontSize: 24, fontWeight: 800, margin: '8px 0', letterSpacing: '-0.02em' }}>
            Earn 5.0% Guaranteed Commission on Every Agro Part Ordered
          </h2>
          <p style={{ fontSize: 14, opacity: 0.9, lineHeight: 1.5, margin: '0 0 22px 0' }}>
            Equip local mechanics with your unique Vels Agro referral link. Every time a farmer procures tractor parts or lubricants through their code, commissions are instantly booked and auto-reconciled.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              padding: '10px 18px',
              borderRadius: 14,
              border: '1px solid rgba(255, 255, 255, 0.25)'
            }}>
              <code style={{ fontSize: 18, fontWeight: 800, letterSpacing: '0.08em', color: '#fff' }}>
                {primaryCode}
              </code>
              <button
                type="button"
                onClick={handleCopyCode}
                style={{
                  background: '#fff',
                  color: '#a8481c',
                  padding: '6px 14px',
                  borderRadius: 8,
                  fontWeight: 700,
                  fontSize: 12.5,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4
                }}
              >
                {copiedCode ? <Check size={14} /> : <Copy size={14} />}
                {copiedCode ? 'Copied' : 'Copy Code'}
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyLink}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'rgba(255, 255, 255, 0.16)',
                color: '#fff',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                padding: '10px 18px',
                borderRadius: 14,
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              <Share2 size={16} />
              {copiedLink ? 'Link Copied!' : 'Copy Shareable URL'}
            </button>

            <button
              type="button"
              onClick={(e) => {
                playHaptic(e)
                const text = encodeURIComponent(`Namaste! Use my Vels Agro Machinery partner code ${primaryCode} to procure genuine spares with dealer warranty: ${shareableUrl}`)
                window.open(`https://wa.me/?text=${text}`, '_blank')
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: '#25D366',
                color: '#fff',
                border: 0,
                padding: '10px 18px',
                borderRadius: 14,
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(37, 211, 102, 0.3)'
              }}
            >
              <MessageSquare size={16} />
              Share on WhatsApp
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="bento-grid" style={{ marginBottom: 20 }}>
        <div className="stat-box bento-col-3">
          <div className="stat-box__label">
            <div className="stat-box__ico"><Users size={17} /></div>
            Total Referrals Booked
          </div>
          <div className="stat-box__value">
            <Counter value={107} /> Farmers
          </div>
        </div>

        <div className="stat-box bento-col-3">
          <div className="stat-box__label">
            <div className="stat-box__ico" style={{ color: 'var(--good)', background: 'color-mix(in srgb, var(--good) 16%, transparent)' }}>
              <TrendingUp size={17} />
            </div>
            Attributed Spares Volume
          </div>
          <div className="stat-box__value">
            <Counter value={978100} formatter={(v) => `₹${Math.round(v).toLocaleString('en-IN')}`} />
          </div>
        </div>

        <div className="stat-box bento-col-3">
          <div className="stat-box__label">
            <div className="stat-box__ico" style={{ color: 'var(--ochre)', background: 'color-mix(in srgb, var(--ochre) 16%, transparent)' }}>
              <DollarSign size={17} />
            </div>
            Total Commissions Paid
          </div>
          <div className="stat-box__value">
            <Counter value={48715} formatter={(v) => `₹${Math.round(v).toLocaleString('en-IN')}`} />
          </div>
        </div>

        <div className="stat-box bento-col-3">
          <div className="stat-box__label">
            <div className="stat-box__ico" style={{ color: 'var(--teal)', background: 'color-mix(in srgb, var(--teal) 16%, transparent)' }}>
              <Award size={17} />
            </div>
            Standard Partner Tier
          </div>
          <div className="stat-box__value">5.0% Flat</div>
        </div>
      </div>

      {/* Codes Directory Table */}
      <div className="table-wrap">
        <div className="table-toolbar">
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>Certified Mechanic Partner Codes</h3>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>
              Track custom referral codes, orders attributed, and monthly commission disbursements
            </span>
          </div>

          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={(e) => {
              playHaptic(e)
              setShowCreateModal(true)
            }}
          >
            <Plus size={16} /> New Code
          </button>
        </div>

        <div className="table-scroll">
          <table className="vels-table">
            <thead>
              <tr>
                <th>Referral Code</th>
                <th>Mechanic / Partner Name</th>
                <th>Commission Tier</th>
                <th>Farmers Attributed</th>
                <th>Gross Turnover</th>
                <th>Payout Settled</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {codes.map((item) => (
                <tr key={item.id}>
                  <td>
                    <code style={{
                      background: 'color-mix(in srgb, var(--primary) 14%, transparent)',
                      color: 'var(--primary)',
                      padding: '4px 8px',
                      borderRadius: 6,
                      fontWeight: 800,
                      fontSize: 13,
                      letterSpacing: '0.04em'
                    }}>
                      {item.code}
                    </code>
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>Created {item.created}</div>
                  </td>

                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text)' }}>{item.holder}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{item.role}</div>
                  </td>

                  <td>
                    <span className="tag tag--good">{item.commissionRate}</span>
                  </td>

                  <td>
                    <div style={{ fontWeight: 800, color: 'var(--text)' }}>{item.uses} Fleets</div>
                  </td>

                  <td style={{ fontWeight: 800, color: 'var(--text)' }}>
                    {item.revenue}
                  </td>

                  <td>
                    <span style={{ fontWeight: 800, color: 'var(--primary)' }}>
                      {item.payout}
                    </span>
                  </td>

                  <td>
                    <span className="tag tag--good">Active Partner</span>
                  </td>

                  <td style={{ textAlign: 'right' }}>
                    <button
                      type="button"
                      onClick={(e) => {
                        playHaptic(e)
                        navigator.clipboard.writeText(item.code)
                        alert(`Copied ${item.code} to clipboard!`)
                      }}
                      style={{
                        background: 'var(--surface-2)',
                        border: '1px solid var(--line-2)',
                        padding: '6px 12px',
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: 700,
                        color: 'var(--text)',
                        cursor: 'pointer'
                      }}
                    >
                      Copy
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================
          MODAL: GENERATE MECHANIC REFERRAL CODE
         ======================================================== */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 22px', borderBottom: '1px solid var(--line)' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>Create Mechanic Referral Code</h3>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>Provision a tailored code for an agro machinery mechanic</span>
              </div>
              <button onClick={() => setShowCreateModal(false)} style={{ color: 'var(--muted)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateCode} style={{ padding: '22px' }}>
              <div className="field">
                <label>Mechanic / Workshop Name *</label>
                <input
                  required
                  placeholder="e.g. Mech. Arumugam"
                  value={newCodeData.holder}
                  onChange={(e) => setNewCodeData({ ...newCodeData, holder: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Custom Partner Code *</label>
                <input
                  required
                  placeholder="e.g. ARUMUGAM-VELS-115"
                  value={newCodeData.code}
                  onChange={(e) => setNewCodeData({ ...newCodeData, code: e.target.value })}
                  style={{ textTransform: 'uppercase' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="field">
                  <label>Commission Rate</label>
                  <select
                    value={newCodeData.commissionRate}
                    onChange={(e) => setNewCodeData({ ...newCodeData, commissionRate: e.target.value })}
                  >
                    <option value="5.0%">5.0% Standard</option>
                    <option value="6.0%">6.0% Gold Mechanic</option>
                    <option value="7.5%">7.5% Platinum Territory</option>
                  </select>
                </div>

                <div className="field">
                  <label>Technical Specialization</label>
                  <input
                    placeholder="e.g. Combine Harvester Specialist"
                    value={newCodeData.role}
                    onChange={(e) => setNewCodeData({ ...newCodeData, role: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={(e) => {
                    playHaptic(e)
                    setShowCreateModal(false)
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn--primary btn--sm">
                  Activate Partner Code
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
