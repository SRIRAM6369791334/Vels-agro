import { useState } from 'react'
import { partnerApi } from '../partner'
import { useWorkspace, Header, Stats, money, Grid, Export, month, monthName, monthly } from '../Workspace'

export default function Reports(){
  const {orders,salesTargets,refresh}=useWorkspace()
  const [period,setPeriod]=useState(month(Date.now()))
  const [message,setMessage]=useState('')
  const [saving,setSaving]=useState(false)
  const rows=monthly(orders)
  const target=salesTargets.find(t=>t.period===period)?.targetAmount
  const sales=rows.find(r=>r.key===period)?.total ?? 0
  async function save(event){
    event.preventDefault()
    setSaving(true)
    try {
      await partnerApi('targets/'+period,'PUT',{targetAmount:Number(new FormData(event.currentTarget).get('amount'))})
      await refresh()
      setMessage('Target saved')
    } catch(err) { setMessage(err.message) }
    finally { setSaving(false) }
  }
  const columns=['Month','Delivered','Order value','Eligible amount','Commission']
  return <div className="live">
    <Header title="Reports" subtitle="Referred orders by delivery month">
      <Export name="monthly-sales" rows={[columns,...rows.map(r=>[r.key,r.count,r.total.toFixed(2),r.eligible.toFixed(2),r.earned.toFixed(2)])]}/>
    </Header>
    <section className="live-panel">
      <h2>Monthly sales target</h2>
      <form className="live-tools" onSubmit={save}>
        <input aria-label="Target month" type="month" required value={period} onChange={e=>{setPeriod(e.target.value);setMessage('')}}/>
        <input key={period} name="amount" type="number" aria-label="Target in rupees" min="0.01" max="999999999" step="0.01" placeholder="Target in ₹" required defaultValue={target || ''}/>
        <button disabled={saving} className="btn btn--primary btn--sm">Save target</button><span role="status">{message}</span>
      </form>
      <Stats values={{'Delivered value':money(sales),Target:target?money(target):'Not set',Progress:target?(sales/Number(target)*100).toFixed(1)+'%':'—'}}/>
    </section>
    <h2>Monthly performance</h2>
    <Grid columns={columns} empty="No delivered orders yet" rows={rows.map(r=>[monthName(r.key),r.count,money(r.total),money(r.eligible),money(r.earned)])}/>
  </div>
}
