import { useState, useEffect, useRef } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts'
import {
  Download,
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Award
} from 'lucide-react'
import {
  animateCards,
  playHaptic,
  Counter
} from '../motion'

// Monthly Turnover vs Targets (Vels Colors)
const monthlyPerformanceData = [
  { month: 'Jun', revenue: 420000, target: 380000, orders: 48, mechanicPayout: 21000 },
  { month: 'Jul', revenue: 490000, target: 450000, orders: 54, mechanicPayout: 24500 },
  { month: 'Aug', revenue: 580000, target: 500000, orders: 62, mechanicPayout: 29000 },
  { month: 'Sep', revenue: 640000, target: 600000, orders: 71, mechanicPayout: 32000 },
  { month: 'Oct', revenue: 730000, target: 680000, orders: 84, mechanicPayout: 36500 },
  { month: 'Nov (MTD)', revenue: 842950, target: 750000, orders: 98, mechanicPayout: 42140 },
]

// Product Categories in Vels Agro
const categoryDistribution = [
  { name: 'Tractor Spares & Hydraulics', value: 36, color: '#a8481c' },
  { name: 'Harvester Blades & Belts', value: 26, color: '#c88a12' },
  { name: 'Oils & Hydraulic Fluids', value: 20, color: '#1d8a7b' },
  { name: 'Sprayer Nozzles & Pumps', value: 12, color: '#6d9a2c' },
  { name: 'Electrical & Dynamos', value: 6, color: '#3a72c8' },
]

// Ticket Sizes
const orderSizeData = [
  { range: '< ₹5,000', count: 28, share: 20 },
  { range: '₹5,000 - ₹15,000', count: 52, share: 37 },
  { range: '₹15,000 - ₹30,000', count: 41, share: 29 },
  { range: '> ₹30,000', count: 19, share: 14 },
]

// Custom Tooltip for Reports Charts
function CustomReportTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--line-2)',
        borderRadius: 14,
        padding: '12px 16px',
        boxShadow: 'var(--shadow-pop)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        minWidth: 190,
      }}>
        <div style={{
          fontSize: 11.5,
          fontWeight: 800,
          color: 'var(--muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          marginBottom: 8,
          borderBottom: '1px solid var(--line)',
          paddingBottom: 6
        }}>
          {label} 2026
        </div>
        <div style={{ display: 'grid', gap: 6 }}>
          {payload.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, fontSize: 13 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: item.color || item.fill }} />
                <span style={{ color: 'var(--muted)', fontWeight: 600 }}>{item.name}</span>
              </div>
              <b style={{ color: 'var(--text)', fontWeight: 800 }}>
                {typeof item.value === 'number' && item.value > 1000 ? `₹${item.value.toLocaleString('en-IN')}` : item.value}
              </b>
            </div>
          ))}
        </div>
      </div>
    )
  }
  return null
}

export default function Reports() {
  const [activeTab, setActiveTab] = useState('months') // 'months' | 'orders' | 'comparison'
  const containerRef = useRef(null)

  // Staggered Cards Entrance whenever active tab changes
  useEffect(() => {
    if (!containerRef.current) return
    animateCards('.stat-box, .bento-card', {
      container: containerRef,
      stagger: 0.07,
      y: 26,
      duration: 0.75
    })
  }, [activeTab])

  const handleTabChange = (e, tab) => {
    playHaptic(e)
    setActiveTab(tab)
  }

  return (
    <div ref={containerRef}>
      {/* Header */}
      <div className="head">
        <div>
          <div className="head__eyebrow">Intelligence / Financial Performance</div>
          <h1 className="head__title">
            Vels <em>Agro Analytics</em> & Operations Report
          </h1>
        </div>

        <div className="head__actions">
          <div style={{
            display: 'flex',
            background: 'var(--surface)',
            border: '1px solid var(--line)',
            boxShadow: 'var(--shadow)',
            borderRadius: 999,
            padding: 4,
            gap: 4
          }}>
            <button
              type="button"
              className={`tab ${activeTab === 'months' ? 'active' : ''}`}
              onClick={(e) => handleTabChange(e, 'months')}
            >
              Month-Wise Trends
            </button>
            <button
              type="button"
              className={`tab ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={(e) => handleTabChange(e, 'orders')}
            >
              Order-Wise Analytics
            </button>
            <button
              type="button"
              className={`tab ${activeTab === 'comparison' ? 'active' : ''}`}
              onClick={(e) => handleTabChange(e, 'comparison')}
            >
              MoM (Oct vs Nov)
            </button>
          </div>

          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={(e) => {
              playHaptic(e)
              alert('Vels Agro comprehensive report downloaded as PDF!')
            }}
          >
            <Download size={14} /> Download PDF
          </button>
        </div>
      </div>

      {/* ========================================================
          TAB 1: MONTH-WISE PERFORMANCE
         ======================================================== */}
      {activeTab === 'months' && (
        <div>
          {/* Quick Metrics */}
          <div className="bento-grid" style={{ marginBottom: 20 }}>
            <div className="stat-box bento-col-4">
              <div className="stat-box__label">
                <div className="stat-box__ico"><DollarSign size={17} /></div>
                Current Month Turnover
              </div>
              <div className="stat-box__value">
                <Counter value={842950} formatter={(v) => `₹${Math.round(v).toLocaleString('en-IN')}`} />
              </div>
              <div style={{ fontSize: 12, color: 'var(--good)', fontWeight: 700 }}>
                +15.4% vs Oct Target
              </div>
            </div>

            <div className="stat-box bento-col-4">
              <div className="stat-box__label">
                <div className="stat-box__ico" style={{ color: 'var(--teal)', background: 'color-mix(in srgb, var(--teal) 16%, transparent)' }}>
                  <ShoppingCart size={17} />
                </div>
                Total Spare Dispatches
              </div>
              <div className="stat-box__value">
                <Counter value={98} /> Orders
              </div>
              <div style={{ fontSize: 12, color: 'var(--good)', fontWeight: 700 }}>
                +14 more than last month
              </div>
            </div>

            <div className="stat-box bento-col-4">
              <div className="stat-box__label">
                <div className="stat-box__ico" style={{ color: 'var(--ochre)', background: 'color-mix(in srgb, var(--ochre) 16%, transparent)' }}>
                  <Award size={17} />
                </div>
                Mechanic Commission Pool
              </div>
              <div className="stat-box__value">
                <Counter value={42140} formatter={(v) => `₹${Math.round(v).toLocaleString('en-IN')}`} />
              </div>
              <div style={{ fontSize: 12, color: 'var(--ochre)', fontWeight: 700 }}>
                42 mechanics rewarded
              </div>
            </div>
          </div>

          {/* Big Monthly Bar Chart */}
          <div className="bento-card" style={{ padding: 24, marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 800, margin: 0, color: 'var(--text)' }}>
                  Monthly Gross Revenue vs Sales Target (Jun - Nov 2026)
                </h3>
                <span style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2, display: 'block' }}>
                  Figures shown in INR (₹) • 100% verified ledger
                </span>
              </div>
              <span className="tag tag--good">112% Target SLA Met</span>
            </div>

            <div style={{ height: 320, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyPerformanceData} barCategoryGap="28%" barGap={8} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="repRevGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity={1} />
                      <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.7} />
                    </linearGradient>
                    <linearGradient id="repTgtGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--line-2)" stopOpacity={1} />
                      <stop offset="100%" stopColor="var(--line)" stopOpacity={0.5} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--line)" />
                  <XAxis dataKey="month" tickLine={false} axisLine={{ stroke: 'var(--line)' }} tick={{ fill: 'var(--muted)', fontSize: 12, fontWeight: 700 }} />
                  <YAxis tickLine={false} axisLine={{ stroke: 'var(--line)' }} tickFormatter={(v) => `₹${v / 1000}k`} tick={{ fill: 'var(--muted)', fontSize: 12, fontWeight: 700 }} />
                  <Tooltip
                    cursor={{ fill: 'var(--well)', radius: 8 }}
                    content={<CustomReportTooltip />}
                  />
                  <Legend wrapperStyle={{ paddingTop: 10 }} />
                  <Bar dataKey="revenue" name="Actual Revenue (₹)" fill="url(#repRevGrad)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="target" name="Territory Target (₹)" fill="url(#repTgtGrad)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Secondary Grid: Area chart & Donut */}
          <div className="bento-grid">
            <div className="bento-card bento-col-6">
              <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 14, color: 'var(--text)' }}>
                Monthly Order Trajectory
              </h3>
              <div style={{ height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyPerformanceData}>
                    <defs>
                      <linearGradient id="orderGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--teal)" stopOpacity={0.35}/>
                        <stop offset="95%" stopColor="var(--teal)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--line)" />
                    <XAxis dataKey="month" tickLine={false} axisLine={{ stroke: 'var(--line)' }} tick={{ fill: 'var(--muted)', fontSize: 12, fontWeight: 700 }} />
                    <YAxis tickLine={false} axisLine={{ stroke: 'var(--line)' }} tick={{ fill: 'var(--muted)', fontSize: 12, fontWeight: 700 }} />
                    <Tooltip content={<CustomReportTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="orders"
                      name="Orders"
                      stroke="var(--teal)"
                      fillOpacity={1}
                      fill="url(#orderGrad)"
                      strokeWidth={2.8}
                      activeDot={{ r: 6, fill: 'var(--teal)', stroke: 'var(--surface)', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bento-card bento-col-6">
              <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 14, color: 'var(--text)' }}>
                Spare Parts Category Distribution
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', height: 260 }}>
                <div style={{ width: '55%', height: '100%', position: 'relative' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={88}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {categoryDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} stroke="var(--surface)" strokeWidth={2} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value}%`, 'Volume Share']} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    textAlign: 'center',
                    pointerEvents: 'none'
                  }}>
                    <b style={{ fontSize: 20, color: 'var(--text)', fontWeight: 800, display: 'block' }}>5</b>
                    <small style={{ fontSize: 10, color: 'var(--muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Types</small>
                  </div>
                </div>

                <div style={{ width: '45%', display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12 }}>
                  {categoryDistribution.map((cat, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 3, background: cat.color, flex: 'none' }} />
                      <span style={{ color: 'var(--text)', flex: 1, fontWeight: 600, fontSize: 12 }}>{cat.name}</span>
                      <span style={{ fontWeight: 800, color: 'var(--primary)' }}>{cat.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 2: ORDER-WISE ANALYTICS
         ======================================================== */}
      {activeTab === 'orders' && (
        <div className="bento-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 4, color: 'var(--text)' }}>
            Order Ticket Size Distribution
          </h3>
          <span style={{ fontSize: 13, color: 'var(--muted)', display: 'block', marginBottom: 24 }}>
            Average Agro Machinery spare parts ticket size: <strong>₹8,600</strong>
          </span>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {orderSizeData.map((tier, idx) => (
              <div key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
                  <span style={{ fontWeight: 700, color: 'var(--text)' }}>{tier.range}</span>
                  <span style={{ color: 'var(--muted)', fontWeight: 600 }}>{tier.count} orders ({tier.share}%)</span>
                </div>
                <div style={{ height: 12, background: 'var(--surface-2)', border: '1px solid var(--line)', borderRadius: 999, overflow: 'hidden' }}>
                  <div style={{
                    width: `${tier.share}%`,
                    height: '100%',
                    background: idx === 1 ? 'var(--primary)' : idx === 2 ? 'var(--teal)' : idx === 3 ? 'var(--ochre)' : 'var(--sage)',
                    borderRadius: 999,
                    transition: 'width 1s ease'
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 3: MONTHLY COMPARISONS (OCT VS NOV)
         ======================================================== */}
      {activeTab === 'comparison' && (
        <div className="bento-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 4, color: 'var(--text)' }}>
            Month-over-Month Comparison: October vs November 2026
          </h3>
          <span style={{ fontSize: 13, color: 'var(--muted)', display: 'block', marginBottom: 24 }}>
            Direct comparison of verified territory KPIs
          </span>

          <div className="bento-grid">
            <div className="stat-box bento-col-4">
              <span style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--muted)', fontWeight: 800 }}>Spares Revenue</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 4 }}>
                <span style={{ fontSize: 28, fontWeight: 800, color: 'var(--text)' }}>₹8.42L</span>
                <span style={{ fontSize: 13, color: 'var(--muted)' }}>vs ₹7.30L (Oct)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--good)', fontSize: 12.5, fontWeight: 700, marginTop: 4 }}>
                <TrendingUp size={15} /> +₹1,12,950 (+15.4%)
              </div>
            </div>

            <div className="stat-box bento-col-4">
              <span style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--muted)', fontWeight: 800 }}>Orders Dispatched</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 4 }}>
                <span style={{ fontSize: 28, fontWeight: 800, color: 'var(--text)' }}>
                  <Counter value={98} /> Orders
                </span>
                <span style={{ fontSize: 13, color: 'var(--muted)' }}>vs 84 (Oct)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--good)', fontSize: 12.5, fontWeight: 700, marginTop: 4 }}>
                <TrendingUp size={15} /> +14 Units (+16.6%)
              </div>
            </div>

            <div className="stat-box bento-col-4">
              <span style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--muted)', fontWeight: 800 }}>New Farm Fleets</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 4 }}>
                <span style={{ fontSize: 28, fontWeight: 800, color: 'var(--text)' }}>
                  <Counter value={19} /> Fleets
                </span>
                <span style={{ fontSize: 13, color: 'var(--muted)' }}>vs 13 (Oct)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--good)', fontSize: 12.5, fontWeight: 700, marginTop: 4 }}>
                <TrendingUp size={15} /> +6 New Fleets (+46.1%)
              </div>
            </div>
          </div>

          {/* MoM Performance Comparison Table */}
          <div className="table-wrap" style={{ marginTop: 24 }}>
            <table className="vels-table">
              <thead>
                <tr>
                  <th>Performance Parameter</th>
                  <th>October 2026</th>
                  <th>November 2026 (MTD)</th>
                  <th>Variance (Delta)</th>
                  <th>Operational Status</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { param: 'Gross Agro Spares Revenue', oct: '₹7,30,000', nov: '₹8,42,950', delta: '+₹1,12,950 (+15.4%)', status: 'Ahead of Target', tag: 'tag--good' },
                  { param: 'Total Spare Orders Dispatched', oct: '84 Orders', nov: '98 Orders', delta: '+14 Orders (+16.7%)', status: 'Surpassed Quota', tag: 'tag--good' },
                  { param: 'Mechanic Referral Commission Disbursed', oct: '₹36,500', nov: '₹42,140', delta: '+₹5,640 (+15.4%)', status: 'Auto-Settled', tag: 'tag--info' },
                  { param: 'Active Customer Fleets Added', oct: '13 Fleets', nov: '19 Fleets', delta: '+6 Fleets (+46.1%)', status: 'Rapid Growth', tag: 'tag--good' },
                  { param: 'Average Order Fulfillment Lead Time', oct: '18.4 Hours', nov: '14.2 Hours', delta: '-4.2 Hours (-22.8%)', status: 'Faster Turnaround', tag: 'tag--good' }
                ].map((row, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 700, color: 'var(--text)' }}>{row.param}</td>
                    <td style={{ color: 'var(--muted)', fontWeight: 600 }}>{row.oct}</td>
                    <td style={{ fontWeight: 800, color: 'var(--text)' }}>{row.nov}</td>
                    <td style={{ fontWeight: 700, color: 'var(--good)' }}>{row.delta}</td>
                    <td><span className={`tag ${row.tag}`}>{row.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
