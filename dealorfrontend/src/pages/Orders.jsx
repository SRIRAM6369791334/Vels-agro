import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { partnerApi, usePartner } from '../partner'
import { useWorkspace, Header, Stats, date, money, label, Grid, Status, Export, month } from '../Workspace'

function Fulfilment({order}) {
  const {refresh}=useWorkspace()
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [rejecting,setRejecting]=useState(false)
  const next={CONFIRMED:'PACKED',PACKED:'SHIPPED',SHIPPED:'DELIVERED'}[order.status]
  const pending=order.decision==='PENDING'
  async function submit(event){
    event.preventDefault()
    if(busy)return
    const form=new FormData(event.currentTarget)
    const action=event.nativeEvent.submitter.value
    setBusy(true)
    setError('')
    try{
      await partnerApi('fulfilment','POST',{number:order.number,assignedAt:order.assignedAt,action,...Object.fromEntries([...form].filter(([,v])=>v.trim()))})
    }catch(err){setError(err.message)}
    finally{await refresh();setBusy(false)}
  }
  if(!next && order.status!=='PLACED')return null
  return <form onSubmit={submit}>
    <fieldset disabled={busy} className="live-tools" style={{border:0}}>
      {pending ? rejecting ? <>
        <input name="reason" placeholder="Reason for rejection" required minLength={2} maxLength={255}/>
        <button className="btn btn--primary" value="REJECT">Confirm rejection</button>
        <button type="button" onClick={()=>setRejecting(false)}>Back</button>
      </> : <>
        <button className="btn btn--primary" value="ACCEPT">Accept order</button>
        <button type="button" className="btn btn--outline" onClick={()=>setRejecting(true)}>Reject order</button>
      </> : <>
        {next==='SHIPPED' && <><input name="courierName" placeholder="Courier (optional)" maxLength={100}/><input name="trackingNumber" placeholder="Tracking number (optional)" maxLength={100}/></>}
        {next && <button className="btn btn--primary" value={next}>{next==='DELIVERED' && order.paymentMethod==='COD'?'Confirm COD collected & delivered':'Mark as '+label(next)}</button>}
      </>}
    </fieldset>
    {error && <p role="alert">{error}</p>}
  </form>
}

export default function Orders(){
  const {orders:referred,assignedOrders=[],earned,customers}=useWorkspace()
  const {user}=usePartner()
  const [params,setParams]=useSearchParams()
  const assigned=user.role==='dealer' && params.get('view')==='assigned'
  const orders=assigned?assignedOrders:referred
  const switchView=next=>{setQuery('');setStatus('');setPeriod('');setParams(next?{view:'assigned'}:{})}
  const [query,setQuery]=useState('')
  const [status,setStatus]=useState('')
  const [period,setPeriod]=useState('')
  const customer=customers.find(c=>c.id && c.id===params.get('customer'))
  const selected=orders.find(o=>o.number===params.get('order'))
  const list=orders.filter(o=>(!status||o.status===status)&&(!period||month(o.placedAt)===period)
    &&(!customer||o.customerId===customer.id)&&[o.number,o.customer,...o.items.map(i=>i.productName)].join(' ').toLowerCase().includes(query.toLowerCase().trim()))
  function select(number){
    const next=new URLSearchParams(params)
    if(number) next.set('order',number)
    else next.delete('order')
    setParams(next,{replace:true})
    window.scrollTo(0,0)
  }
  return <div className="live">
    <Header title="Orders" subtitle={assigned?'Fulfilment assigned by the admin':'Orders attributed to your referral code'}>
      {user.permissions.includes('orders:export') && <Export name="orders" rows={[['Order','Placed','Customer','Status','Total',assigned?'Assigned':'Commission'],...list.map(o=>[o.number,date(o.placedAt),o.customer,o.status,o.total,assigned?date(o.assignedAt):o.commission])]}/>}
    </Header>
    {user.role==='dealer' && <div className="live-tools">
      <button className={'btn btn--sm btn--'+(assigned?'primary':'outline')} onClick={()=>switchView(true)}>Assigned orders ({assignedOrders.length})</button>
      <button className={'btn btn--sm btn--'+(!assigned?'primary':'outline')} onClick={()=>switchView(false)}>Referred orders ({referred.length})</button>
    </div>}
    <Stats values={{'All orders':orders.length,Delivered:orders.filter(o=>o.status==='DELIVERED').length,...(assigned?{'Awaiting shipment':orders.filter(o=>['PLACED','CONFIRMED'].includes(o.status)).length}:{'Commission earned':money(earned)})}}/>
    {selected && <section className="live-panel live-detail"><div className="live-line"><h2>{selected.number}</h2><Status status={selected.status}/><button className="btn btn--outline btn--sm" onClick={()=>select(null)}>Close</button></div>
      <p>{selected.customer} · Placed {date(selected.placedAt)} {selected.deliveredAt && ' · Delivered '+date(selected.deliveredAt)}</p>
      {assigned && <p>Assigned {date(selected.assignedAt)} · {selected.paymentMethod}<br/>{selected.phone} {selected.address}</p>}
      {assigned && <Fulfilment key={selected.number+selected.assignedAt} order={selected}/> }
      {selected.items.map((item,i)=><div className="live-line" key={i}><span>{item.productName} × {item.quantity}</span>{money(item.lineTotal)}</div>)}
      <div className="live-line"><b>Order total</b><b>{money(selected.total)}</b></div>
      {!assigned && <div className="live-line"><span>Commission · {selected.rate ?? 0}% on {money(selected.eligible)}</span><b>{money(selected.commission)}</b></div>}
    </section>}
    <Grid columns={['Order','Placed','Status','Total',assigned?'Assigned':'Commission','Details']} empty={orders.length?'No matching orders':assigned?'No assigned orders yet':'No referred orders yet'}
      tools={<><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Order number or product"/>
        <select aria-label="Order status" value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option>
          {[...new Set(orders.map(o=>o.status))].map(s=><option key={s} value={s}>{label(s)}</option>)}</select>
        <input aria-label="Order month" type="month" value={period} onChange={e=>setPeriod(e.target.value)}/>
        {customer && <button onClick={()=>setParams({})}>{customer.fullName} ×</button>}</>}
      rows={list.map(o=>[<><b>{o.number}</b><small>{o.customer}</small></>,date(o.placedAt),<><Status status={o.status}/>{assigned && <small>{label(o.decision)}</small>}</>,money(o.total),assigned?date(o.assignedAt):money(o.commission),
        <button className="btn btn--outline btn--sm" onClick={()=>select(o.number)}>View order</button>])}/>
  </div>
}
