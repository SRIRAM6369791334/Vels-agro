/* empty css                   */import{b4 as j,aw as G,J as o,s as v,d as Q,t as J}from"./main-C0ONM3Hp.js";import{a as g,m}from"./motion-DrcPIXHc.js";import{g as f}from"./Flip-94-q9E2E.js";const F="vels_agro_feedback_v1";function R(){return(j.reviewRows??[]).map(t=>({id:String(t.id),customerName:t.customer.fullName,customerType:"farmer",location:"",verifiedBuyer:t.verifiedBuyer,verifiedFarmer:!1,productId:String(t.productId),productName:t.product.name,productCategory:t.product.sku,productImage:"",rating:t.rating,title:t.title||"",comment:t.comment||"",photos:[],date:Date.parse(t.createdAt),status:t.status.toLowerCase(),helpfulCount:t.helpful??0}))}async function P(t,e){await G("/admin/reviews/"+t.id+"/status",{method:"PATCH",body:JSON.stringify({status:e.toUpperCase()})}),t.status=e;const i=j.reviewRows.find(s=>String(s.id)===t.id);i&&(i.status=e.toUpperCase())}function D(){try{const t=localStorage.getItem(F);if(t)return JSON.parse(t)}catch(t){console.error("Failed to parse stored feedback",t)}return[]}function q(t){try{localStorage.setItem(F,JSON.stringify(t))}catch(e){console.error("Failed to save feedback",e)}}let c=R(),p="all",y="",_=null;function L(t){return new Date(t).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}function Y(t){let e="";for(let i=1;i<=5;i++)i<=t?e+='<svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>':e+='<svg class="star-empty" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';return`<span class="star-rating" title="${t} of 5 Stars">${e}</span>`}function I(){const t=c.length,e=c.filter(r=>r.status==="pending").length,i=c.filter(r=>r.status==="approved").length,s=c.reduce((r,n)=>r+n.rating,0),a=t>0?(s/t).toFixed(1):"0.0",l=c.filter(r=>r.verifiedBuyer).length;return{total:t,avgRating:a,pending:e,approved:i,farmerReviews:l}}function $(t){_=t,c=R(),t.innerHTML=`
    <div class="reviews-container">
      <!-- Header -->
      <div class="reviews-header">
        <div class="reviews-header__title-group">
          <h2>
            <span>⭐ Customer Reviews & Moderation</span>
            <span class="tag" style="background:#fef3c7; color:#b45309; border:1px solid #fde68a; font-size:12px; font-weight:700;">Section 22</span>
          </h2>
          <p>Moderate customer & farmer reviews, inspect field tractor performance testimonials, verify landholding credentials, and publish customer ratings.</p>
        </div>
        <div class="reviews-header__actions">
          <button type="button" class="btn btn--ghost" id="reviews-export-csv-btn">
            <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Export Reviews CSV
          </button>
        </div>
      </div>

      <!-- KPI Stat Cards -->
      <div class="reviews-kpi-grid">
        ${X()}
      </div>

      <!-- Toolbar -->
      <div class="reviews-toolbar">
        <div class="reviews-filters" id="reviews-filter-pills">
          ${Z()}
        </div>
        <div class="reviews-search-box">
          <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" id="reviews-search-input" placeholder="Search customer, machine, village..." value="${o(y)}" />
        </div>
      </div>

      <!-- Reviews Feed List -->
      <div class="reviews-list-grid" id="reviews-feed-container">
        ${H()}
      </div>
    </div>

    <!-- Modals Container -->
    <div id="reviews-modals"></div>
  `;const e=t.querySelector(".reviews-container");e&&requestAnimationFrame(()=>e.classList.add("is-ready")),ee(t),te(t)}function X(){const t=I();return`
    <div class="reviews-kpi-card">
      <div class="reviews-kpi-card__label">
        <span>Average Customer Rating</span>
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
      </div>
      <div class="reviews-kpi-card__value" style="color: #f59e0b; display: flex; align-items: center; gap: 6px;">
        <span class="kpi-num-rating">${t.avgRating}</span> <span style="font-size: 16px; color: var(--muted); font-weight: 500;">/ 5.0</span>
      </div>
      <div class="reviews-kpi-card__meta">
        <span>Based on ${t.total} verified field reviews</span>
      </div>
    </div>

    <div class="reviews-kpi-card">
      <div class="reviews-kpi-card__label">
        <span>Pending Moderation</span>
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      </div>
      <div class="reviews-kpi-card__value" style="color: ${t.pending>0?"#b45309":"#059669"};">
        <span class="kpi-num-pending">${t.pending}</span> Reviews
      </div>
      <div class="reviews-kpi-card__meta">
        <span>Awaiting administrator approval</span>
      </div>
    </div>

    <div class="reviews-kpi-card">
      <div class="reviews-kpi-card__label">
        <span>Published Online</span>
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
      </div>
      <div class="reviews-kpi-card__value" style="color: #059669;">
        <span class="kpi-num-approved">${t.approved}</span> Live
      </div>
      <div class="reviews-kpi-card__meta">
        <span>Displayed on app & catalog</span>
      </div>
    </div>

    <div class="reviews-kpi-card">
      <div class="reviews-kpi-card__label">
        <span>Verified buyers</span>
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
      </div>
      <div class="reviews-kpi-card__value" style="color: #2563eb;">
        <span class="kpi-num-farmer">${t.farmerReviews}</span> Reviews
      </div>
      <div class="reviews-kpi-card__meta">
        <span>Linked to a purchase</span>
      </div>
    </div>
  `}function Z(){const t={all:c.length,pending:c.filter(e=>e.status==="pending").length,approved:c.filter(e=>e.status==="approved").length,flagged:c.filter(e=>e.status==="flagged").length,fiveStar:c.filter(e=>e.rating===5).length};return`
    <button type="button" class="reviews-filter-pill ${p==="all"?"active":""}" data-filter="all">
      All Reviews <span class="count">${t.all}</span>
    </button>
    <button type="button" class="reviews-filter-pill ${p==="pending"?"active":""}" data-filter="pending">
      ⏳ Pending Moderation <span class="count">${t.pending}</span>
    </button>
    <button type="button" class="reviews-filter-pill ${p==="approved"?"active":""}" data-filter="approved">
      ✓ Approved <span class="count">${t.approved}</span>
    </button>
    <button type="button" class="reviews-filter-pill ${p==="flagged"?"active":""}" data-filter="flagged">
      ⚠️ Flagged <span class="count">${t.flagged}</span>
    </button>
    <button type="button" class="reviews-filter-pill ${p==="5star"?"active":""}" data-filter="5star">
      ⭐ 5-Star Reviews <span class="count">${t.fiveStar}</span>
    </button>
  `}function H(){let t=[...c];if(p==="pending"?t=t.filter(e=>e.status==="pending"):p==="approved"?t=t.filter(e=>e.status==="approved"):p==="flagged"?t=t.filter(e=>e.status==="flagged"):p==="5star"&&(t=t.filter(e=>e.rating===5)),y.trim()){const e=y.toLowerCase().trim();t=t.filter(i=>i.customerName.toLowerCase().includes(e)||i.location.toLowerCase().includes(e)||i.productName.toLowerCase().includes(e)||i.comment.toLowerCase().includes(e)||i.title.toLowerCase().includes(e))}return t.length===0?`
      <div style="background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 48px 24px; text-align: center; color: var(--muted);">
        <p style="font-size: 15px; font-weight: 700; margin: 0 0 6px 0;">No reviews matching current criteria</p>
        <p style="font-size: 13px; margin: 0;">Try selecting a different filter pill or adjusting your search keywords.</p>
      </div>
    `:t.map(e=>{const i=e.customerName.split(" ").map(a=>a[0]).slice(0,2).join(""),s=e.status==="approved"?'<span class="review-status-pill review-status--approved">✓ Live on Store</span>':e.status==="pending"?'<span class="review-status-pill review-status--pending">⏳ Pending Moderation</span>':e.status==="flagged"?'<span class="review-status-pill review-status--flagged">⚠️ Flagged For Action</span>':'<span class="review-status-pill review-status--rejected">✕ Declined</span>';return`
        <div class="review-item-card" data-review-id="${e.id}">
          <!-- Top Row -->
          <div class="review-card__top">
            <div class="review-card__author-info">
              <div class="review-card__avatar">${o(i)}</div>
              <div class="review-card__author-meta">
                <div class="review-card__author-name">
                  <span>${o(e.customerName)}</span>
                  ${e.verifiedFarmer?`<span class="badge--verified-farmer" title="Agricultural Landholding Verified">🌾 Verified Farmer ${e.landholdingAcres?`(${e.landholdingAcres} Ac)`:""}</span>`:""}
                  ${e.verifiedBuyer?'<span class="badge--verified-buyer" title="Verified Machinery Purchase">✓ Verified Buyer</span>':""}
                  ${e.customerType==="dealer"?'<span class="badge--verified-dealer">🏪 Authorized Dealer</span>':""}
                </div>
                <div class="review-card__author-sub">
                  <span>📍 ${o(e.location)}</span>
                  <span>•</span>
                  <span>📅 ${L(e.date)}</span>
                </div>
              </div>
            </div>

            <!-- Product pill & Status -->
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <div class="review-card__product-pill">
                ${e.productImage&&!e.productImage.includes("unsplash.com")?`<img src="${o(e.productImage)}" alt="${o(e.productName)}" class="review-card__product-thumb" onerror="this.style.display='none'" />`:""}
                <span>🚜 ${o(e.productName)}</span>
              </div>
              ${s}
            </div>
          </div>

          <!-- Rating Stars & Review Content -->
          <div class="review-card__content">
            <div style="display: flex; align-items: center; gap: 10px;">
              ${Y(e.rating)}
              <h4 class="review-card__headline">${o(e.title)}</h4>
            </div>
            <p class="review-card__body-text">${o(e.comment)}</p>

            ${e.tags&&e.tags.length>0?`<div class="review-card__tags">
                    ${e.tags.map(a=>`<span class="review-card__tag">#${o(a)}</span>`).join("")}
                   </div>`:""}

            ${e.photos&&e.photos.length>0?`<div class="review-card__photos-grid">
                    ${e.photos.map(a=>`<img src="${a}" alt="Field review attachment" class="review-photo-thumb" data-full-src="${a}" />`).join("")}
                   </div>`:""}

            <!-- Official Admin Reply if present -->
            ${e.adminReply?`
                <div class="review-card__admin-reply-box">
                  <div class="admin-reply__header">
                    <span class="admin-reply__badge">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                      Vels Agro Official Response
                    </span>
                    <span>${L(e.adminReply.date)}</span>
                  </div>
                  <p class="admin-reply__text">"${o(e.adminReply.replyText)}"</p>
                  <div style="font-size: 11px; color: #15803d; font-weight: 600;">— ${o(e.adminReply.author)} (${o(e.adminReply.role)})</div>
                </div>
                `:""}
          </div>

          <!-- Footer Moderation Actions -->
          <div class="review-card__footer">
            <div class="review-card__helpful-count">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
              <span>${e.helpfulCount} farmers found this review helpful</span>
            </div>

            <div class="review-card__moderation-btns">
              ${e.status!=="approved"?`<button type="button" class="btn-mod btn-mod--approve btn-approve-review" data-id="${e.id}">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                      Approve & Publish
                    </button>`:""}
              ${e.status!=="rejected"?`<button type="button" class="btn-mod btn-mod--reject btn-reject-review" data-id="${e.id}">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      Reject
                    </button>`:""}
              ${e.status!=="flagged"?`<button type="button" class="btn-mod btn-mod--flag btn-flag-review" data-id="${e.id}">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
                      Flag
                    </button>`:""}
              <button type="button" class="btn-mod btn-mod--reply btn-reply-review" data-id="${e.id}">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                ${e.adminReply?"Edit Reply":"Admin Reply"}
              </button>
              <button type="button" class="btn-mod btn-mod--delete btn-delete-review" data-id="${e.id}" title="Permanently delete review">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </div>
          </div>
        </div>
      `}).join("")}function ee(t){const e=I(),i=t.querySelector(".kpi-num-rating");i&&g(i,Number(e.avgRating),n=>n.toFixed(1),{duration:.8,from:1});const s=t.querySelector(".kpi-num-pending");s&&g(s,e.pending,n=>String(Math.round(n)),{duration:.8});const a=t.querySelector(".kpi-num-approved");a&&g(a,e.approved,n=>String(Math.round(n)),{duration:.8});const l=t.querySelector(".kpi-num-farmer");l&&g(l,e.farmerReviews,n=>String(Math.round(n)),{duration:.8});const r=t.querySelectorAll(".review-item-card");r.length>0&&f.fromTo(r,{opacity:0,y:22,scale:.985},{opacity:1,y:0,scale:1,stagger:.06,duration:m(.4),ease:"power3.out"})}function te(t){t.querySelectorAll("#reviews-filter-pills .reviews-filter-pill").forEach(s=>{s.addEventListener("click",async()=>{p=s.dataset.filter;const a=t.querySelector("#reviews-feed-container");a?f.to(a,{opacity:0,y:-4,duration:m(.12),onComplete:()=>{w()}}):w()})});const e=t.querySelector("#reviews-search-input");e&&e.addEventListener("input",s=>{y=s.target.value;const a=t.querySelector("#reviews-feed-container");a&&(a.innerHTML=H(),A(t))});const i=t.querySelector("#reviews-export-csv-btn");i&&i.addEventListener("click",()=>{se()}),A(t)}function A(t){t.querySelectorAll(".btn-approve-review").forEach(e=>{e.addEventListener("click",async()=>{const i=e.dataset.id,s=c.find(a=>a.id===i);if(s){try{await P(s,"approved")}catch{v("Approval failed. Please retry.");return}v(`Review by ${s.customerName} approved and published to store!`),w()}})}),t.querySelectorAll(".btn-reject-review").forEach(e=>{e.addEventListener("click",async()=>{const i=e.dataset.id,s=c.find(a=>a.id===i);s&&ie(s)})}),t.querySelectorAll(".btn-flag-review,.btn-delete-review,.btn-reply-review").forEach(e=>e.remove())}function w(){_&&$(_)}function ie(t){const e=document.createElement("dialog");e.className="promo-modal",e.innerHTML=`
    <div class="promo-modal__header">
      <h3>
        <svg class="ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        Decline / Reject Review
      </h3>
      <button type="button" class="promo-modal__close" data-close>&times;</button>
    </div>
    <div class="promo-modal__body">
      <p style="font-size: 13px; color: var(--muted); margin: 0 0 12px 0;">
        Declining this review will hide it from the public storefront while retaining the record for internal audits.
      </p>
      <div class="promo-field full">
        <label>Reason for Rejection *</label>
        <select id="rej-reason" class="promo-select" style="width: 100%; padding: 8px 12px; border: 1px solid var(--border); border-radius: 8px;">
          <option value="Non-product delivery issue (routed to logistics support)">Non-product delivery issue (routed to logistics support)</option>
          <option value="Contains sensitive personal contact information">Contains sensitive personal contact information</option>
          <option value="Spam / Advertisements / Competitor promotional link">Spam / Advertisements / Competitor promotional link</option>
          <option value="Unverified purchase / Duplicate account">Unverified purchase / Duplicate account</option>
          <option value="Other grievance resolved directly via phone">Other grievance resolved directly via phone</option>
        </select>
      </div>
    </div>
    <div class="promo-modal__footer">
      <button type="button" class="btn btn--ghost" data-close>Cancel</button>
      <button type="button" class="btn btn--primary" id="btn-confirm-reject" style="background: #dc2626; border-color: #dc2626;">
        Confirm Rejection
      </button>
    </div>
  `,document.body.appendChild(e),e.showModal(),e.querySelectorAll("[data-close]").forEach(s=>{s.addEventListener("click",()=>{e.close(),e.remove()})});const i=e.querySelector("#btn-confirm-reject");i&&i.addEventListener("click",async()=>{e.querySelector("#rej-reason").value;try{await P(t,"rejected")}catch{v("Rejection failed. Please retry.");return}e.close(),e.remove(),v(`Review by ${t.customerName} declined.`),w()})}function se(){const t=["Review ID","Customer Name","Type","Location","Verified Farmer","Landholding (Acres)","Product Name","Category","Rating","Title","Comment","Status","Date","Admin Replied"],e=c.map(r=>[r.id,`"${r.customerName}"`,r.customerType,`"${r.location}"`,r.verifiedFarmer?"YES":"NO",r.landholdingAcres||"",`"${r.productName}"`,`"${r.productCategory}"`,r.rating,`"${r.title}"`,`"${r.comment.replace(/"/g,'""')}"`,r.status,new Date(r.date).toISOString().slice(0,10),r.adminReply?"YES":"NO"]),i=[t.join(","),...e.map(r=>r.join(","))].join(`
`),s=new Blob([i],{type:"text/csv;charset=utf-8;"}),a=URL.createObjectURL(s),l=document.createElement("a");l.href=a,l.download=`Vels_Agro_Customer_Reviews_${new Date().toISOString().slice(0,10)}.csv`,document.body.appendChild(l),l.click(),document.body.removeChild(l),v("Reviews directory exported to CSV.")}function T(t){const e=R().filter(r=>r.status==="approved"),i=ae(e);t.innerHTML=`
    <div class="reviews-container">
      <!-- Header -->
      <div class="reviews-header">
        <div class="reviews-header__title-group">
          <h2>
            <span>🚜 Machinery Ratings & Performance Scorecard</span>
            <span class="tag" style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; font-size:12px; font-weight:700;">Section 22</span>
          </h2>
          <p>Analyze star distributions, four- and five-star shares, and customer sentiment per agricultural implement model.</p>
        </div>
        <div class="reviews-header__actions">
          <button type="button" class="btn btn--ghost" id="btn-export-ratings-summary">
            <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Export Scorecard CSV
          </button>
        </div>
      </div>


      <div class="reviews-kpi-grid">
        ${[["Published reviews",e.length],["Highest rated product",i[0]?.name??"—"],["Five-star reviews",e.filter(r=>r.rating===5).length],["Rated products",i.length]].map(([r,n])=>`<div class="reviews-kpi-card"><div class="reviews-kpi-card__label">${r}</div><div class="reviews-kpi-card__value">${o(String(n))}</div></div>`).join("")}
      </div>
      ${i.length?"":"<p>No published ratings yet.</p>"}
      <div class="prod-score-grid">
        ${i.map(r=>re(r)).join("")}
      </div>
    </div>
  `;const s=t.querySelector(".reviews-container");s&&requestAnimationFrame(()=>s.classList.add("is-ready"));const a=t.querySelectorAll(".prod-score-card");a.length>0&&f.fromTo(a,{opacity:0,y:24,scale:.98},{opacity:1,y:0,scale:1,stagger:.07,duration:m(.45),ease:"power3.out"}),t.querySelectorAll(".star-dist-row__fill").forEach((r,n)=>{const x=r.dataset.pct||"0";f.to(r,{width:`${x}%`,duration:m(.85),delay:m(.15+n%5*.05),ease:"power2.out"})});const l=t.querySelector("#btn-export-ratings-summary");l&&l.addEventListener("click",()=>{oe(i)})}function re(t){return`
    <div class="prod-score-card">
      <div class="prod-score-card__top">
        ${t.image&&!t.image.includes("unsplash.com")?`<img src="${o(t.image)}" alt="${o(t.name)}" class="prod-score-card__thumb" onerror="this.style.display='none'" />`:'<span class="prod-score-card__thumb" style="display:inline-flex;align-items:center;justify-content:center;background:#f1f5f9;color:#475569;font-size:20px;">🚜</span>'}
        <div class="prod-score-card__info">
          <h4>${o(t.name)}</h4>
          <p><span class="tag" style="background:var(--surface-2); font-size:10px;">${o(t.category)}</span> • ${t.reviewsCount} reviews</p>
        </div>
      </div>

      <div class="prod-score-card__metrics">
        <div>
          <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; color: var(--muted); letter-spacing: 0.05em; margin-bottom: 2px;">Overall Rating</div>
          <div class="prod-score-card__overall-rating">
            <span>${t.averageRating.toFixed(1)}</span>
            <span style="color: #f59e0b; font-size: 20px;">★</span>
          </div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; color: var(--muted); letter-spacing: 0.05em; margin-bottom: 2px;">4 or 5 stars</div>
          <div style="font-size: 16px; font-weight: 800; color: #059669;">${t.recommendationRate}%</div>
        </div>
      </div>

      <!-- Star Distribution Bars -->
      <div class="prod-score-card__bars">
        ${[5,4,3,2,1].map(e=>{const i=t.distribution[e]||0;return`
            <div class="star-dist-row">
              <span style="width: 24px; font-weight: 700;">${e}★</span>
              <div class="star-dist-row__track">
                <div class="star-dist-row__fill" data-pct="${i}" style="width: 0%;"></div>
              </div>
              <span style="width: 32px; text-align: right; font-feature-settings: 'tnum';">${i}%</span>
            </div>
          `}).join("")}
      </div>

      <!-- Highlights -->
      <div style="display: flex; gap: 4px; flex-wrap: wrap;">
        ${t.highlights.map(e=>`<span class="tag" style="background:#ecfdf5; color:#047857; font-size:10px; font-weight:700;">✓ ${o(e)}</span>`).join("")}
      </div>

      <!-- Footer Action -->
      <div style="border-top: 1px solid var(--border); padding-top: 10px; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 11px; color: var(--muted);">Published buyer reviews</span>
        <a href="#/reviews/all" style="color: var(--primary); font-weight: 700; font-size: 12px; text-decoration: none;">
          View Feedbacks &rarr;
        </a>
      </div>
    </div>
  `}function ae(t){const e=new Map;for(const i of t)e.has(i.productId)||e.set(i.productId,[]),e.get(i.productId).push(i);return[...e.values()].map(i=>{const s=i[0],a=r=>Math.round(r*100/i.length),l=Object.fromEntries([1,2,3,4,5].map(r=>[r,a(i.filter(n=>n.rating===r).length)]));return{id:s.productId,name:s.productName,category:s.productCategory,image:s.productImage,reviewsCount:i.length,averageRating:i.reduce((r,n)=>r+n.rating,0)/i.length,recommendationRate:a(i.filter(r=>r.rating>=4).length),distribution:l,highlights:i.map(r=>r.title).filter(Boolean).slice(0,3)}}).sort((i,s)=>s.averageRating-i.averageRating||s.reviewsCount-i.reviewsCount)}function oe(t){const e=["Product ID","Machinery Name","Category","Reviews Count","Average Rating","4 or 5 star share (%)","5-Star %","4-Star %","3-Star %","2-Star %","1-Star %"],i=t.map(n=>[n.id,`"${n.name}"`,`"${n.category}"`,n.reviewsCount,n.averageRating,n.recommendationRate,n.distribution[5]||0,n.distribution[4]||0,n.distribution[3]||0,n.distribution[2]||0,n.distribution[1]||0]),s=[e.join(","),...i.map(n=>n.join(","))].join(`
`),a=new Blob([s],{type:"text/csv;charset=utf-8;"}),l=URL.createObjectURL(a),r=document.createElement("a");r.href=l,r.download=`Vels_Agro_Machinery_Ratings_Scorecard_${new Date().toISOString().slice(0,10)}.csv`,document.body.appendChild(r),r.click(),document.body.removeChild(r),v("Machinery Scorecard exported to CSV.")}let d=D(),u="all",k="",S=null;function ne(t){return new Date(t).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})}function V(){const t=d.length,e=d.filter(a=>a.status==="open").length,i=d.filter(a=>a.status==="in_progress").length,s=d.filter(a=>a.status==="resolved").length;return{total:t,openCount:e,inProgressCount:i,resolvedCount:s,resolutionRate:t>0?Math.round(s/t*100):100}}function C(t){S=t,d=D(),t.innerHTML=`
    <div class="reviews-container">
      <!-- Header -->
      <div class="reviews-header">
        <div class="reviews-header__title-group">
          <h2>
            <span>🛠️ Customer Feedback & Service Management</span>
            <span class="tag" style="background:#ecfdf5; color:#047857; border:1px solid #a7f3d0; font-size:12px; font-weight:700;">Section 22</span>
          </h2>
          <p>Track field service requests, technical performance complaints, assign mobile repair vans, and record customer resolution history.</p>
        </div>
        <div class="reviews-header__actions">
          <button type="button" class="btn btn--primary" id="btn-create-feedback-ticket">
            <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            + Log Service Feedback
          </button>
        </div>
      </div>

      <!-- KPI Grid -->
      <div class="reviews-kpi-grid">
        ${le()}
      </div>

      <!-- Toolbar -->
      <div class="reviews-toolbar">
        <div class="reviews-filters" id="feedback-filter-pills">
          ${de()}
        </div>
        <div class="reviews-search-box">
          <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" id="feedback-search-input" placeholder="Search farmer, VIN, village..." value="${o(k)}" />
        </div>
      </div>

      <!-- Feedback Ticket List -->
      <div class="feedback-ticket-grid" id="feedback-tickets-container">
        ${z()}
      </div>
    </div>

    <!-- Modals -->
    <div id="feedback-modals"></div>
  `;const e=t.querySelector(".reviews-container");e&&requestAnimationFrame(()=>e.classList.add("is-ready")),ce(t),pe(t)}function le(){const t=V();return`
    <div class="reviews-kpi-card">
      <div class="reviews-kpi-card__label">
        <span>Open Service Tickets</span>
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      </div>
      <div class="reviews-kpi-card__value" style="color: ${t.openCount>0?"#dc2626":"#059669"};">
        <span class="kpi-num-open">${t.openCount}</span> Open
      </div>
      <div class="reviews-kpi-card__meta">
        <span>Requires field engineer callback</span>
      </div>
    </div>

    <div class="reviews-kpi-card">
      <div class="reviews-kpi-card__label">
        <span>In Progress / Assigned</span>
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      </div>
      <div class="reviews-kpi-card__value" style="color: #2563eb;">
        <span class="kpi-num-prog">${t.inProgressCount}</span> Tickets
      </div>
      <div class="reviews-kpi-card__meta">
        <span>Technician dispatched / parts ordered</span>
      </div>
    </div>

    <div class="reviews-kpi-card">
      <div class="reviews-kpi-card__label">
        <span>Resolution Rate</span>
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
      </div>
      <div class="reviews-kpi-card__value" style="color: #059669;">
        <span class="kpi-num-res">${t.resolutionRate}</span>%
      </div>
      <div class="reviews-kpi-card__meta">
        <span>${t.resolvedCount} issues successfully addressed</span>
      </div>
    </div>

    <div class="reviews-kpi-card">
      <div class="reviews-kpi-card__label">
        <span>Mean Response Time</span>
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
      </div>
      <div class="reviews-kpi-card__value" style="color: #7c3aed;">
        2.4 Hours
      </div>
      <div class="reviews-kpi-card__meta">
        <span>Direct phone/WhatsApp turnaround</span>
      </div>
    </div>
  `}function de(){const t={all:d.length,open:d.filter(e=>e.status==="open").length,in_progress:d.filter(e=>e.status==="in_progress").length,resolved:d.filter(e=>e.status==="resolved").length};return`
    <button type="button" class="reviews-filter-pill ${u==="all"?"active":""}" data-filter="all">
      All Feedback <span class="count">${t.all}</span>
    </button>
    <button type="button" class="reviews-filter-pill ${u==="open"?"active":""}" data-filter="open">
      🔴 Open Tickets <span class="count">${t.open}</span>
    </button>
    <button type="button" class="reviews-filter-pill ${u==="in_progress"?"active":""}" data-filter="in_progress">
      🔵 In Progress <span class="count">${t.in_progress}</span>
    </button>
    <button type="button" class="reviews-filter-pill ${u==="resolved"?"active":""}" data-filter="resolved">
      🟢 Resolved <span class="count">${t.resolved}</span>
    </button>
  `}function z(){let t=[...d];if(u==="open"?t=t.filter(e=>e.status==="open"):u==="in_progress"?t=t.filter(e=>e.status==="in_progress"):u==="resolved"&&(t=t.filter(e=>e.status==="resolved")),k.trim()){const e=k.toLowerCase().trim();t=t.filter(i=>i.customerName.toLowerCase().includes(e)||i.phone.toLowerCase().includes(e)||i.village.toLowerCase().includes(e)||i.district.toLowerCase().includes(e)||i.machineModel.toLowerCase().includes(e)||i.serialOrVin.toLowerCase().includes(e)||i.subject.toLowerCase().includes(e))}return t.length===0?`
      <div style="background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 48px 24px; text-align: center; color: var(--muted);">
        <p style="font-size: 15px; font-weight: 700; margin: 0 0 6px 0;">No service tickets in this category</p>
        <p style="font-size: 13px; margin: 0;">Everything is up to date or matching filters.</p>
      </div>
    `:t.map(e=>{const i=e.urgency==="high"?"ticket-priority--high":e.urgency==="medium"?"ticket-priority--medium":"ticket-priority--standard",s=e.status==="resolved"?'<span class="ticket-status-pill ticket-status--resolved">✓ Resolved</span>':e.status==="in_progress"?'<span class="ticket-status-pill ticket-status--in_progress">⚙️ In Progress</span>':'<span class="ticket-status-pill ticket-status--open">🔴 Open</span>';return`
        <div class="feedback-ticket-card" data-ticket-id="${e.id}">
          <div class="ticket-header">
            <div class="ticket-title-row">
              <span class="ticket-priority-tag ${i}">${e.urgency}</span>
              <strong style="color: var(--text); font-size: 14px;">${o(e.subject)}</strong>
              <code style="font-family: var(--mono); font-size: 11px; background: var(--surface-2); padding: 2px 6px; border-radius: 4px;">${e.id}</code>
            </div>
            ${s}
          </div>

          <p class="ticket-body">${o(e.description)}</p>

          <div style="background: var(--surface-2); border-radius: 8px; padding: 10px 14px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; font-size: 12px;">
            <div>
              <span style="font-weight: 700; color: var(--text);">👨‍🌾 ${o(e.customerName)}</span>
              <span style="color: var(--muted); margin: 0 4px;">•</span>
              <span style="color: var(--muted);">📍 ${o(e.village)}, ${o(e.district)}</span>
              <span style="color: var(--muted); margin: 0 4px;">•</span>
              <a href="tel:${o(e.phone)}" style="color: var(--primary); font-weight: 700;">📞 ${o(e.phone)}</a>
            </div>
            <div>
              <span class="tag" style="background:var(--bg); border:1px solid var(--border); font-size:11px;">
                🚜 ${o(e.machineModel)} (${o(e.serialOrVin)})
              </span>
            </div>
          </div>

          ${e.resolutionNotes?`
              <div style="background: #f0fdf4; border-left: 3px solid #16a34a; border-radius: 0 6px 6px 0; padding: 8px 12px; font-size: 12px; color: #166534;">
                <strong>Resolution Action:</strong> ${o(e.resolutionNotes)}
                ${e.assignedTechnician?`<div style="font-size: 11px; margin-top: 2px;">Assigned Field Engineer: <b>${o(e.assignedTechnician)}</b></div>`:""}
              </div>
              `:""}

          <div class="ticket-meta-footer">
            <span>Logged: ${ne(e.createdDate)}</span>
            <div style="display: flex; align-items: center; gap: 8px;">
              <a href="https://wa.me/${e.phone.replace(/[^0-9]/g,"")}" target="_blank" class="btn btn--ghost btn--sm" style="color: #059669; border-color: #a7f3d0;" title="Send WhatsApp Message">
                💬 WhatsApp
              </a>
              ${e.status!=="resolved"?`<button type="button" class="btn btn--primary btn--sm btn-resolve-ticket" data-id="${e.id}">
                      Resolve & Update
                    </button>`:`<button type="button" class="btn btn--ghost btn--sm btn-reopen-ticket" data-id="${e.id}">
                      Reopen
                    </button>`}
            </div>
          </div>
        </div>
      `}).join("")}function ce(t){const e=V(),i=t.querySelector(".kpi-num-open");i&&g(i,e.openCount,r=>String(Math.round(r)),{duration:.8});const s=t.querySelector(".kpi-num-prog");s&&g(s,e.inProgressCount,r=>String(Math.round(r)),{duration:.8});const a=t.querySelector(".kpi-num-res");a&&g(a,e.resolutionRate,r=>String(Math.round(r)),{duration:.8});const l=t.querySelectorAll(".feedback-ticket-card");l.length>0&&f.fromTo(l,{opacity:0,y:22,scale:.985},{opacity:1,y:0,scale:1,stagger:.06,duration:m(.4),ease:"power3.out"})}function pe(t){t.querySelectorAll("#feedback-filter-pills .reviews-filter-pill").forEach(s=>{s.addEventListener("click",()=>{u=s.dataset.filter;const a=t.querySelector("#feedback-tickets-container");a?f.to(a,{opacity:0,y:-4,duration:m(.12),onComplete:()=>{h()}}):h()})});const e=t.querySelector("#feedback-search-input");e&&e.addEventListener("input",s=>{k=s.target.value;const a=t.querySelector("#feedback-tickets-container");a&&(a.innerHTML=z(),E(t))});const i=t.querySelector("#btn-create-feedback-ticket");i&&i.addEventListener("click",()=>{ue()}),E(t)}function E(t){t.querySelectorAll(".btn-resolve-ticket").forEach(e=>{e.addEventListener("click",()=>{const i=e.dataset.id,s=d.find(a=>a.id===i);s&&ve(s)})}),t.querySelectorAll(".btn-reopen-ticket").forEach(e=>{e.addEventListener("click",()=>{const i=e.dataset.id,s=d.find(a=>a.id===i);s&&(s.status="open",q(d),v(`Ticket ${s.id} reopened.`),h())})})}function h(){S&&C(S)}function ve(t){const e=document.createElement("dialog");e.className="promo-modal",e.innerHTML=`
    <div class="promo-modal__header">
      <h3>
        <svg class="ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
        Resolve Ticket ${o(t.id)} — ${o(t.customerName)}
      </h3>
      <button type="button" class="promo-modal__close" data-close>&times;</button>
    </div>
    <div class="promo-modal__body">
      <form id="resolve-ticket-form">
        <div class="promo-form-grid">
          <div class="promo-field">
            <label>Assigned Service Engineer *</label>
            <input type="text" id="res-tech" value="${o(t.assignedTechnician||"M. Sakthivel (Chief Technical Officer)")}" required />
          </div>
          <div class="promo-field">
            <label>Update Status</label>
            <select id="res-status" class="promo-select" style="width: 100%; padding: 8px 12px; border: 1px solid var(--border); border-radius: 8px;">
              <option value="resolved" selected>Resolved (Close Ticket)</option>
              <option value="in_progress">In Progress (Part Dispatched)</option>
            </select>
          </div>
          <div class="promo-field full">
            <label>Resolution Action / Technician Notes *</label>
            <textarea id="res-notes" rows="4" placeholder="Detail action taken (e.g. Dispatched field technician, replaced roller bushing, sent video guide)..." required>${o(t.resolutionNotes||"")}</textarea>
          </div>
        </div>
      </form>
    </div>
    <div class="promo-modal__footer">
      <button type="button" class="btn btn--ghost" data-close>Cancel</button>
      <button type="submit" form="resolve-ticket-form" class="btn btn--primary">
        Save Resolution & Close
      </button>
    </div>
  `,document.body.appendChild(e),e.showModal(),e.querySelectorAll("[data-close]").forEach(s=>{s.addEventListener("click",()=>{e.close(),e.remove()})});const i=e.querySelector("#resolve-ticket-form");i&&i.addEventListener("submit",s=>{s.preventDefault();const a=e.querySelector("#res-tech").value.trim(),l=e.querySelector("#res-status").value,r=e.querySelector("#res-notes").value.trim();t.assignedTechnician=a,t.status=l,t.resolutionNotes=r,l==="resolved"&&(t.resolvedAt=Date.now()),q(d),e.close(),e.remove(),v(`Ticket ${t.id} marked as ${l==="resolved"?"Resolved":"In Progress"}!`),h()})}function ue(){const t=document.createElement("dialog");t.className="promo-modal",t.innerHTML=`
    <div class="promo-modal__header">
      <h3>
        <svg class="ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Log Customer Feedback / Service Ticket
      </h3>
      <button type="button" class="promo-modal__close" data-close>&times;</button>
    </div>
    <div class="promo-modal__body">
      <form id="create-ticket-form">
        <div class="promo-form-grid">
          <div class="promo-field">
            <label>Customer Full Name *</label>
            <input type="text" id="nt-name" placeholder="Rangasamy G." required />
          </div>
          <div class="promo-field">
            <label>Phone / WhatsApp Number *</label>
            <input type="tel" id="nt-phone" placeholder="+91 94432 00000" required />
          </div>
          <div class="promo-field">
            <label>Village & Revenue Block *</label>
            <input type="text" id="nt-village" placeholder="Avinashi" required />
          </div>
          <div class="promo-field">
            <label>District & State *</label>
            <input type="text" id="nt-district" placeholder="Tiruppur, Tamil Nadu" required />
          </div>
          <div class="promo-field">
            <label>Machinery Model *</label>
            <input type="text" id="nt-model" placeholder="Vels Bull 45HP 4WD Tractor" required />
          </div>
          <div class="promo-field">
            <label>Serial / VIN Number *</label>
            <input type="text" id="nt-vin" placeholder="TR-45-TPR-8821" required />
          </div>
          <div class="promo-field">
            <label>Category *</label>
            <select id="nt-cat" class="promo-select" style="width: 100%; padding: 8px 12px; border: 1px solid var(--border); border-radius: 8px;">
              <option value="service_request">On-farm Service Request</option>
              <option value="part_performance">Implement Part Performance</option>
              <option value="mileage_fuel">Fuel & Mileage Clarification</option>
              <option value="hydraulic_issue">Hydraulic / PTO Issue</option>
              <option value="delivery_feedback">Delivery / Driver Logistics</option>
            </select>
          </div>
          <div class="promo-field">
            <label>Urgency Level *</label>
            <select id="nt-urgency" class="promo-select" style="width: 100%; padding: 8px 12px; border: 1px solid var(--border); border-radius: 8px;">
              <option value="high">High (Farm Harvest Blocked)</option>
              <option value="medium" selected>Medium (Need Technician Visit)</option>
              <option value="standard">Standard (General Query)</option>
            </select>
          </div>
          <div class="promo-field full">
            <label>Subject / Grievance Summary *</label>
            <input type="text" id="nt-subject" placeholder="e.g. First 50-hr Service / Rotavator blade alignment" required />
          </div>
          <div class="promo-field full">
            <label>Detailed Description *</label>
            <textarea id="nt-desc" rows="3" placeholder="Explain the customer's observation or service request..." required></textarea>
          </div>
        </div>
      </form>
    </div>
    <div class="promo-modal__footer">
      <button type="button" class="btn btn--ghost" data-close>Cancel</button>
      <button type="submit" form="create-ticket-form" class="btn btn--primary">
        Create Service Ticket
      </button>
    </div>
  `,document.body.appendChild(t),t.showModal(),t.querySelectorAll("[data-close]").forEach(i=>{i.addEventListener("click",()=>{t.close(),t.remove()})});const e=t.querySelector("#create-ticket-form");e&&e.addEventListener("submit",i=>{i.preventDefault();const s=t.querySelector("#nt-name").value.trim(),a=t.querySelector("#nt-phone").value.trim(),l=t.querySelector("#nt-village").value.trim(),r=t.querySelector("#nt-district").value.trim(),n=t.querySelector("#nt-model").value.trim(),x=t.querySelector("#nt-vin").value.trim(),O=t.querySelector("#nt-cat").value,U=t.querySelector("#nt-urgency").value,W=t.querySelector("#nt-subject").value.trim(),K=t.querySelector("#nt-desc").value.trim(),M={id:`FB-${Math.floor(100+Math.random()*900)}`,customerName:s,phone:a,village:l,district:r,machineModel:n,serialOrVin:x,category:O,subject:W,description:K,urgency:U,status:"open",createdDate:Date.now()};d.unshift(M),q(d),t.close(),t.remove(),v(`Service ticket ${M.id} logged for ${s}!`),h()})}const B=["all","products","feedback"];let b=null;const N=new Set,ge=t=>J(`[data-sub="${t}"]`,b),ye={title:t=>{switch(t?.[0]??"all"){case"products":return"Product Ratings & Scorecard";case"feedback":return"Customer Feedback & Service";case"all":default:return"Reviews & Ratings"}},mount(t){b=t,b.innerHTML=B.map(e=>`<div class="reviews-sub-view" data-sub="${e}" hidden></div>`).join("")},enter({params:t}={}){const e=B.includes(t?.[0]||"")?t[0]:"all";Q(".reviews-sub-view",b).forEach(s=>{s.hidden=s.dataset.sub!==e});const i=ge(e);i&&(N.has(e)||N.add(e),e==="all"?$(i):e==="products"?T(i):e==="feedback"&&C(i))},leave(){}};export{ye as page};
