import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  TrendingUp,
  Users,
  ShoppingCart,
  Gift,
  Plus,
  Package,
  Wrench,
  Store,
  Sparkles,
  Truck,
  ShieldCheck,
  AlertCircle
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import {
  animateCards,
  animateRows,
  Counter,
  animateSplitTitle,
  bindMagnetic,
  initLiftAnimations,
  gsap
} from '../motion'

// Monthly Movement Chart Data (Stock in, Stock out, Value in k)
const monthlyInventoryData = [
  { month: 'Jun', stockIn: 120, stockOut: 98, turnover: 420 },
  { month: 'Jul', stockIn: 145, stockOut: 110, turnover: 490 },
  { month: 'Aug', stockIn: 160, stockOut: 135, turnover: 580 },
  { month: 'Sep', stockIn: 175, stockOut: 152, turnover: 640 },
  { month: 'Oct', stockIn: 195, stockOut: 178, turnover: 730 },
  { month: 'Nov', stockIn: 215, stockOut: 198, turnover: 843 },
]

// Custom Recharts Tooltip for Inventory & Spares Statistics
function CustomBarTooltip({ active, payload, label }) {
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
          {label} 2026 • Performance
        </div>
        <div style={{ display: 'grid', gap: 6 }}>
          {payload.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, fontSize: 13 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: item.color || item.fill }} />
                <span style={{ color: 'var(--muted)', fontWeight: 600 }}>{item.name}</span>
              </div>
              <b style={{ color: 'var(--text)', fontWeight: 800 }}>
                {item.dataKey === 'turnover' ? `₹${item.value}k` : `${item.value} units`}
              </b>
            </div>
          ))}
        </div>
      </div>
    )
  }
  return null
}

export default function Dashboard() {
  const [roleMode, setRoleMode] = useState('dealer') // 'dealer' | 'mechanic'
  const [currentTime, setCurrentTime] = useState('')
  const [activeSeries, setActiveSeries] = useState({ in: true, out: true, value: true })
  const navigate = useNavigate()
  const welcomeTitleRef = useRef(null)

  useEffect(() => {
    // Live Clock matching Vels Admin Panel
    const updateTime = () => {
      const now = new Date()
      const formatted = now.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      })
      setCurrentTime(formatted)
    }
    updateTime()
    const timer = setInterval(updateTime, 1000)

    // Split title word slide animation on the welcome title
    if (welcomeTitleRef.current) {
      animateSplitTitle(welcomeTitleRef.current, 0.08)
    }

    // Run GSAP Stagger Animations
    animateCards('.kpi, .db-inv, .db-sales, .db-low .card')
    animateRows('.rows .row')

    // Animated SVG sparkline curves inside .kpi__art
    const sparkPaths = document.querySelectorAll('.kpi__art .spark path')
    sparkPaths.forEach((path, idx) => {
      const len = path.getTotalLength ? path.getTotalLength() : 200
      gsap.fromTo(
        path,
        { strokeDasharray: len, strokeDashoffset: len },
        {
          strokeDashoffset: 0,
          duration: 1.3,
          delay: 0.35 + idx * 0.12,
          ease: 'power2.inOut',
          clearProps: 'strokeDasharray,strokeDashoffset'
        }
      )
    })

    // Bind Magnetic CTA physics & Card Lift Animations
    const unbindMagnetic = bindMagnetic('.magnetic')
    const unbindLift = initLiftAnimations('[data-lift]')

    return () => {
      clearInterval(timer)
      unbindMagnetic()
      unbindLift()
    }
  }, [])

  return (
    <div className="db-page">
      {/* ========================================================
          1. TOP ROW: WELCOME + 3 KPI CARDS (.db-top)
         ======================================================== */}
      <div className="db-top">
        {/* Welcome Section (.db-hello) */}
        <section className="db-hello bento-card" data-lift aria-label="Welcome banner">
          <p className="db-hello__clock">
            <i aria-hidden="true" />
            <span>{currentTime || 'Wed, 14 Nov • 11:05 AM'}</span>
          </p>

          <h1 className="db-hello__title" ref={welcomeTitleRef}>
            Welcome back, <em>Vels Partner</em>!
          </h1>

          <p className="db-hello__sub">
            Here is your live operations snapshot across <b>authorized dealerships</b> and certified mechanic networks.
          </p>

          {/* Role Perspective Switcher */}
          <div style={{ display: 'flex', gap: 6, margin: '4px 0 2px' }}>
            <button
              type="button"
              onClick={() => setRoleMode('dealer')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 12px',
                fontSize: 12,
                fontWeight: 700,
                borderRadius: 999,
                background: roleMode === 'dealer' ? 'var(--primary)' : 'var(--surface-2)',
                color: roleMode === 'dealer' ? 'var(--on-primary)' : 'var(--muted)',
                border: '1px solid var(--line)',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <Store size={13} /> Dealer Hub
            </button>
            <button
              type="button"
              onClick={() => setRoleMode('mechanic')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 12px',
                fontSize: 12,
                fontWeight: 700,
                borderRadius: 999,
                background: roleMode === 'mechanic' ? 'var(--primary)' : 'var(--surface-2)',
                color: roleMode === 'mechanic' ? 'var(--on-primary)' : 'var(--muted)',
                border: '1px solid var(--line)',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <Wrench size={13} /> Mechanic Network
            </button>
          </div>

          <div className="db-hello__acts">
            <Link to="/orders" className="btn btn--primary btn--sm magnetic" style={{ gap: 6 }}>
              <Plus size={15} /> New Order
            </Link>
            <Link to="/customers" className="btn btn--outline btn--sm magnetic" style={{ gap: 6 }}>
              <Users size={15} /> Onboard Farmer
            </Link>
          </div>
        </section>

        {/* KPI 1: Active Machinery Fleets */}
        <Link to="/customers" className="kpi" data-lift aria-label="Customer Fleets KPI">
          <div className="kpi__head">
            <span className="kpi__label">Total Farm Fleets</span>
            <div className="kpi__ico" style={{ '--c': 'var(--teal)' }}>
              <Users size={19} />
            </div>
          </div>
          <div className="kpi__value">
            <Counter value={318} duration={1.2} />
            <span className="badge badge--good" style={{ background: 'color-mix(in srgb, var(--good) 16%, transparent)', color: 'var(--good)' }}>
              +12 this week
            </span>
          </div>
          <div className="kpi__note">
            <span>94% active KYC verified</span>
          </div>
          <span className="kpi__art" aria-hidden="true">
            <svg className="spark" viewBox="0 0 100 32" width="100" height="32" aria-hidden="true">
              <path
                className="chart__line chart__line--teal"
                d="M 2 26 C 18 24 28 28 42 20 C 56 12 66 16 78 10 C 88 5 94 6 98 4"
              />
            </svg>
          </span>
        </Link>

        {/* KPI 2: Gross Turnover Realized */}
        <Link to="/reports" className="kpi" data-lift aria-label="Turnover Realized KPI">
          <div className="kpi__head">
            <span className="kpi__label">Gross Turnover (MTD)</span>
            <div className="kpi__ico" style={{ '--c': 'var(--pine)' }}>
              <TrendingUp size={19} />
            </div>
          </div>
          <div className="kpi__value">
            <b>
              {roleMode === 'dealer' ? (
                <Counter value={842950} formatter={(v) => `₹${Number(Math.round(v)).toLocaleString('en-IN')}`} />
              ) : (
                <Counter value={124680} formatter={(v) => `₹${Number(Math.round(v)).toLocaleString('en-IN')}`} />
              )}
            </b>
            <span className="delta delta--good">
              <TrendingUp size={14} /> +24.8%
            </span>
          </div>
          <div className="kpi__note">
            <span>vs preceding 30-day billing cycle</span>
          </div>
          <span className="kpi__art" aria-hidden="true">
            <svg className="spark" viewBox="0 0 100 32" width="100" height="32" aria-hidden="true">
              <path
                className="chart__line chart__line--pine"
                d="M 2 28 C 16 26 28 22 46 16 C 62 10 74 14 86 6 C 92 3 95 4 98 2"
              />
            </svg>
          </span>
        </Link>

        {/* KPI 3: Mechanic Commission Pool */}
        <Link to="/referrals" className="kpi" data-lift aria-label="Commission Pool KPI">
          <div className="kpi__head">
            <span className="kpi__label">Mechanic Rewards Pool</span>
            <div className="kpi__ico" style={{ '--c': 'var(--ochre)' }}>
              <Gift size={19} />
            </div>
          </div>
          <div className="kpi__value">
            <b>
              <Counter value={42140} formatter={(v) => `₹${Number(Math.round(v)).toLocaleString('en-IN')}`} />
            </b>
            <span className="badge badge--warn" style={{ background: 'color-mix(in srgb, var(--ochre) 18%, transparent)', color: 'var(--warn)' }}>
              42 Partners
            </span>
          </div>
          <div className="kpi__note">
            <span>5.0% flat tier auto-reconciled</span>
          </div>
          <span className="kpi__art" aria-hidden="true">
            <svg className="spark" viewBox="0 0 100 32" width="100" height="32" aria-hidden="true">
              <path
                className="chart__line chart__line--ochre"
                d="M 2 25 C 18 28 32 14 50 18 C 68 22 80 10 90 12 C 94 13 96 10 98 6"
              />
            </svg>
          </span>
        </Link>
      </div>

      {/* ========================================================
          2. MIDDLE ROW: INVENTORY CHART + SALES GAUGE (.db-mid)
         ======================================================== */}
      <div className="db-mid">
        {/* Left Card: Inventory & Spares Statistics (.db-inv) */}
        <section className="card db-inv bento-card" data-lift aria-labelledby="inv-heading">
          <header className="card__head">
            <h2 className="card__title" id="inv-heading">
              Spares Inventory &amp; Fulfillment Statistics
            </h2>

            <div className="card__tools">
              <div className="legend db-legend">
                <button
                  type="button"
                  onClick={() => setActiveSeries(prev => ({ ...prev, in: !prev.in }))}
                  style={{ opacity: activeSeries.in ? 1 : 0.4 }}
                >
                  <i className="tone--teal" /> Stock In
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSeries(prev => ({ ...prev, out: !prev.out }))}
                  style={{ opacity: activeSeries.out ? 1 : 0.4 }}
                >
                  <i className="tone--pine" /> Dispatched
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSeries(prev => ({ ...prev, value: !prev.value }))}
                  style={{ opacity: activeSeries.value ? 1 : 0.4 }}
                >
                  <i className="tone--sky" /> Turnover (₹k)
                </button>
              </div>

              <span className="tag tag--plain" style={{ marginLeft: 8 }}>
                Fiscal H2 2026
              </span>
            </div>
          </header>

          <div style={{ height: 275, width: '100%', marginTop: 8 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyInventoryData}
                barCategoryGap="26%"
                barGap={6}
                margin={{ top: 12, right: 12, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="barTeal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--teal)" stopOpacity={1} />
                    <stop offset="100%" stopColor="var(--teal)" stopOpacity={0.7} />
                  </linearGradient>
                  <linearGradient id="barPine" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={1} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.7} />
                  </linearGradient>
                  <linearGradient id="barSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--sky)" stopOpacity={1} />
                    <stop offset="100%" stopColor="var(--sky)" stopOpacity={0.7} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--line)" />
                <XAxis dataKey="month" tickLine={false} axisLine={{ stroke: 'var(--line)' }} tick={{ fill: 'var(--muted)', fontSize: 12, fontWeight: 700 }} />
                <YAxis tickLine={false} axisLine={{ stroke: 'var(--line)' }} tick={{ fill: 'var(--muted)', fontSize: 12, fontWeight: 700 }} />
                <Tooltip
                  cursor={{ fill: 'var(--well)', radius: 8 }}
                  content={<CustomBarTooltip />}
                />
                {activeSeries.in && <Bar dataKey="stockIn" name="Stock In" fill="url(#barTeal)" radius={[6, 6, 0, 0]} />}
                {activeSeries.out && <Bar dataKey="stockOut" name="Dispatched" fill="url(#barPine)" radius={[6, 6, 0, 0]} />}
                {activeSeries.value && <Bar dataKey="turnover" name="Turnover" fill="url(#barSky)" radius={[6, 6, 0, 0]} />}
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="db-inv__foot">
            Net spare parts dispatch velocity is <b>up by +15.4%</b> across all 6 Tamil Nadu agro corridors.
          </p>
        </section>

        {/* Right Card: Sales Overview & Radial Gauge (.db-sales) */}
        <section className="card db-sales bento-card" data-lift aria-labelledby="sales-heading">
          <header className="card__head">
            <h2 className="card__title" id="sales-heading">
              Sales Target &amp; Realization
            </h2>
            <Link to="/reports" className="tag tag--good">
              On Track
            </Link>
          </header>

          {/* Semi-circular Fan / Target Gauge */}
          <div className="fan-gauge-wrap">
            <svg className="fan-gauge-svg" viewBox="0 0 220 120" style={{ width: 220, height: 120 }}>
              <defs>
                <linearGradient id="velsSalesGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="var(--ochre)" />
                  <stop offset="50%" stopColor="var(--primary)" />
                  <stop offset="100%" stopColor="var(--teal)" />
                </linearGradient>
                <filter id="gaugeGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="var(--primary)" floodOpacity="0.25" />
                </filter>
              </defs>
              {/* Background Arc */}
              <path
                d="M 25 105 A 85 85 0 0 1 195 105"
                fill="none"
                stroke="var(--surface-2)"
                strokeWidth="18"
                strokeLinecap="round"
              />
              {/* Active Progress Arc (84.3%) */}
              <path
                d="M 25 105 A 85 85 0 0 1 195 105"
                fill="none"
                stroke="url(#velsSalesGradient)"
                strokeWidth="18"
                strokeLinecap="round"
                strokeDasharray="267"
                strokeDashoffset="42"
                filter="url(#gaugeGlow)"
                style={{ transition: 'stroke-dashoffset 1.4s ease-out' }}
              />
            </svg>

            <div className="fan-gauge-center" style={{ top: 58 }}>
              <b style={{ fontSize: 32, letterSpacing: '-0.03em' }}>84.3%</b>
              <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 2 }}>
                Monthly Quota
              </span>
              <span className="tag tag--good" style={{ marginTop: 4, fontSize: 11, padding: '2px 8px' }}>
                ₹8.43L / ₹10L Goal
              </span>
            </div>
          </div>

          <dl className="db-sales__figs">
            <div>
              <dt>Number of Sales</dt>
              <dd>
                <b className="num">
                  <Counter value={168} />
                </b>
              </dd>
            </div>
            <div>
              <dt>Total Revenue</dt>
              <dd>
                <b className="num">
                  <Counter value={842950} formatter={(v) => `₹${Number(Math.round(v)).toLocaleString('en-IN')}`} />
                </b>
              </dd>
            </div>
          </dl>

          <div className="db-sales__goal">
            <Sparkles size={16} color="var(--primary)" style={{ flex: 'none' }} />
            <span><b>84.3%</b> of ₹10,00,000 monthly sales quota achieved.</span>
          </div>
        </section>
      </div>

      {/* ========================================================
          3. BOTTOM ROW: 3 CARDS IN 3 COLUMNS (.db-low)
         ======================================================== */}
      <div className="db-low">
        {/* Card 1: Recent Activities (.card) */}
        <section className="card bento-card" data-lift aria-labelledby="act-heading">
          <header className="card__head">
            <h2 className="card__title" id="act-heading">
              Recent Activities
            </h2>
            <Link to="/orders" style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 700 }}>
              View All
            </Link>
          </header>

          <div className="rows">
            {[
              {
                title: 'Order ORD-98214 Dispatched',
                sub: 'Front Brake Disc (x4) to Raja Transports',
                time: '12m ago',
                icon: Truck,
                tone: 'var(--teal)'
              },
              {
                title: 'Farmer Customer Onboarded',
                sub: 'Selvam Agro Farms • Salem Corridor',
                time: '45m ago',
                icon: Users,
                tone: 'var(--primary)'
              },
              {
                title: 'Mechanic Reward Credited',
                sub: '₹710 paid to Mech. Ramesh via UPI',
                time: '2h ago',
                icon: Gift,
                tone: 'var(--ochre)'
              },
              {
                title: 'New Bulk Order Placed',
                sub: 'Annamalai Logistics • 50L Engine Oil',
                time: '4h ago',
                icon: ShoppingCart,
                tone: 'var(--sky)'
              }
            ].map((act, idx) => (
              <div key={idx} className="row">
                <div className="row__ico" style={{ background: `color-mix(in srgb, ${act.tone} 14%, transparent)`, color: act.tone }}>
                  <act.icon size={18} />
                </div>
                <div className="row__txt">
                  <b>{act.title}</b>
                  <small>{act.sub}</small>
                </div>
                <div className="row__end">
                  <small>{act.time}</small>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Card 2: Operations Alerts & Actions (.card) */}
        <section className="card bento-card" data-lift aria-labelledby="alerts-heading">
          <header className="card__head">
            <h2 className="card__title" id="alerts-heading">
              Alerts &amp; Action Required
            </h2>
            <span className="tag tag--warn">3 Pending</span>
          </header>

          <div className="rows">
            {[
              {
                title: 'Pending KYC Verification',
                sub: 'Murugan Transport • Needs RC document review',
                tag: 'Review',
                link: '/customers',
                icon: ShieldCheck,
                tone: 'var(--warn)'
              },
              {
                title: '9 Orders Awaiting Packing',
                sub: 'SIDCO Warehouse Depot • Stage 1 Dispatch',
                tag: 'Pack',
                link: '/orders',
                icon: Package,
                tone: 'var(--primary)'
              },
              {
                title: 'Low Stock: Harvester Belts',
                sub: 'Stock count: 4 units left in inventory',
                tag: 'Reorder',
                link: '/orders',
                icon: AlertCircle,
                tone: 'var(--bad)'
              }
            ].map((al, idx) => (
              <div key={idx} className="row" onClick={() => navigate(al.link)}>
                <div className="row__ico" style={{ background: `color-mix(in srgb, ${al.tone} 16%, transparent)`, color: al.tone }}>
                  <al.icon size={18} />
                </div>
                <div className="row__txt">
                  <b>{al.title}</b>
                  <small>{al.sub}</small>
                </div>
                <div className="row__end">
                  <span className="tag tag--plain" style={{ cursor: 'pointer' }}>
                    {al.tag}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Card 3: Top Selling Agro Spares (.card) */}
        <section className="card bento-card" data-lift aria-labelledby="top-heading">
          <header className="card__head">
            <div>
              <h2 className="card__title" id="top-heading">Top Moving Spares</h2>
              <p className="card__sub" style={{ fontSize: 11.5, color: 'var(--muted)', margin: 0 }}>
                Last 30 days by gross revenue
              </p>
            </div>
            <Link to="/reports" style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 700 }}>
              Analytics
            </Link>
          </header>

          <div className="rows">
            {[
              {
                name: 'Front Brake Disc Assembly 4WD',
                category: 'Tractor Spares',
                sales: '42 units',
                revenue: '₹1,76,400',
                thumb: '/brand/cat_spares.jpg'
              },
              {
                name: 'Ceramic Clutch Plate 310mm',
                category: 'Transmission',
                sales: '18 units',
                revenue: '₹3,33,000',
                thumb: '/brand/cat_tractor.jpg'
              },
              {
                name: 'Tractor Engine Oil 15W40 (50L)',
                category: 'Fluids & Lubricants',
                sales: '29 units',
                revenue: '₹2,87,100',
                thumb: '/brand/cat_harvester.jpg'
              }
            ].map((prod, idx) => (
              <div key={idx} className="row">
                <div className="thumb thumb--md">
                  <img src={prod.thumb} alt={prod.name} onError={(e) => { e.currentTarget.style.display = 'none' }} />
                </div>
                <div className="row__txt">
                  <b>{prod.name}</b>
                  <small>{prod.category} • {prod.sales}</small>
                </div>
                <div className="row__end">
                  <b>{prod.revenue}</b>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
