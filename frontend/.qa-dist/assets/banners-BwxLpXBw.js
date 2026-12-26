import{aw as w,J as s,aA as xe,s as b,ay as Oe}from"./main-C0ONM3Hp.js";import{a as Ce}from"./categoryService-D1yAMyJ_.js";async function Ae(e){const t=new URLSearchParams().toString();return(await w(`/admin/coupons${t?`?${t}`:""}`)).data||[]}async function Xe(e){return(await w("/admin/coupons",{method:"POST",body:JSON.stringify(e)})).data}async function Ze(e,n){return(await w(`/admin/coupons/${e}`,{method:"PATCH",body:JSON.stringify(n)})).data}async function et(e){await w(`/admin/coupons/${e}`,{method:"DELETE"})}function tt(e){try{localStorage.setItem("Vels:coupons",JSON.stringify(e))}catch{}}function de(){try{const e=localStorage.getItem("Vels:discounts");if(e)return JSON.parse(e)}catch{}return[]}function at(e){try{localStorage.setItem("Vels:discounts",JSON.stringify(e))}catch{}}function Te(){try{const e=localStorage.getItem("Vels:dealer_schemes");if(e)return JSON.parse(e)}catch{}return[]}function nt(e){try{localStorage.setItem("Vels:dealer_schemes",JSON.stringify(e))}catch{}}const v=1200,m=400,X=5*1024*1024,Be=["image/jpeg","image/png","image/webp"],Re={DISCOUNT:"discounts",COUPON:"coupons",OFFER:"offers",CATEGORY:"categories",PRODUCT:"products",DEALER:"dealers"};function te(e){if(!e)return"";if(/^(https?:|data:|blob:)/i.test(e))return e;const n="/qa-api".trim().replace(/\/+$/,"");if(e.startsWith("/api/")&&/^https?:\/\//i.test(n))try{return`${new URL(n).origin}${e}`}catch{return e}return e}function P(e){return!e||e<=0?"External URL":e<1024?`${e} B`:e<1024*1024?`${(e/1024).toFixed(1)} KB`:`${(e/(1024*1024)).toFixed(2)} MB`}function ce(e,n,t){if(e==="NONE")return null;if(e==="CUSTOM")return(t||"").trim()||null;const a=(n||"").trim();return a?`velsagro://${Re[e]}/${encodeURIComponent(a)}`:null}function Ne(e){return new Promise((n,t)=>{const a=new FileReader;a.onload=()=>n(String(a.result||"")),a.onerror=()=>t(new Error("Failed to read image file.")),a.readAsDataURL(e)})}function pe(e){return new Promise((n,t)=>{const a=new Image;a.onload=()=>n({width:a.naturalWidth,height:a.naturalHeight}),a.onerror=()=>t(new Error("Could not load image to inspect dimensions.")),a.src=e})}function Me(e,n){return new Promise((t,a)=>{const r=new Image;r.onload=()=>{const o=document.createElement("canvas");o.width=v,o.height=m;const d=o.getContext("2d");if(!d){a(new Error("Canvas context unavailable for image resize."));return}const h=v/m,_=r.naturalWidth/Math.max(1,r.naturalHeight);let L=0,x=0,g=r.naturalWidth,O=r.naturalHeight;_>h?(g=Math.round(r.naturalHeight*h),L=Math.round((r.naturalWidth-g)/2)):_<h&&(O=Math.round(r.naturalWidth/h),x=Math.round((r.naturalHeight-O)/2)),d.fillStyle="#0f172a",d.fillRect(0,0,v,m),d.drawImage(r,L,x,g,O,0,0,v,m);const U=n==="image/png"?"image/png":"image/jpeg",D=o.toDataURL(U,.9),I=D.split(",")[1]?.length||0,C=Math.round(I*3/4);t({dataUrl:D,sizeBytes:C,mime:U})},r.onerror=()=>a(new Error("Failed to decode image for banner resize.")),r.src=e})}async function De(e,n={}){const t=e.type.toLowerCase()==="image/jpg"?"image/jpeg":e.type.toLowerCase();if(!Be.includes(t))return{valid:!1,error:`Unsupported file type "${e.type||"unknown"}". Allowed: JPG, PNG, WebP.`};if(e.size>X)return{valid:!1,sizeBytes:e.size,error:`File size is ${P(e.size)}. Maximum allowed size is 5 MB.`};try{const a=await Ne(e),{width:r,height:o}=await pe(a);if(r!==v||o!==m){if(n.autoFit){const d=await Me(a,t);return d.sizeBytes>X?{valid:!1,error:`Resized image exceeded 5 MB (${P(d.sizeBytes)}). Please choose a smaller image.`}:{valid:!0,dataUrl:d.dataUrl,width:v,height:m,sizeBytes:d.sizeBytes,mime:d.mime,resizingNote:`Auto-fitted from ${r}×${o} to ${v}×${m} px`}}return{valid:!1,width:r,height:o,sizeBytes:e.size,mime:t,error:`Invalid dimensions: ${r}×${o} px. Exact size required: ${v}×${m} px.`}}return{valid:!0,dataUrl:a,width:r,height:o,sizeBytes:e.size,mime:t}}catch(a){return{valid:!1,error:a?.message||"Unable to inspect image dimensions."}}}async function qe(e){const n=e.trim();if(!/^https?:\/\//i.test(n))return{valid:!1,error:"Image URL must start with http:// or https://."};try{const{width:t,height:a}=await pe(n);return t!==v||a!==m?{valid:!1,width:t,height:a,error:`Image dimensions are ${t}×${a} px. Exact size required: ${v}×${m} px.`}:{valid:!0,width:t,height:a}}catch{return{valid:!1,error:"Unable to load image URL to verify 1200×400 px dimensions. Try uploading the file directly."}}}async function Pe(e){const t=new URLSearchParams().toString();return(await w(`/admin/banners${t?`?${t}`:""}`)).data||[]}async function Ue(e){return(await w("/admin/banners",{method:"POST",body:JSON.stringify(e)})).data}async function be(e,n){return(await w(`/admin/banners/${e}`,{method:"PATCH",body:JSON.stringify(n)})).data}async function Ie(e,n){return be(e,{isActive:n})}async function Fe(e){await w(`/admin/banners/${e}`,{method:"DELETE"})}let ve=[],me=[],ge=[];function Z(e){return[...e].sort((n,t)=>{if(n.sortOrder!==t.sortOrder)return n.sortOrder-t.sortOrder;const a=n.createdAt?new Date(n.createdAt).getTime():0;return(t.createdAt?new Date(t.createdAt).getTime():0)-a})}const l={banners:[],loading:!1,error:null,statusFilter:"all",placementFilter:"ALL",searchQuery:""};let p=null,Q=null;const He={HOME:"Homepage Hero",PROMO:"Offers & Promo",MOBILE_CAROUSEL:"Mobile Carousel",CATEGORY_HEADER:"Category Header"},ue=[{value:"NONE",label:"No Link (Display Only)",placeholder:""},{value:"DISCOUNT",label:"Discount Campaign",placeholder:"e.g. disc-01 or HARVEST-50"},{value:"COUPON",label:"Coupon Code",placeholder:"e.g. KISAN5000 or PONGAL2026"},{value:"OFFER",label:"Special Offer / Scheme",placeholder:"e.g. ds-01 or PONGAL-OFFER"},{value:"CATEGORY",label:"Category",placeholder:"e.g. Tractors, Spares, or cat-id"},{value:"PRODUCT",label:"Product",placeholder:"e.g. prod-01 or SKU-55HP"},{value:"DEALER",label:"Dealer Hub / Scheme",placeholder:"e.g. VELS-DLR-TN-042"},{value:"CUSTOM",label:"Custom Deep Link / URL",placeholder:"velsagro://... or https://..."}];function ze(e){if(e==="COUPON")return me;if(e==="DISCOUNT")return de().map(n=>({value:n.id,label:`${n.id} · ${n.badgeText||n.title}`}));if(e==="OFFER"){const n=Te().map(a=>({value:a.id,label:`${a.id} · ${a.title}`})),t=de().map(a=>({value:a.id,label:`${a.badgeText||a.title} (${a.discountPct}% Off)`}));return[...n,...t]}return e==="CATEGORY"?ve:e==="PRODUCT"?ge:e==="DEALER"?[{value:"VELS-DLR-PLATINUM",label:"Platinum Dealer Hub"},{value:"VELS-DLR-GOLD",label:"Gold Tier Implements"},{value:"VELS-DLR-SILVER",label:"New Dealership Program"}]:[]}function Ge(){const e=l.searchQuery.trim().toLowerCase();return l.banners.filter(n=>l.statusFilter==="active"&&!n.isActive||l.statusFilter==="inactive"&&n.isActive||l.placementFilter!=="ALL"&&n.placement!==l.placementFilter?!1:e?[n.title,n.subtitle,n.buttonText,n.deepLink,n.linkTargetId,n.linkType].filter(Boolean).some(t=>String(t).toLowerCase().includes(e)):!0)}function Ve(e){const n=te(e.imageUrl),t=e.isActive?'<span class="ban-chip ban-chip--live">Active</span>':'<span class="ban-chip ban-chip--off">Deactive</span>',a=e.badgeText?`<span class="ban-chip">${s(e.badgeText)}</span>`:"<span></span>";return`
    <article class="ban-card ${e.isActive?"":"ban-card--inactive"}" data-banner-id="${e.id}">
      <div class="ban-card__media">
        ${n?`<img src="${s(n)}" alt="${s(e.title)}" loading="lazy" />`:'<div style="display:grid;place-items:center;height:100%;color:var(--muted);font-size:12px;">No Image</div>'}
        <div class="ban-card__badges">
          ${a}
          ${t}
        </div>
        <span class="ban-card__dims">${e.imageWidth}×${e.imageHeight} · ${s(P(e.imageSizeBytes))}</span>
      </div>

      <div class="ban-card__body">
        <div class="ban-card__top-row">
          <h3 class="ban-card__title">${s(e.title)}</h3>
          <span class="ban-card__placement">${s(He[e.placement]||e.placement)}</span>
        </div>

        <p class="ban-card__subtitle">${s(e.subtitle||"No subtitle added")}</p>

        <div class="ban-card__cta-row">
          <span class="ban-cta-pill">
            <span>CTA: ${s(e.buttonText||"No button")}</span>
          </span>
          <span style="color:var(--muted);font-weight:600;">
            Link: ${s(e.linkType)} · #${e.sortOrder}
          </span>
        </div>

        <div class="ban-deeplink-box">
          <code title="${s(e.deepLink||"None")}">${s(e.deepLink||"No deep link configured")}</code>
          ${e.deepLink?`<button type="button" class="ban-copy-btn" data-copy-link="${s(e.deepLink)}">Copy</button>`:""}
        </div>
      </div>

      <div class="ban-card__footer">
        <label class="ban-switch-wrap">
          <span class="ban-switch">
            <input type="checkbox" class="ban-toggle-active" data-id="${e.id}" ${e.isActive?"checked":""} />
            <span class="ban-switch__slider"></span>
          </span>
          <span>${e.isActive?"Active":"Deactive"}</span>
        </label>

        <div class="ban-card__actions">
          <button type="button" class="btn btn--ghost btn--sm ban-btn-preview" data-id="${e.id}">Preview</button>
          <button type="button" class="btn btn--ghost btn--sm ban-btn-edit" data-id="${e.id}">Edit</button>
          <button type="button" class="btn btn--ghost btn--sm ban-btn-delete" data-id="${e.id}" style="color:#ef4444;">Delete</button>
        </div>
      </div>
    </article>
  `}function E(){if(!p)return;const e=Ge(),n=l.banners.length,t=l.banners.filter(o=>o.isActive).length,a=n-t,r=l.banners.filter(o=>o.linkType!=="NONE"&&!!o.deepLink).length;p.innerHTML=`
    <div class="ban-shell">
      <div class="ban-header">
        <div>
          <h2 class="ban-header__title">
            <span>Promotional Banners</span>
            <span class="ban-spec-chip">1200×400 px · Max 5 MB</span>
          </h2>
          <p class="ban-header__sub">
            Manage storefront &amp; mobile app banners with exact 1200×400 px image validation and deep links for discounts, coupons, offers &amp; products.
          </p>
        </div>
        <div class="ban-header__actions">
          <button type="button" class="btn btn--ghost" id="ban-refresh-btn" ${l.loading?"disabled":""}>
            ${l.loading?"Refreshing…":"Refresh"}
          </button>
          <button type="button" class="btn btn--primary" id="ban-add-btn">
            + Add Banner
          </button>
        </div>
      </div>

      <div class="ban-kpis">
        <div class="ban-kpi">
          <span class="ban-kpi__label">Total Banners</span>
          <strong class="ban-kpi__value">${n}</strong>
          <span class="ban-kpi__meta">Saved in TiDB Cloud</span>
        </div>
        <div class="ban-kpi">
          <span class="ban-kpi__label">Active Live</span>
          <strong class="ban-kpi__value" style="color:#10b981;">${t}</strong>
          <span class="ban-kpi__meta">Visible on storefront &amp; app</span>
        </div>
        <div class="ban-kpi">
          <span class="ban-kpi__label">Deactivated</span>
          <strong class="ban-kpi__value" style="color:#64748b;">${a}</strong>
          <span class="ban-kpi__meta">Paused / hidden campaigns</span>
        </div>
        <div class="ban-kpi">
          <span class="ban-kpi__label">Deep-Linked CTAs</span>
          <strong class="ban-kpi__value" style="color:var(--primary);">${r}</strong>
          <span class="ban-kpi__meta">Discounts, coupons, offers &amp; items</span>
        </div>
      </div>

      <div class="ban-toolbar">
        <div class="ban-toolbar__group">
          <button type="button" class="ban-pill ${l.statusFilter==="all"?"is-active":""}" data-status="all">
            All (${n})
          </button>
          <button type="button" class="ban-pill ${l.statusFilter==="active"?"is-active":""}" data-status="active">
            Active (${t})
          </button>
          <button type="button" class="ban-pill ${l.statusFilter==="inactive"?"is-active":""}" data-status="inactive">
            Deactive (${a})
          </button>
        </div>

        <div class="ban-toolbar__right">
          <select class="ban-select" id="ban-placement-filter" aria-label="Filter by placement">
            <option value="ALL" ${l.placementFilter==="ALL"?"selected":""}>All Placements</option>
            <option value="HOME" ${l.placementFilter==="HOME"?"selected":""}>Homepage Hero</option>
            <option value="PROMO" ${l.placementFilter==="PROMO"?"selected":""}>Offers &amp; Promo</option>
            <option value="MOBILE_CAROUSEL" ${l.placementFilter==="MOBILE_CAROUSEL"?"selected":""}>Mobile Carousel</option>
            <option value="CATEGORY_HEADER" ${l.placementFilter==="CATEGORY_HEADER"?"selected":""}>Category Header</option>
          </select>

          <input
            type="search"
            id="ban-search-input"
            class="ban-search"
            placeholder="Search title, CTA or deep link…"
            value="${s(l.searchQuery)}"
          />
        </div>
      </div>

      ${l.error?`<div class="ban-alert">
              <span>${s(l.error)}</span>
              <button type="button" class="btn btn--ghost btn--sm" id="ban-retry-btn">Retry</button>
            </div>`:""}

      ${l.loading&&n===0?`<div class="ban-empty">
              <h3>Loading banners…</h3>
              <p>Fetching live banners from the API server.</p>
            </div>`:e.length===0?`<div class="ban-empty">
                <h3>${n===0?"No banners created yet":"No banners match your filter"}</h3>
                <p>
                  ${n===0?"Create your first 1200×400 px promotional banner with a deep link for discounts, coupons, offers or products.":"Try clearing the search query or switching the active/placement filter."}
                </p>
                ${n===0?'<button type="button" class="btn btn--primary" id="ban-empty-add-btn">+ Create First Banner</button>':`<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
                         <button type="button" class="btn btn--primary" id="ban-empty-add-btn">+ Create Banner</button>
                         <button type="button" class="btn btn--ghost" id="ban-empty-clear-btn">Reset Filters</button>
                       </div>`}
              </div>`:`<div class="ban-grid">${e.map(Ve).join("")}</div>`}
    </div>
  `,We()}function We(){if(!p)return;p.querySelector("#ban-add-btn")?.addEventListener("click",()=>K()),p.querySelector("#ban-empty-add-btn")?.addEventListener("click",()=>K()),p.querySelector("#ban-empty-clear-btn")?.addEventListener("click",()=>{l.statusFilter="all",l.placementFilter="ALL",l.searchQuery="",E()}),p.querySelector("#ban-refresh-btn")?.addEventListener("click",()=>void ee()),p.querySelector("#ban-retry-btn")?.addEventListener("click",()=>void ee()),p.querySelectorAll("[data-status]").forEach(t=>{t.addEventListener("click",()=>{l.statusFilter=t.dataset.status||"all",E()})});const e=p.querySelector("#ban-placement-filter");e?.addEventListener("change",()=>{l.placementFilter=e.value||"ALL",E()});const n=p.querySelector("#ban-search-input");n?.addEventListener("input",()=>{l.searchQuery=n.value,E();const t=p?.querySelector("#ban-search-input");t&&(t.focus(),t.setSelectionRange(t.value.length,t.value.length))}),p.querySelectorAll("[data-copy-link]").forEach(t=>{t.addEventListener("click",async()=>{const a=t.dataset.copyLink||"";try{await navigator.clipboard.writeText(a),b(`Copied deep link: ${a}`)}catch{b(a)}})}),p.querySelectorAll(".ban-toggle-active").forEach(t=>{t.addEventListener("change",async()=>{const a=Number(t.dataset.id),r=t.checked;t.disabled=!0;try{const o=await Ie(a,r);l.banners=l.banners.map(d=>d.id===a?o:d),b(`Banner "${o.title}" is now ${o.isActive?"Active":"Deactive"}.`),E()}catch(o){t.checked=!r,t.disabled=!1,b(o?.message||"Failed to update banner status.",{ico:"alert"})}})}),p.querySelectorAll(".ban-btn-edit").forEach(t=>{t.addEventListener("click",()=>{const a=Number(t.dataset.id),r=l.banners.find(o=>o.id===a);r&&K(r)})}),p.querySelectorAll(".ban-btn-preview").forEach(t=>{t.addEventListener("click",()=>{const a=Number(t.dataset.id),r=l.banners.find(o=>o.id===a);r&&je(r)})}),p.querySelectorAll(".ban-btn-delete").forEach(t=>{t.addEventListener("click",async()=>{const a=Number(t.dataset.id),r=l.banners.find(d=>d.id===a);if(!(!r||!await Oe(`Delete "${r.title}"?`,"This banner will be removed from the storefront and mobile app.","Delete Banner")))try{await Fe(a),l.banners=l.banners.filter(d=>d.id!==a),b(`Banner "${r.title}" deleted.`),E()}catch(d){b(d?.message||"Failed to delete banner.",{ico:"alert"})}})})}async function fe(){const[e,n,t]=await Promise.all([Ce().catch(()=>null),xe().catch(()=>null),Ae().catch(()=>null)]);e&&(ve=e.filter(a=>a.isActive!==!1).map(a=>{const r=(a.slug||String(a.id||"")).trim();return{value:r,label:`${a.name} (${r})`}})),n&&(ge=n.filter(a=>a.isActive!==!1).map(a=>({value:a.slug||String(a.id),label:`${a.sku} · ${a.name}`}))),t&&(me=t.filter(a=>a.isActive!==!1).map(a=>({value:a.code,label:`${a.code} · ${a.title||"Coupon"}`})))}async function ee(){l.loading=!0,l.error=null,E();try{const[e]=await Promise.all([Pe(),fe()]);l.banners=Z(e)}catch(e){l.error=e?.message||"Unable to load banners from server."}finally{l.loading=!1,E()}}function je(e){const n=document.createElement("dialog");n.className="ban-modal";const t=te(e.imageUrl);n.innerHTML=`
    <div class="ban-modal__head">
      <h3>Banner Preview (3:1 · ${e.imageWidth}×${e.imageHeight})</h3>
      <button type="button" class="ban-modal__close" data-close>&times;</button>
    </div>
    <div class="ban-modal__body">
      <div style="position:relative;width:100%;aspect-ratio:3/1;border-radius:12px;overflow:hidden;border:1px solid var(--border);background:#0f172a;">
        ${t?`<img src="${s(t)}" alt="${s(e.title)}" style="width:100%;height:100%;object-fit:cover;" />`:""}
        <div style="position:absolute;inset:0;background:linear-gradient(90deg, rgba(15,23,42,0.82) 0%, rgba(15,23,42,0.25) 65%, transparent 100%);"></div>
        <div style="position:absolute;inset:16px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:6px;color:#fff;max-width:65%;">
          ${e.badgeText?`<span style="background:#f59e0b;color:#111827;font-size:10px;font-weight:800;padding:2px 8px;border-radius:999px;">${s(e.badgeText)}</span>`:""}
          <h4 style="margin:0;font-size:18px;font-weight:800;line-height:1.2;">${s(e.title)}</h4>
          ${e.subtitle?`<p style="margin:0;font-size:12px;opacity:0.92;line-height:1.35;">${s(e.subtitle)}</p>`:""}
          ${e.buttonText?`<span style="margin-top:4px;background:#10b981;color:#fff;font-size:11px;font-weight:700;padding:6px 12px;border-radius:8px;">${s(e.buttonText)} &rarr;</span>`:""}
        </div>
      </div>

      <div class="ban-deeplink-box">
        <span style="font-weight:700;color:var(--muted);">Deep Link (${s(e.linkType)}):</span>
        <code>${s(e.deepLink||"None")}</code>
      </div>
    </div>
    <div class="ban-modal__foot">
      <button type="button" class="btn btn--primary" data-close>Close</button>
    </div>
  `,document.body.appendChild(n),n.showModal(),n.querySelectorAll("[data-close]").forEach(a=>{a.addEventListener("click",()=>{n.close(),n.remove()})})}function K(e){const n=!!e,t=document.createElement("dialog");t.className="ban-modal";let a=e&&!e.hasUploadedImage&&e.imageUrl?"url":"upload",r=!!e?.imageUrl,o,d=e&&!e.hasUploadedImage&&e.imageUrl?e.imageUrl:void 0,h=e?.imageWidth??v,_=e?.imageHeight??m,L=e?.imageSizeBytes??void 0,x=e?.imageUrl?te(e.imageUrl):"";const g=e?.placement??"HOME",O=e?.linkType??(g==="PROMO"?"OFFER":"NONE"),U=e?.linkTargetId??"",D=e?.deepLink??"";t.innerHTML=`
    <div class="ban-modal__head">
      <h3>${n?`Edit Banner — ${s(e.title)}`:"Create Promotional Banner"}</h3>
      <button type="button" class="ban-modal__close" data-close>&times;</button>
    </div>

    <div class="ban-modal__body">
      <form id="ban-form">
        <div class="ban-form-grid">
          <div class="ban-field ban-field--full">
            <div class="ban-field__label-row">
              <label>Banner Image * (Exact 1200×400 px · Max 5 MB · JPG/PNG/WebP)</label>
              <div class="ban-source-tabs">
                <button type="button" class="ban-source-tab ${a==="upload"?"is-active":""}" data-src-mode="upload">Upload File</button>
                <button type="button" class="ban-source-tab ${a==="url"?"is-active":""}" data-src-mode="url">Image URL</button>
              </div>
            </div>

            <div id="ban-upload-panel" ${a==="upload"?"":"hidden"}>
              <input type="file" id="ban-file-input" accept="image/jpeg,image/png,image/webp" hidden />
              <div class="ban-dropzone" id="ban-dropzone">
                <div class="ban-dropzone__preview" id="ban-preview-box" ${x?"":"hidden"}>
                  ${x?`<img src="${s(x)}" alt="Banner preview" />`:""}
                </div>
                <div style="font-size:12.5px;color:var(--muted);">
                  <strong style="color:var(--text);">Click to upload</strong> or drag &amp; drop a promotional image (Max 5 MB · auto-cropped to 1200×400 px)
                </div>
              </div>
              <label style="display:inline-flex;align-items:center;gap:6px;margin-top:6px;font-size:11.5px;color:var(--muted);cursor:pointer;">
                <input type="checkbox" id="ban-autofit" checked />
                <span>Auto-crop &amp; fit uploaded images to exact 1200×400 px (3:1)</span>
              </label>
            </div>

            <div id="ban-url-panel" ${a==="url"?"":"hidden"}>
              <div style="display:flex;gap:8px;">
                <input type="url" id="ban-url-input" placeholder="https://example.com/banner-1200x400.jpg" value="${s(d||"")}" />
                <button type="button" class="btn btn--ghost btn--sm" id="ban-url-verify-btn">Verify 1200×400</button>
              </div>
            </div>

            <div class="ban-validation-pill ${r?"is-valid":""}" id="ban-img-status">
              ${r?`Valid image (${h}×${_} px · ${P(L)})`:`Required: Exact ${v}×${m} px, max ${Math.round(X/(1024*1024))} MB.`}
            </div>
          </div>

          <div class="ban-field ban-field--full">
            <div class="ban-field__label-row">
              <label for="ban-title">Banner Title *</label>
              <span class="ban-counter" id="ban-title-count">0/120</span>
            </div>
            <input type="text" id="ban-title" maxlength="120" required placeholder="e.g. Harvest Festival Mega Exchange Offer" value="${e?s(e.title):""}" />
          </div>

          <div class="ban-field ban-field--full">
            <div class="ban-field__label-row">
              <label for="ban-subtitle">Subtitle</label>
              <span class="ban-counter" id="ban-sub-count">0/200</span>
            </div>
            <textarea id="ban-subtitle" rows="2" maxlength="200" placeholder="Short description or offer highlight shown on the banner">${e?.subtitle?s(e.subtitle):""}</textarea>
          </div>

          <div class="ban-field">
            <div class="ban-field__label-row">
              <label for="ban-button-text">Button Text</label>
              <span class="ban-counter" id="ban-cta-count">0/40</span>
            </div>
            <input type="text" id="ban-button-text" maxlength="40" placeholder="e.g. Claim Discount / Shop Now" value="${e?.buttonText?s(e.buttonText):""}" />
          </div>

          <div class="ban-field">
            <label for="ban-placement">Placement</label>
            <select id="ban-placement">
              <option value="HOME" ${g==="HOME"?"selected":""}>Homepage Hero</option>
              <option value="PROMO" ${g==="PROMO"?"selected":""}>Offers &amp; Promo</option>
              <option value="MOBILE_CAROUSEL" ${g==="MOBILE_CAROUSEL"?"selected":""}>Mobile Carousel</option>
              <option value="CATEGORY_HEADER" ${g==="CATEGORY_HEADER"?"selected":""}>Category Header</option>
            </select>
          </div>

          <div class="ban-deeplink-builder">
            <div class="ban-field">
              <label for="ban-link-type">Button Link Type (Deep Link)</label>
              <select id="ban-link-type">
                ${ue.map(i=>`<option value="${i.value}" ${O===i.value?"selected":""}>${i.label}</option>`).join("")}
              </select>
            </div>

            <div class="ban-field" id="ban-target-wrap">
              <label for="ban-link-target" id="ban-target-label">Target ID / Code</label>
              <input type="text" id="ban-link-target" list="ban-target-suggestions" maxlength="100" value="${s(U)}" />
              <datalist id="ban-target-suggestions"></datalist>
            </div>

            <div class="ban-field ban-field--full" id="ban-quick-picks-wrap" hidden>
              <label>Quick-Pick Offer / Promotion / Target</label>
              <div id="ban-quick-picks" style="display:flex;flex-wrap:wrap;gap:6px;"></div>
            </div>

            <div class="ban-field ban-field--full" id="ban-custom-url-wrap" ${O==="CUSTOM"?"":"hidden"}>
              <label for="ban-custom-link">Custom Deep Link / URL *</label>
              <input type="text" id="ban-custom-link" maxlength="500" placeholder="velsagro://offers/pongal or https://..." value="${s(O==="CUSTOM"?D:"")}" />
            </div>

            <div class="ban-field ban-field--full">
              <label>Generated Deep Link Preview</label>
              <div class="ban-deeplink-box">
                <code id="ban-deeplink-preview">${s(D||"None")}</code>
                <button type="button" class="ban-copy-btn" id="ban-modal-copy-link">Copy</button>
              </div>
            </div>
          </div>

          <div class="ban-field">
            <label for="ban-badge">Ribbon Badge (Optional)</label>
            <input type="text" id="ban-badge" maxlength="60" placeholder="e.g. Pongal Special" value="${e?.badgeText?s(e.badgeText):""}" />
          </div>

          <div class="ban-field">
            <label for="ban-sort-order">Sort Order</label>
            <input type="number" id="ban-sort-order" min="0" max="9999" value="${e?.sortOrder??0}" />
          </div>

          <div class="ban-field ban-field--full" style="flex-direction:row;align-items:center;justify-content:space-between;padding:8px 12px;border:1px solid var(--border);border-radius:10px;background:var(--bg);">
            <div>
              <strong style="font-size:13px;">Banner Status</strong>
              <div style="font-size:11.5px;color:var(--muted);">Toggle Active to publish immediately or Deactive to save as paused</div>
            </div>
            <label class="ban-switch-wrap">
              <span class="ban-switch">
                <input type="checkbox" id="ban-is-active" ${e?e.isActive?"checked":"":"checked"} />
                <span class="ban-switch__slider"></span>
              </span>
              <span id="ban-active-label">${e?e.isActive?"Active":"Deactive":"Active"}</span>
            </label>
          </div>
        </div>
      </form>
    </div>

    <div class="ban-modal__foot">
      <button type="button" class="btn btn--ghost" data-close>Cancel</button>
      <button type="submit" form="ban-form" class="btn btn--primary" id="ban-submit-btn" ${r?"":"disabled"}>
        ${n?"Save Changes":"Save Banner"}
      </button>
    </div>
  `,document.body.appendChild(t),t.showModal();const I=()=>{t.close(),t.remove()};t.querySelectorAll("[data-close]").forEach(i=>i.addEventListener("click",I));const C=t.querySelector("#ban-submit-btn"),ae=t.querySelector("#ban-img-status"),ne=t.querySelector("#ban-preview-box"),F=t.querySelector("#ban-file-input"),A=t.querySelector("#ban-dropzone"),ye=t.querySelector("#ban-url-input"),$e=t.querySelector("#ban-url-verify-btn"),Se=t.querySelector("#ban-upload-panel"),Ee=t.querySelector("#ban-url-panel"),B=(i,c,u)=>{r=i,C.disabled=!i,ae.className=`ban-validation-pill ${i?"is-valid":"is-invalid"}`,ae.textContent=c,u&&(x=u,ne.hidden=!1,ne.innerHTML=`<img src="${s(u)}" alt="Banner preview" />`)};t.querySelectorAll("[data-src-mode]").forEach(i=>{i.addEventListener("click",()=>{a=i.dataset.srcMode||"upload",t.querySelectorAll("[data-src-mode]").forEach(c=>c.classList.toggle("is-active",c===i)),Se.hidden=a!=="upload",Ee.hidden=a!=="url"})});let z=null;const ie=t.querySelector("#ban-autofit"),G=async i=>{z=i;const c=!!(ie?.checked??!0);B(!1,"Checking image size and 1200×400 px dimensions…");const u=await De(i,{autoFit:c});if(!u.valid||!u.dataUrl){o=void 0,F.value="",B(!1,u.error||"Invalid banner image.");return}o=u.dataUrl,d=void 0,h=u.width,_=u.height,L=u.sizeBytes;const f=u.resizingNote?`${u.resizingNote} · `:"";B(!0,`${f}Valid ${u.mime?.replace("image/","").toUpperCase()} · ${u.width}×${u.height} px · ${P(u.sizeBytes)}`,u.dataUrl)};ie?.addEventListener("change",()=>{z&&G(z)}),A.addEventListener("click",()=>F.click()),F.addEventListener("change",()=>{const i=F.files?.[0];i&&G(i)}),A.addEventListener("dragover",i=>{i.preventDefault(),A.classList.add("is-dragover")}),A.addEventListener("dragleave",()=>A.classList.remove("is-dragover")),A.addEventListener("drop",i=>{i.preventDefault(),A.classList.remove("is-dragover");const c=i.dataTransfer?.files?.[0];c&&G(c)}),$e.addEventListener("click",async()=>{const i=ye.value.trim();B(!1,"Loading external image to verify 1200×400 px…");const c=await qe(i);if(!c.valid){d=void 0,B(!1,c.error||"Invalid external image.");return}d=i,o=void 0,h=c.width,_=c.height,L=void 0,B(!0,`Verified external image (${c.width}×${c.height} px)`,i)});const V=(i,c,u)=>{const f=t.querySelector(i),y=t.querySelector(c),M=()=>{y.textContent=`${f.value.length}/${u}`};f.addEventListener("input",M),M()};V("#ban-title","#ban-title-count",120),V("#ban-subtitle","#ban-sub-count",200),V("#ban-button-text","#ban-cta-count",40);const W=t.querySelector("#ban-is-active"),Le=t.querySelector("#ban-active-label");W.addEventListener("change",()=>{Le.textContent=W.checked?"Active":"Deactive"});const j=t.querySelector("#ban-link-type"),ke=t.querySelector("#ban-target-wrap"),R=t.querySelector("#ban-link-target"),we=t.querySelector("#ban-target-suggestions"),le=t.querySelector("#ban-quick-picks-wrap"),J=t.querySelector("#ban-quick-picks"),_e=t.querySelector("#ban-custom-url-wrap"),H=t.querySelector("#ban-custom-link"),re=t.querySelector("#ban-deeplink-preview"),N=()=>{const i=j.value,c=ue.find(k=>k.value===i),u=i==="NONE",f=i==="CUSTOM",y=ze(i);if(ke.hidden=u||f,_e.hidden=!f,R.placeholder=c?.placeholder||"",we.innerHTML=y.map(k=>`<option value="${s(k.value)}" label="${s(k.label)}"></option>`).join(""),!u&&!f&&y.length>0){le.hidden=!1;const k=i==="CATEGORY"||i==="COUPON"?y:y.slice(0,12);J.innerHTML=k.map(T=>`<button type="button" class="ban-copy-btn ban-quick-pick" data-pick-val="${s(T.value)}" title="${s(T.label)}">${s(T.label.length>36?`${T.label.slice(0,35)}…`:T.label)}</button>`).join("")}else le.hidden=!0,J.innerHTML="";const M=ce(i,R.value,H.value);re.textContent=M||"None"};J.addEventListener("click",i=>{const c=i.target.closest(".ban-quick-pick");c&&(R.value=c.dataset.pickVal||"",N())}),j.addEventListener("change",N),R.addEventListener("input",N),H.addEventListener("input",N),N(),fe().then(()=>{t.isConnected&&N()}),t.querySelector("#ban-modal-copy-link")?.addEventListener("click",async()=>{const i=re.textContent||"";if(!(!i||i==="None"))try{await navigator.clipboard.writeText(i),b(`Copied deep link: ${i}`)}catch{b(i)}}),t.querySelector("#ban-form").addEventListener("submit",async i=>{if(i.preventDefault(),!r){b("Please provide a valid 1200×400 px banner image (max 5 MB).",{ico:"alert"});return}const c=t.querySelector("#ban-title").value.trim(),u=t.querySelector("#ban-subtitle").value.trim(),f=t.querySelector("#ban-button-text").value.trim(),y=t.querySelector("#ban-placement")?.value||g,M=t.querySelector("#ban-badge").value.trim(),k=Number(t.querySelector("#ban-sort-order").value)||0,T=W.checked,$=j.value,Y=$==="NONE"||$==="CUSTOM"?null:R.value.trim(),se=$==="CUSTOM"?H.value.trim():ce($,Y);if($!=="NONE"&&$!=="CUSTOM"&&!Y){b(`Please enter a Target ID or code for ${$} deep link.`,{ico:"alert"}),R.focus();return}if($==="CUSTOM"&&!se){b("Please enter a custom deep link URL.",{ico:"alert"}),H.focus();return}C.disabled=!0,C.textContent=n?"Saving…":"Publishing…";try{const S={title:c,subtitle:u||null,badgeText:M||null,placement:y,buttonText:f||null,linkType:$,linkTargetId:Y,deepLink:se,sortOrder:k,isActive:T};if(o?S.imageDataUrl=o:d&&(S.imageUrl=d,S.imageWidth=h,S.imageHeight=_,L!==void 0&&(S.imageSizeBytes=L)),n&&e){const q=await be(e.id,S);l.banners=Z(l.banners.map(oe=>oe.id===e.id?q:oe)),b(`Banner "${q.title}" updated.`)}else{const q=await Ue(S);l.placementFilter!=="ALL"&&l.placementFilter!==y&&(l.placementFilter="ALL"),l.banners=Z([q,...l.banners]),b(`Banner "${q.title}" created.`)}I(),E()}catch(S){C.disabled=!1,C.textContent=n?"Save Changes":"Save Banner",b(S?.message||"Failed to save banner.",{ico:"alert"})}})}function he(e){p=e,ee()}const Je={title:"Banners",mount(e){Q=e},enter(){Q&&he(Q)},leave(){}},it=Object.freeze(Object.defineProperty({__proto__:null,page:Je,renderBannerManager:he},Symbol.toStringTag,{value:"Module"}));export{at as a,Te as b,Xe as c,et as d,nt as e,it as f,de as g,Ae as l,he as r,tt as s,Ze as u};
