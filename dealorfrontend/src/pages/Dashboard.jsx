import { Link } from 'react-router-dom'
import { Users, ShoppingCart, Wallet, ArrowUpRight } from 'lucide-react'
import { usePartner } from '../partner'
import { useWorkspace, date, money, month, monthName, monthly, Status, Refresh } from '../Workspace'

function Metric({name,value,detail,icon:Icon,to,color}){
  return <Link className="kpi" to={to}>
    <div className="kpi__head"><span className="kpi__label">{name}</span>
      <div className="kpi__ico" style={{'--c':'var(--'+color+')'}}><Icon size={20}/></div></div>
    <div className="kpi__value"><b>{value}</b></div>
    <div className="kpi__note">{detail}</div><ArrowUpRight size={16}/>
  </Link>
}

export default function Dashboard(){
  const {user}=usePartner()
  const dealer=user.role==='dealer'
  const {assignedOrders=[],customers,orders,earned,paid,balance,registration,rate,payouts}=useWorkspace()
  const months=monthly(orders)
  const delivered=months.reduce((n,m)=>n+m.count,0)
  const current=month(Date.now())
  const series=Array.from({length:6},(_,i)=>{
    const [year,m]=current.split('-').map(Number)
    const key=month(Date.UTC(year,m-6+i,1))
    return {key,value:months.find(r=>r.key===key)?.earned || 0}
  })
  const peak=Math.max(1,...series.map(r=>r.value))
  return <div className="db-page live">
    <div className="db-top">
      <section className="db-hello bento-card">
        <p className="db-hello__clock"><i/>{user.roleLabel} Hub</p>
        <h1 className="db-hello__title">Welcome back, <em>{user.fullName}</em></h1>
        <p className="db-hello__sub">Referral code <b>{registration.referralCode}</b></p>
        <div className="db-hello__acts"><Refresh/></div>
      </section>
      <Metric name="Referrals" value={customers.length} detail={customers.filter(c=>c.orders>0).length+' with orders'} icon={Users} color="teal" to={dealer?'/customers':'/referrals'}/>
      <Metric name="Referred orders" value={orders.length} detail={delivered+' delivered'} icon={ShoppingCart} color="pine" to="/orders"/>
      <Metric name="Commission balance" value={money(balance)} detail={money(paid)+' paid'} icon={Wallet} color="ochre" to="/referrals"/>
    </div>
    {dealer && <section className="live-panel">
      <div className="live-line"><h2>Assigned orders · {assignedOrders.length}</h2><Link to="/orders?view=assigned">View all ↗</Link></div>
      {assignedOrders.slice(0,5).map(o=><Link key={o.number} className="live-line" to={'/orders?view=assigned&order='+encodeURIComponent(o.number)}>
        <span><b>{o.number}</b><small>{o.customer} · {o.decision} · Assigned {date(o.assignedAt)}</small></span>
        <Status status={o.status}/><b>{money(o.total)}</b>
      </Link>)}
      {!assignedOrders.length && <p className="live-empty">No orders assigned yet.</p>}
    </section>}
    <div className="live-pair">
      <section className="live-panel">
        <div className="live-line"><h2>Monthly commission</h2><small>Last 6 months</small></div>
        <h3>{money(series[5].value)} <small>this month</small></h3>
        <div className="live-bars">{series.map(r=><div key={r.key} title={monthName(r.key)+' · '+money(r.value)}>
          <div className="live-track"><i style={{height:100*r.value/peak+'%'}}/></div>
          <small>{monthName(r.key).split(' ')[0]}</small>
        </div>)}</div>
        <div className="live-line"><span>All-time earnings</span><b>{money(earned)}</b></div>
      </section>
      <section className="live-panel">
        <div className="live-line"><h2>Recent orders</h2><Link to="/orders">View all ↗</Link></div>
        {orders.slice(0,5).map(o=><Link className="live-line" to={'/orders?order='+encodeURIComponent(o.number)} key={o.number}>
          <span><b>{o.number}</b><small>{date(o.placedAt)}</small></span><Status status={o.status}/><b>{money(o.total)}</b>
        </Link>)}
        {!orders.length && <p className="live-empty">Orders from customers who use your code will appear here.</p>}
      </section>
    </div>
    <div className="live-pair">
      <section className="live-panel">
        <div className="live-line"><h2>Referral activity</h2><Link to="/referrals">See referrals ↗</Link></div>
        <div className="live-line"><span>New customers this month</span><b>{customers.filter(c=>month(c.createdAt)===current).length}</b></div>
        <div className="live-line"><span>Rate for new orders</span><b>{rate}%</b></div>
        {dealer && <Link className="live-line" to="/reports">Sales reports ↗</Link>}
      </section>
      <section className="live-panel">
        <h2>Recent payments</h2>
        {payouts.slice(0,3).map(p=><div key={p.reference} className="live-line"><span>{p.reference}<small>{date(p.paidAt)}</small></span><b>{money(p.amount)}</b></div>)}
        {!payouts.length && <p className="live-empty">No payments recorded yet.</p>}
      </section>
    </div>
  </div>
}
