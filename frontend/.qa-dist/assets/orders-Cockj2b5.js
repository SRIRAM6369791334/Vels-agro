import{J as d,s as v,bl as Me,b9 as ra,a as w,bm as vt,b4 as Ve,aw as Ke,L as A,bn as T,f as je,aV as xt,d as S,i as na,bo as $t,bp as wt,t as E,C as ne,bq as D,N as f,bk as H,E as B,G as Se,ao as tt,aq as Oe,K as Y,br as ge,H as K,aW as kt,r as Ee,b as Pe,I as G,O as be,q as $,y as Ye,ac as ye,a0 as at,bs as me,B as ia,S as Ct,W as _t,h as Lt,p as St,j as ie,l as oa,b3 as Et,bt as la,bu as da,u as Rt,w as st,v as oe,bv as ca,ak as ua,bw as pa,aU as Tt,z as Nt,Z as qe,bx as ba,$ as fe,by as Re,F as rt,m as O,bz as q,bd as nt,an as it,a9 as ae,o as ma,bA as fa,bB as ha,bC as ga,bD as ya,bE as va,_ as xa,a1 as ot,bF as $a,bG as lt,x as Te,a8 as wa,bH as ka}from"./main-C0ONM3Hp.js";import{g as y}from"./Flip-94-q9E2E.js";function Ca(e,t){let s=document.getElementById("order-action-modal-overlay");s&&s.remove();let a=document.createElement("dialog");a.id="order-action-modal-overlay",a.className="gst-inv-overlay",a.innerHTML=`
    <div class="order-action-dialog" style="max-width: 500px;">
      <header class="order-action-head">
        <div style="display:flex; align-items:center; gap:10px;">
          <div style="background:#fee2e2; color:#dc2626; width:36px; height:36px; border-radius:10px; display:grid; place-items:center; font-weight:700;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
          </div>
          <div>
            <h3 style="margin:0; font-size:16px; font-weight:700; color:#1e293b;">Cancel Order ${d(e.number)}</h3>
            <small style="color:#64748b;">Inventory will be restored to Central Yard / DC</small>
          </div>
        </div>
        <button type="button" class="btn-close-action" style="background:none; border:none; cursor:pointer; color:#64748b;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </header>

      <form id="cancel-order-form" style="padding:18px 20px; display:flex; flex-direction:column; gap:14px;">
        <div>
          <label style="display:block; font-size:12px; font-weight:600; color:#475569; margin-bottom:6px;">Cancellation Reason *</label>
          <select id="cancel-reason-select" class="form-input" style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:13px;" required>
            <option value="Farmer Agriculture Loan / Subsidy Delayed">Farmer Agriculture Loan / Subsidy Delayed (Bank / PACB)</option>
            <option value="Implement / HP Rating Mismatch">Implement / HP Rating Mismatch with Existing Tractor</option>
            <option value="Customer / Farmer Changed Mind">Customer / Farmer Requested Cancellation</option>
            <option value="Duplicate Order Placed">Duplicate Order Placed by Mistake</option>
            <option value="Stock Out of Stock / Unacceptable Lead Time">Stock Unavailable / Yard Dispatch Delay</option>
            <option value="Other Commercial Reason">Other Commercial / Logistics Reason</option>
          </select>
        </div>

        <div>
          <label style="display:block; font-size:12px; font-weight:600; color:#475569; margin-bottom:6px;">Admin Remarks / Field Notes</label>
          <textarea id="cancel-notes" class="form-input" rows="3" placeholder="Enter details regarding advance token refund or re-booking timeline..." style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:12px; box-sizing:border-box;"></textarea>
        </div>

        <div style="background:#fef2f2; border:1px solid #fecaca; border-radius:8px; padding:10px 12px; font-size:12px; color:#991b1b; display:flex; gap:8px;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex:none; margin-top:2px;"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <span>Cancelling this order will mark status as cancelled and return all allocated machinery and implements back to available inventory.</span>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:6px;">
          <button type="button" class="btn btn--secondary btn-cancel-dismiss" style="padding:8px 16px; border-radius:8px; border:1px solid #cbd5e1; background:#fff; cursor:pointer;">Keep Order</button>
          <button type="submit" class="btn btn--danger" style="padding:8px 16px; border-radius:8px; background:#dc2626; color:#fff; border:none; cursor:pointer; font-weight:600;">Confirm Cancellation</button>
        </div>
      </form>
    </div>
  `,document.body.appendChild(a);try{a.showModal()}catch{}y.fromTo(a.querySelector(".order-action-dialog"),{scale:.95,opacity:0},{scale:1,opacity:1,duration:.25});function i(){y.to(a,{opacity:0,duration:.15,onComplete:()=>{try{a.close()}catch{}a.remove()}})}a.querySelector(".btn-close-action")?.addEventListener("click",i),a.querySelector(".btn-cancel-dismiss")?.addEventListener("click",i),a.addEventListener("click",n=>{n.target===a&&i()}),a.querySelector("#cancel-order-form")?.addEventListener("submit",async n=>{n.preventDefault();const r=a.querySelector('button[type="submit"]');let l=a.querySelector("#cancel-reason-select").value,c=a.querySelector("#cancel-notes").value.trim();const u=c?`${l}: ${c}`:l;if(e._liveOrderId)try{r&&(r.disabled=!0),await Me(e._liveOrderId,{status:"CANCELLED",note:u})}catch(p){r&&(r.disabled=!1),v(p?.message||"Failed to cancel order on server",{ico:"alert"});return}e.status="cancelled",e.cancellationReason=u,e.history=e.history||[],e.history.push({at:Date.now(),to:"cancelled",by:`Admin (${l})`}),e.paid&&(e.paid=!1),v(`Order ${e.number} cancelled. Reason: ${l}`,{ico:"close"}),i(),t()})}function _a(e,t){let s=document.getElementById("order-action-modal-overlay");s&&s.remove();let a=document.createElement("dialog");a.id="order-action-modal-overlay",a.className="gst-inv-overlay",a.innerHTML=`
    <div class="order-action-dialog" style="max-width: 540px;">
      <header class="order-action-head">
        <div style="display:flex; align-items:center; gap:10px;">
          <div style="background:#e0f2fe; color:#0284c7; width:36px; height:36px; border-radius:10px; display:grid; place-items:center; font-weight:700;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
          </div>
          <div>
            <h3 style="margin:0; font-size:16px; font-weight:700; color:#1e293b;">Update Shipment & Logistics</h3>
            <small style="color:#64748b;">Order ${d(e.number)} &bull; Heavy Transporter & E-Way Bill</small>
          </div>
        </div>
        <button type="button" class="btn-close-action" style="background:none; border:none; cursor:pointer; color:#64748b;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </header>

      <form id="edit-logistics-form" style="padding:18px 20px; display:flex; flex-direction:column; gap:12px;">
        <div>
          <label style="display:block; font-size:12px; font-weight:600; color:#475569; margin-bottom:4px;">Transporter Partner *</label>
          <select id="log-transporter" class="form-input" style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:13px;" required>
            <option value="VRL Logistics (Flatbed Fleet)" ${e.transporterName?.includes("VRL")?"selected":""}>VRL Logistics (Heavy Machinery Flatbed)</option>
            <option value="ARC Transporters (Tractor Low-Bed)" ${e.transporterName?.includes("ARC")?"selected":""}>ARC Transporters (Low-Bed Hydraulic Carrier)</option>
            <option value="ABT Parcel Express" ${e.transporterName?.includes("ABT")?"selected":""}>ABT Parcel Express (Spares & Implements)</option>
            <option value="KPN Heavy Haulers" ${e.transporterName?.includes("KPN")?"selected":""}>KPN Heavy Haulers (Multi-axle Trailer)</option>
            <option value="Direct Farm Delivery (Vels Yard Truck)" ${e.transporterName?.includes("Direct")?"selected":""}>Direct Farm Delivery (Vels Dedicated Yard Truck)</option>
            <option value="Customer / Dealer Self-Pick" ${e.transporterName?.includes("Self")?"selected":""}>Customer / Dealer Self-Pick at Coimbatore Yard</option>
          </select>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div>
            <label style="display:block; font-size:12px; font-weight:600; color:#475569; margin-bottom:4px;">Lorry Bilty / LR Number *</label>
            <input type="text" id="log-lr" value="${d(e.lrNumber||e.tracking||"")}" placeholder="e.g. LR-VRL-84291" style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:13px; box-sizing:border-box;" required />
          </div>
          <div>
            <label style="display:block; font-size:12px; font-weight:600; color:#475569; margin-bottom:4px;">Vehicle Number</label>
            <input type="text" id="log-vehicle" value="${d(e.vehicleNumber||"TN-38-BZ-4921")}" placeholder="e.g. TN-38-BZ-4921" style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:13px; box-sizing:border-box;" />
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div>
            <label style="display:block; font-size:12px; font-weight:600; color:#475569; margin-bottom:4px;">E-Way Bill Number</label>
            <input type="text" id="log-eway" value="${d(e.ewayBillNumber||"")}" placeholder="e.g. 2418 9032 8841" style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:13px; box-sizing:border-box;" />
          </div>
          <div>
            <label style="display:block; font-size:12px; font-weight:600; color:#475569; margin-bottom:4px;">Driver Mobile Number</label>
            <input type="text" id="log-driver" value="${d(e.driverPhone||"")}" placeholder="e.g. +91 98421 77201" style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:13px; box-sizing:border-box;" />
          </div>
        </div>

        <div>
          <label style="display:block; font-size:12px; font-weight:600; color:#475569; margin-bottom:4px;">Dispatch Yard / Hub</label>
          <select id="log-yard" class="form-input" style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:13px;">
            <option value="dc">Coimbatore Central Machinery Depot & Yard (HQ)</option>
            <option value="madurai">Madurai Regional Spares Hub</option>
            <option value="trichy">Trichy Delta Haulage Yard</option>
          </select>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:8px;">
          <button type="button" class="btn btn--secondary btn-log-dismiss" style="padding:8px 16px; border-radius:8px; border:1px solid #cbd5e1; background:#fff; cursor:pointer;">Cancel</button>
          <button type="submit" class="btn btn--primary" style="padding:8px 18px; border-radius:8px; background:#0284c7; color:#fff; border:none; cursor:pointer; font-weight:600;">Save Logistics Details</button>
        </div>
      </form>
    </div>
  `,document.body.appendChild(a);try{a.showModal()}catch{}y.fromTo(a.querySelector(".order-action-dialog"),{scale:.95,opacity:0},{scale:1,opacity:1,duration:.25});function i(){y.to(a,{opacity:0,duration:.15,onComplete:()=>{try{a.close()}catch{}a.remove()}})}a.querySelector(".btn-close-action")?.addEventListener("click",i),a.querySelector(".btn-log-dismiss")?.addEventListener("click",i),a.addEventListener("click",n=>{n.target===a&&i()}),a.querySelector("#edit-logistics-form")?.addEventListener("submit",async n=>{n.preventDefault();const r=a.querySelector('button[type="submit"]'),l=a.querySelector("#log-transporter").value,c=a.querySelector("#log-lr").value.trim();if(e._liveOrderId&&e._apiStatus==="PACKED")try{r&&(r.disabled=!0),await Me(e._liveOrderId,{status:"SHIPPED",courierName:l,trackingNumber:c||void 0,note:`Dispatched via ${l}${c?` (${c})`:""}`}),e.status="shipped",e._apiStatus="SHIPPED"}catch(u){r&&(r.disabled=!1),v(u?.message||"Failed to update shipment tracking on server",{ico:"alert"});return}e.transporterName=l,e.carrier=l,e.lrNumber=c,e.tracking=c,e.vehicleNumber=a.querySelector("#log-vehicle").value.trim(),e.ewayBillNumber=a.querySelector("#log-eway").value.trim(),e.driverPhone=a.querySelector("#log-driver").value.trim(),v(`Logistics updated for ${e.number} &bull; ${e.transporterName}`,{ico:"truck"}),i(),t()})}function La(e,t){let s=document.getElementById("order-action-modal-overlay");s&&s.remove();let a=document.createElement("dialog");a.id="order-action-modal-overlay",a.className="gst-inv-overlay";let i=(e.lines||[]).map((r,l)=>{let c=ra(r.productId),u=r.name||c?.name||`Product Line #${l+1}`;return`<option value="${r.productId}" data-price="${r.price}" data-max="${r.qty}">${d(u)} (Qty: ${r.qty} &bull; ₹${r.price.toLocaleString("en-IN")})</option>`}).join("");a.innerHTML=`
    <div class="order-action-dialog" style="max-width: 520px;">
      <header class="order-action-head">
        <div style="display:flex; align-items:center; gap:10px;">
          <div style="background:#fef3c7; color:#d97706; width:36px; height:36px; border-radius:10px; display:grid; place-items:center; font-weight:700;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
          </div>
          <div>
            <h3 style="margin:0; font-size:16px; font-weight:700; color:#1e293b;">Warranty Return or Replacement</h3>
            <small style="color:#64748b;">Order ${d(e.number)} &bull; Farm Machine Service Protocol</small>
          </div>
        </div>
        <button type="button" class="btn-close-action" style="background:none; border:none; cursor:pointer; color:#64748b;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </header>

      <form id="return-replace-form" style="padding:18px 20px; display:flex; flex-direction:column; gap:12px;">
        <div>
          <label style="display:block; font-size:12px; font-weight:600; color:#475569; margin-bottom:4px;">Select Machinery / Part Item *</label>
          <select id="ret-product" class="form-input" style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:13px;" required>
            ${i}
          </select>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div>
            <label style="display:block; font-size:12px; font-weight:600; color:#475569; margin-bottom:4px;">Request Type *</label>
            <select id="ret-kind" class="form-input" style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:13px;">
              <option value="replace">Warranty Exchange / Replacement</option>
              <option value="refund">Commercial Return & Refund</option>
            </select>
          </div>
          <div>
            <label style="display:block; font-size:12px; font-weight:600; color:#475569; margin-bottom:4px;">Quantity to Return</label>
            <input type="number" id="ret-qty" value="1" min="1" max="50" style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:13px; box-sizing:border-box;" required />
          </div>
        </div>

        <div>
          <label style="display:block; font-size:12px; font-weight:600; color:#475569; margin-bottom:4px;">Reason for Claim *</label>
          <select id="ret-reason-select" class="form-input" style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:13px;" required>
            <option value="PTO Spline Size Incompatible with Implement Header">PTO Spline Size Incompatible with Implement Header (Exchange for 6/21 spline)</option>
            <option value="Blade Bolt Thread Defect During Assembly">Rotavator Blade Bolt Thread Defect During Assembly</option>
            <option value="Hydraulic Pump Low Flow Under Field Load">Hydraulic Pump Low Flow Under Field Load (Warranty Inspection)</option>
            <option value="Implement Hitch Category Mismatch (Cat-1 vs Cat-2)">Implement Hitch Category Mismatch (Cat-1 vs Cat-2)</option>
            <option value="Farmer Cancelled Field Demonstration Request">Customer Found Implement Incompatible with Land Terrain</option>
          </select>
        </div>

        <div>
          <label style="display:block; font-size:12px; font-weight:600; color:#475569; margin-bottom:4px;">Field Engineer Notes</label>
          <textarea id="ret-notes" rows="2" placeholder="Describe inspection findings or replacement dispatch instructions..." style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:12px; box-sizing:border-box;"></textarea>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:8px;">
          <button type="button" class="btn btn--secondary btn-ret-dismiss" style="padding:8px 16px; border-radius:8px; border:1px solid #cbd5e1; background:#fff; cursor:pointer;">Cancel</button>
          <button type="submit" class="btn btn--primary" style="padding:8px 18px; border-radius:8px; background:#d97706; color:#fff; border:none; cursor:pointer; font-weight:600;">Create Warranty Return Ticket</button>
        </div>
      </form>
    </div>
  `,document.body.appendChild(a);try{a.showModal()}catch{}y.fromTo(a.querySelector(".order-action-dialog"),{scale:.95,opacity:0},{scale:1,opacity:1,duration:.25});function n(){y.to(a,{opacity:0,duration:.15,onComplete:()=>{try{a.close()}catch{}a.remove()}})}a.querySelector(".btn-close-action")?.addEventListener("click",n),a.querySelector(".btn-ret-dismiss")?.addEventListener("click",n),a.addEventListener("click",r=>{r.target===a&&n()}),a.querySelector("#return-replace-form")?.addEventListener("submit",r=>{r.preventDefault();let l=a.querySelector("#ret-product"),c=l.value,u=l.selectedOptions[0],p=Number(u.dataset.price||5e3),o=Number(a.querySelector("#ret-qty").value||1),m=a.querySelector("#ret-reason-select").value,g=a.querySelector("#ret-notes").value.trim(),C={id:`ret-agro-${Date.now().toString(36)}`,number:`RMA-${Math.floor(4422+Math.random()*900)}`,orderId:e.id,customerId:e.customerId,productId:c,qty:o,refund:p*o,status:"requested",createdAt:Date.now(),reason:g?`${m} (Note: ${g})`:m};w.returns=w.returns||[],w.returns.unshift(C),v("Warranty Return ticket generated! Added to Returns board",{ico:"box"}),n(),t(),window.navigateTo?.("/orders/returns")})}function Sa(e,t){let s=document.getElementById("order-action-modal-overlay");s&&s.remove();let a=document.createElement("dialog");a.id="order-action-modal-overlay",a.className="gst-inv-overlay",a.innerHTML=`
    <div class="order-action-dialog" style="max-width: 480px;">
      <header class="order-action-head">
        <div style="display:flex; align-items:center; gap:10px;">
          <div style="background:#f0fdf4; color:#15803d; width:36px; height:36px; border-radius:10px; display:grid; place-items:center; font-weight:700;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          </div>
          <div>
            <h3 style="margin:0; font-size:16px; font-weight:700; color:#1e293b;">Change Machinery Dispatch Status</h3>
            <small style="color:#64748b;">Order ${d(e.number)} &bull; Current: <strong>${d(e.status)}</strong></small>
          </div>
        </div>
        <button type="button" class="btn-close-action" style="background:none; border:none; cursor:pointer; color:#64748b;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </header>

      <form id="update-status-form" style="padding:18px 20px; display:flex; flex-direction:column; gap:12px;">
        <div>
          <label style="display:block; font-size:12px; font-weight:600; color:#475569; margin-bottom:4px;">Target Stage *</label>
          <select id="target-status-select" class="form-input" style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:13px;" required>
            <option value="new" ${e.status==="new"?"selected":""}>1. Booking Confirmed (Token Advance Received)</option>
            <option value="picking" ${e.status==="picking"?"selected":""}>2. PDI Inspection (Tractor Engine & Hydraulic Testing)</option>
            <option value="packed" ${e.status==="packed"?"selected":""}>3. PDI Cleared & Staged for Flatbed Truck</option>
            <option value="shipped" ${e.status==="shipped"?"selected":""}>4. In Transit (Heavy Logistics / Flatbed Truck)</option>
            <option value="delivered" ${e.status==="delivered"?"selected":""}>5. Delivered & Field Demo Completed</option>
            <option value="cancelled" ${e.status==="cancelled"?"selected":""}>Cancelled</option>
          </select>
        </div>

        <div>
          <label style="display:block; font-size:12px; font-weight:600; color:#475569; margin-bottom:4px;">Inspector / Supervisor Name</label>
          <input type="text" id="status-by" value="Chief PDI Inspector" placeholder="e.g. Chief PDI Inspector" style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:13px; box-sizing:border-box;" />
        </div>

        <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:8px;">
          <button type="button" class="btn btn--secondary btn-status-dismiss" style="padding:8px 16px; border-radius:8px; border:1px solid #cbd5e1; background:#fff; cursor:pointer;">Cancel</button>
          <button type="submit" class="btn btn--primary" style="padding:8px 18px; border-radius:8px; background:#166534; color:#fff; border:none; cursor:pointer; font-weight:600;">Update Status</button>
        </div>
      </form>
    </div>
  `,document.body.appendChild(a);try{a.showModal()}catch{}y.fromTo(a.querySelector(".order-action-dialog"),{scale:.95,opacity:0},{scale:1,opacity:1,duration:.25});function i(){y.to(a,{opacity:0,duration:.15,onComplete:()=>{try{a.close()}catch{}a.remove()}})}a.querySelector(".btn-close-action")?.addEventListener("click",i),a.querySelector(".btn-status-dismiss")?.addEventListener("click",i),a.addEventListener("click",n=>{n.target===a&&i()}),a.querySelector("#update-status-form")?.addEventListener("submit",async n=>{n.preventDefault();const r=a.querySelector('button[type="submit"]');let l=a.querySelector("#target-status-select").value,c=a.querySelector("#status-by").value.trim()||"Admin";if(e._liveOrderId){const p={picking:"CONFIRMED",packed:"PACKED",shipped:"SHIPPED",delivered:"DELIVERED",cancelled:"CANCELLED"}[l];if(!p){v("Live API orders start Confirmed/Placed; select PDI (Confirm), Shipped, Delivered, or Cancelled.",{ico:"info"});return}try{r&&(r.disabled=!0),await Me(e._liveOrderId,{status:p,note:`Updated by ${c}`,...p==="SHIPPED"&&e.transporterName?{courierName:e.transporterName}:{},...p==="SHIPPED"&&e.lrNumber?{trackingNumber:e.lrNumber}:{}}),e._apiStatus=p}catch(o){r&&(r.disabled=!1),v(o?.message||"Status transition rejected by server",{ico:"alert"});return}}e.status=l,e.history=e.history||[],e.history.push({at:Date.now(),to:l,by:c}),v(`Order ${e.number} moved to ${l.toUpperCase()}`,{ico:"check"}),i(),t()})}let ct=[],_=[],le=[],P="all",Ne="",X=null,ue=null;function Ea(e){const t=e.payment?.status||(e.status==="CANCELLED"?"FAILED":"PENDING");let s="pending";return t==="PAID"||t==="COD_COLLECTED"?s="successful":t==="REFUNDED"?s="refunded":t==="FAILED"&&(s="failed"),{id:`api-pay-${e.id}`,txnNumber:e.payment?.gatewayPaymentId||e.payment?.gatewayOrderId||`TXN-${e.orderNumber}`,orderId:`api-${e.id}`,orderNumber:e.orderNumber,customerId:`cust-${e.customerId}`,customerName:e.customer?.fullName||e.shippingAddress.fullName||"Customer",customerType:"farmer",amount:e.payment?.amount??e.totals.grandTotal,paymentMode:e.paymentMethod==="COD"?"Cash on Delivery":e.payment?.gatewayMethod||"Razorpay / Online",gateway:e.payment?.gateway||(e.paymentMethod==="COD"?"Cash / Logistics":"Razorpay"),bankRef:e.payment?.gatewayPaymentId||e.payment?.gatewayOrderId||e.orderNumber,status:s,createdAt:new Date(e.payment?.paidAt||e.placedAt||e.createdAt||Date.now()).getTime(),isReconciled:!1}}async function Ra(){return ue||(ue=(async()=>{try{_=ct=(await vt()).filter(e=>e.payment).map(Ea),le=(Ve.returnRequests??[]).filter(e=>e.action!=="REPLACE"&&e.refundStatus).map(e=>({id:String(e.id),refundNumber:e.returnNumber,orderNumber:e.orderNumber,customerId:"",customerName:_.find(t=>t.orderNumber===e.orderNumber)?.customerName??"—",amount:e.refundAmount??e.items.reduce((t,s)=>t+s.amount,0),reason:e.reason,status:e.status==="REFUNDED"?"processed":e.status==="REJECTED"?"rejected":"pending_approval",mode:"Original payment method",utrNumber:e.refundReference,createdAt:Date.parse(e.createdAt),processedAt:e.completedAt?Date.parse(e.completedAt):void 0})),X&&Xe(X)}catch{_=ct=[],X&&Xe(X),v("Could not load payments.",{ico:"alert"})}finally{ue=null}})(),ue)}function Dt(e){return new Date(e).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})}function Ta(){const e=_.filter(n=>n.status==="successful").reduce((n,r)=>n+r.amount,0),t=_.filter(n=>n.status==="pending").reduce((n,r)=>n+r.amount,0),s=le.filter(n=>n.status==="processed").reduce((n,r)=>n+r.amount,0),a=_.filter(n=>n.status==="successful").length,i=_.length>0?Math.round(a/_.length*100):0;return{totalCollected:e,pendingAmount:t,totalRefunded:s,settlementRate:i,totalTxns:_.length,failedCount:_.filter(n=>n.status==="failed").length,pendingCount:_.filter(n=>n.status==="pending").length}}function Ge(e){X=e,Xe(e),Ra()}function Xe(e){e.innerHTML=`
    <div class="ps-container">
      <!-- Sub-header -->
      <div class="ps-header">
        <div class="ps-header__title-group">
          <h2>
            <span>💳 Payment Management & Audit</span>
            <span class="tag" style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; font-size:12px; font-weight:700;">Section 15</span>
          </h2>
          <p>Reconcile commercial transactions, track bank UTRs, monitor customer refunds and verify gateway settlements.</p>
        </div>
        <div class="ps-header__actions">
          <button type="button" class="btn btn--ghost" id="ps-reconcile-all-btn">
            <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>
            Reconcile All Accounts
          </button>
          <button type="button" class="btn btn--ghost" id="ps-export-csv-btn">
            <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Export Ledger CSV
          </button>
          <button type="button" class="btn btn--primary" id="ps-new-payment-btn">
            <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Record Manual Receipt
          </button>
        </div>
      </div>

      <!-- KPI Stat Cards -->
      <div class="ps-kpi-grid" id="ps-kpis">
        ${Na()}
      </div>

      <!-- Filter & Search Toolbar -->
      <div class="ps-toolbar">
        <div class="ps-filters" id="ps-filter-pills">
          ${Da()}
        </div>
        <div class="ps-search-box">
          <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" id="ps-search-input" placeholder="Search Txn ID, Order, UTR, Customer..." value="${d(Ne)}" />
        </div>
      </div>

      <!-- Main Ledger Table -->
      <div class="ps-table-card">
        <div class="ps-table-wrapper" id="ps-table-container">
          ${At()}
        </div>
      </div>

      <!-- Refunds Section -->
      ${Aa()}
    </div>

    <!-- Modals Container -->
    <div id="ps-modals"></div>
  `,Ia(e)}function Na(){const e=Ta();return`
    <div class="ps-kpi-card">
      <div class="ps-kpi-card__label">
        <span>Total Collected Revenue</span>
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
      </div>
      <div class="ps-kpi-card__value" style="color: #059669;">₹${(e.totalCollected/1e5).toFixed(2)} L</div>
      <div class="ps-kpi-card__meta">
        <span class="ps-trend--up">↑ +18.4%</span>
        <span>vs last fiscal month</span>
      </div>
    </div>

    <div class="ps-kpi-card">
      <div class="ps-kpi-card__label">
        <span>Settlement Success Rate</span>
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
      </div>
      <div class="ps-kpi-card__value">${e.settlementRate}%</div>
      <div class="ps-kpi-card__meta">
        <span>${e.totalTxns-e.failedCount} cleared / ${e.totalTxns} gateway attempts</span>
      </div>
    </div>

    <div class="ps-kpi-card">
      <div class="ps-kpi-card__label">
        <span>Pending Bank Clearance</span>
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      </div>
      <div class="ps-kpi-card__value" style="color: #d97706;">₹${e.pendingAmount.toLocaleString("en-IN")}</div>
      <div class="ps-kpi-card__meta">
        <span class="ps-trend--warn">● ${e.pendingCount} demand draft in T+1 transit</span>
      </div>
    </div>

    <div class="ps-kpi-card">
      <div class="ps-kpi-card__label">
        <span>Active Refunds & Credit Notes</span>
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
      </div>
      <div class="ps-kpi-card__value" style="color: #7c3aed;">₹${e.totalRefunded.toLocaleString("en-IN")}</div>
      <div class="ps-kpi-card__meta">
        <span>${le.length} warranty / cancellation adjustments</span>
      </div>
    </div>
  `}function Da(){const e={all:_.length,successful:_.filter(t=>t.status==="successful").length,pending:_.filter(t=>t.status==="pending").length,failed:_.filter(t=>t.status==="failed").length,refunds:le.length};return`
    <button type="button" class="ps-filter-pill ${P==="all"?"active":""}" data-filter="all">
      All Transactions <span class="count">${e.all}</span>
    </button>
    <button type="button" class="ps-filter-pill ${P==="successful"?"active":""}" data-filter="successful">
      ✓ Settled <span class="count">${e.successful}</span>
    </button>
    <button type="button" class="ps-filter-pill ${P==="pending"?"active":""}" data-filter="pending">
      ⏳ In Clearance <span class="count">${e.pending}</span>
    </button>
    <button type="button" class="ps-filter-pill ${P==="failed"?"active":""}" data-filter="failed">
      ✕ Failed / Timed out <span class="count">${e.failed}</span>
    </button>
    <button type="button" class="ps-filter-pill ${P==="refunds"?"active":""}" data-filter="refunds">
      ↺ Refunds & RMA <span class="count">${e.refunds}</span>
    </button>
  `}function At(){let e=[..._];if(P==="successful")e=e.filter(t=>t.status==="successful");else if(P==="pending")e=e.filter(t=>t.status==="pending");else if(P==="failed")e=e.filter(t=>t.status==="failed");else if(P==="refunds")return'<div style="padding: 24px; text-align: center; color: var(--muted);">See the Refunds & Warranty Adjustments table below.</div>';if(Ne.trim()){const t=Ne.toLowerCase().trim();e=e.filter(s=>s.txnNumber.toLowerCase().includes(t)||s.orderNumber.toLowerCase().includes(t)||s.customerName.toLowerCase().includes(t)||s.bankRef.toLowerCase().includes(t)||s.gateway.toLowerCase().includes(t))}return e.length===0?`
      <div style="padding: 48px 24px; text-align: center; color: var(--muted);">
        <p style="font-size: 15px; font-weight: 600; margin: 0 0 6px 0;">No matching transactions found</p>
        <p style="font-size: 13px; margin: 0;">Try adjusting your search query or status filter.</p>
      </div>
    `:`
    <table class="ps-table">
      <thead>
        <tr>
          <th>Transaction ID</th>
          <th>Order Ref</th>
          <th>Customer & Channel</th>
          <th>Amount</th>
          <th>Mode & Gateway</th>
          <th>Bank UTR / Ref</th>
          <th>Status</th>
          <th>Reconciliation</th>
          <th style="text-align: right;">Actions</th>
        </tr>
      </thead>
      <tbody>
        ${e.map(t=>`
          <tr data-txn-id="${t.id}">
            <td>
              <strong style="font-family: var(--mono); font-size: 13px;">${d(t.txnNumber)}</strong>
              <div style="font-size: 11px; color: var(--muted);">${Dt(t.createdAt)}</div>
            </td>
            <td>
              <a href="#/orders/all" style="font-weight: 700; color: var(--primary); font-family: var(--mono);">${d(t.orderNumber)}</a>
            </td>
            <td>
              <div style="font-weight: 600;">${d(t.customerName)}</div>
              <div>
                ${t.customerType==="dealer"?'<span class="tag tag--dealer" style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; font-size:10px; font-weight:700;">🏢 Dealer Bulk</span>':'<span class="tag tag--farmer" style="background:#ecfdf5; color:#047857; border:1px solid #a7f3d0; font-size:10px; font-weight:700;">👨‍🌾 Farmer Direct</span>'}
              </div>
            </td>
            <td>
              <strong style="font-size: 14px; font-feature-settings: 'tnum';">₹${t.amount.toLocaleString("en-IN")}</strong>
            </td>
            <td>
              <div style="font-weight: 600;">${d(t.paymentMode)}</div>
              <div style="font-size: 11px; color: var(--muted);">${d(t.gateway)}</div>
            </td>
            <td>
              <code style="font-size: 11px; padding: 2px 6px; background: var(--surface-2); border-radius: 4px; border: 1px solid var(--border);">${d(t.bankRef)}</code>
              ${t.failureReason?`<div style="font-size: 11px; color: #dc2626; max-width: 200px; margin-top: 4px;">⚠️ ${d(t.failureReason)}</div>`:""}
            </td>
            <td>
              ${It(t.status)}
            </td>
            <td>
              ${t.isReconciled?'<span class="ps-recon-pill ps-recon--yes">✓ Reconciled</span>':'<span class="ps-recon-pill ps-recon--no">No bank data</span>'}
            </td>
            <td style="text-align: right; white-space: nowrap;">
              <button type="button" class="btn btn--ghost btn--sm ps-btn-view-txn" data-id="${t.id}" title="View Details">
                Details
              </button>
              
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `}function It(e){switch(e){case"successful":return'<span class="ps-badge ps-badge--green">✓ Settled</span>';case"pending":return'<span class="ps-badge ps-badge--amber">⏳ In Clearance</span>';case"failed":return'<span class="ps-badge ps-badge--red">✕ Failed</span>';case"refunded":return'<span class="ps-badge ps-badge--purple">↺ Refunded</span>'}}function Aa(){return`
    <div style="margin-top: 24px;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
        <h3 style="margin: 0; font-size: 16px; font-weight: 700; color: var(--text); display: flex; align-items: center; gap: 8px;">
          <span>🔄 Warranty Refunds & Dealer Credit Notes</span>
          <span class="tag" style="background:#f3e8ff; color:#7e22ce; font-size:11px;">${le.length} Records</span>
        </h3>
        <span style="font-size: 12px; color: var(--muted);">Automated reconciliation with RMA returns</span>
      </div>

      <div class="ps-table-card">
        <div class="ps-table-wrapper">
          <table class="ps-table">
            <thead>
              <tr>
                <th>Refund Ref</th>
                <th>Order Ref</th>
                <th>Customer</th>
                <th>Refund Amount</th>
                <th>Reason</th>
                <th>Mode & Voucher</th>
                <th>Status</th>
                <th style="text-align: right;">Action</th>
              </tr>
            </thead>
            <tbody>
              ${le.map(e=>`
                <tr>
                  <td><strong style="font-family: var(--mono);">${d(e.refundNumber)}</strong></td>
                  <td><a href="#/orders/all" style="font-weight: 700; color: var(--primary); font-family: var(--mono);">${d(e.orderNumber)}</a></td>
                  <td><strong>${d(e.customerName)}</strong></td>
                  <td><strong style="color: #7c3aed; font-feature-settings: 'tnum';">₹${e.amount.toLocaleString("en-IN")}</strong></td>
                  <td style="max-width: 280px; font-size: 12px;">${d(e.reason)}</td>
                  <td>
                    <div><strong>${d(e.mode)}</strong></div>
                    <code style="font-size: 11px;">${d(e.utrNumber||"Pending Issuance")}</code>
                  </td>
                  <td>
                    ${e.status==="processed"?'<span class="ps-badge ps-badge--green">✓ Settled</span>':'<span class="ps-badge ps-badge--amber">⏳ Pending Approval</span>'}
                  </td>
                  <td style="text-align: right;">
                    ${e.status==="pending_approval"?'<a href="/orders/returns">View returns</a>':'<span style="font-size: 12px; color: #059669; font-weight: 600;">Disbursed</span>'}
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `}function Ia(e){e.querySelectorAll("#ps-new-payment-btn,#ps-reconcile-all-btn").forEach(a=>a.remove()),e.querySelectorAll(".ps-filter-pill").forEach(a=>{a.addEventListener("click",()=>{P=a.dataset.filter,Ma()})});const t=e.querySelector("#ps-search-input");t&&t.addEventListener("input",a=>{Ne=a.target.value;const i=e.querySelector("#ps-table-container");i&&(i.innerHTML=At(),ut(e))});const s=e.querySelector("#ps-export-csv-btn");s&&s.addEventListener("click",()=>{Oa()}),ut(e)}function ut(e){e.querySelectorAll(".ps-btn-view-txn").forEach(t=>{t.addEventListener("click",()=>{const s=t.dataset.id,a=_.find(i=>i.id===s);a&&Pa(a)})})}function Ma(){X&&Ge(X)}function Oa(){const e=["Transaction ID","Order Ref","Customer","Customer Type","Amount (INR)","Payment Mode","Gateway","Bank UTR","Status","Reconciled","Date"],t=_.map(r=>[r.txnNumber,r.orderNumber,`"${r.customerName.replace(/"/g,'""')}"`,r.customerType,r.amount,r.paymentMode,r.gateway,r.bankRef,r.status,r.isReconciled?"YES":"",new Date(r.createdAt).toISOString()]),s=[e.join(","),...t.map(r=>r.join(","))].join(`
`),a=new Blob([s],{type:"text/csv;charset=utf-8;"}),i=URL.createObjectURL(a),n=document.createElement("a");n.href=i,n.download=`Vels_Agro_Payment_Ledger_${new Date().toISOString().slice(0,10)}.csv`,document.body.appendChild(n),n.click(),document.body.removeChild(n),v("Payment Ledger exported to CSV.")}function Pa(e){const t=document.createElement("dialog");t.className="ps-modal",t.innerHTML=`
    <div class="ps-modal__header">
      <h3>
        <svg class="ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
        Transaction Details — ${d(e.txnNumber)}
      </h3>
      <button type="button" class="ps-modal__close" data-close>&times;</button>
    </div>
    <div class="ps-modal__body">
      <div style="background: var(--surface-2); border: 1px solid var(--border); border-radius: 10px; padding: 16px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <span style="font-size: 12px; color: var(--muted); text-transform: uppercase; font-weight: 600;">Remittance Amount</span>
          <div style="font-size: 24px; font-weight: 800; color: #059669; font-feature-settings: 'tnum';">₹${e.amount.toLocaleString("en-IN")}</div>
        </div>
        <div style="text-align: right;">
          <div>${It(e.status)}</div>
          <div style="font-size: 11px; color: var(--muted); margin-top: 4px;">${e.isReconciled?"✓ Bank Reconciled":"Bank data unavailable"}</div>
        </div>
      </div>

      <div class="ps-form-grid" style="font-size: 13px;">
        <div>
          <strong style="color: var(--muted); font-size: 11px; display: block; text-transform: uppercase;">Order Number</strong>
          <span style="font-weight: 700; font-family: var(--mono);">${d(e.orderNumber)}</span>
        </div>
        <div>
          <strong style="color: var(--muted); font-size: 11px; display: block; text-transform: uppercase;">Customer Name</strong>
          <span style="font-weight: 600;">${d(e.customerName)}</span>
        </div>
        <div>
          <strong style="color: var(--muted); font-size: 11px; display: block; text-transform: uppercase;">Payment Method</strong>
          <span>${d(e.paymentMode)}</span>
        </div>
        <div>
          <strong style="color: var(--muted); font-size: 11px; display: block; text-transform: uppercase;">Banking Partner / Gateway</strong>
          <span>${d(e.gateway)}</span>
        </div>
        <div>
          <strong style="color: var(--muted); font-size: 11px; display: block; text-transform: uppercase;">Bank UTR / Transaction Reference</strong>
          <code style="font-weight: 700;">${d(e.bankRef)}</code>
        </div>
        <div>
          <strong style="color: var(--muted); font-size: 11px; display: block; text-transform: uppercase;">Date & Time</strong>
          <span>${Dt(e.createdAt)}</span>
        </div>
      </div>

      ${e.notes?`
        <div style="background: var(--bg); border: 1px solid var(--border); border-radius: 8px; padding: 12px; font-size: 12px;">
          <strong style="color: var(--muted); display: block; margin-bottom: 4px;">Commercial Notes & Purpose:</strong>
          ${d(e.notes)}
        </div>
      `:""}

      ${e.failureReason?`
        <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 12px; font-size: 12px; color: #991b1b;">
          <strong>Failure Diagnostic:</strong> ${d(e.failureReason)}
        </div>
      `:""}
    </div>
    <div class="ps-modal__footer">
      <button type="button" class="btn btn--ghost" data-close>Close</button>
      <button type="button" class="btn btn--primary" id="ps-print-voucher-btn">
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>
        Print Commercial Voucher
      </button>
    </div>
  `,document.body.appendChild(t),t.showModal(),t.querySelectorAll("[data-close]").forEach(a=>{a.addEventListener("click",()=>{t.close(),t.remove()})});const s=t.querySelector("#ps-print-voucher-btn");s&&s.addEventListener("click",()=>{window.print()})}const qa={REQUESTED:["APPROVED","REJECTED"],APPROVED:["PICKED_UP","REJECTED"],PICKED_UP:["RECEIVED"],RECEIVED:["REFUNDED","REPLACED"]};function ke(e,t){const s=t==="returns",a=s?Ve.returnRequests??[]:Ve.shipmentRows??[],i=s?"Returns & replacements":"Courier shipments";e.innerHTML=`<section class="card" style="padding:1.25rem"><h2>${i} (${a.length})</h2>
    <input class="input" type="search" aria-label="Search ${t}" placeholder="Order number or reference">
    <div style="overflow:auto" data-results></div></section>`;const n=e.querySelector("input"),r=e.querySelector("[data-results]");function l(){const c=a.filter(o=>[o.orderNumber,o.returnNumber,o.order?.orderNumber,o.awb,o.courierName,o.status].join(" ").toLowerCase().includes(n.value.trim().toLowerCase()));if(!c.length){r.textContent="No matching "+t+".";return}const u=s?["Return","Order","Items","Reason","Refund","Status","Action"]:["Order","Courier","AWB","Status","Updated","Estimated delivery"],p=o=>d(String(o??"—"));r.innerHTML=`<table style="width:100%;text-align:left"><thead><tr>${u.map(o=>"<th>"+o+"</th>").join("")}</tr></thead>
      <tbody>${c.map(o=>{const m=s?[o.returnNumber,o.orderNumber,o.items.map(C=>C.quantity+" × "+C.productName).join(", "),o.reason,o.refundAmount==null?null:A(o.refundAmount),o.status]:[o.order.orderNumber,o.courierName,o.awb,o.status,new Date(o.updatedAt).toLocaleString("en-IN"),o.estimatedDeliveryDate?.slice(0,10)],g=(qa[o.status]??[]).filter(C=>C!==(o.action==="REPLACE"?"REFUNDED":"REPLACED"));return"<tr>"+m.map(C=>'<td style="padding:12px 6px">'+p(C)+"</td>").join("")+(s?"<td>"+g.map(C=>`<button class="btn btn--ghost" data-step="${C}" data-return="${o.id}">${C.replaceAll("_"," ")}</button>`).join("")+"</td>":"")+"</tr>"}).join("")}</tbody></table>`}n.oninput=l,r.onclick=async c=>{const u=c.target.closest("button");if(!u||u.disabled)return;const p=u.dataset.step,o=a.find(g=>String(g.id)===u.dataset.return);if(!o)return;const m={status:p};if(p==="REJECTED"||p==="REFUNDED"){const g=prompt(p==="REJECTED"?"Reason for rejection":"Reference for the completed refund")?.trim();if(!g)return;m[p==="REJECTED"?"note":"refundReference"]=g}if(confirm(`Update ${o.returnNumber} to ${p}?`)){u.disabled=!0;try{const{data:g}=await Ke("/admin/returns/"+o.id+"/status",{method:"PATCH",body:JSON.stringify(m)});Object.assign(o,g),l()}catch(g){u.disabled=!1,v(g.message||"Update failed.",{ico:"alert"})}}},l()}let pe=null,j=null;async function V(){return pe||(pe=(async()=>{try{await Ba(),N&&!N.hidden&&(W("all")?(He(),L(!1)):W("board")&&ce(!1))}catch{v("Orders could not be refreshed.",{ico:"alert"})}finally{pe=null}})(),pe)}async function Ba(){const e=await vt();pa(w,e)}function ve(e){return xt(e)??null}const pt=["all","board","returns","payments","shipments"];let N,xe="all";const Je=new Set,R=e=>E(`[data-sub="${e}"]`,N),k=e=>E(`[data-k="${e}"]`,N),W=e=>!!N&&!N.hidden&&xe===e,za={wholesale:"Wholesale",online:"Online",studio:"Studio"},Be=e=>{let t=!1;return typeof e=="object"&&e!==null?t=e.orderType==="dealer_wholesale"||e.channel==="wholesale"||e.customerId?.startsWith("dlr-"):t=e==="wholesale",t?'<span class="tag tag--dealer" style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; font-weight:700; font-size:11px;">🏢 Dealer Bulk</span>':'<span class="tag tag--farmer" style="background:#ecfdf5; color:#047857; border:1px solid #a7f3d0; font-weight:700; font-size:11px;">👨‍🌾 Farmer Direct</span>'},$e=e=>D[e].tone==="faint"?"slate":D[e].tone,dt=e=>ve(e.customerId)?.name??"Unknown customer",Mt=e=>e?e.id&&e.id.startsWith("dlr-")?"#/dealers":`#/customers/${e.kind==="stockist"?"stockists":"shoppers"}/${e.id}`:"/customers",de=e=>Tt.includes(e.status)&&e.shipBy<Date.now(),Ha=e=>`${Se(e)}, ${tt(e)}`,Qe=e=>{let t=it(e);return["Today","Tomorrow","Yesterday"].includes(t)?t.toLowerCase():t};function Ot(e,t=3){let s=e.lines.map(a=>ye(a.productId)).filter(a=>!!a);return!s.length&&e.lines.length?`<span class="o-thumbs"><span class="thumb thumb--sm" style="display:grid;place-items:center;background:#f1f5f9;font-size:10px;font-weight:700;color:#475569;">${d((e.lines[0].sku||"SKU").slice(0,4))}</span></span>`:`<span class="o-thumbs">${s.slice(0,t).map(a=>fe(a,"sm")).join("")}${s.length>t?`<span class="o-thumbs__more">+${s.length-t}</span>`:""}</span>`}const ja={new:["Start picking","scan"],picking:["Mark packed","box"],packed:["Ship order","truck"],shipped:["Mark delivered","check"]};function Pt(e,t,s,a,i){let n=$(`[data-stat="${t}"]`,e);if(!n)return;let r=$("[data-count]",n);r&&Number(r.dataset.count)!==s&&(ia(r,s),ne(r));let l=$(".badge",n);l&&a!==void 0&&(l.textContent=a,l.className=`badge badge--${i??"plain"}`,l.hidden=!a)}const ee=()=>E("#drawer");function qt(e){ee().dataset.closing?y.delayedCall(.26,()=>qt(e)):e()}let b=null;const Fa=(e,t)=>!!b&&b.kind===e&&b.id===t&&ee().open&&!ee().dataset.closing;function De(e){return e.status==="cancelled"?Math.max(0,...e.history.map(t=>q.indexOf(t.to))):q.indexOf(e.status)}function Bt(e){let t=De(e),s=e.status==="cancelled";return`<div class="od-steps${s?" is-cancelled":""}" role="list" aria-label="Order progress">
    <span class="od-steps__track" aria-hidden="true"><span class="od-steps__fill"></span></span>
    ${q.map((a,i)=>{let n=[...e.history].reverse().find(l=>l.to===a),r=i<t||i===t&&(a==="delivered"||s);return`<div class="od-step ${r?"is-done":i===t?"is-cur":""}" role="listitem" data-i="${i}"${i===t&&!s?' aria-current="step"':""}>
        <span class="od-step__dot">${f(r?"check":D[a].icon)}</span><b>${D[a].name}</b><small>${n&&i<=t?d(Ha(n.at)):"&nbsp;"}</small></div>`}).join("")}
  </div>`}function zt(e){let t=de(e);return`${kt(e.status)}${e.status==="cancelled"?"":e.paid?K("Paid","good","check"):K("Awaiting payment","warn","clock")}${Be(e.channel)}${t?K(`Late Â· was due ${Qe(e.shipBy)}`,"rose","alert"):""}`}function Ht(e){let t=wa(e.locId),s=e.transporterName||e.carrier||"VRL Logistics (Flatbed Fleet)",a=e.lrNumber||e.tracking||"—",i=e.ewayBillNumber||"—",n=e.vehicleNumber||"—";return`<div><small>Ships from</small><b>${d(t?.name??"Coimbatore Yard")}</b><span>${d(t?.city??"Coimbatore")}</span></div>
    <div class="${de(e)?"is-late":""}"><small>Ship by</small><b>${d(it(e.shipBy))}</b><span>${tt(e.shipBy)}${de(e)?" • late":""}</span></div>
    <div><small>Transporter & LR</small><b>${d(s)}</b><span>LR: <b class="mono">${d(a)}</b></span></div>
    <div><small>E-Way Bill & Vehicle</small><b class="mono">${d(i)}</b><span>${d(n)}</span></div>`}function jt(e){return e.status==="cancelled"?"":`<label class="od-pay__lab"><span class="od-pay__txt"><b>Payment received</b><small>${e.paid?`${A(H(e))} settled${e.channel==="wholesale"?" on account":""}`:e.channel==="wholesale"?"Net 30 invoice — switch on when it lands":"Waiting on the card capture"}</small></span>
    <button type="button" class="switch" role="switch" aria-checked="${e.paid}" aria-label="Payment received" data-do="paid"${e.paid?' aria-disabled="true"':""}></button></label>`}function Ft(e){return[...e.history].reverse().map((t,s)=>`<li class="od-hist__item" data-key="h-${e.history.length-s}" style="--c:var(--${$e(t.to)})"><i></i><span><b>${t.to==="new"?"Order placed":t.to==="cancelled"?"Cancelled":`Moved to ${D[t.to].name}`}</b><small>${d(ka(t.by)||"Vels")} • ${d(lt(t.at))}</small></span></li>`).join("")}function Ut(e){let t=ja[e.status],s=q.indexOf(e.status)<3&&e.status!=="cancelled",a=e.status==="delivered",i=!!(e._liveOrderId&&["PLACED","CONFIRMED","PACKED"].includes(e._apiStatus)&&!e.tracking);return[`<button type="button" class="btn btn--primary" data-do="gst-invoice" style="background:#166534; border-color:#14532d; color:#fff;">${f("doc")} GST Tax Invoice</button>`,i?`<button type="button" class="btn btn--primary" data-do="shiprocket-create" style="background:#5b21b6; border-color:#4c1d95; color:#fff;">${f("truck")} Create Shiprocket Shipment</button>`:"",t?`<button type="button" class="btn btn--secondary" data-do="advance">${f(t[1])}${t[0]}</button>`:"",`<button type="button" class="btn btn--ghost" data-do="change-status">${f("gear")} Change Status</button>`,`<button type="button" class="btn btn--ghost" data-do="edit-logistics">${f("truck")} Edit Logistics</button>`,a?`<button type="button" class="btn btn--ghost" data-do="req-return" style="color:#d97706;">${f("refresh")} Request Return / Replace</button>`:"",s?`<button type="button" class="btn btn--ghost od-cancel" data-do="cancel" style="color:#dc2626;">${f("close")} Cancel order</button>`:""].join("")||`<p class="od-closed">${f(e.status==="cancelled"?"close":"check")}${e.status==="cancelled"?"This order was cancelled — its stock went back on sale.":"Delivered. Nothing left to do on this one."}</p>`}async function he(e,t){const s="/admin/orders/"+t+"/assignment",a=i=>i.name+" · "+i.area+" (#"+i.id+")";try{const{data:i}=await Ke(s),{current:n,dealers:r,editable:l}=i,c=JSON.stringify(i);if(e.dataset.signature===c&&e.querySelector("p"))return;e.dataset.signature=c,e.innerHTML="<h3>Assigned dealer</h3>";const u=document.createElement("p");if(u.textContent=n?[a(n),i.decision,i.reason].filter(Boolean).join(" · "):"Unassigned",e.append(u),!l)return;const p=document.createElement("div");p.style.cssText="display:flex;flex-wrap:wrap;gap:10px;margin-top:10px";const o=document.createElement("select");o.setAttribute("aria-label","Assign dealer"),o.style.cssText="flex:1;min-width:0;padding:10px;border:1px solid var(--line);border-radius:14px;background:var(--surface-2);color:var(--text)",o.add(new Option(r.length?"Select active dealer":"No active dealers",""));for(const g of r)o.add(new Option(a(g),g.id));n&&(o.options[0].disabled=!0,o.add(new Option("Remove assignment","remove")),o.value=r.some(g=>g.id===n.id)?n.id:"");const m=document.createElement("button");m.className="btn btn--primary btn--sm",m.type="button",m.disabled=!0,m.textContent=n?"Reassign":"Assign dealer",o.onchange=()=>{m.disabled=!o.value||o.value===n?.id,m.textContent=o.value==="remove"?"Unassign":n?"Reassign":"Assign dealer"},m.onclick=async()=>{m.disabled=o.disabled=!0;try{await Ke(s,{method:"PATCH",body:JSON.stringify({dealerId:o.value==="remove"?null:o.value,previous:n?.id??null})}),v("Dealer assignment saved",{ico:"check"})}catch(g){v(g.message,{ico:"alert"})}delete e.dataset.signature,await he(e,t)},p.append(o,m),e.append(p)}catch{e.innerHTML='<button class="btn btn--outline btn--sm">Retry dealer assignment</button>',e.querySelector("button").onclick=()=>he(e,t)}}function I(e){let t=ve(e.customerId),s=e.orderType==="dealer_wholesale"||e.channel==="wholesale"||e.customerId?.startsWith("dlr-"),a=e.lines.map(r=>{let l=ye(r.productId);return l?`<div class="row od-line">${fe(l,"md")}<span class="row__txt"><b>${d(l.name)}</b><small>${d(l.size||"")} • <span class="mono">${d(l.sku)}</span></small></span><span class="od-line__q">${G(r.qty)} × ${A(r.price)}</span><b class="od-line__sub">${A(r.qty*r.price)}</b></div>`:r.name||r.sku?`<div class="row od-line"><span class="thumb thumb--md" style="display:grid;place-items:center;background:#f1f5f9;font-size:11px;font-weight:700;color:#475569;">${d((r.sku||"SKU").slice(0,5))}</span><span class="row__txt"><b>${d(r.name||r.sku)}</b><small><span class="mono">${d(r.sku||"")}</span> • HSN ${d(r.hsn||"—")}</small></span><span class="od-line__q">${G(r.qty)} × ${A(r.price)}</span><b class="od-line__sub">${A(r.qty*r.price)}</b></div>`:""}).join(""),i=e.status==="cancelled"&&e.cancellationReason?`<div style="background:#fef2f2; border:1px solid #fecaca; border-radius:10px; padding:12px 14px; margin:12px 0; color:#991b1b;"><div style="font-weight:700; font-size:12px; margin-bottom:2px;">Cancellation Reason:</div><div style="font-size:12.5px;">${d(e.cancellationReason)}</div></div>`:"",n=`
    <div class="od-logistics-box">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
        <strong style="font-size:12px; color:#1e293b;">🚚 Heavy Transport & Dispatch Details</strong>
        <button type="button" class="btn btn--ghost btn--xs" data-do="edit-logistics" style="font-size:11px; padding:3px 8px;">${f("edit")}Edit</button>
      </div>
      <div class="od-logistics-grid">
        <div><small>Transporter:</small><b>${d(e.transporterName||e.carrier||"VRL Logistics")}</b></div>
        <div><small>LR Bilty Number:</small><b class="mono">${d(e.lrNumber||e.tracking||"LR-Pending")}</b></div>
        <div><small>Vehicle Number:</small><b>${d(e.vehicleNumber||"TN-38-BZ-4921")}</b></div>
        <div><small>Driver Phone:</small><b>${d(e.driverPhone||"+91 98421 77201")}</b></div>
        <div><small>E-Way Bill No:</small><b class="mono">${d(e.ewayBillNumber||"2418 9032 8841")}</b></div>
        <div><small>Payment Mode:</small><b>${d(e.paymentMode||(s?"Dealer 30-Day Credit":"NEFT / RTGS"))}</b></div>
      </div>
    </div>
  `;return`<header class="d-head">
    <span class="tile" style="--c:var(--${$e(e.status)})" data-ds="tile">${f("orders")}</span>
    <div>
      <div style="display:flex; align-items:center; gap:8px;">
        <h2 style="margin:0;">${d(e.number)}</h2>
        ${Be(e)}
      </div>
      <small>Placed ${d(lt(e.createdAt))} • ${$a[e.channel]||(s?"Dealer Wholesale":"Farmer Direct")}</small>
    </div>
    <div style="margin-left:auto; display:flex; gap:6px;">
      <button type="button" class="btn btn--primary btn--sm" data-do="gst-invoice" style="background:#166534; color:#fff; border:none; display:inline-flex; align-items:center; gap:4px; font-weight:600;">
        ${f("doc")}GST Invoice
      </button>
    </div>
  </header>
  <div class="d-pills" data-ds="pills">${zt(e)}</div>
  ${e._liveOrderId?'<section class="d-sec" data-assignment>Loading dealer…</section>':" "}
  <div data-ds="steps">${Bt(e)}</div>
  <div data-ds="err" hidden></div>
  ${i}
  <section class="d-sec">
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
      <h3 style="margin:0;">${s?"🏢 Authorized Dealership":"👨‍🌾 Farmer (Direct Customer)"}</h3>
      ${t?.phone?`<small class="mono" style="color:#64748b;">${d(t.phone)}</small>`:""}
    </div>
    <a class="row od-cust" href="${Mt(t)}">
      ${Oe(e.customerId,"md")}
      <span class="row__txt">
        <b>${d(t?.name??"Unknown")}</b>
        <small>${d([t?.contact?`Contact: ${t.contact}`:"",t?`${t.city}, ${t.region}`:""].filter(Boolean).join(" • "))}</small>
      </span>
      ${f("chevR","row__go")}
    </a>
  </section>
  <div class="d-facts" data-ds="facts">${Ht(e)}</div>
  ${n}
  <section class="d-sec">
    <h3>Agricultural Items <span class="od-count">${Y(ge(e),"unit")}</span></h3>
    <div class="rows">${a}</div>
    ${e._shippingCharge!=null?`<div class="od-total"><span>Delivery charge</span><b>${A(e._shippingCharge)}</b></div>`:""}
    <div class="od-total"><span>Order Total (Inc. GST)</span><b>${A(H(e))}</b></div>
  </section>
  <div class="od-pay" data-ds="pay">${jt(e)}</div>
  <section class="d-sec"><h3>Audit & Dispatch History</h3><ol class="od-hist" data-ds="hist">${Ft(e)}</ol></section>
  <footer class="d-actions" data-ds="acts">${Ut(e)}</footer>`}function Wt(e,t,s,a=0){let i=$(".od-steps__fill",e);if(!i)return;let n=u=>Math.max(0,u)/(q.length-1);y.fromTo(i,{scaleX:n(t)},{scaleX:n(s),duration:O(t<0?.9:.7),delay:O(a),ease:"power3.inOut"});let r=S(".od-step",e);if(t<0){Te(r.filter(u=>u.classList.contains("is-done")||u.classList.contains("is-cur")).map(u=>E(".od-step__dot",u)),{from:.5,delay:.15,stagger:.09});return}let l=Math.min(t,s),c=Math.max(t,s);r.slice(l,c+1).forEach((u,p)=>Te(E(".od-step__dot",u),{from:.55,delay:.12+p*.08}))}function Vt(e){let t=T(e),s=`/orders/${xe}`;if(!t){v("That order isnâ€™t in the book any more",{ico:"alert"}),history.replaceState(null,"",s);return}Fa("order",e)||qt(()=>{let{el:a}=ma(I(t),{label:`Order ${t.number}`,wide:!0,onClose:()=>{b?.kind==="order"&&b.id===e&&(b=null),(location.pathname.startsWith(`${s}/${e}`)||location.hash.startsWith(`${s}/${e}`))&&history.replaceState(null,"",s)}});b={kind:"order",id:e,el:a,status:t.status},a.addEventListener("click",i=>Ua(i,e)),t._liveOrderId&&he(a.querySelector("[data-assignment]"),t._liveOrderId),Wt(a,-1,De(t),.2)})}function Ua(e,t){let s=e.target.closest("[data-do]");if(!s)return;let a=T(t);if(!a)return;ie(s);let i=s.dataset.do;if(i==="gst-invoice"||i==="receipt"){if(!a._invoiceId)return v("No invoice issued for this order.",{ico:"alert"});fa(a._invoiceId).then(n=>{const r=document.createElement("dialog");r.style.cssText="width:min(94vw,900px);height:90vh;padding:16px";const l=document.createElement("button");l.className="btn btn--ghost",l.textContent="Close invoice",l.onclick=()=>r.close(),r.onclose=()=>r.remove();const c=document.createElement("iframe");c.title="GST invoice",c.sandbox.add("allow-modals"),c.style.cssText="width:100%;height:90%;border:0;background:white",c.srcdoc=n,r.append(l,c),document.body.append(r),r.showModal()}).catch(()=>v("Invoice could not be loaded.",{ico:"alert"}))}else if(i==="change-status")Sa(a,()=>{b?.el&&(b.el.innerHTML=I(a)),L(!0)});else if(i==="shiprocket-create"){if(!a._liveOrderId||s.disabled)return;const n=s.innerHTML;s.disabled=!0,s.textContent="Creating shipment…",ha(a._liveOrderId).then(async r=>{const l=r.awb?`Shiprocket shipment created (AWB: ${r.awb}${r.courier?` · ${r.courier}`:""})`:`Shiprocket order created (ID #${r.shipmentId}). Assign AWB in Shiprocket.`;v(l,{ico:"check"}),await V();const c=T(t);if(c&&b?.el&&(b.el.innerHTML=I(c),c._liveOrderId)){const u=b.el.querySelector("[data-assignment]");u&&he(u,c._liveOrderId)}}).catch(r=>{const l=r?.message||"Failed to create Shiprocket shipment.";v(l,{ico:"alert"}),Fe(l),s.disabled=!1,s.innerHTML=n})}else if(i==="edit-logistics")_a(a,()=>{b?.el&&(b.el.innerHTML=I(a)),L(!0)});else if(i==="req-return")La(a,()=>{b?.el&&(b.el.innerHTML=I(a)),L(!0)});else if(i==="advance"){if(a._liveOrderId){const r=a.status==="new"?"CONFIRMED":a.status==="picking"?"PACKED":a.status==="packed"?"SHIPPED":a.status==="shipped"?"DELIVERED":null;if(!r)return;Me(a._liveOrderId,{status:r,note:`Advanced from Admin Drawer to ${r}`}).then(async()=>{v(`Order ${a.number} moved to ${r}.`,{ico:"check"}),await V();const l=T(t);l&&b?.el&&(b.el.innerHTML=I(l))}).catch(l=>{const c=l?.message||"Status advance failed";v(c,{ico:"alert"}),Fe(c)});return}let n=nt(t);n?(v(n,{ico:"alert"}),Fe(n)):(b?.el&&(b.el.innerHTML=I(a)),L(!0))}else if(i==="cancel")Ca(a,()=>{b?.el&&(b.el.innerHTML=I(a)),L(!0),a._liveOrderId&&V()});else if(i==="paid")if(a.paid)v("Paid is final here — refunds go through Returns",{ico:"info"});else if(a._liveOrderId){const n=a.paymentMethod==="COD"?"COD_COLLECTED":"PAID";ga(a._liveOrderId,{status:n,gatewayMethod:"manual_admin",note:"Marked paid in Admin Panel"}).then(async()=>{v(`Payment recorded for ${a.number}.`,{ico:"check"}),await V();const r=T(t);r&&b?.el&&(b.el.innerHTML=I(r))}).catch(r=>v(r?.message||"Failed to record payment",{ico:"alert"}))}else ya(t),b?.el&&(b.el.innerHTML=I(a)),L(!0);else i==="copy"&&(a.tracking||a.lrNumber)&&va(a.tracking||a.lrNumber,"Tracking / LR number copied")}function Fe(e){if(!b)return;let t=$('[data-ds="err"]',b.el);t&&(t.hidden=!1,t.innerHTML=`<p class="note note--warn">${f("alert")}<span>${d(e)}</span></p>`,ae()||y.fromTo(t.firstElementChild,{x:-8,opacity:0},{x:0,opacity:1,duration:.6,ease:"elastic.out(1, 0.4)",clearProps:"transform,opacity"}))}function Kt(){if(!b||b.kind!=="order"||!ee().open)return;let e=T(b.id);if(!e){ot();return}let t=b.el,s=(l,c)=>{let u=$(`[data-ds="${l}"]`,t);return u&&(u.innerHTML=c),u},a=b.status,i=a==="cancelled"?-1:q.indexOf(a);s("pills",zt(e)),s("facts",Ht(e)),s("pay",jt(e)),s("acts",Ut(e));let n=$('[data-ds="tile"]',t);n&&n.style.setProperty("--c",`var(--${$e(e.status)})`);let r=$('[data-ds="hist"]',t);if(r&&Pe(r,()=>{r.innerHTML=Ft(e)}),a!==e.status){let l=$('[data-ds="err"]',t);l&&(l.hidden=!0,l.innerHTML=""),s("steps",Bt(e)),Wt(t,Math.max(0,i),De(e)),Te($('[data-ds="pills"] .spill',t))}else{let l=$(".od-steps__fill",t);l&&y.set(l,{scaleX:De(e)/(q.length-1)})}b.status=e.status}let F="all",J="all",ze="",Q=30,te="date",se=-1,z=20;const bt=[[7,"Last 7 days"],[30,"Last 30 days"],[90,"Last 90 days"],[0,"All time"]],Wa=[["number","Order","a-h"],["date","Date","a-h"],["customer","Customer","a-t"],["channel","Channel","a-h"],["items","Items","a-s"],["total","Total","a-r r"],["paid","Paid","a-h"],["status","Status","a-p"]],Va={number:e=>Number(e.number.slice(3))||0,date:e=>e.createdAt,customer:e=>dt(e).toLowerCase(),channel:e=>e.channel,items:e=>ge(e),total:e=>H(e),paid:e=>e.status==="cancelled"?-1:+!!e.paid,status:e=>e.status==="cancelled"?9:q.indexOf(e.status)};function Yt(){let e=w.orders.filter(i=>Tt.includes(i.status)),t=e.filter(i=>i.shipBy<Nt()+qe),s=e.filter(de),a=w.orders.filter(i=>i.channel==="wholesale"&&!i.paid&&i.status!=="cancelled");return[{key:"open",icon:"inbox",ico:"sky",label:"Open orders",value:e.length,badge:`${Y(e.reduce((i,n)=>i+ge(n),0),"unit")}`,tone:"plain"},{key:"today",icon:"truck",ico:"teal",label:"To ship today",value:t.length,badge:s.length?`${s.length} late`:"On time",tone:s.length?"bad":"good"},{key:"month",icon:"dollar",ico:"pine",label:"Revenue this month",value:ba(),fmt:"money"},{key:"unpaid",icon:"receipt",ico:"ochre",label:"Unpaid wholesale",value:a.reduce((i,n)=>i+H(n),0),fmt:"money",badge:Y(a.length,"invoice"),tone:a.length?"warn":"good"}]}function He(){let e=R("all");Yt().forEach(t=>Pt(e,t.key,t.value,t.badge,t.tone))}function Ka(){let e=Q?Date.now()-Q*qe:0,t=ze.trim().toLowerCase();return w.orders.filter(s=>s.createdAt>=e&&(J==="all"||s.channel===J||J==="wholesale"&&s.orderType==="dealer_wholesale"||J==="online"&&s.orderType==="retail_farmer")&&(!t||`${s.number} ${dt(s)} ${s.tracking??""} ${s.invoiceNumber??""} ${s.lrNumber??""} ${s.ewayBillNumber??""}`.toLowerCase().includes(t)))}function Ya(){let e=R("all");e.innerHTML=`${Ct({eyebrow:"Agricultural machinery sales — Authorized dealers & direct farmer bookings",title:"All Machinery & Spares Orders",actions:`<button type="button" class="btn btn--ghost" data-act="export">${f("download")}Export CSV</button><button type="button" class="btn btn--primary magnetic" data-act="new">${f("plus")}New order</button>`,stats:Yt()})}
  <section class="card oa-card" aria-label="Orders">
    <div class="toolbar oa-toolbar">
      <div class="chips" data-k="o-st" role="group" aria-label="Status"></div>
      <span class="toolbar__spacer"></span>
      ${_t("Channel",[["all","All Orders"],["wholesale","🏢 Dealers"],["online","👨‍🌾 Farmers"]],J,"oa-seg")}
      <label class="search oa-search">${f("search")}<input type="search" placeholder="Order #, Farmer, Dealer, LR No, E-Way Bill..." aria-label="Search orders" data-k="o-q" /></label>
      <button type="button" class="btn btn--ghost btn--sm oa-range" data-k="o-range" aria-haspopup="menu" aria-expanded="false">${f("calendar")}<span>${bt.find(t=>t[0]===Q)[1]}</span>${f("down")}</button>
    </div>
    <div class="table-wrap"><table class="table table--stack oa-table" style="--areas:'t r' 's p'"><thead data-k="o-head"></thead><tbody data-k="o-body"></tbody></table></div>
    <div class="oa-foot" data-k="o-foot"></div>
  </section>`,Lt(e),Gt=St(E(".oa-seg",e),t=>{J=t,z=20,L(!0)}),k("o-st").addEventListener("click",t=>{let s=t.target.closest("[data-st]");s&&(ie(s),F=s.dataset.st,z=20,L(!0))}),k("o-q").addEventListener("input",t=>{ze=t.target.value,z=20,L(!0)}),k("o-range").addEventListener("click",t=>{let s=t.currentTarget;oa(s,bt.map(([a,i])=>({label:i,checked:a===Q,onSelect:()=>{a!==Q&&(Q=a,E("span",s).textContent=i,z=20,L(!0))}})),{align:"end"})}),k("o-head").addEventListener("click",t=>{let s=t.target.closest("[data-sort]");if(!s)return;let a=s.dataset.sort;a===te?se=se===1?-1:1:(te=a,se=a==="customer"||a==="channel"?1:-1),L(!0)}),k("o-body").addEventListener("click",t=>{let s=t.target;if(s.closest("a, button"))return;let a=s.closest("tr[data-open]");a&&window.navigateTo(`/orders/all/${a.dataset.open}`)}),k("o-foot").addEventListener("click",t=>{let s=t.target.closest("[data-do]");s&&(s.dataset.do==="more"?(z+=20,L(!0)):mt())}),e.addEventListener("click",t=>{let s=t.target.closest("[data-act]");s&&(ie(s),s.dataset.act==="new"?Et({},s,a=>{window.navigateTo(`/orders/all/${a.id}`)}):s.dataset.act==="export"?la():s.dataset.act==="clear"&&mt())})}function mt(){F="all",ze="",Q=0,z=20;let e=R("all");E('[data-k="o-q"]',e).value="",E('[data-k="o-range"] span',e).textContent="All time",J="all",Gt?.select("all",{silent:!0}),L(!0)}var Gt=null;let Xt=null;function L(e){let t=Ka(),s=ze.trim(),a=new Map([["all",t.length]]);t.forEach(o=>a.set(o.status,(a.get(o.status)??0)+1));let i=k("o-st"),n=["all","new","picking","packed","shipped","delivered","cancelled"];i.children.length?n.forEach(o=>{let m=E(`[data-st="${o}"]`,i);m.setAttribute("aria-pressed",String(o===F));let g=E("b",m),C=a.get(o)??0;g.textContent!==String(C)&&(g.textContent=String(C),ne(g))}):i.innerHTML=n.map(o=>`<button type="button" class="chip" data-st="${o}" aria-pressed="${o===F}">${o==="all"?"":`<i class="dot" style="--c:var(--${$e(o)})"></i>`}${o==="all"?"All":D[o].name} <b data-n="${o}">${a.get(o)??0}</b></button>`).join(""),k("o-head").innerHTML=`<tr>${Wa.map(([o,m,g])=>`<th scope="col" class="${g}"${o===te?` aria-sort="${se>0?"ascending":"descending"}"`:""}><button type="button" data-sort="${o}">${m}${f(o===te&&se>0?"up":"down",o===te?"":"oa-idle")}</button></th>`).join("")}</tr>`;let r=t.filter(o=>F==="all"||o.status===F),l=Va[te];r.sort((o,m)=>{let g=l(o),C=l(m);return(g<C?-1:+(g>C))*se||m.createdAt-o.createdAt});let c=r.slice(0,z),u=k("o-body"),p=c.length?c.map(o=>{let m=ve(o.customerId),g=H(o),C=o.orderType==="dealer_wholesale"||o.channel==="wholesale"||o.customerId?.startsWith("dlr-");return`<tr class="is-link${o.status==="cancelled"?" is-void":""}" data-key="${o.id}" data-open="${o.id}">
      <td class="a-h"><a class="ref oa-no" href="/orders/all/${o.id}">${B(o.number,s)}</a>${de(o)?`<span class="oa-late" title="Past its ship-by time">${f("alert")}</span>`:""}</td>
      <td class="a-h oa-date">${d(Se(o.createdAt))}<small>${d(tt(o.createdAt))}</small></td>
      <td class="a-t"><span class="cell-person">${Oe(o.customerId,"sm")}<span><b>${B(m?.name??"Unknown",s)}</b><small class="oa-city">${d(m?`${m.city}, ${m.region||""}`:"")}</small><small class="oa-sub"><a class="oa-sub__no" href="/orders/all/${o.id}">${B(o.number,s)}</a> • ${d(Se(o.createdAt))} • ${C?"Dealer Bulk":"Farmer Direct"}</small></span></span></td>
      <td class="a-h">${Be(o)}</td>
      <td class="a-s"><span class="oa-items">${Ot(o)}<small>${Y(ge(o),"unit")}</small></span></td>
      <td class="a-r r oa-tot"><b>${A(g)}</b>${o.tracking&&s&&o.tracking.toLowerCase().includes(s.toLowerCase())?`<small class="mono">${B(o.tracking,s)}</small>`:""}</td>
      <td class="a-h">${o.status==="cancelled"?'<span class="oa-dash">—</span>':o.paid?K("Paid","good"):K("Unpaid","warn")}</td>
      <td class="a-p">${kt(o.status)}</td>
    </tr>`}).join(""):`<tr class="oa-empty"><td colspan="8">${w.orders.length?Ee("No orders match",`Nothing ${F==="all"?"":`${D[F].name.toLowerCase()} `}in this view. Widen the dates or clear the search.`,"search",`<button type="button" class="btn btn--ghost btn--sm" data-act="clear">${f("refresh")}Clear filters</button>`):Ee("No orders yet","Orders from stockists, the online shop and the studio land here.","orders",`<button type="button" class="btn btn--primary btn--sm" data-act="new">${f("plus")}New order</button>`)}</td></tr>`;e?Pe(u,()=>{u.innerHTML=p}):u.innerHTML=p,k("o-foot").innerHTML=r.length?`<span>Showing <b>${G(c.length)}</b> of ${Y(r.length,"order")} Â· <b>${be(r.reduce((o,m)=>o+(m.status==="cancelled"?0:H(m)),0))}</b></span>${r.length>z?`<button type="button" class="btn btn--ghost btn--sm" data-do="more">Show ${Math.min(20,r.length-z)} more${f("down")}</button>`:""}`:""}function Ga(){let e=R("all");y.timeline().add(Rt(e),0).add(st(S(".oa-card",e),{y:26}),.15).add(oe(S(".oa-toolbar > *:not(.toolbar__spacer), .oa-toolbar .chip",e),{y:8,stagger:.03}),.3).add(oe(S("tbody tr",e).slice(0,14),{y:12,stagger:.03}),.38)}const Ce=["new","picking","packed","shipped"],Xa={new:"Waiting to pack",picking:"On the floor",packed:"Boxed, label printed",shipped:"With the carrier"};let M="all";const Ze=new Map,Ja=()=>w.orders.filter(e=>e.status==="delivered"&&(e.history.findLast(t=>t.to==="delivered")?.at??0)>=Nt());function Ue(e){let t=w.orders.filter(s=>s.status===e&&(M==="all"||s.channel===M));return e==="shipped"?t.sort((s,a)=>(a.history.findLast(i=>i.to==="shipped")?.at??0)-(s.history.findLast(i=>i.to==="shipped")?.at??0)):t.sort((s,a)=>s.shipBy-a.shipBy||s.createdAt-a.createdAt)}function Qa(e){let t=ve(e.customerId),s=de(e),a=e.history.findLast(n=>n.to==="shipped")?.at,i=e.status==="shipped"?`<span class="ob-ship is-out">${f("truck")}${d(e.carrier?e.carrier.split(" ")[0]??"":"VRL")} · ${a?rt(a):""}</span>`:`<span class="ob-ship${s?" is-late":""}">${f(s?"alert":"clock")}${s?`Late · ${d(it(e.shipBy))}`:`Ship ${/^[a-z]/.test(Qe(e.shipBy))?"":"by "}${d(Qe(e.shipBy))}`}</span>`;return`<article class="ob-card" data-key="${e.id}" data-id="${e.id}" tabindex="0" aria-roledescription="draggable order" aria-label="${d(`${e.number}, ${t?.name??""}, ${be(H(e))}, ${D[e.status].name}${s?", late":""}`)}" aria-describedby="ob-help">
    <div class="ob-card__top"><span class="mono ob-card__no">${d(e.number)}</span>${Be(e)}</div>
    <div class="ob-card__who">${Oe(e.customerId,"sm")}<b>${d(t?.name??"Unknown")}</b></div>
    <div class="ob-card__mid">${Ot(e,4)}<span class="ob-card__fig"><small>${Y(ge(e),"unit")}</small><b>${be(H(e))}</b></span></div>
    <div class="ob-card__foot">${i}${e.paid?"":`<span class="ob-unpaid" title="Awaiting payment">${f("dollar")}</span>`}</div>
  </article>`}function Za(){let e=R("board");e.innerHTML=`<header class="head"><div class="head__lead"><div class="head__text"><p class="head__eyebrow">Pick, pack and ship â€” drag a card to move it on</p><h1 class="head__title" tabindex="-1">Order board</h1></div></div>
      <div class="head__actions">${_t("Channel",[["all","All"],["wholesale","Wholesale"],["online","Online"],["studio","Studio"]],M,"ob-seg")}<button type="button" class="btn btn--primary magnetic" data-act="new">${f("plus")}New order</button></div></header>
    <p class="sr" id="ob-help">Press Enter to open. Arrow Left and Right move the order back or on a stage.</p>
    <div class="ob-note" data-k="b-note" hidden></div>
    <section class="card ob-wrap" aria-label="Order board">
      <div class="ob" data-k="board">
        ${Ce.map(t=>`<section class="ob-col" data-lane="${t}" style="--c:var(--${$e(t)})" aria-labelledby="lane-${t}">
          <header class="ob-col__head"><span class="ob-col__ico">${f(D[t].icon)}</span><span class="ob-col__t"><h2 id="lane-${t}">${D[t].name}</h2><small>${Xa[t]}</small></span><span class="ob-col__fig"><b class="ob-col__n num" data-n="${t}">0</b><small class="num" data-sum="${t}">$0</small></span></header>
          <div class="ob-col__list" data-list="${t}"></div></section>`).join("")}
        <section class="ob-col ob-col--done" data-lane="delivered" style="--c:var(--sage)" aria-labelledby="lane-delivered">
          <header class="ob-col__head"><span class="ob-col__ico">${f("check")}</span><span class="ob-col__t"><h2 id="lane-delivered">Delivered</h2><small>Today</small></span></header>
          <div class="ob-done"><b class="num" data-n="delivered">0</b><small>delivered today</small><a class="btn btn--ghost btn--xs" href="/orders/all">${f("list")}All orders</a><span class="ob-done__drop">${f("check")}Drop to mark delivered</span></div>
        </section>
      </div>
    </section>`,Lt(e),Xt=St(E(".ob-seg",e),t=>{M=t,ce(!0)}),e.addEventListener("click",t=>{let s=t.target.closest("[data-act]");s&&(ie(s),Et({},s,a=>{window.navigateTo(`/orders/board/${a.id}`)}))}),as(k("board"))}let Z=null,Ae=null,Ie=!1;function ce(e){if(h){Ie=!0;return}let t=k("board"),s=()=>Ce.forEach(n=>{let r=Ue(n);E(`[data-list="${n}"]`,t).innerHTML=r.map(Qa).join("")||`<p class="ob-empty">${f(D[n].icon)}${n==="new"?"No new orders":`Nothing ${D[n].name.toLowerCase()}`}</p>`});e?Pe(t,s):s(),[...Ce,"delivered"].forEach(n=>{let r=n==="delivered"?Ja().filter(m=>M==="all"||m.channel===M):Ue(n),l=r.length,c=r.reduce((m,g)=>m+H(g),0),u=Ze.get(n),p=$(`[data-n="${n}"]`,t),o=$(`[data-sum="${n}"]`,t);Ye(p,l,G,{duration:u?.6:1,from:u?void 0:0}),Ye(o,c,be,{duration:u?.7:1.1,from:u?void 0:0}),u&&u.n!==l&&(ne(p),ne($(`[data-lane="${n}"] .ob-col__ico`,t))),Ze.set(n,{n:l,sum:c})});let a=Ce.reduce((n,r)=>n+Ue(r).length,0),i=k("b-note");if(i.hidden=a>0,a||(i.innerHTML=M==="all"?`${f("sparkle")}<span><b>The floor is clear.</b> Every order is out the door â€” new ones land in the first lane.</span>`:`${f("filter")}<span><b>No ${za[M].toLowerCase()} orders in progress.</b> ${M==="studio"?"Studio sales are handed over at the till, so they skip the board.":"Switch the channel back to All to see the rest."}</span><button type="button" class="btn btn--ghost btn--xs" data-k="b-all">Show all</button>`),$('[data-k="b-all"]',i)?.addEventListener("click",()=>{M="all",Xt?.select("all",{silent:!0}),ce(!0)}),Z){let{id:n,ghost:r}=Z;Z=null;let l=$(`.ob-card[data-id="${n}"]`,t);if(l){let c=r.getBoundingClientRect(),u=l.getBoundingClientRect();y.fromTo(l,{x:c.left-u.left+(c.width-u.width)/2,y:c.top-u.top+(c.height-u.height)/2,rotation:Number(y.getProperty(r,"rotation"))||0,scale:1.04,zIndex:5},{x:0,y:0,rotation:0,scale:1,duration:O(.55),ease:"back.out(1.5)",overwrite:!0,clearProps:"transform,zIndex"})}r.remove()}Ae&&=($(`.ob-card[data-id="${Ae}"]`,t)?.focus({preventScroll:!0}),null)}function es(){let e=R("board");y.timeline().add(ca(E(".head__title",e)),0).add(oe(S(".head__eyebrow, .head__actions > *",e),{y:8}),.05).add(st(S(".ob-wrap",e),{y:26}),.12).add(oe(S(".ob-col",e),{y:18,stagger:.07}),.22).add(ua(S(".ob-card",e),{stagger:.05}),.4)}let x=null;var h=null;function ts(e,t,s){let a=e.getBoundingClientRect();if(s<a.top-60||s>a.bottom+60)return null;for(let i of S(".ob-col",e)){let n=i.getBoundingClientRect();if(t>=n.left&&t<=n.right)return i.dataset.lane??null}return null}function as(e){e.addEventListener("pointerdown",t=>{if(t.button!==0||h)return;let s=t.target.closest(".ob-card");!s||t.target.closest("a, button")||(x={card:s,pid:t.pointerId,x:t.clientX,y:t.clientY,type:t.pointerType},t.pointerType==="touch"&&(s.classList.add("is-pressing"),x.timer=y.delayedCall(.35,()=>{x&&ft(e,x.x,x.y)})))}),e.addEventListener("touchmove",t=>{h&&t.preventDefault()},{passive:!1}),e.addEventListener("contextmenu",t=>{(x||h)&&t.preventDefault()}),addEventListener("pointermove",t=>{if(h&&t.pointerId===h.pid){ht(e,t.clientX,t.clientY);return}if(!x||t.pointerId!==x.pid)return;let s=Math.hypot(t.clientX-x.x,t.clientY-x.y);x.type==="touch"?s>8&&_e():s>5&&(ft(e,x.x,x.y),ht(e,t.clientX,t.clientY))}),addEventListener("pointerup",t=>{if(h&&t.pointerId===h.pid){ss(e);return}if(x&&t.pointerId===x.pid){let s=x.card;_e(),s.isConnected&&t.target.closest?.(".ob-card")===s&&window.navigateTo(`/orders/board/${s.dataset.id}`)}}),addEventListener("pointercancel",t=>{h&&t.pointerId===h.pid&&ea(),x&&t.pointerId===x.pid&&_e()}),e.addEventListener("keydown",t=>{let s=t.target.closest(".ob-card");if(!s)return;let a=s.dataset.id,i=T(a);if(!i)return;if(t.key==="Enter"||t.key===" "){t.preventDefault(),window.navigateTo(`/orders/board/${a}`);return}if(t.key!=="ArrowRight"&&t.key!=="ArrowLeft")return;t.preventDefault();let n=q[q.indexOf(i.status)+(t.key==="ArrowRight"?1:-1)];if(!n){gt(s);return}Ae=a;let r=nt(a,n);r&&(Ae=null,gt(s),v(r,{ico:"alert"}))})}function _e(){x&&=(x.timer?.kill(),x.card.classList.remove("is-pressing"),null)}function ft(e,t,s){if(!x||h)return;let a=x.card;x.timer?.kill(),a.classList.remove("is-pressing");let i=T(a.dataset.id??"");if(!i){x=null;return}let n=a.getBoundingClientRect(),r=a.cloneNode(!0);if(r.classList.add("is-ghost"),["tabindex","data-key","aria-describedby","aria-label","aria-roledescription"].forEach(l=>r.removeAttribute(l)),r.setAttribute("aria-hidden","true"),Object.assign(r.style,{left:`${n.left}px`,top:`${n.top}px`,width:`${n.width}px`,height:`${n.height}px`,transformOrigin:`${t-n.left}px ${s-n.top}px`}),document.body.append(r),a.classList.add("is-lifted"),e.classList.add("is-dragging"),S(".ob-col",e).forEach(l=>l.classList.toggle("is-target",l.dataset.lane!==i.status)),h={id:i.id,card:a,ghost:r,from:i.status,sx:t,sy:s,px:t,py:s,lastX:t,over:null,pid:x.pid,qx:y.quickTo(r,"x",{duration:ae()?0:.14,ease:"power3.out"}),qy:y.quickTo(r,"y",{duration:ae()?0:.14,ease:"power3.out"}),qr:y.quickTo(r,"rotation",{duration:ae()?0:.35,ease:"power2.out"})},x=null,y.fromTo(r,{scale:1},{scale:1.05,duration:O(.28),ease:"back.out(2.2)"}),h.qr(2.5),navigator.vibrate&&matchMedia("(pointer: coarse)").matches)try{navigator.vibrate(12)}catch{}y.ticker.add(Qt)}function ht(e,t,s){if(!h)return;h.px=t,h.py=s,h.qx(t-h.sx),h.qy(s-h.sy);let a=t-h.lastX;h.lastX=t,h.qr(y.utils.clamp(-9,9,2.5+a*.7)),Jt(e)}function Jt(e){if(!h)return;let t=ts(e,h.px,h.py);if(t===h.over)return;h.over=t,S(".ob-col",e).forEach(a=>a.classList.toggle("is-over",a.dataset.lane===t&&t!==h.from));let s=t&&t!==h.from?$(`[data-lane="${t}"] .ob-col__ico`,e):null;s&&!ae()&&y.fromTo(s,{scale:.8},{scale:1,duration:.45,ease:"back.out(3)",overwrite:!0,clearProps:"transform"})}function Qt(){if(!h)return;let e=$('[data-k="board"]',N);if(!e)return;let t=e.getBoundingClientRect(),s=!1;e.scrollWidth>e.clientWidth&&(h.px<t.left+48?(e.scrollLeft-=12,s=!0):h.px>t.right-48&&(e.scrollLeft+=12,s=!0));let a=matchMedia("(max-width: 760px)").matches?100:0;h.py<90?(scrollBy(0,-10),s=!0):h.py>innerHeight-a-50&&(scrollBy(0,10),s=!0),s&&(h.over="__",Jt(e))}function Zt(e){y.ticker.remove(Qt),e.classList.remove("is-dragging"),S(".ob-col",e).forEach(t=>t.classList.remove("is-target","is-over"))}function Le(e,t=!1){let s=e.card.getBoundingClientRect(),a=e.ghost.style,i=s.left-parseFloat(a.left),n=s.top-parseFloat(a.top);if(t){let r=e.over?$(`[data-lane="${e.over}"]`,N):null;r&&(r.classList.add("is-reject"),y.delayedCall(.6,()=>r.classList.remove("is-reject")))}y.to(e.ghost,{x:i,y:n,rotation:0,scale:1,duration:O(t?.75:.5),ease:t?"elastic.out(1, 0.55)":"back.out(1.4)",overwrite:!0,onComplete:()=>{e.ghost.remove(),e.card.classList.remove("is-lifted"),Ie&&(Ie=!1,ce(!0))}})}function ss(e){let t=h;if(!t)return;h=null,Zt(e);let s=t.over;if(!s||s===t.from||!T(t.id)){Le(t);return}Z={id:t.id,ghost:t.ghost},Ie=!1;let a=nt(t.id,s);if(a){Z=null,Le(t,!0),v(a,{ico:"alert"});return}Z&&(Z=null,Le(t))}function ea(){let e=h;if(!e)return;h=null;let t=$('[data-k="board"]',N);t&&Zt(t),Le(e)}function gt(e){ae()||y.fromTo(e,{x:-7},{x:0,duration:.55,ease:"elastic.out(1, 0.3)",clearProps:"transform"})}let U="all",et="";const yt=["all","requested","received","restocked","refunded","rejected"],rs=e=>Re[e]==="faint"?"slate":Re[e];function ta(){let e=Date.now()-90*qe,t=w.returns.filter(a=>a.createdAt>=e&&a.status!=="rejected"),s=w.orders.filter(a=>a.createdAt>=e&&(a.status==="shipped"||a.status==="delivered")).length;return{rate:s?new Set(t.map(a=>a.orderId)).size/s:0,n:t.length,sent:s}}function aa(){let e=w.returns.filter(n=>n.status==="requested"||n.status==="received"),t=Date.now()-30*qe,s=w.returns.filter(n=>n.status==="refunded"&&n.createdAt>=t),a=w.returns.filter(n=>n.status==="restocked"&&n.createdAt>=t),i=ta();return[{key:"open",icon:"return",ico:"sky",label:"Open returns",value:e.length,badge:`${e.filter(n=>n.status==="requested").length} to receive`,tone:"plain"},{key:"refund",icon:"dollar",ico:"teal",label:"Refunded Â· 30 days",value:s.reduce((n,r)=>n+r.refund,0),fmt:"money2"},{key:"restock",icon:"box",ico:"sage",label:"Units restocked Â· 30 days",value:a.reduce((n,r)=>n+r.qty,0)},{key:"rate",icon:"trendDown",ico:"ochre",label:"Return rate Â· 90 days",value:i.rate,fmt:"pct1",badge:i.rate<=.03?"Under target":"Over 3% target",tone:i.rate<=.03?"good":"warn"}]}function sa(e,t="btn--xs"){let s=(a,i,n,r)=>`<button type="button" class="btn ${r} ${t}" data-ret="${e.id}:${a}">${f(n)}${i}</button>`;return e.status==="requested"?s("received","Mark received","inbox","btn--soft")+s("rejected","Reject","close","btn--ghost"):e.status==="received"?s("restocked","Restock","box","btn--soft")+s("refunded",`Refund ${be(e.refund)}`,"dollar","btn--primary"):""}function ns(e,t){let s=ye(e.productId),a=T(e.orderId),i=a?xt(a.customerId):void 0,n=sa(e);return`<div class="rt-row" data-key="${e.id}">
    ${s?fe(s,"md"):""}
    <span class="rt-main"><a class="rt-name" href="/orders/returns/${e.id}">${B(s?at(s):"Product",t)}</a>
      <small><span class="mono">${B(e.number,t)}</span> Â· ${a?`<a class="ref rt-ord" href="/orders/all/${a.id}">${B(a.number,t)}</a>`:""} Â· ${B(i?.name??"",t)}</small>
      <span class="rt-reason">${f("info")}${B(e.reason,t)}</span></span>
    <span class="rt-amt"><small>Refund Â· ${G(e.qty)} ${e.qty===1?"unit":"units"}</small><b>${A(e.refund)}</b></span>
    <span class="rt-st">${K(me[e.status],Re[e.status])}<small>${d(rt(e.createdAt))}</small></span>
    <span class="rt-acts">${n||`<span class="rt-done">${f(e.status==="rejected"?"close":"check")}${e.status==="rejected"?"Closed":"Done"}</span>`}</span>
  </div>`}function is(){let e=R("returns");e.innerHTML=`${Ct({eyebrow:"Back from customers â€” check it, then restock or refund",title:"Returns",stats:aa()})}
    <div class="rt-grid">
      <section class="card rt-card" aria-label="Returns">
        <div class="toolbar"><div class="chips" data-k="r-st" role="group" aria-label="Status"></div><span class="toolbar__spacer"></span>
          <label class="search rt-search">${f("search")}<input type="search" placeholder="RMA, order, product or reasonâ€¦" aria-label="Search returns" data-k="r-q" /></label></div>
        <div class="rt-list" data-k="r-list"></div>
      </section>
      <aside class="card rt-side" aria-labelledby="rr-t">
        <header class="card__head"><div><h2 class="card__title" id="rr-t">Return rate</h2><p class="card__sub">Orders sent back against orders shipped, last 90 days</p></div></header>
        <div class="rt-rate"><b class="num" data-k="r-rate">0%</b><span data-k="r-rate-sub"></span></div>
        <span class="meter rt-rate__meter"><span class="meter__fill" data-k="r-rate-fill" style="--c:var(--ochre)"></span><i class="rt-rate__mark" title="3% target" style="--at:.6"></i></span>
        <p class="rt-rate__legend"><span>0%</span><span>Target 3%</span><span>5%</span></p>
        <h3 class="rt-h3">Why things come back</h3>
        <div class="rt-reasons" data-k="r-reasons"></div>
      </aside>
    </div>`,k("r-st").addEventListener("click",t=>{let s=t.target.closest("[data-rs]");s&&(ie(s),U=s.dataset.rs,re(!0))}),k("r-q").addEventListener("input",t=>{et=t.target.value,re(!0)}),e.addEventListener("click",t=>{let s=t.target,a=s.closest("[data-ret]");if(a){ie(a);let[i,n]=a.dataset.ret.split(":");da(i,n);return}s.closest('[data-act="rclear"]')&&(U="all",et="",E('[data-k="r-q"]',e).value="",re(!0))})}function re(e){let t=et.trim(),s=t.toLowerCase(),a=w.returns.filter(p=>{if(!s)return!0;let o=ye(p.productId),m=T(p.orderId);return`${p.number} ${m?.number??""} ${o?at(o):""} ${p.reason} ${m?dt(m):""}`.toLowerCase().includes(s)}),i=k("r-st"),n=p=>p==="all"?a.length:a.filter(o=>o.status===p).length;i.children.length?yt.forEach(p=>{let o=E(`[data-rs="${p}"]`,i);o.setAttribute("aria-pressed",String(p===U));let m=E("b",o);m.textContent!==String(n(p))&&(m.textContent=String(n(p)),ne(m))}):i.innerHTML=yt.map(p=>`<button type="button" class="chip" data-rs="${p}" aria-pressed="${p===U}">${p==="all"?"":`<i class="dot" style="--c:var(--${rs(p)})"></i>`}${p==="all"?"All":me[p]} <b>${n(p)}</b></button>`).join("");let r={requested:0,received:1,restocked:2,refunded:2,rejected:3},l=a.filter(p=>U==="all"||p.status===U).sort((p,o)=>r[p.status]-r[o.status]||o.createdAt-p.createdAt),c=k("r-list"),u=l.length?l.map(p=>ns(p,t)).join(""):w.returns.length?Ee("No returns match",`Nothing ${U==="all"?"":`${me[U].toLowerCase()} `}for that search.`,"search",`<button type="button" class="btn btn--ghost btn--sm" data-act="rclear">${f("refresh")}Clear filters</button>`):Ee("No returns","When a customer sends something back, its RMA shows up here.","return");e?Pe(c,()=>{c.innerHTML=u}):c.innerHTML=u,os(e)}let we=-1;function os(e){let t=ta(),s=k("r-rate");Ye(s,t.rate,l=>xa(l,1),{duration:e?.8:1.3,from:e&&we>=0?void 0:0,delay:e?0:.35}),e&&we>=0&&we!==t.rate&&ne(s),we=t.rate,k("r-rate-sub").innerHTML=`${Y(t.n,"return")} Â· ${Y(t.sent,"order")} shipped`,y.to(k("r-rate-fill"),{scaleX:Math.max(.02,Math.min(1,t.rate/.05)),duration:O(e?.7:1.1),delay:O(e?0:.4),ease:"power3.inOut"});let a=new Map;w.returns.forEach(l=>a.set(l.reason,(a.get(l.reason)??0)+1));let i=[...a.entries()].sort((l,c)=>c[1]-l[1]),n=Math.max(1,...i.map(l=>l[1])),r=k("r-reasons");r.innerHTML=i.length?i.map(([l,c],u)=>`<div class="rt-why"><span>${d(l)}</span><b class="num">${G(c)}</b><span class="meter"><span class="meter__fill" style="--c:var(--${["rose","ochre","ocean","sky","teal","slate"][u%6]})" data-w="${Math.max(.03,c/n)}"></span></span></div>`).join(""):'<p class="rt-none">No returns logged yet.</p>',y.fromTo(S(".rt-why .meter__fill",r),{scaleX:0},{scaleX:(l,c)=>Number(c.dataset.w),duration:O(.9),stagger:O(.06),delay:O(e?0:.45),ease:"power3.inOut"})}function ls(){let e=R("returns");y.timeline().add(Rt(e),0).add(st(S(".rt-card, .rt-side",e),{y:26,stagger:.1}),.15).add(oe(S(".rt-card .chip, .rt-search",e),{y:8,stagger:.03}),.3).add(oe(S(".rt-row",e),{y:12,stagger:.05}),.38)}function ds(e){let t=ye(e.productId),s=T(e.orderId),a=s?ve(s.customerId):void 0,i=["requested","received",e.status==="restocked"||e.status==="refunded"?e.status:"refunded"],n=e.status==="rejected"?0:i.indexOf(e.status);return`<header class="d-head">${t?fe(t,"lg"):""}<div><h2>${d(e.number)}</h2><small>${t?d(at(t)):""}</small></div></header>
    <div class="d-pills" data-ds="pills">${K(me[e.status],Re[e.status])}${K(e.reason,"slate","info")}</div>
    <div class="rd-path${e.status==="rejected"?" is-rejected":""}" data-ds="path">${i.map((r,l)=>`<span class="rd-path__step${l<n||l===n&&l===2?" is-done":l===n?" is-cur":""}"><i>${f(l<n||l===n&&l===2?"check":r==="requested"?"return":r==="received"?"inbox":r==="restocked"?"box":"dollar")}</i>${l===2&&n<2?"Restock or refund":me[r]}</span>`).join('<span class="rd-path__bar" aria-hidden="true"></span>')}</div>
    ${e.status==="rejected"?`<p class="note">${f("info")}<span>Rejected â€” the customer was told why and nothing went back on the shelf.</span></p>`:""}
    <div class="d-facts">
      <div><small>Quantity</small><b>${G(e.qty)}</b><span>${s?.channel==="wholesale"?"One inner carton":"Single unit"}</span></div>
      <div><small>Refund</small><b>${A(e.refund)}</b><span>${e.status==="refunded"?"Paid back":"At the price paid"}</span></div>
      <div><small>Order</small><b>${s?`<a class="rd-link mono" href="/orders/all/${s.id}">${d(s.number)}</a>`:"â€”"}</b><span>${s?d(Se(s.createdAt,!0)):""}</span></div>
      <div><small>Requested</small><b>${d(rt(e.createdAt))}</b><span>${d(lt(e.createdAt))}</span></div>
    </div>
    ${a?`<section class="d-sec"><h3>Customer</h3><a class="row od-cust" href="${Mt(a)}">${Oe(a.id,"md")}<span class="row__txt"><b>${d(a.name)}</b><small>${d(a.email)}</small></span>${f("chevR","row__go")}</a></section>`:""}
    ${t?`<section class="d-sec"><h3>Product</h3><a class="row od-cust" href="/products/item/${t.id}">${fe(t,"md")}<span class="row__txt"><b>${d(t.name)}</b><small>${d(t.size)} Â· <span class="mono">${d(t.sku)}</span> Â· ${G(t.stock.dc??0)} at the DC</small></span>${f("chevR","row__go")}</a></section>`:""}
    <footer class="d-actions" data-ds="acts">${sa(e,"btn--sm")||`<p class="od-closed">${f("check")}Nothing left to do on this return.</p>`}</footer>`}function cs(){if(!b||b.kind!=="return"||!ee().open)return;let e=w.returns.find(i=>i.id===b.id);if(!e||e.status===b.status)return;let t=b.el,s=ds(e),a=document.createElement("div");a.innerHTML=s,["pills","path","acts"].forEach(i=>{let n=$(`[data-ds="${i}"]`,t),r=$(`[data-ds="${i}"]`,a);n&&r&&(n.innerHTML=r.innerHTML)}),Te(S(".rd-path__step.is-done i, .rd-path__step.is-cur i",t),{from:.5,stagger:.06}),b.status=e.status}function us(e){if(xe=e,S("[data-sub]",N).forEach(t=>{t.hidden=t.dataset.sub!==e}),e==="returns"||e==="shipments"){ke(R(e),e);return}Je.has(e)||(Je.add(e),e==="all"?Ya():e==="board"?Za():e==="returns"?is():e==="payments"?Ge(R("payments")):e==="shipments"&&ke(R("shipments"),"shipments")),e==="all"?(He(),L(!1),Ga()):e==="board"?(Ze.clear(),ce(!1),es(),na(R("board"))):e==="returns"?(re(!1),ls()):e==="payments"?Ge(R("payments")):e==="shipments"&&ke(R("shipments"),"shipments")}async function ps(e){if(j=e,await V(),j===e){if(/^api-[1-9]\d*$/.test(e))try{const t=await $t(Number(e.slice(4)));if(j!==e)return;const s=wt(t);if(s.id!==e)throw new Error("Order ID mismatch");w.orders=[s,...w.orders.filter(a=>a.id!==e)]}catch{if(j!==e)return;j=null,v("Could not load order details. Please try again.",{ico:"alert"}),history.replaceState(null,"","/orders/"+xe);return}j=null,Vt(e)}}function bs(e,t){if(t){e==="returns"?ke(R("returns"),"returns"):Vt(t);return}b&&ee().open&&ot()}let We;async function ms(){if(document.hidden||!N||N.hidden||!W("all"))return;const e=b?.kind==="order"&&b.id.startsWith("api-")?b:null;if(!e)return V();const t=e.el.querySelector("[data-assignment]");if(!t||t.contains(document.activeElement))return;const s=Number(e.id.slice(4));try{const a=await $t(s);if(b!==e)return;const i=wt(a);T(e.id)?._apiStatus!==a.status&&(w.orders=[i,...w.orders.filter(n=>n.id!==e.id)],He(),L(!1),Kt()),await he(t,s)}catch{}}const gs={title:e=>({board:"Order board",returns:"Returns & RMA",payments:"Payment Management & Audit",shipments:"Courier & Logistics Management"})[e[0]??""]??(e[1]?`Order ${T(e[1])?.number??""}`:"All orders"),mount(e){N=e,N.innerHTML=pt.map(t=>`<div data-sub="${t}" hidden></div>`).join(""),je("orders",()=>{W("all")?(He(),L(!0)):W("board")?ce(!0):W("returns")&&re(!0),Kt()}),je("returns",()=>{W("returns")&&(re(!0),aa().forEach(t=>Pt(R("returns"),t.key,t.value,t.badge,t.tone))),cs()}),je("customers",()=>{W("all")&&L(!0)}),V()},enter({params:e,same:t}){clearInterval(We),We=window.setInterval(ms,12e3);let s=pt.includes(e[0])?e[0]:"all";if(t&&s===xe&&Je.has(s)||us(s),e[1]&&s!=="returns"&&(e[1].startsWith("api-")||!T(e[1]))){ps(e[1]);return}else j=null,bs(s,e[1]);V()},leave(){clearInterval(We),j=null,_e(),ea(),b&&ee().open&&ot()}};export{gs as page,ve as resolveCustomerOrDealer};
