import {store} from '../../core/store';
import {request} from '../../core/api/apiClient';
import {escapeHtml,showToast,formatMoney} from '../../main';

const nextSteps = {
  REQUESTED:['APPROVED','REJECTED'], APPROVED:['PICKED_UP','REJECTED'],
  PICKED_UP:['RECEIVED'], RECEIVED:['REFUNDED','REPLACED']
};
export function renderRecords(el:HTMLElement, kind:'returns'|'shipments') {
  const returns=kind==='returns';
  const rows=returns ? store.returnRequests ?? [] : store.shipmentRows ?? [];
  const title=returns?'Returns & replacements':'Courier shipments';
  el.innerHTML=`<section class="card" style="padding:1.25rem"><h2>${title} (${rows.length})</h2>
    <input class="input" type="search" aria-label="Search ${kind}" placeholder="Order number or reference">
    <div style="overflow:auto" data-results></div></section>`;
  const search=el.querySelector('input')!;
  const results=el.querySelector<HTMLElement>('[data-results]')!;
  function draw(){
    const visible=rows.filter(r=>[r.orderNumber,r.returnNumber,r.order?.orderNumber,r.awb,r.courierName,r.status]
      .join(' ').toLowerCase().includes(search.value.trim().toLowerCase()));
    if(!visible.length){results.textContent='No matching '+kind+'.';return}
    const headers=returns?['Return','Order','Items','Reason','Refund','Status','Action']:['Order','Courier','AWB','Status','Updated','Estimated delivery'];
    const safe=v=>escapeHtml(String(v??'—'));
    results.innerHTML=`<table style="width:100%;text-align:left"><thead><tr>${headers.map(h=>'<th>'+h+'</th>').join('')}</tr></thead>
      <tbody>${visible.map(r=>{
        const cells=returns?[r.returnNumber,r.orderNumber,r.items.map(i=>i.quantity+' × '+i.productName).join(', '),r.reason,
          r.refundAmount==null?null:formatMoney(r.refundAmount),r.status]:
          [r.order.orderNumber,r.courierName,r.awb,r.status,new Date(r.updatedAt).toLocaleString('en-IN'),r.estimatedDeliveryDate?.slice(0,10)];
        const actions=(nextSteps[r.status]??[]).filter(step=>step!==(r.action==='REPLACE'?'REFUNDED':'REPLACED'));
        return '<tr>'+cells.map(c=>'<td style="padding:12px 6px">'+safe(c)+'</td>').join('')+
          (returns?'<td>'+actions.map(a=>`<button class="btn btn--ghost" data-step="${a}" data-return="${r.id}">${a.replaceAll('_',' ')}</button>`).join('')+'</td>':'')+'</tr>';
      }).join('')}</tbody></table>`;
  }
  search.oninput=draw;
  results.onclick=async event=>{
    const button=(event.target as HTMLElement).closest('button');
    if(!button || button.disabled)return;
    const status=button.dataset.step;
    const row=rows.find(r=>String(r.id)===button.dataset.return);
    if(!row)return;
    const body:any={status};
    if(status==='REJECTED' || status==='REFUNDED'){
      const value=prompt(status==='REJECTED'?'Reason for rejection':'Reference for the completed refund')?.trim();
      if(!value)return;
      body[status==='REJECTED'?'note':'refundReference']=value;
    }
    if(!confirm(`Update ${row.returnNumber} to ${status}?`))return;
    button.disabled=true;
    try {
      const {data}=await request('/admin/returns/'+row.id+'/status',{method:'PATCH',body:JSON.stringify(body)});
      Object.assign(row,data);draw();
    } catch(err){button.disabled=false;showToast(err.message || 'Update failed.',{ico:'alert'})}
  };
  draw();
}
