import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useWorkspace, Header, Stats, Grid, money, date } from '../Workspace'

export default function Referrals(){
  const {customers,orders,payouts,registration,rate,earned,paid,balance}=useWorkspace()
  const [copied,setCopied]=useState('')
  async function copy(){
    try { await navigator.clipboard.writeText(registration.referralCode); setCopied('Copied') }
    catch { setCopied('Select and copy the code above') }
  }
  return <div className="live">
    <Header title="Referrals" subtitle="Commission and payment history"/>
    <section className="live-panel live-line"><div><small>Your referral code</small><h2>{registration.referralCode}</h2></div>
      <span>{rate}% on eligible items in new orders</span>
      <button className="btn btn--primary btn--sm" onClick={copy}>{copied || 'Copy code'}</button></section>
    <Stats values={{Referrals:customers.length,Earned:money(earned),Paid:money(paid),Balance:money(balance)}}/>
    <h2>Commission by order</h2>
    <p>Commission starts on delivery. Eligible amounts exclude discounts, GST, shipping and return adjustments.</p>
    <Grid columns={['Order','Placed','Eligible amount','Rate','Earned']} empty="No referred orders yet"
      rows={orders.map(o=>[<Link to={'/orders?order='+encodeURIComponent(o.number)}>{o.number} ↗</Link>,date(o.placedAt),money(o.eligible),(o.rate ?? 0)+'%',money(o.commission)])}/>
    <h2>Payments</h2>
    <Grid columns={['Reference','Recorded','Amount']} empty="No payments recorded yet" rows={payouts.map(p=>[p.reference,date(p.paidAt),money(p.amount)])}/>
    <h2>Registrations</h2>
    <Grid columns={['Joined','Orders','Delivered']} empty="No referrals yet" rows={customers.map(c=>[date(c.createdAt),c.orders,c.delivered])}/>
  </div>
}
