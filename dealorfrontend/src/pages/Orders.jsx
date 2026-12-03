import { useState, useEffect, useRef } from 'react'
import {
  ShoppingCart,
  Search,
  Download,
  Eye,
  CheckCircle2,
  Clock,
  Plus,
  DollarSign,
  X,
  Printer
} from 'lucide-react'
import {
  animateCards,
  animateRows,
  playHaptic,
  Counter
} from '../motion'

const initialOrders = [
  {
    id: 'ORD-98214',
    date: '2026-11-13',
    customer: 'Karthik Raja',
    company: 'Raja Agro Transports',
    phone: '+91 98402 11029',
    items: [
      { name: 'Front Brake Disc Assembly 4WD', qty: 2, price: 4200 },
      { name: 'Heavy Duty Brake Liners & Pads', qty: 4, price: 1450 }
    ],
    totalAmount: '₹14,200',
    numericTotal: 14200,
    paymentStatus: 'Paid',
    fulfillmentStatus: 'processing',
    mechanicName: 'Mech. Ramesh',
    mechanicCommission: '₹710 (5%)',
    deliveryAddress: '34, Gandhipuram Bypass, Coimbatore, TN'
  },
  {
    id: 'ORD-98210',
    date: '2026-11-12',
    customer: 'Selvam Agro Farms',
    company: 'Selvam Green Logistics',
    phone: '+91 94431 88201',
    items: [
      { name: 'Ceramic Heavy Clutch Plate 310mm', qty: 1, price: 18500 },
      { name: 'Flywheel Bearing & Release Fork', qty: 1, price: 10000 }
    ],
    totalAmount: '₹28,500',
    numericTotal: 28500,
    paymentStatus: 'Credit (15 Days)',
    fulfillmentStatus: 'shipped',
    mechanicName: 'Direct Dealer',
    mechanicCommission: '₹0',
    deliveryAddress: '12/A, Attur Main Road, Salem, TN'
  },
  {
    id: 'ORD-98199',
    date: '2026-11-10',
    customer: 'Annamalai Logistics',
    company: 'Annamalai Agro Express',
    phone: '+91 98940 76543',
    items: [
      { name: 'Synthetic Tractor Engine Oil 15W40 (50L)', qty: 2, price: 9900 }
    ],
    totalAmount: '₹19,800',
    numericTotal: 19800,
    paymentStatus: 'Paid',
    fulfillmentStatus: 'delivered',
    mechanicName: 'Mech. Ramesh',
    mechanicCommission: '₹990 (5%)',
    deliveryAddress: 'Plot 4, SIDCO Industrial Complex, Trichy, TN'
  },
  {
    id: 'ORD-98185',
    date: '2026-11-08',
    customer: 'Murugan Transport',
    company: 'Murugan Sugarcane Haulers',
    phone: '+91 97890 44321',
    items: [
      { name: 'Polyurethane Suspension Bushing Kit', qty: 2, price: 2950 },
      { name: 'Heavy Shock Absorber (Rear Axle)', qty: 2, price: 1500 }
    ],
    totalAmount: '₹8,900',
    numericTotal: 8900,
    paymentStatus: 'Paid',
    fulfillmentStatus: 'delivered',
    mechanicName: 'Mech. Senthil',
    mechanicCommission: '₹445 (5%)',
    deliveryAddress: '78, Ring Road, Madurai, TN'
  },
  {
    id: 'ORD-98170',
    date: '2026-11-04',
    customer: 'Praveen Agro Works',
    company: 'Praveen Crop Services',
    phone: '+91 98842 33410',
    items: [
      { name: 'Alternator 12V 90A High Output', qty: 1, price: 11200 },
      { name: 'Serpentine Drive Belt Set', qty: 2, price: 1100 }
    ],
    totalAmount: '₹13,400',
    numericTotal: 13400,
    paymentStatus: 'Partial',
    fulfillmentStatus: 'shipped',
    mechanicName: 'Mech. Suresh',
    mechanicCommission: '₹670 (5%)',
    deliveryAddress: 'Ambattur Agro Hub, Chennai, TN'
  },
  {
    id: 'ORD-98142',
    date: '2026-10-29',
    customer: 'Sri Krishna Dairy Feeds',
    company: 'Krishna Dairy Farm',
    phone: '+91 96551 22987',
    items: [
      { name: 'Cooling Radiator Assembly with Fan', qty: 1, price: 18500 }
    ],
    totalAmount: '₹18,500',
    numericTotal: 18500,
    paymentStatus: 'Paid',
    fulfillmentStatus: 'delivered',
    mechanicName: 'Direct Dealer',
    mechanicCommission: '₹0',
    deliveryAddress: 'Perundurai Road, Erode, TN'
  },
  {
    id: 'ORD-98110',
    date: '2026-10-22',
    customer: 'Velan Plantation Transport',
    company: 'Velan Infra Agro',
    phone: '+91 94862 88711',
    items: [
      { name: 'Hydraulic Cylinder Seal Repair Kit', qty: 4, price: 3200 }
    ],
    totalAmount: '₹12,800',
    numericTotal: 12800,
    paymentStatus: 'Cancelled',
    fulfillmentStatus: 'cancelled',
    mechanicName: 'Mech. Kumar',
    mechanicCommission: '₹0',
    deliveryAddress: 'Mohanur Road, Namakkal, TN'
  }
]

export default function Orders() {
  const [orders, setOrders] = useState(initialOrders)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [monthFilter, setMonthFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [showNewOrderModal, setShowNewOrderModal] = useState(false)
  const containerRef = useRef(null)

  const totalGrossRevenue = orders
    .filter(o => o.fulfillmentStatus !== 'cancelled')
    .reduce((acc, curr) => acc + curr.numericTotal, 0)

  const filteredOrders = orders.filter(o => {
    const matchesSearch =
      o.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.items.some(i => i.name.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesStatus = statusFilter === 'all' || o.fulfillmentStatus === statusFilter
    const matchesMonth =
      monthFilter === 'all' ||
      (monthFilter === 'nov' && o.date.startsWith('2026-11')) ||
      (monthFilter === 'oct' && o.date.startsWith('2026-10'))

    return matchesSearch && matchesStatus && matchesMonth
  })

  // Page entrance animation
  useEffect(() => {
    if (!containerRef.current) return
    animateCards('.stat-box', { container: containerRef, stagger: 0.06 })
    animateCards('.table-wrap', { container: containerRef, delay: 0.18 })
    animateRows('.vels-table tbody tr', { container: containerRef, delay: 0.28, stagger: 0.04 })
  }, [])

  // Animate rows on filter change
  useEffect(() => {
    if (!containerRef.current) return
    animateRows('.vels-table tbody tr', { container: containerRef, stagger: 0.035, y: 10 })
  }, [searchTerm, statusFilter, monthFilter, orders.length])

  return (
    <div ref={containerRef}>
      {/* Header */}
      <div className="head">
        <div>
          <div className="head__eyebrow">Procurement / Spares Fulfillment</div>
          <h1 className="head__title">
            Vels Spare Parts <em>Order Ledger</em>
          </h1>
        </div>

        <div className="head__actions">
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={(e) => {
              playHaptic(e)
              alert('Orders manifest exported successfully!')
            }}
          >
            <Download size={14} /> Export Manifest
          </button>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={(e) => {
              playHaptic(e)
              setShowNewOrderModal(true)
            }}
          >
            <Plus size={16} /> Create Order
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="bento-grid" style={{ marginBottom: 20 }}>
        <div className="stat-box bento-col-3">
          <div className="stat-box__label">
            <div className="stat-box__ico"><ShoppingCart size={17} /></div>
            Active Ledger
          </div>
          <div className="stat-box__value">
            <Counter value={orders.length} /> Orders
          </div>
        </div>

        <div className="stat-box bento-col-3">
          <div className="stat-box__label">
            <div className="stat-box__ico" style={{ color: 'var(--good)', background: 'color-mix(in srgb, var(--good) 16%, transparent)' }}>
              <DollarSign size={17} />
            </div>
            Total Realized Value
          </div>
          <div className="stat-box__value">
            <Counter value={totalGrossRevenue} formatter={(v) => `₹${Math.round(v).toLocaleString('en-IN')}`} />
          </div>
        </div>

        <div className="stat-box bento-col-3">
          <div className="stat-box__label">
            <div className="stat-box__ico" style={{ color: 'var(--warn)', background: 'color-mix(in srgb, var(--ochre) 16%, transparent)' }}>
              <Clock size={17} />
            </div>
            In Processing / Packing
          </div>
          <div className="stat-box__value">
            <Counter value={orders.filter(o => o.fulfillmentStatus === 'processing').length} /> Dispatches
          </div>
        </div>

        <div className="stat-box bento-col-3">
          <div className="stat-box__label">
            <div className="stat-box__ico" style={{ color: 'var(--teal)', background: 'color-mix(in srgb, var(--teal) 16%, transparent)' }}>
              <CheckCircle2 size={17} />
            </div>
            Delivered & Cleared
          </div>
          <div className="stat-box__value">
            <Counter value={orders.filter(o => o.fulfillmentStatus === 'delivered').length} /> Completed
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="table-wrap">
        <div className="table-toolbar">
          <div className="table-search-input">
            <Search size={15} color="var(--muted)" />
            <input
              type="text"
              placeholder="Search by Order ID, farmer, or spare part..."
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
              <option value="all">All Dispatch Statuses</option>
              <option value="processing">Processing</option>
              <option value="shipped">In Transit (Shipped)</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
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
              <option value="all">All Billing Months</option>
              <option value="nov">November 2026</option>
              <option value="oct">October 2026</option>
            </select>
          </div>
        </div>

        <div className="table-scroll">
          <table className="vels-table">
            <thead>
              <tr>
                <th>Order Ref & Date</th>
                <th>Farmer Customer</th>
                <th>Spares Ordered</th>
                <th>Total Value</th>
                <th>Payment Term</th>
                <th>Fulfillment Stage</th>
                <th>Mechanic Incentive</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '36px', color: 'var(--muted)' }}>
                    No order records found matching your filters.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => (
                  <tr key={ord.id}>
                    <td>
                      <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: 13 }}>{ord.id}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{ord.date}</div>
                    </td>

                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text)' }}>{ord.customer}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{ord.company}</div>
                    </td>

                    <td>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
                        {ord.items[0]?.name}
                        {ord.items.length > 1 && (
                          <span style={{ color: 'var(--primary)', fontWeight: 800, marginLeft: 6 }}>
                            +{ord.items.length - 1} items
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                        {ord.items.reduce((s, it) => s + it.qty, 0)} units total
                      </div>
                    </td>

                    <td style={{ fontWeight: 800, color: 'var(--text)', fontSize: 14 }}>
                      {ord.totalAmount}
                    </td>

                    <td>
                      <span className={`tag ${ord.paymentStatus === 'Paid' ? 'tag--good' : ord.paymentStatus.includes('Credit') ? 'tag--warn' : 'tag--bad'}`}>
                        {ord.paymentStatus}
                      </span>
                    </td>

                    <td>
                      <span className={`tag ${
                        ord.fulfillmentStatus === 'delivered' ? 'tag--good' :
                        ord.fulfillmentStatus === 'shipped' ? 'tag--info' :
                        ord.fulfillmentStatus === 'processing' ? 'tag--warn' : 'tag--bad'
                      }`}>
                        {ord.fulfillmentStatus}
                      </span>
                    </td>

                    <td>
                      <div style={{ fontSize: 12, fontWeight: 700, color: ord.mechanicCommission !== '₹0' ? 'var(--primary)' : 'var(--muted)' }}>
                        {ord.mechanicCommission}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{ord.mechanicName}</div>
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          playHaptic(e)
                          setSelectedOrder(ord)
                        }}
                        title="View Invoice & Pipeline"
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
          MODAL: ORDER INVOICE & DISPATCH TRACKER
         ======================================================== */}
      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 22px', borderBottom: '1px solid var(--line)' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>Vels Spares Invoice #{selectedOrder.id}</h3>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>Booked on {selectedOrder.date}</span>
              </div>
              <button onClick={() => setSelectedOrder(null)} style={{ color: 'var(--muted)' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '22px' }}>
              {/* Pick-Pack-Ship Stepper */}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--surface-2)', borderRadius: 'var(--r-tile)', marginBottom: 20 }}>
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--primary)' }}>RECEIVED</div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>Verified</div>
                </div>
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: selectedOrder.fulfillmentStatus !== 'cancelled' ? 'var(--primary)' : 'var(--muted)' }}>PACKED</div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>Warehouse</div>
                </div>
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: ['shipped', 'delivered'].includes(selectedOrder.fulfillmentStatus) ? 'var(--primary)' : 'var(--muted)' }}>IN TRANSIT</div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>Logistics</div>
                </div>
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: selectedOrder.fulfillmentStatus === 'delivered' ? 'var(--good)' : 'var(--muted)' }}>DELIVERED</div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>Farmer Sign</div>
                </div>
              </div>

              {/* Delivery and Customer Info */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, marginBottom: 18 }}>
                <div>
                  <span style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700 }}>Recipient Farmer</span>
                  <div style={{ fontWeight: 800, color: 'var(--text)', marginTop: 2 }}>{selectedOrder.customer}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{selectedOrder.company} ({selectedOrder.phone})</div>
                </div>
                <div>
                  <span style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700 }}>Dispatch Destination</span>
                  <div style={{ fontSize: 12.5, color: 'var(--text)', marginTop: 2, lineHeight: 1.4 }}>
                    {selectedOrder.deliveryAddress}
                  </div>
                </div>
              </div>

              {/* Items List */}
              <div style={{ border: '1px solid var(--line-2)', borderRadius: 'var(--r-tile)', overflow: 'hidden', marginBottom: 16 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--line)' }}>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px 12px' }}>Agro Spare Description</th>
                      <th style={{ textAlign: 'center', padding: '8px 12px' }}>Qty</th>
                      <th style={{ textAlign: 'right', padding: '8px 12px' }}>Unit Rate</th>
                      <th style={{ textAlign: 'right', padding: '8px 12px' }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items.map((it, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--line)' }}>
                        <td style={{ padding: '10px 12px', fontWeight: 700 }}>{it.name}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'center' }}>{it.qty}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>₹{it.price.toLocaleString('en-IN')}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 800 }}>₹{(it.qty * it.price).toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Payout & Totals */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--well)', padding: '14px 18px', borderRadius: 'var(--r-tile)' }}>
                <div>
                  <span style={{ fontSize: 11.5, color: 'var(--muted)', fontWeight: 700 }}>Mechanic Affiliate Attribution</span>
                  <div style={{ fontWeight: 800, color: 'var(--primary)' }}>{selectedOrder.mechanicName}: {selectedOrder.mechanicCommission}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700 }}>Total Payable</span>
                  <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text)' }}>{selectedOrder.totalAmount}</div>
                </div>
              </div>

              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  className="btn btn--outline btn--sm"
                  onClick={(e) => {
                    playHaptic(e)
                    setSelectedOrder(null)
                  }}
                >
                  Dismiss
                </button>
                <button
                  className="btn btn--primary btn--sm"
                  onClick={(e) => {
                    playHaptic(e)
                    alert('Printing Official Vels Tax Invoice for ' + selectedOrder.id)
                  }}
                >
                  <Printer size={15} /> Print Invoice
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: CREATE NEW ORDER
         ======================================================== */}
      {showNewOrderModal && (
        <div className="modal-overlay" onClick={() => setShowNewOrderModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 22px', borderBottom: '1px solid var(--line)' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>Create New Spare Parts Order</h3>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>Dispatch genuine Vels agro parts to onboarded farmer</span>
              </div>
              <button onClick={() => setShowNewOrderModal(false)} style={{ color: 'var(--muted)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault()
              playHaptic(e)
              const newOrd = {
                id: `ORD-98${orders.length + 220}`,
                date: new Date().toISOString().split('T')[0],
                customer: 'Karthik Raja',
                company: 'Raja Agro Transports',
                phone: '+91 98402 11029',
                items: [{ name: 'Combine Harvester Belt Kit', qty: 1, price: 14500 }],
                totalAmount: '₹14,500',
                numericTotal: 14500,
                paymentStatus: 'Paid',
                fulfillmentStatus: 'processing',
                mechanicName: 'Direct Dealer',
                mechanicCommission: '₹0',
                deliveryAddress: 'Main Agro Terminal, Coimbatore, TN'
              }
              setOrders([newOrd, ...orders])
              setShowNewOrderModal(false)
            }} style={{ padding: '22px' }}>
              <div className="field">
                <label>Select Registered Farmer / Farm *</label>
                <select required>
                  <option value="">Select customer...</option>
                  <option value="Karthik Raja">Karthik Raja - Raja Agro Transports (TN 38 CB 4590)</option>
                  <option value="Selvam Agro Farms">Selvam Agro Farms (TN 30 BD 1022)</option>
                  <option value="Murugan Transport">Murugan Transport (TN 58 AX 7712)</option>
                  <option value="Annamalai Logistics">Annamalai Logistics (TN 45 CK 9901)</option>
                </select>
              </div>

              <div className="field">
                <label>Spare Component Description *</label>
                <input required placeholder="e.g. Combine Harvester Belt Kit, Ceramic Clutch 310mm" />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="field">
                  <label>Quantity</label>
                  <input type="number" defaultValue="1" min="1" />
                </div>
                <div className="field">
                  <label>Estimated Value (₹)</label>
                  <input placeholder="₹14,500" />
                </div>
              </div>

              <div className="field">
                <label>Payment Settlement Mode</label>
                <select>
                  <option value="Paid">Direct Online UPI / IMPS</option>
                  <option value="Credit">Dealer Credit (15 Days Net)</option>
                  <option value="COD">Cash on Farm Delivery</option>
                </select>
              </div>

              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={(e) => {
                    playHaptic(e)
                    setShowNewOrderModal(false)
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn--primary btn--sm">
                  Confirm Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
