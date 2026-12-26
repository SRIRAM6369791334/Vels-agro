/* empty css                   */import{J as s,s as n,ay as ue,d as me,t as ve}from"./main-C0ONM3Hp.js";import{l as fe,s as W,u as Y,d as he,c as be,g as ye,a as Z,b as ge,e as Se,r as we}from"./banners-BwxLpXBw.js";import"./Flip-94-q9E2E.js";import"./categoryService-D1yAMyJ_.js";let l=[],L=!1,k=null,p="all",A="",$=null,w=null;function J(e){return{id:String(e.id),code:e.code,title:e.title,description:e.description||"",discountType:e.discountType==="FLAT"?"flat":"percentage",discountValue:e.discountValue,minOrderValue:e.minOrderAmount,maxDiscount:e.maxDiscountAmount??void 0,applicableTo:e.audience==="CUSTOMER"?"farmers_only":e.audience==="PARTNER_REFERRALS"?"dealers_only":"all",categoryTarget:e.categoryName||void 0,startDate:new Date(e.startsAt).getTime(),endDate:new Date(e.endsAt).getTime(),usageLimit:e.usageLimitTotal??9999,usedCount:e.usedCount,isActive:e.isActive}}function _(e){const o=e?new Date(e):new Date;return Number.isNaN(o.getTime())?new Date().toISOString().slice(0,10):o.toISOString().slice(0,10)}function B(e){return new Date(e).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}function $e(){const e=Date.now(),o=l.filter(a=>a.isActive&&new Date(a.endsAt).getTime()>e).length,t=l.reduce((a,r)=>a+r.usedCount,0),i=l.reduce((a,r)=>a+r.usedCount*(r.discountType==="FLAT"?r.discountValue:r.maxDiscountAmount||1e3),0);return{activeCount:o,totalRedeemed:t,totalSavingsEstimated:(i/1e5).toFixed(2),totalCoupons:l.length}}async function D(){return w||(L=!0,k=null,w=(async()=>{try{const e=await fe();l=e,W(e.map(J))}catch(e){k=e?.message||"Unable to load live coupons from server."}finally{L=!1,w=null,$&&E($)}})(),w)}function O(e){$=e,E(e),D()}function E(e){e.innerHTML=`
    <div class="promo-container">
      <!-- Sub-header -->
      <div class="promo-header">
        <div class="promo-header__title-group">
          <h2>
            <span>🎟️ Coupon Codes Management</span>
            <span class="tag" style="background:#ecfdf5; color:#047857; border:1px solid #a7f3d0; font-size:12px; font-weight:700;">Live API Synced</span>
          </h2>
          <p>Create checkout coupon codes, set minimum cart values, configure audience targeting, and track live redemptions.</p>
        </div>
        <div class="promo-header__actions">
          <button type="button" class="btn btn--ghost" id="promo-refresh-coupons-btn">Refresh</button>
          <button type="button" class="btn btn--primary" id="promo-new-coupon-btn">
            <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Create Coupon Code
          </button>
        </div>
      </div>

      ${k?`<div style="margin-bottom:12px; padding:10px 14px; border-radius:10px; background:#fef2f2; color:#b91c1c; border:1px solid #fecaca; font-size:13px;">${s(k)}</div>`:""}

      <!-- KPI Stat Cards -->
      <div class="promo-kpi-grid">
        ${Ce()}
      </div>

      <!-- Toolbar -->
      <div class="promo-toolbar">
        <div class="promo-filters" id="promo-coupon-filter-pills">
          ${ke()}
        </div>
        <div class="promo-search-box">
          <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" id="promo-coupon-search-input" placeholder="Search Coupon Code, Title..." value="${s(A)}" />
        </div>
      </div>

      <!-- Coupons Table -->
      <div class="promo-table-card">
        <div class="promo-table-wrapper" id="promo-coupons-table-container">
          ${X()}
        </div>
      </div>
    </div>
  `,Te(e)}function Ce(){const e=$e();return`
    <div class="promo-kpi-card">
      <div class="promo-kpi-card__label">
        <span>Active Promotional Coupons</span>
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
      </div>
      <div class="promo-kpi-card__value" style="color: #059669;">${e.activeCount} Live</div>
      <div class="promo-kpi-card__meta">
        <span>${e.totalCoupons} configured in database</span>
      </div>
    </div>

    <div class="promo-kpi-card">
      <div class="promo-kpi-card__label">
        <span>Total Redemptions</span>
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
      </div>
      <div class="promo-kpi-card__value" style="color: #2563eb;">${e.totalRedeemed} Claims</div>
      <div class="promo-kpi-card__meta">
        <span class="ps-trend--up">Live checkout redemptions</span>
      </div>
    </div>

    <div class="promo-kpi-card">
      <div class="promo-kpi-card__label">
        <span>Estimated Customer Savings</span>
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
      </div>
      <div class="promo-kpi-card__value">₹${e.totalSavingsEstimated} Lakhs</div>
      <div class="promo-kpi-card__meta">
        <span>Across active & historical orders</span>
      </div>
    </div>
  `}function ke(){const e=Date.now(),o={all:l.length,active:l.filter(t=>t.isActive&&new Date(t.endsAt).getTime()>e).length,inactive:l.filter(t=>!t.isActive||new Date(t.endsAt).getTime()<=e).length,customer:l.filter(t=>t.audience==="CUSTOMER").length,referrals:l.filter(t=>t.audience==="PARTNER_REFERRALS").length};return`
    <button type="button" class="promo-filter-pill ${p==="all"?"active":""}" data-filter="all">
      All Vouchers <span class="count">${o.all}</span>
    </button>
    <button type="button" class="promo-filter-pill ${p==="active"?"active":""}" data-filter="active">
      ✓ Live & Active <span class="count">${o.active}</span>
    </button>
    <button type="button" class="promo-filter-pill ${p==="inactive"?"active":""}" data-filter="inactive">
      ⏸ Inactive / Expired <span class="count">${o.inactive}</span>
    </button>
    <button type="button" class="promo-filter-pill ${p==="customer"?"active":""}" data-filter="customer">
      👨‍🌾 Signed-In Customers <span class="count">${o.customer}</span>
    </button>
    <button type="button" class="promo-filter-pill ${p==="referrals"?"active":""}" data-filter="referrals">
      🤝 Partner Referrals <span class="count">${o.referrals}</span>
    </button>
  `}function X(){if(L&&l.length===0)return'<div style="padding: 40px 24px; text-align: center; color: var(--muted);">Loading live coupons…</div>';const e=Date.now();let o=[...l];if(p==="active"?o=o.filter(t=>t.isActive&&new Date(t.endsAt).getTime()>e):p==="inactive"?o=o.filter(t=>!t.isActive||new Date(t.endsAt).getTime()<=e):p==="customer"?o=o.filter(t=>t.audience==="CUSTOMER"):p==="referrals"&&(o=o.filter(t=>t.audience==="PARTNER_REFERRALS")),A.trim()){const t=A.toLowerCase().trim();o=o.filter(i=>i.code.toLowerCase().includes(t)||i.title.toLowerCase().includes(t)||(i.description||"").toLowerCase().includes(t))}return o.length===0?`
      <div style="padding: 48px 24px; text-align: center; color: var(--muted);">
        <p style="font-size: 15px; font-weight: 600; margin: 0 0 6px 0;">No matching coupon codes</p>
        <p style="font-size: 13px; margin: 0;">Create your first checkout coupon or clear active filters.</p>
      </div>
    `:`
    <table class="promo-table">
      <thead>
        <tr>
          <th>Coupon Code</th>
          <th>Discount Value</th>
          <th>Audience / Target</th>
          <th>Min Order Value</th>
          <th>Redemption Usage</th>
          <th>Validity Period</th>
          <th>Active Status</th>
          <th style="text-align: right;">Action</th>
        </tr>
      </thead>
      <tbody>
        ${o.map(t=>{const i=new Date(t.endsAt).getTime()<e,a=t.usageLimitTotal?String(t.usageLimitTotal):"∞",r=t.usageLimitTotal?Math.min(100,Math.round(t.usedCount/t.usageLimitTotal*100)):0;return`
            <tr data-coupon-id="${t.id}">
              <td>
                <span class="promo-coupon-badge promo-btn-copy-code" data-code="${s(t.code)}" title="Click to copy code">
                  ${s(t.code)}
                  <svg class="ico" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                </span>
                <div style="font-size: 12px; font-weight: 600; margin-top: 4px;">${s(t.title)}</div>
                ${t.description?`<div style="font-size: 11px; color: var(--muted); max-width: 280px;">${s(t.description)}</div>`:""}
              </td>
              <td>
                <strong style="font-size: 15px; color: #059669; font-feature-settings: 'tnum';">
                  ${t.discountType==="FLAT"?`₹${t.discountValue.toLocaleString("en-IN")}`:`${t.discountValue}% Off`}
                </strong>
                ${t.maxDiscountAmount?`<div style="font-size: 11px; color: var(--muted);">Cap: ₹${t.maxDiscountAmount.toLocaleString("en-IN")}</div>`:""}
              </td>
              <td>
                ${Ae(t.audience,t.categoryName||t.productName)}
              </td>
              <td>
                <strong style="font-feature-settings: 'tnum';">₹${t.minOrderAmount.toLocaleString("en-IN")}</strong>
              </td>
              <td style="min-width: 130px;">
                <div style="font-size: 12px; font-weight: 600; display: flex; justify-content: space-between;">
                  <span>${t.usedCount} / ${a}</span>
                  ${t.usageLimitTotal?`<span style="color: var(--muted);">${r}%</span>`:""}
                </div>
                <div class="promo-progress">
                  <div class="promo-progress__bar" style="width: ${r}%; ${r>80?"background: #f59e0b;":""}"></div>
                </div>
              </td>
              <td>
                <div style="font-size: 12px; white-space: nowrap;">${B(t.startsAt)} &ndash; ${B(t.endsAt)}</div>
                ${i?'<span style="font-size: 10px; color: #dc2626; font-weight: 700;">● EXPIRED</span>':`<span style="font-size: 10px; color: #059669; font-weight: 700;">● ${t.status.toUpperCase()}</span>`}
              </td>
              <td>
                <label class="promo-switch">
                  <input type="checkbox" class="promo-toggle-active" data-id="${t.id}" ${t.isActive?"checked":""} />
                  <span class="promo-slider"></span>
                </label>
              </td>
              <td style="text-align: right; white-space: nowrap;">
                <button type="button" class="btn btn--ghost btn--sm promo-btn-edit-coupon" data-id="${t.id}">
                  Edit
                </button>
                <button type="button" class="btn btn--ghost btn--sm promo-btn-del-coupon" data-id="${t.id}" style="color:#dc2626;">
                  Delete
                </button>
              </td>
            </tr>
          `}).join("")}
      </tbody>
    </table>
  `}function Ae(e,o){const t=o?` · ${s(o)}`:"";switch(e){case"CUSTOMER":return`<span class="tag tag--farmer" style="background:#ecfdf5; color:#047857; border:1px solid #a7f3d0; font-size:10px; font-weight:700;">👨‍🌾 Customers${t}</span>`;case"PARTNER_REFERRALS":return`<span class="tag tag--dealer" style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; font-size:10px; font-weight:700;">🤝 Partner Referrals${t}</span>`;default:return`<span class="tag" style="background:#f3f4f6; color:#374151; border:1px solid #e5e7eb; font-size:10px; font-weight:700;">Universal${t}</span>`}}function Te(e){e.querySelectorAll("#promo-coupon-filter-pills .promo-filter-pill").forEach(t=>{t.addEventListener("click",()=>{p=t.dataset.filter||"all",E(e)})}),e.querySelector("#promo-coupon-search-input")?.addEventListener("input",t=>{A=t.target.value;const i=e.querySelector("#promo-coupons-table-container");i&&(i.innerHTML=X(),V(e))}),e.querySelector("#promo-refresh-coupons-btn")?.addEventListener("click",()=>{D()}),e.querySelector("#promo-new-coupon-btn")?.addEventListener("click",()=>{ee()}),V(e)}function V(e){e.querySelectorAll(".promo-btn-copy-code").forEach(o=>{o.addEventListener("click",()=>{const t=o.dataset.code;t&&(navigator.clipboard?.writeText(t).catch(()=>{}),n(`Coupon code ${t} copied to clipboard!`))})}),e.querySelectorAll(".promo-toggle-active").forEach(o=>{o.addEventListener("change",async()=>{const t=Number(o.dataset.id),i=o.checked;o.disabled=!0;try{const a=await Y(t,{isActive:i});l=l.map(r=>r.id===t?a:r),W(l.map(J)),n(`Coupon ${a.code} is now ${a.isActive?"Active":"Disabled"}.`),$&&E($)}catch(a){o.checked=!i,n(a?.message||"Failed to update coupon status",{ico:"alert"})}finally{o.disabled=!1}})}),e.querySelectorAll(".promo-btn-edit-coupon").forEach(o=>{o.addEventListener("click",()=>{const t=Number(o.dataset.id),i=l.find(a=>a.id===t);i&&ee(i)})}),e.querySelectorAll(".promo-btn-del-coupon").forEach(o=>{o.addEventListener("click",async()=>{const t=Number(o.dataset.id),i=l.find(r=>r.id===t);if(!(!i||!await ue(`Delete coupon "${i.code}"? Active redemptions remain recorded for past orders.`,"Delete Coupon","Delete",!0)))try{await he(t),n(`Coupon ${i.code} deleted.`,{ico:"trash"}),await D()}catch(r){n(r?.message||"Failed to delete coupon",{ico:"alert"})}})})}function ee(e){const o=!!e,t=document.createElement("dialog");t.className="promo-modal";const i=_(e?.startsAt),a=e?.endsAt?_(e.endsAt):_(new Date(Date.now()+60*864e5).toISOString());t.innerHTML=`
    <div class="promo-modal__header">
      <h3>
        <svg class="ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
        ${o?`Edit Coupon — ${s(e.code)}`:"Create Checkout Coupon Code"}
      </h3>
      <button type="button" class="promo-modal__close" data-close>&times;</button>
    </div>
    <div class="promo-modal__body">
      <form id="promo-coupon-form">
        <div class="promo-form-grid">
          <div class="promo-field">
            <label for="cf-code">Coupon Code * (e.g. KISAN500)</label>
            <input type="text" id="cf-code" value="${e?s(e.code):""}" placeholder="VELS250" required style="font-family: var(--mono); text-transform: uppercase;" />
          </div>
          <div class="promo-field">
            <label for="cf-type">Discount Type *</label>
            <select id="cf-type">
              <option value="FLAT" ${!e||e.discountType==="FLAT"?"selected":""}>Flat Cash Discount (₹)</option>
              <option value="PERCENT" ${e?.discountType==="PERCENT"?"selected":""}>Percentage Discount (%)</option>
            </select>
          </div>
          <div class="promo-field">
            <label for="cf-val">Discount Value *</label>
            <input type="number" id="cf-val" value="${e?e.discountValue:""}" min="1" step="0.01" placeholder="250" required />
          </div>
          <div class="promo-field">
            <label for="cf-max">Max Discount Cap (₹, optional)</label>
            <input type="number" id="cf-max" value="${e?.maxDiscountAmount??""}" min="1" step="0.01" placeholder="e.g. 1000" />
          </div>
          <div class="promo-field">
            <label for="cf-min">Min Order Value (₹) *</label>
            <input type="number" id="cf-min" value="${e?e.minOrderAmount:"1000"}" min="0" step="0.01" required />
          </div>
          <div class="promo-field">
            <label for="cf-target">Audience *</label>
            <select id="cf-target">
              <option value="ALL" ${!e||e.audience==="ALL"?"selected":""}>Universal (All Customers)</option>
              <option value="CUSTOMER" ${e?.audience==="CUSTOMER"?"selected":""}>Signed-In Customers Only</option>
              <option value="PARTNER_REFERRALS" ${e?.audience==="PARTNER_REFERRALS"?"selected":""}>Partner Referrals Only</option>
            </select>
          </div>
          <div class="promo-field">
            <label for="cf-limit">Total Usage Limit (blank = unlimited)</label>
            <input type="number" id="cf-limit" value="${e?.usageLimitTotal??100}" min="1" />
          </div>
          <div class="promo-field">
            <label for="cf-per-user">Per-Customer Limit *</label>
            <input type="number" id="cf-per-user" value="${e?.usageLimitPerCustomer??1}" min="1" max="1000" required />
          </div>
          <div class="promo-field">
            <label for="cf-start">Starts On *</label>
            <input type="date" id="cf-start" value="${i}" required />
          </div>
          <div class="promo-field">
            <label for="cf-end">Expires On *</label>
            <input type="date" id="cf-end" value="${a}" required />
          </div>
          <div class="promo-field full">
            <label for="cf-title">Campaign Title *</label>
            <input type="text" id="cf-title" value="${e?s(e.title):""}" placeholder="Harvest Festival Spare Parts Offer" required />
          </div>
          <div class="promo-field full">
            <label for="cf-desc">Terms & Description</label>
            <textarea id="cf-desc" rows="2" placeholder="Applicable on eligible spares and implements checkout">${e?.description?s(e.description):""}</textarea>
          </div>
        </div>
      </form>
    </div>
    <div class="promo-modal__footer">
      <button type="button" class="btn btn--ghost" data-close>Cancel</button>
      <button type="submit" form="promo-coupon-form" class="btn btn--primary" id="cf-save-btn">
        ${o?"Save Changes":"Publish Coupon Code"}
      </button>
    </div>
  `,document.body.appendChild(t),t.showModal();const r=()=>{t.close(),t.remove()};t.querySelectorAll("[data-close]").forEach(u=>u.addEventListener("click",r));const y=t.querySelector("#promo-coupon-form"),c=t.querySelector("#cf-save-btn");y?.addEventListener("submit",async u=>{u.preventDefault();const m=t.querySelector("#cf-code").value.toUpperCase().trim(),f=t.querySelector("#cf-type").value,h=parseFloat(t.querySelector("#cf-val").value),g=t.querySelector("#cf-max").value.trim(),x=parseFloat(t.querySelector("#cf-min").value)||0,re=t.querySelector("#cf-target").value,N=t.querySelector("#cf-limit").value.trim(),se=parseInt(t.querySelector("#cf-per-user").value,10)||1,le=t.querySelector("#cf-start").value,ne=t.querySelector("#cf-end").value,de=t.querySelector("#cf-title").value.trim(),ce=t.querySelector("#cf-desc").value.trim();if(f==="PERCENT"&&h>100){n("Percentage discount cannot exceed 100%",{ico:"alert"});return}const I=new Date(`${le}T00:00:00.000Z`).toISOString(),F=new Date(`${ne}T23:59:59.000Z`).toISOString();if(new Date(F)<=new Date(I)){n("Expiry date must be after start date",{ico:"alert"});return}const z={code:m,title:de,description:ce||null,discountType:f,discountValue:h,minOrderAmount:x,maxDiscountAmount:g?Number(g):null,audience:re,usageLimitTotal:N?parseInt(N,10):null,usageLimitPerCustomer:se,startsAt:I,endsAt:F};try{c&&(c.disabled=!0),o&&e?(await Y(e.id,z),n(`Coupon ${m} updated cleanly.`)):(await be({...z,isActive:!0}),n(`Coupon ${m} created and live in database!`)),r(),await D()}catch(pe){n(pe?.message||"Failed to save coupon",{ico:"alert"})}finally{c&&(c.disabled=!1)}})}let d=ye(),b="all",T="",q=null;function H(e){return new Date(e).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}function R(e){q=e,e.innerHTML=`
    <div class="promo-container">
      <!-- Sub-header -->
      <div class="promo-header">
        <div class="promo-header__title-group">
          <h2>
            <span>🚜 Product & Category Discount Schemes</span>
            <span class="tag" style="background:#ecfdf5; color:#047857; border:1px solid #a7f3d0; font-size:12px; font-weight:700;">Section 17.2</span>
          </h2>
          <p>Configure direct MRP slashes, category-wide pre-monsoon discounts and link State/Central agricultural mechanization subsidies.</p>
        </div>
        <div class="promo-header__actions">
          <button type="button" class="btn btn--primary" id="promo-new-discount-btn">
            <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Create Discount Scheme
          </button>
        </div>
      </div>

      <!-- KPI Stat Cards -->
      <div class="promo-kpi-grid">
        <div class="promo-kpi-card">
          <div class="promo-kpi-card__label">
            <span>Active Discount Rules</span>
            <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
          </div>
          <div class="promo-kpi-card__value" style="color: #059669;">${d.filter(o=>o.isActive).length} Live</div>
          <div class="promo-kpi-card__meta">
            <span>Automated price deduction on catalog</span>
          </div>
        </div>

        <div class="promo-kpi-card">
          <div class="promo-kpi-card__label">
            <span>Linked Govt Subsidies</span>
            <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
          <div class="promo-kpi-card__value" style="color: #2563eb;">3 Schemes</div>
          <div class="promo-kpi-card__meta">
            <span>TN SMAM, NFSM & Krishi Yantra</span>
          </div>
        </div>

        <div class="promo-kpi-card">
          <div class="promo-kpi-card__label">
            <span>Highest Tractor Price Slash</span>
            <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
          </div>
          <div class="promo-kpi-card__value" style="color: #d97706;">₹1.20 L</div>
          <div class="promo-kpi-card__meta">
            <span>On Multi-Crop Combine Harvester</span>
          </div>
        </div>
      </div>

      <!-- Toolbar -->
      <div class="promo-toolbar">
        <div class="promo-filters" id="promo-discount-filter-pills">
          <button type="button" class="promo-filter-pill ${b==="all"?"active":""}" data-filter="all">
            All Schemes <span class="count">${d.length}</span>
          </button>
          <button type="button" class="promo-filter-pill ${b==="products"?"active":""}" data-filter="products">
            🚜 Product-Specific <span class="count">${d.filter(o=>o.targetType==="product").length}</span>
          </button>
          <button type="button" class="promo-filter-pill ${b==="categories"?"active":""}" data-filter="categories">
            📁 Category-Wide <span class="count">${d.filter(o=>o.targetType==="category").length}</span>
          </button>
          <button type="button" class="promo-filter-pill ${b==="subsidy"?"active":""}" data-filter="subsidy">
            🏛️ Govt Subsidies <span class="count">${d.filter(o=>!!o.subsidyScheme).length}</span>
          </button>
        </div>
        <div class="promo-search-box">
          <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" id="promo-discount-search-input" placeholder="Search Campaign, Machinery, Scheme..." value="${s(T)}" />
        </div>
      </div>

      <!-- Table Card -->
      <div class="promo-table-card">
        <div class="promo-table-wrapper" id="promo-discounts-table-container">
          ${te()}
        </div>
      </div>
    </div>

    <!-- Modals Container -->
    <div id="promo-discount-modals"></div>
  `,De(e)}function te(){let e=[...d];if(b==="products"?e=e.filter(o=>o.targetType==="product"):b==="categories"?e=e.filter(o=>o.targetType==="category"):b==="subsidy"&&(e=e.filter(o=>!!o.subsidyScheme)),T.trim()){const o=T.toLowerCase().trim();e=e.filter(t=>t.title.toLowerCase().includes(o)||t.targetName.toLowerCase().includes(o)||t.subsidyScheme&&t.subsidyScheme.toLowerCase().includes(o))}return e.length===0?`
      <div style="padding: 48px 24px; text-align: center; color: var(--muted);">
        <p style="font-size: 15px; font-weight: 600; margin: 0 0 6px 0;">No matching discount schemes</p>
        <p style="font-size: 13px; margin: 0;">Try adjusting your search keywords.</p>
      </div>
    `:`
    <table class="promo-table">
      <thead>
        <tr>
          <th>Scheme Title & Badge</th>
          <th>Target Machinery / Category</th>
          <th>Discount Rebate</th>
          <th>Govt Subsidy Linkage</th>
          <th>Validity Window</th>
          <th>Active</th>
          <th style="text-align: right;">Action</th>
        </tr>
      </thead>
      <tbody>
        ${e.map(o=>`
          <tr data-discount-id="${o.id}">
            <td>
              <div style="font-weight: 700; color: var(--text);">${s(o.title)}</div>
              <div style="margin-top: 4px;">
                <span class="tag" style="background:#fef3c7; color:#b45309; border:1px solid #fde68a; font-size:11px; font-weight:700;">
                  🏷️ ${s(o.badgeText)}
                </span>
              </div>
            </td>
            <td>
              <div style="font-weight: 600;">${s(o.targetName)}</div>
              <div>
                ${o.targetType==="product"?'<span class="tag" style="background:#e0f2fe; color:#0369a1; font-size:10px;">Specific Product</span>':'<span class="tag" style="background:#f3e8ff; color:#7e22ce; font-size:10px;">Entire Category</span>'}
              </div>
            </td>
            <td>
              <strong style="color: #059669; font-size: 14px; font-feature-settings: 'tnum';">
                ₹${o.flatDiscountINR.toLocaleString("en-IN")} Flat
              </strong>
              <div style="font-size: 11px; color: var(--muted);">${o.discountPct}% Net Slash</div>
            </td>
            <td>
              ${o.subsidyScheme?`<div style="font-size: 12px; font-weight: 600; color: #1e40af;">🏛️ ${s(o.subsidyScheme)}</div>`:'<span style="font-size: 12px; color: var(--muted);">Direct Factory Promotion</span>'}
            </td>
            <td>
              <div style="font-size: 12px; white-space: nowrap;">${H(o.validFrom)} &ndash; ${H(o.validUntil)}</div>
            </td>
            <td>
              <label class="promo-switch">
                <input type="checkbox" class="promo-toggle-discount-active" data-id="${o.id}" ${o.isActive?"checked":""} />
                <span class="promo-slider"></span>
              </label>
            </td>
            <td style="text-align: right; white-space: nowrap;">
              <button type="button" class="btn btn--ghost btn--sm promo-btn-edit-discount" data-id="${o.id}">
                Edit
              </button>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `}function De(e){e.querySelectorAll("#promo-discount-filter-pills .promo-filter-pill").forEach(i=>{i.addEventListener("click",()=>{b=i.dataset.filter,oe()})});const o=e.querySelector("#promo-discount-search-input");o&&o.addEventListener("input",i=>{T=i.target.value;const a=e.querySelector("#promo-discounts-table-container");a&&(a.innerHTML=te(),U(e))});const t=e.querySelector("#promo-new-discount-btn");t&&t.addEventListener("click",()=>{ie()}),U(e)}function U(e){e.querySelectorAll(".promo-toggle-discount-active").forEach(o=>{o.addEventListener("change",()=>{const t=o.dataset.id,i=d.find(a=>a.id===t);i&&(i.isActive=o.checked,Z(d),n(`Discount rule "${i.title}" is now ${i.isActive?"Active":"Disabled"}.`))})}),e.querySelectorAll(".promo-btn-edit-discount").forEach(o=>{o.addEventListener("click",()=>{const t=o.dataset.id,i=d.find(a=>a.id===t);i&&ie(i)})})}function oe(){q&&R(q)}function ie(e){const o=!!e,t=document.createElement("dialog");t.className="promo-modal",t.innerHTML=`
    <div class="promo-modal__header">
      <h3>
        <svg class="ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/></svg>
        ${o?`Edit Discount — ${s(e.title)}`:"Create Machinery Discount Scheme"}
      </h3>
      <button type="button" class="promo-modal__close" data-close>&times;</button>
    </div>
    <div class="promo-modal__body">
      <form id="promo-discount-form">
        <div class="promo-form-grid">
          <div class="promo-field full">
            <label>Campaign / Scheme Title *</label>
            <input type="text" id="df-title" value="${e?s(e.title):""}" placeholder="Vels Bull 55HP Festive Cashback Slash" required />
          </div>
          <div class="promo-field">
            <label>Discount Target Level *</label>
            <select id="df-target-type">
              <option value="product" ${e?.targetType==="product"?"selected":""}>Single Machinery Model</option>
              <option value="category" ${e?.targetType==="category"?"selected":""}>Entire Category / Implements</option>
            </select>
          </div>
          <div class="promo-field">
            <label>Target Machinery / Category Name *</label>
            <input type="text" id="df-target-name" value="${e?s(e.targetName):""}" placeholder="Vels Bull 45HP Tractor" required />
          </div>
          <div class="promo-field">
            <label>Flat Cash Discount (₹) *</label>
            <input type="number" id="df-flat" value="${e?e.flatDiscountINR:""}" placeholder="35000" required />
          </div>
          <div class="promo-field">
            <label>Estimated Percentage (%) *</label>
            <input type="number" id="df-pct" value="${e?e.discountPct:""}" placeholder="6.5" step="0.1" required />
          </div>
          <div class="promo-field full">
            <label>Storefront Badge Text (Shows on Product Card) *</label>
            <input type="text" id="df-badge" value="${e?s(e.badgeText):""}" placeholder="₹35,000 Off Pongal Special" required />
          </div>
          <div class="promo-field full">
            <label>Associated Govt Subsidy Yojna (Optional)</label>
            <input type="text" id="df-subsidy" value="${e?.subsidyScheme?s(e.subsidyScheme):""}" placeholder="Tamil Nadu SMAM Agro Subsidy Portal Link" />
          </div>
        </div>
      </form>
    </div>
    <div class="promo-modal__footer">
      <button type="button" class="btn btn--ghost" data-close>Cancel</button>
      <button type="submit" form="promo-discount-form" class="btn btn--primary">
        ${o?"Save Changes":"Activate Discount Rule"}
      </button>
    </div>
  `,document.body.appendChild(t),t.showModal(),t.querySelectorAll("[data-close]").forEach(a=>{a.addEventListener("click",()=>{t.close(),t.remove()})});const i=t.querySelector("#promo-discount-form");i&&i.addEventListener("submit",a=>{a.preventDefault();const r=t.querySelector("#df-title").value.trim(),y=t.querySelector("#df-target-type").value,c=t.querySelector("#df-target-name").value.trim(),u=parseFloat(t.querySelector("#df-flat").value),m=parseFloat(t.querySelector("#df-pct").value),f=t.querySelector("#df-badge").value.trim(),h=t.querySelector("#df-subsidy").value.trim();if(o&&e)e.title=r,e.targetType=y,e.targetName=c,e.flatDiscountINR=u,e.discountPct=m,e.badgeText=f,e.subsidyScheme=h||void 0,n(`Discount rule "${r}" updated.`);else{const g={id:`disc-${Date.now()}`,title:r,targetType:y,targetId:`target-${Date.now()}`,targetName:c,flatDiscountINR:u,discountPct:m,badgeText:f,subsidyScheme:h||void 0,validFrom:Date.now(),validUntil:Date.now()+3888e6,isActive:!0,minQty:1};d.unshift(g),n(`Discount scheme "${r}" activated!`)}Z(d),t.close(),t.remove(),oe()})}let v=ge(),S="all",P=null;function Ee(e){return new Date(e).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}function M(e){P=e,e.innerHTML=`
    <div class="promo-container">
      <!-- Sub-header -->
      <div class="promo-header">
        <div class="promo-header__title-group">
          <h2>
            <span>🏢 Dealer-Specific Special Schemes</span>
            <span class="tag" style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; font-size:12px; font-weight:700;">Section 17.3</span>
          </h2>
          <p>Incentivize dealership wholesale stock replenishment with tiered volume rebates, 45-day credit line extensions and free trailer freight.</p>
        </div>
        <div class="promo-header__actions">
          <button type="button" class="btn btn--primary" id="promo-new-scheme-btn">
            <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Create Dealer Scheme
          </button>
        </div>
      </div>

      <!-- KPI Stat Cards -->
      <div class="promo-kpi-grid">
        <div class="promo-kpi-card">
          <div class="promo-kpi-card__label">
            <span>Active Dealership Schemes</span>
            <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="14" x="2" y="5" rx="2"/></svg>
          </div>
          <div class="promo-kpi-card__value" style="color: #059669;">${v.filter(o=>o.status==="active").length} Active</div>
          <div class="promo-kpi-card__meta">
            <span>Enrolled across network tiers</span>
          </div>
        </div>

        <div class="promo-kpi-card">
          <div class="promo-kpi-card__label">
            <span>Max Additional Margin Rebate</span>
            <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/></svg>
          </div>
          <div class="promo-kpi-card__value" style="color: #2563eb;">+4.5% Extra</div>
          <div class="promo-kpi-card__meta">
            <span>On top of baseline wholesale discount</span>
          </div>
        </div>

        <div class="promo-kpi-card">
          <div class="promo-kpi-card__label">
            <span>Credit Extension Privilege</span>
            <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
          <div class="promo-kpi-card__value" style="color: #7c3aed;">45 Days</div>
          <div class="promo-kpi-card__meta">
            <span>Extended from regular 30-day revolving line</span>
          </div>
        </div>
      </div>

      <!-- Tier Filters Toolbar -->
      <div class="promo-toolbar">
        <div class="promo-filters" id="promo-scheme-filter-pills">
          <button type="button" class="promo-filter-pill ${S==="all"?"active":""}" data-tier="all">
            All Dealership Schemes <span class="count">${v.length}</span>
          </button>
          <button type="button" class="promo-filter-pill ${S==="platinum"?"active":""}" data-tier="platinum">
            ⭐ Platinum Tier (${v.filter(o=>o.tier==="platinum").length})
          </button>
          <button type="button" class="promo-filter-pill ${S==="gold"?"active":""}" data-tier="gold">
            🥇 Gold Tier (${v.filter(o=>o.tier==="gold").length})
          </button>
          <button type="button" class="promo-filter-pill ${S==="silver"?"active":""}" data-tier="silver">
            🥈 Silver Tier (${v.filter(o=>o.tier==="silver").length})
          </button>
        </div>
      </div>

      <!-- Scheme Cards Grid -->
      <div class="promo-schemes-grid" id="promo-schemes-grid">
        ${xe()}
      </div>
    </div>

    <!-- Modals Container -->
    <div id="promo-scheme-modals"></div>
  `,_e(e)}function xe(){let e=[...v];return S!=="all"&&(e=e.filter(o=>o.tier===S)),e.map(o=>`
    <div class="promo-scheme-card" data-scheme-id="${o.id}">
      <div class="promo-scheme-card__header">
        <span class="promo-scheme-card__tier tier--${o.tier}">
          ${o.tier.toUpperCase()} TIER ONLY
        </span>
        ${o.status==="active"?'<span class="tag tag--farmer" style="font-size: 10px; font-weight: 700;">● Active</span>':'<span class="tag" style="background:#fee2e2; color:#b91c1c; font-size: 10px; font-weight: 700;">● Expired</span>'}
      </div>

      <div style="font-size: 16px; font-weight: 700; color: var(--text);">
        ${s(o.title)}
      </div>

      <!-- Perks Strip -->
      <div style="background: var(--surface-2); border: 1px solid var(--border); border-radius: 8px; padding: 12px; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 12px;">
        <div>
          <span style="color: var(--muted); display: block;">Min Volume Req:</span>
          <strong>${o.minUnits}+ Units Chassis/Implements</strong>
        </div>
        <div>
          <span style="color: var(--muted); display: block;">Extra Margin Rebate:</span>
          <strong style="color: #059669;">+${o.additionalDiscountPct}% Additional</strong>
        </div>
        <div>
          <span style="color: var(--muted); display: block;">Revolving Credit:</span>
          <strong>${30+o.creditPeriodExtensionDays} Days Line</strong>
        </div>
        <div>
          <span style="color: var(--muted); display: block;">Heavy Trailer Freight:</span>
          <strong>${o.freeFreightIncluded?"✓ 100% Free":"Standard"}</strong>
        </div>
      </div>

      <p style="font-size: 12px; color: var(--muted); margin: 0; line-height: 1.4;">
        ${s(o.termsNote)}
      </p>

      <div style="border-top: 1px solid var(--border); padding-top: 10px; display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: var(--muted);">
        <span>Eligible: <strong>${o.eligibleDealersCount} Authorized Dealers</strong></span>
        <span>Valid until: <strong>${Ee(o.validUntil)}</strong></span>
      </div>

      <div style="display: flex; gap: 8px; justify-content: flex-end; margin-top: 4px;">
        <button type="button" class="btn btn--ghost btn--sm promo-btn-edit-scheme" data-id="${o.id}">
          Edit Scheme
        </button>
      </div>
    </div>
  `).join("")}function _e(e){e.querySelectorAll("#promo-scheme-filter-pills .promo-filter-pill").forEach(t=>{t.addEventListener("click",()=>{S=t.dataset.tier,ae()})});const o=e.querySelector("#promo-new-scheme-btn");o&&o.addEventListener("click",()=>{j()}),e.querySelectorAll(".promo-btn-edit-scheme").forEach(t=>{t.addEventListener("click",()=>{const i=t.dataset.id,a=v.find(r=>r.id===i);a&&j(a)})})}function ae(){P&&M(P)}function j(e){const o=!!e,t=document.createElement("dialog");t.className="promo-modal",t.innerHTML=`
    <div class="promo-modal__header">
      <h3>
        <svg class="ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V7l8-4v18M13 10h4v11"/></svg>
        ${o?`Edit Scheme — ${s(e.title)}`:"Create Dealer Incentive Scheme"}
      </h3>
      <button type="button" class="promo-modal__close" data-close>&times;</button>
    </div>
    <div class="promo-modal__body">
      <form id="promo-scheme-form">
        <div class="promo-form-grid">
          <div class="promo-field full">
            <label>Scheme Title *</label>
            <input type="text" id="sf-title" value="${e?s(e.title):""}" placeholder="Platinum Dealer Q3 Festive Bulk Rebate" required />
          </div>
          <div class="promo-field">
            <label>Target Dealership Tier *</label>
            <select id="sf-tier">
              <option value="platinum" ${e?.tier==="platinum"?"selected":""}>Platinum Dealers Only</option>
              <option value="gold" ${e?.tier==="gold"?"selected":""}>Gold Tier Dealers</option>
              <option value="silver" ${e?.tier==="silver"?"selected":""}>Silver Tier Dealers</option>
              <option value="all" ${e?.tier==="all"?"selected":""}>All Authorized Dealers</option>
            </select>
          </div>
          <div class="promo-field">
            <label>Minimum Order Volume (Units) *</label>
            <input type="number" id="sf-units" value="${e?e.minUnits:"5"}" required />
          </div>
          <div class="promo-field">
            <label>Additional Margin Rebate (%) *</label>
            <input type="number" id="sf-rebate" value="${e?e.additionalDiscountPct:"4.0"}" step="0.1" required />
          </div>
          <div class="promo-field">
            <label>Credit Extension Days *</label>
            <input type="number" id="sf-credit" value="${e?e.creditPeriodExtensionDays:"15"}" placeholder="15" required />
          </div>
          <div class="promo-field">
            <label>Free Heavy Freight Incurred by Factory?</label>
            <select id="sf-freight">
              <option value="yes" ${e?.freeFreightIncluded?"selected":""}>Yes, Free Trailer Delivery (VRL/Fleet)</option>
              <option value="no" ${e&&!e.freeFreightIncluded?"selected":""}>No, Standard Transporter Billing</option>
            </select>
          </div>
          <div class="promo-field">
            <label>Eligible Network Dealers</label>
            <input type="number" id="sf-count" value="${e?e.eligibleDealersCount:"6"}" required />
          </div>
          <div class="promo-field full">
            <label>Commercial Terms & Notes</label>
            <textarea id="sf-terms" rows="2" placeholder="Rebate credit note auto-generated upon vehicle loading and PDI signature signoff">${e?s(e.termsNote):""}</textarea>
          </div>
        </div>
      </form>
    </div>
    <div class="promo-modal__footer">
      <button type="button" class="btn btn--ghost" data-close>Cancel</button>
      <button type="submit" form="promo-scheme-form" class="btn btn--primary">
        ${o?"Save Changes":"Publish Scheme"}
      </button>
    </div>
  `,document.body.appendChild(t),t.showModal(),t.querySelectorAll("[data-close]").forEach(a=>{a.addEventListener("click",()=>{t.close(),t.remove()})});const i=t.querySelector("#promo-scheme-form");i&&i.addEventListener("submit",a=>{a.preventDefault();const r=t.querySelector("#sf-title").value.trim(),y=t.querySelector("#sf-tier").value,c=parseInt(t.querySelector("#sf-units").value,10),u=parseFloat(t.querySelector("#sf-rebate").value),m=parseInt(t.querySelector("#sf-credit").value,10),f=t.querySelector("#sf-freight").value==="yes",h=parseInt(t.querySelector("#sf-count").value,10),g=t.querySelector("#sf-terms").value.trim();if(o&&e)e.title=r,e.tier=y,e.minUnits=c,e.additionalDiscountPct=u,e.creditPeriodExtensionDays=m,e.freeFreightIncluded=f,e.eligibleDealersCount=h,e.termsNote=g,n(`Dealer Scheme "${r}" updated.`);else{const x={id:`ds-${Date.now()}`,title:r,tier:y,minUnits:c,additionalDiscountPct:u,creditPeriodExtensionDays:m,freeFreightIncluded:f,eligibleDealersCount:h,validUntil:Date.now()+5184e6,status:"active",termsNote:g};v.unshift(x),n(`Dealer incentive scheme "${r}" activated!`)}Se(v),t.close(),t.remove(),ae()})}function G(e){we(e)}const K=["coupons","discounts","dealers","banners"];let C=null;const Q=new Set,Le=e=>ve(`[data-sub="${e}"]`,C),Ie={title:e=>{switch(e?.[0]??"coupons"){case"discounts":return"Product & Category Offers";case"dealers":return"Dealer Special Schemes";case"banners":return"Banners & Featured Machinery";case"coupons":default:return"Offers & Promotions"}},mount(e){C=e,C.innerHTML=K.map(o=>`<div class="promo-sub-view" data-sub="${o}" hidden></div>`).join("")},enter({params:e,same:o}={}){const t=K.includes(e?.[0]||"")?e[0]:"coupons";me(".promo-sub-view",C).forEach(a=>{a.hidden=a.dataset.sub!==t});const i=Le(t);i&&(Q.has(t)||Q.add(t),t==="coupons"?O(i):t==="discounts"?R(i):t==="dealers"?M(i):t==="banners"&&G(i))},leave(){}};export{Ie as page};
