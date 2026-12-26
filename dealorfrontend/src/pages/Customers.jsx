import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useWorkspace, date, Grid, Header, Stats, Export } from '../Workspace'

export default function Customers(){
  const {customers}=useWorkspace()
  const [query,setQuery]=useState('')
  const [filter,setFilter]=useState('All')
  const list=customers.filter(c=>[c.fullName,c.mobile,c.email,c.businessName].join(' ').toLowerCase().includes(query.trim().toLowerCase())
    && (filter==='All'||(filter==='With orders')===!!c.orders))
  const withOrders=customers.filter(c=>c.orders).length
  return <div className="live">
    <Header title="Customers" subtitle="Customers registered with your referral code">
      <Export name="customers" rows={[['Name','Business','Mobile','Email','Joined','Orders'],...list.map(c=>[c.fullName,c.businessName,c.mobile,c.email,date(c.createdAt),c.orders])]}/>
    </Header>
    <Stats values={{Customers:customers.length,'With orders':withOrders,'No orders':customers.length-withOrders}}/>
    <Grid columns={['Customer','Contact','Joined','Orders','Delivered']} empty={customers.length?'No matching customers':'No referred customers yet'}
      tools={<><input type="search" placeholder="Name, phone or email" value={query} onChange={e=>setQuery(e.target.value)}/>
        <select aria-label="Order filter" value={filter} onChange={e=>setFilter(e.target.value)}>{['All','With orders','No orders'].map(f=><option key={f}>{f}</option>)}</select></>}
      rows={list.map(c=>[<><b>{c.fullName}</b><small>{c.businessName}</small></>,<>{c.mobile}<small>{c.email}</small></>,date(c.createdAt),
        c.orders?<Link to={'/orders?customer='+c.id}>{c.orders} orders ↗</Link>:0,c.delivered])}/>
  </div>
}
