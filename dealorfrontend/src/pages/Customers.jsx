import { useState, useEffect, useRef } from 'react'
import {
  Users,
  Search,
  Plus,
  Download,
  Eye,
  Truck,
  CheckCircle,
  X,
  ShieldCheck
} from 'lucide-react'
import {
  animateCards,
  animateRows,
  playHaptic,
  Counter
} from '../motion'

const initialCustomers = [
  {
    id: 'CUST-001',
    name: 'Karthik Raja',
    company: 'Raja Agro Transports',
    phone: '+91 98402 11029',
    email: 'karthik.raja@gmail.com',
    location: 'Coimbatore, TN',
    vehicleType: 'Tractor 4WD / Harvester',
    vehicleReg: 'TN 38 CB 4590',
    referredBy: 'Mech. Ramesh (MECH-102)',
    onboardedDate: '2026-11-02',
    ordersCount: 8,
    totalSpent: '₹1,42,800',
    status: 'active'
  },
  {
    id: 'CUST-002',
    name: 'Selvam Agro Farms',
    company: 'Selvam Green Logistics',
    phone: '+91 94431 88201',
    email: 'contact@selvamfarms.in',
    location: 'Salem, TN',
    vehicleType: 'Power Tiller & Sprayer',
    vehicleReg: 'TN 30 BD 1022',
    referredBy: 'Direct Dealer Onboarding',
    onboardedDate: '2026-10-24',
    ordersCount: 14,
    totalSpent: '₹3,84,500',
    status: 'active'
  },
  {
    id: 'CUST-003',
    name: 'Murugan Transport',
    company: 'Murugan Sugarcane Haulers',
    phone: '+91 97890 44321',
    email: 'murugantransport@rediffmail.com',
    location: 'Madurai, TN',
    vehicleType: 'Heavy Tractor Trailer',
    vehicleReg: 'TN 58 AX 7712',
    referredBy: 'Mech. Senthil (MECH-105)',
    onboardedDate: '2026-11-10',
    ordersCount: 2,
    totalSpent: '₹34,000',
    status: 'pending'
  },
  {
    id: 'CUST-004',
    name: 'Annamalai Logistics',
    company: 'Annamalai Agro Express',
    phone: '+91 98940 76543',
    email: 'annamalai.fleet@outlook.com',
    location: 'Trichy, TN',
    vehicleType: 'Combine Harvester 60HP',
    vehicleReg: 'TN 45 CK 9901',
    referredBy: 'Mech. Ramesh (MECH-102)',
    onboardedDate: '2026-09-18',
    ordersCount: 26,
    totalSpent: '₹6,90,400',
    status: 'active'
  },
  {
    id: 'CUST-005',
    name: 'Praveen Agro Works',
    company: 'Praveen Crop Services',
    phone: '+91 98842 33410',
    email: 'praveen.autowork@gmail.com',
    location: 'Chennai, TN',
    vehicleType: 'Mini Tractor Rotary Tiller',
    vehicleReg: 'TN 02 BB 3110',
    referredBy: 'Mech. Suresh (MECH-108)',
    onboardedDate: '2026-10-05',
    ordersCount: 5,
    totalSpent: '₹78,200',
    status: 'active'
  },
  {
    id: 'CUST-006',
    name: 'Sri Krishna Dairy Feeds',
    company: 'Krishna Dairy Farm',
    phone: '+91 96551 22987',
    email: 'support@krishnadairy.com',
    location: 'Erode, TN',
    vehicleType: 'Silage Chopper & Loader',
    vehicleReg: 'TN 33 AF 1245',
    referredBy: 'Direct Dealer Onboarding',
    onboardedDate: '2026-11-12',
    ordersCount: 1,
    totalSpent: '₹18,500',
    status: 'active'
  },
  {
    id: 'CUST-007',
    name: 'Velan Plantation Transport',
    company: 'Velan Infra Agro',
    phone: '+91 94862 88711',
    email: 'velan.quarry@yahoo.com',
    location: 'Namakkal, TN',
    vehicleType: 'Heavy Tipper Hauler',
    vehicleReg: 'TN 28 CZ 8809',
    referredBy: 'Mech. Kumar (MECH-110)',
    onboardedDate: '2026-08-15',
    ordersCount: 0,
    totalSpent: '₹0',
    status: 'inactive'
  }
]

export default function Customers() {
  const [customers, setCustomers] = useState(initialCustomers)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const containerRef = useRef(null)

  // New Customer Form State
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    phone: '',
    email: '',
    location: '',
    vehicleType: 'Tractor 4WD / Harvester',
    vehicleReg: '',
    referredBy: 'Direct Dealer Onboarding',
  })

  // Filtered List
  const filteredCustomers = customers.filter(c => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm) ||
      c.vehicleReg.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === 'all' || c.status === statusFilter
    const matchesSource =
      sourceFilter === 'all' ||
      (sourceFilter === 'mechanic' && c.referredBy.includes('Mech.')) ||
      (sourceFilter === 'direct' && c.referredBy.includes('Direct'))

    return matchesSearch && matchesStatus && matchesSource
  })

  // Page entrance animation
  useEffect(() => {
    if (!containerRef.current) return
    animateCards('.stat-box', { container: containerRef, stagger: 0.06 })
    animateCards('.table-wrap', { container: containerRef, delay: 0.18 })
    animateRows('.vels-table tbody tr', { container: containerRef, delay: 0.28, stagger: 0.04 })
  }, [])

  // Animate rows on filter or list changes
  useEffect(() => {
    if (!containerRef.current) return
    animateRows('.vels-table tbody tr', { container: containerRef, stagger: 0.035, y: 10 })
  }, [searchTerm, statusFilter, sourceFilter, customers.length])

  const handleAddCustomer = (e) => {
    e.preventDefault()
    if (!formData.name || !formData.phone) return

    playHaptic(e)
    const newEntry = {
      id: `CUST-00${customers.length + 1}`,
      ...formData,
      onboardedDate: new Date().toISOString().split('T')[0],
      ordersCount: 0,
      totalSpent: '₹0',
      status: 'active'
    }

    setCustomers([newEntry, ...customers])
    setShowAddModal(false)
    setFormData({
      name: '',
      company: '',
      phone: '',
      email: '',
      location: '',
      vehicleType: 'Tractor 4WD / Harvester',
      vehicleReg: '',
      referredBy: 'Direct Dealer Onboarding'
    })
  }

  const mechanicDrivenCount = customers.filter(c => c.referredBy.includes('Mech.')).length
  const mechanicDrivenPct = ((mechanicDrivenCount / customers.length) * 100).toFixed(1)
  const activeCount = customers.filter(c => c.status === 'active').length
  const pendingCount = customers.filter(c => c.status === 'pending').length

  return (
    <div ref={containerRef}>
      {/* Header */}
      <div className="head">
        <div>
          <div className="head__eyebrow">Customers / Fleet Directory</div>
          <h1 className="head__title">
            Onboarded <em>Farmers & Fleets</em> Directory
          </h1>
        </div>

        <div className="head__actions">
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={(e) => {
              playHaptic(e)
              alert('Customer directory exported to CSV!')
            }}
          >
            <Download size={14} /> Export CSV
          </button>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={(e) => {
              playHaptic(e)
              setShowAddModal(true)
            }}
          >
            <Plus size={16} /> Onboard Customer
          </button>
        </div>
      </div>

      {/* Stats Summary Grid */}
      <div className="bento-grid" style={{ marginBottom: 20 }}>
        <div className="stat-box bento-col-3">
          <div className="stat-box__label">
            <div className="stat-box__ico"><Users size={17} /></div>
            Total Onboarded
          </div>
          <div className="stat-box__value">
            <Counter value={customers.length} /> Accounts
          </div>
        </div>

        <div className="stat-box bento-col-3">
          <div className="stat-box__label">
            <div className="stat-box__ico" style={{ color: 'var(--ochre)', background: 'color-mix(in srgb, var(--ochre) 16%, transparent)' }}>
              <ShieldCheck size={17} />
            </div>
            Mechanic Driven
          </div>
          <div className="stat-box__value">
            <Counter value={mechanicDrivenCount} /> ({mechanicDrivenPct}%)
          </div>
        </div>

        <div className="stat-box bento-col-3">
          <div className="stat-box__label">
            <div className="stat-box__ico" style={{ color: 'var(--good)', background: 'color-mix(in srgb, var(--good) 16%, transparent)' }}>
              <CheckCircle size={17} />
            </div>
            Active Spares Buyers
          </div>
          <div className="stat-box__value">
            <Counter value={activeCount} /> Active
          </div>
        </div>

        <div className="stat-box bento-col-3">
          <div className="stat-box__label">
            <div className="stat-box__ico" style={{ color: 'var(--warn)', background: 'color-mix(in srgb, var(--warn) 16%, transparent)' }}>
              <Truck size={17} />
            </div>
            Pending KYC Verification
          </div>
          <div className="stat-box__value">
            <Counter value={pendingCount} /> Action Req.
          </div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="table-wrap">
        {/* Table Toolbar */}
        <div className="table-toolbar">
          <div className="table-search-input">
            <Search size={15} color="var(--muted)" />
            <input
              type="text"
              placeholder="Search by farmer name, vehicle reg, phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                height: 38,
                padding: '0 12px',
                borderRadius: 999,
                background: 'var(--surface-2)',
                border: '1px solid var(--line-2)',
                color: 'var(--text)',
                fontSize: 13,
                fontWeight: 600
              }}
            >
              <option value="all">All Verification Status</option>
              <option value="active">Active Accounts</option>
              <option value="pending">Pending KYC</option>
              <option value="inactive">Inactive</option>
            </select>

            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              style={{
                height: 38,
                padding: '0 12px',
                borderRadius: 999,
                background: 'var(--surface-2)',
                border: '1px solid var(--line-2)',
                color: 'var(--text)',
                fontSize: 13,
                fontWeight: 600
              }}
            >
              <option value="all">All Referral Sources</option>
              <option value="mechanic">Mechanic Referred</option>
              <option value="direct">Direct Dealer</option>
            </select>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="table-scroll">
          <table className="vels-table">
            <thead>
              <tr>
                <th>Customer / Farm Name</th>
                <th>Contact Coordinates</th>
                <th>Machinery & Registration</th>
                <th>Referred Partner</th>
                <th>Onboarded</th>
                <th>Orders / Spend</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '36px', color: 'var(--muted)' }}>
                    No matching customer records found.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust) => (
                  <tr key={cust.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          background: 'color-mix(in srgb, var(--primary) 14%, transparent)',
                          color: 'var(--primary)',
                          fontWeight: 800,
                          fontSize: 12.5,
                          display: 'grid',
                          placeItems: 'center',
                          flex: 'none'
                        }}>
                          {cust.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text)' }}>{cust.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--muted)' }}>{cust.company}</div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div style={{ fontSize: 13 }}>{cust.phone}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{cust.email}</div>
                    </td>

                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text)' }}>{cust.vehicleReg}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{cust.vehicleType}</div>
                    </td>

                    <td>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '3px 8px',
                        borderRadius: 6,
                        fontSize: 11.5,
                        fontWeight: 700,
                        background: cust.referredBy.includes('Mech.') ? 'color-mix(in srgb, var(--ochre) 18%, transparent)' : 'var(--well)',
                        color: cust.referredBy.includes('Mech.') ? 'var(--ochre)' : 'var(--muted)'
                      }}>
                        {cust.referredBy}
                      </span>
                    </td>

                    <td style={{ fontSize: 13, color: 'var(--muted)' }}>
                      {cust.onboardedDate}
                    </td>

                    <td>
                      <div style={{ fontWeight: 800, color: 'var(--text)' }}>{cust.totalSpent}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>{cust.ordersCount} orders</div>
                    </td>

                    <td>
                      <span className={`tag ${cust.status === 'active' ? 'tag--good' : cust.status === 'pending' ? 'tag--warn' : 'tag--bad'}`}>
                        {cust.status === 'active' ? 'Active Verified' : cust.status === 'pending' ? 'Pending KYC' : 'Inactive'}
                      </span>
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          playHaptic(e)
                          setSelectedCustomer(cust)
                        }}
                        title="View Full Profile"
                        style={{
                          background: 'var(--surface-2)',
                          border: '1px solid var(--line-2)',
                          padding: '6px 10px',
                          borderRadius: 8,
                          cursor: 'pointer',
                          color: 'var(--text)'
                        }}
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================
          MODAL: CUSTOMER PROFILE DETAILS
         ======================================================== */}
      {selectedCustomer && (
        <div className="modal-overlay" onClick={() => setSelectedCustomer(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 22px', borderBottom: '1px solid var(--line)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'color-mix(in srgb, var(--primary) 14%, transparent)', color: 'var(--primary)', fontWeight: 800, display: 'grid', placeItems: 'center' }}>
                  {selectedCustomer.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{selectedCustomer.name}</h3>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>{selectedCustomer.id} • {selectedCustomer.location}</span>
                </div>
              </div>
              <button onClick={() => setSelectedCustomer(null)} style={{ color: 'var(--muted)' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '22px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, marginBottom: 20 }}>
                <div style={{ background: 'var(--surface-2)', padding: 12, borderRadius: 'var(--r-tile)' }}>
                  <span style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700 }}>Farm / Organization</span>
                  <div style={{ fontWeight: 700, marginTop: 2 }}>{selectedCustomer.company}</div>
                </div>
                <div style={{ background: 'var(--surface-2)', padding: 12, borderRadius: 'var(--r-tile)' }}>
                  <span style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700 }}>Contact Phone</span>
                  <div style={{ fontWeight: 700, marginTop: 2 }}>{selectedCustomer.phone}</div>
                </div>
                <div style={{ background: 'var(--surface-2)', padding: 12, borderRadius: 'var(--r-tile)' }}>
                  <span style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700 }}>Vehicle / Machinery</span>
                  <div style={{ fontWeight: 700, marginTop: 2 }}>{selectedCustomer.vehicleReg} ({selectedCustomer.vehicleType})</div>
                </div>
                <div style={{ background: 'var(--surface-2)', padding: 12, borderRadius: 'var(--r-tile)' }}>
                  <span style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700 }}>Attributed Partner</span>
                  <div style={{ fontWeight: 700, marginTop: 2, color: 'var(--primary)' }}>{selectedCustomer.referredBy}</div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--well)', padding: 16, borderRadius: 'var(--r-tile)' }}>
                <div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700 }}>Total Cumulative Spend</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text)' }}>{selectedCustomer.totalSpent}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700 }}>Dispatched Spares Orders</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--primary)' }}>{selectedCustomer.ordersCount} completed</div>
                </div>
              </div>

              <div style={{ marginTop: 22, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  className="btn btn--outline btn--sm"
                  onClick={(e) => {
                    playHaptic(e)
                    setSelectedCustomer(null)
                  }}
                >
                  Dismiss
                </button>
                <button
                  className="btn btn--primary btn--sm"
                  onClick={(e) => {
                    playHaptic(e)
                    alert('Connecting to farmer ' + selectedCustomer.phone)
                  }}
                >
                  Contact Farmer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: ONBOARD NEW CUSTOMER
         ======================================================== */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 22px', borderBottom: '1px solid var(--line)' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>Onboard New Farmer Customer</h3>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>Enter machinery fleet details & associate mechanic code</span>
              </div>
              <button onClick={() => setShowAddModal(false)} style={{ color: 'var(--muted)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddCustomer} style={{ padding: '22px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
                <div className="field">
                  <label>Farmer / Customer Name *</label>
                  <input
                    required
                    placeholder="e.g. Senthil Kumar"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="field">
                  <label>Farm / Hauler Company</label>
                  <input
                    placeholder="e.g. SK Agro Farms"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  />
                </div>

                <div className="field">
                  <label>Phone Number *</label>
                  <input
                    required
                    placeholder="+91 98400 12345"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>

                <div className="field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    placeholder="customer@domain.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div className="field">
                  <label>Machinery Registration No. *</label>
                  <input
                    required
                    placeholder="TN 38 AA 1234"
                    value={formData.vehicleReg}
                    onChange={(e) => setFormData({ ...formData, vehicleReg: e.target.value })}
                  />
                </div>

                <div className="field">
                  <label>Agro Machinery Classification</label>
                  <select
                    value={formData.vehicleType}
                    onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
                  >
                    <option value="Tractor 4WD / Harvester">Tractor 4WD / Harvester</option>
                    <option value="Combine Harvester 60HP">Combine Harvester 60HP</option>
                    <option value="Power Tiller & Sprayer">Power Tiller & Sprayer</option>
                    <option value="Heavy Tractor Trailer">Heavy Tractor Trailer</option>
                  </select>
                </div>

                <div className="field" style={{ gridColumn: 'span 2' }}>
                  <label>Attributed Mechanic Referral</label>
                  <select
                    value={formData.referredBy}
                    onChange={(e) => setFormData({ ...formData, referredBy: e.target.value })}
                  >
                    <option value="Direct Dealer Onboarding">Direct Dealer Onboarding (No Code)</option>
                    <option value="Mech. Ramesh (MECH-102)">Mech. Ramesh (MECH-102)</option>
                    <option value="Mech. Senthil (MECH-105)">Mech. Senthil (MECH-105)</option>
                    <option value="Mech. Suresh (MECH-108)">Mech. Suresh (MECH-108)</option>
                    <option value="Mech. Kumar (MECH-110)">Mech. Kumar (MECH-110)</option>
                  </select>
                </div>
              </div>

              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={(e) => {
                    playHaptic(e)
                    setShowAddModal(false)
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn--primary btn--sm">
                  Register & Onboard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
