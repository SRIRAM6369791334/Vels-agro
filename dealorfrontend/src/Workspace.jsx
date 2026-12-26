import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { RefreshCw, Download } from 'lucide-react'
import { partnerApi, usePartner } from './partner'
import './workspace.css'

const Data = createContext(null)
export const useWorkspace = () => useContext(Data)
export const money = n => Number(n).toLocaleString('en-IN', {style:'currency',currency:'INR'})
export const date = value => new Date(value).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'})
export const month = value => new Intl.DateTimeFormat('sv-SE',{year:'numeric',month:'2-digit',timeZone:'Asia/Kolkata'}).format(new Date(value))
export const monthName = key => new Date(key+'-01T12:00:00Z').toLocaleDateString('en-IN',{month:'short',year:'numeric',timeZone:'Asia/Kolkata'})
export const label = status => status.toLowerCase().replaceAll('_',' ').replace(/^./,s=>s.toUpperCase())

export default function Workspace({children}) {
  const { user, check } = usePartner()
  const { pathname } = useLocation()
  const [data,setData] = useState(null)
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  const revision = useRef(0)
  const refresh = useCallback(async () => {
    const current = ++revision.current
    setBusy(true)
    try {
      const response = await partnerApi('dashboard')
      if (current !== revision.current) return
      if (response.userId !== user.id) {
        setData(null)
        await check()
        return
      }
      setData(response)
      setError('')
    } catch (err) {
      if (current !== revision.current) return
      if (err.status === 401 || err.status === 403) {
        setData(null)
        await check()
      } else setError('Could not load your account data. Please retry.')
    } finally {
      if (current === revision.current) setBusy(false)
    }
  },[user.id,check])
  useEffect(()=>{
    refresh()
    const update = () => { if (!document.hidden) refresh() }
    const timer = setInterval(update,60000)
    window.addEventListener('focus',update)
    return ()=>{ revision.current++; clearInterval(timer); window.removeEventListener('focus',update) }
  },[refresh,pathname])
  return <Data.Provider value={{...data,refresh,busy}}>
    {error && <div role="alert" className="live-panel">{error} <Refresh /></div>}
    {data ? children : !error && <p role="status">Loading your account…</p>}
  </Data.Provider>
}

export function Refresh(){
  const { refresh,busy }=useWorkspace()
  return <button className="btn btn--outline btn--sm" disabled={busy} onClick={refresh}><RefreshCw size={15}/> Refresh</button>
}

export function Header({title,subtitle,children}){
  return <header className="head"><div><p className="head__eyebrow">{subtitle}</p><h1 className="head__title">{title}</h1></div>
    <div className="head__actions"><Refresh/>{children}</div></header>
}

export function Stats({values}){
  return <div className="live-stats">{Object.entries(values).map(([name,value])=>
    <div key={name} className="stat-box"><small>{name}</small><strong>{value}</strong></div>)}</div>
}

export function Grid({columns,rows,empty='No records yet',tools}){
  const [page,setPage] = useState(1)
  const pages = Math.max(1,Math.ceil(rows.length/15))
  const current = Math.min(page,pages)
  return <section className="live-panel">
    {tools && <div className="live-tools" onChange={()=>setPage(1)}>{tools}</div>}
    {!rows.length ? <p className="live-empty">{empty}</p> :
      <div className="live-table"><table><thead><tr>{columns.map(c=><th key={c}>{c}</th>)}</tr></thead>
        <tbody>{rows.slice((current-1)*15,current*15).map((row,i)=><tr key={i}>{row.map((cell,j)=>
          <td key={columns[j]} data-label={columns[j]}>{cell}</td>)}</tr>)}</tbody></table></div>}
    {pages>1 && <div className="live-line"><button disabled={current===1} onClick={()=>setPage(current-1)}>Previous</button>
      {current} / {pages}<button disabled={current===pages} onClick={()=>setPage(current+1)}>Next</button></div>}
  </section>
}

export function Export({name,rows}){
  function download(){
    const cell = value => {
      const s=String(value ?? '')
      return '"' + (/^\s*[=+@-]/.test(s) ? "'" : '') + s.replaceAll('"','""') + '"'
    }
    const blob = new Blob(['\uFEFF',rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})
    const link=document.createElement('a')
    link.href=URL.createObjectURL(blob)
    link.download=name+'.csv'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
  return <button className="btn btn--primary btn--sm" disabled={rows.length<2} onClick={download}><Download size={16}/> Export CSV</button>
}

export function Status({status}){
  const color = status==='DELIVERED' ? 'good' : status==='CANCELLED' ? 'bad' : 'plain'
  return <span className={'tag tag--'+color}>{label(status)}</span>
}

export function monthly(orders){
  const byMonth = new Map()
  for(const o of orders){
    if(o.status!=='DELIVERED' || !o.deliveredAt) continue
    const key=month(o.deliveredAt)
    const row=byMonth.get(key) || {key,count:0,total:0,eligible:0,earned:0}
    row.count++
    row.total+=Number(o.total)
    row.eligible+=Number(o.eligible)
    row.earned+=Number(o.commission)
    byMonth.set(key,row)
  }
  return [...byMonth.values()].sort((a,b)=>b.key.localeCompare(a.key))
}
