import{bL as Qe,S as ne,Y as _,bM as Xe,bN as dt,bO as mt,s as g,bP as ut,ay as Je,u as ie,b4 as u,W as q,b6 as L,p as Q,bK as pt,bt,bQ as ht,ap as ft,bh as gt,aH as ze,aw as W,o as Ge,aq as vt,r as Ne,b as Ue,aO as Be,E as xe,B as Le,bR as yt,bS as $t,bJ as _t,bT as kt,bU as wt,bV as St,bb as Ke,bc as Ze,bW as xt,b7 as me,bX as Ct}from"./main-C0ONM3Hp.js";import{p as oe,d as le,c as x,f as J,e as H,m as E,h as et,b as Et,a as tt}from"./motion-DrcPIXHc.js";import{e as d,a as v,q as c,d as S}from"./dom-AugTbWhw.js";import{p as O,f as Lt,e as Te,a as ae,g as se,d as fe}from"./formatters-DXe0xKFi.js";import{r as b,a as F,b as Tt}from"./icons-Bw7BhHXA.js";import{g as k,F as je}from"./Flip-94-q9E2E.js";import{g as At,a as Mt,b as Dt,r as It}from"./authService-Cmzvh2gB.js";const N='<span class="st-saved" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 13 4 4L19 7"/></svg>Saved</span>';function M(e){const t=e.wide?" st-field--wide":"",a=e.ac?`autocomplete="${e.ac}"`:'autocomplete="off"',s=e.ph?`placeholder="${d(e.ph)}"`:"",n=e.k?`data-k="${e.k}"`:"",i=e.type??"text",r=e.value??"",o=e.readonly?' readonly aria-readonly="true" tabindex="-1"':"",l=e.disabled?" disabled":"",m=e.readonly||e.disabled?" st-in--readonly":"",p=e.hint?`<span class="st-field__hint">${d(e.hint)}</span>`:"";return`<label class="st-field${t}"><span class="field__label">${d(e.label)}</span><input class="st-in${m}" name="${e.name}" type="${i}" value="${d(r)}" ${a} ${s} ${n}${o}${l} />${p}<span class="st-field__err" role="alert"></span></label>`}function Ce(e,t,a,s,n=!1){const i=n?" st-field--wide":"",r=s.map(([o,l])=>`<option value="${d(o)}"${o===a?" selected":""}>${d(l)}</option>`).join("");return`<label class="st-field${i}"><span class="field__label">${d(t)}</span><select class="st-in" name="${e}">${r}</select><span class="st-field__err" role="alert"></span></label>`}function ee(e,t){const a=e.closest(".st-field")?.querySelector(".st-field__err");e.setAttribute("aria-invalid",String(!!t)),a&&(a.textContent=t,t&&!oe.matches&&k.fromTo(a,{x:-6},{x:0,duration:.5,ease:"elastic.out(1, 0.3)",clearProps:"transform"}))}function ge(e){const t=e?.querySelector(".st-saved");if(t){if(k.killTweensOf(t),oe.matches){k.set(t,{opacity:1}),k.to(t,{opacity:0,delay:1.4,duration:0});return}k.timeline().fromTo(t,{opacity:0,x:-6,scale:.8},{opacity:1,x:0,scale:1,duration:.35,ease:"back.out(2.2)"}).to(t,{opacity:0,duration:.4,ease:"power2.in",clearProps:"transform"},"+=1.3")}}let h=at(),I=[];function at(){try{const e=localStorage.getItem("Vels:active_user");if(e){const t=JSON.parse(e);return{id:t.id||1,email:t.email||"admin@velsagro.com",firstName:t.firstName||t.first_name||"Admin",lastName:t.lastName||t.last_name||"",name:t.name||`${t.firstName||""} ${t.lastName||""}`.trim()||"Admin User",jobTitle:t.jobTitle||t.job_title||(t.userType==="SUPER_ADMIN"?"Super Administrator":"Staff Member"),phone:t.phone||"",roleName:t.roleName||t.role||"Super Administrator",roleId:t.roleId||null,userType:t.userType||t.user_type||"SUPER_ADMIN",permissions:t.permissions||["*"],isActive:!0,lastLoginAt:t.lastLoginAt||new Date().toISOString(),createdAt:t.createdAt||new Date().toISOString()}}}catch{}return{id:1,email:"admin@velsagro.com",name:"Super Administrator",jobTitle:"Super Administrator",phone:"",roleName:"Super Administrator",userType:"SUPER_ADMIN",permissions:["*"],isActive:!0,lastLoginAt:new Date().toISOString(),createdAt:new Date().toISOString()}}function Ae(e,t="xl"){const a=(e||"").trim(),s=a?a.split(/\s+/).map(n=>n[0]).join("").slice(0,2).toUpperCase():"VA";return`<span class="av av--${t} av--pine" title="${d(e)}" aria-hidden="true">${d(s)}</span>`}function Pt(e){if(!e||e==="node")return{device:"API Client / Script",app:"Node.js Engine",ico:"sidebar"};const t=/iPhone|iPad|Android|Mobile/i.test(e);let a="Web Browser";/Chrome/i.test(e)&&!/Edg/i.test(e)?a="Chrome":/Edg/i.test(e)?a="Microsoft Edge":/Safari/i.test(e)&&!/Chrome/i.test(e)?a="Safari":/Firefox/i.test(e)&&(a="Firefox");let s="Windows";return/Macintosh|Mac OS X/i.test(e)?s="macOS":/Windows/i.test(e)?s="Windows":/Linux/i.test(e)?s="Linux":/Android/i.test(e)?s="Android":/iPhone|iPad/i.test(e)&&(s="iOS"),{device:`${s} Workstation`,app:`${a} · ${s}`,ico:t?"mobile":"sidebar"}}function Rt(){return h=at(),`${ne({eyebrow:"User Account — Your live profile and security credentials",title:"Account"})}
  <div class="st-grid st-grid--account">
    <div class="st-stack">
      <!-- Profile Card -->
      <section class="card st-profile" aria-labelledby="ac-p-t">
        <header class="card__head">
          <div>
            <h2 class="card__title" id="ac-p-t">Profile</h2>
            <p class="card__sub">How teammates see you across Vels stockroom, orders and audits</p>
          </div>
          ${_("user","pine","sm")}
        </header>
        <div class="st-profile__body">
          <div class="st-profile__id">
            <span data-k="ac-av">${Ae(h.name,"xl")}</span>
            <div>
              <b data-k="ac-name">${d(h.name)}</b>
              <small data-k="ac-role">${d(h.jobTitle)} · ${d(h.roleName)}</small>
            </div>
          </div>
          <form class="st-form" data-k="ac-form" novalidate>
            ${M({name:"name",label:"Full name",value:h.name,ac:"name"})}
            ${M({name:"email",label:"Work email (Account Identity)",value:h.email,type:"email",ac:"email",readonly:!0,hint:"🔒 Permanent login identity (cannot be modified for security reasons)"})}
            ${M({name:"title",label:"Job title",value:h.jobTitle,ac:"organization-title"})}
            ${M({name:"phone",label:"Phone number",value:h.phone,type:"tel",ac:"tel"})}
            <div class="st-form__foot st-field--wide">
              <span class="st-dirty" data-k="ac-dirty" hidden>${b("edit")}Unsaved changes</span>
              <button type="button" class="btn btn--ghost btn--sm" data-k="ac-reset" hidden>Discard</button>
              <button type="submit" class="btn btn--primary btn--sm" data-k="ac-save" disabled>${b("check")}Save profile</button>
            </div>
          </form>
        </div>
      </section>

      <!-- Active Sessions Card -->
      <section class="card st-sess" aria-labelledby="ac-s-t">
        <header class="card__head">
          <div>
            <h2 class="card__title" id="ac-s-t">Where you’re signed in</h2>
            <p class="card__sub" data-k="ac-s-sub">Active MySQL sessions</p>
          </div>
          <div class="card__tools">
            <button type="button" class="btn btn--ghost btn--sm" data-k="ac-out" hidden>${b("logout")}Sign out other sessions</button>
          </div>
        </header>
        <div class="rows" data-k="ac-sessions">
          <div class="row"><small>Loading active sessions...</small></div>
        </div>
      </section>
    </div>

    <div class="st-stack">
      <!-- System Privileges & Account Metadata Card -->
      <section class="card st-security" aria-labelledby="ac-sec-t">
        <header class="card__head">
          <div>
            <h2 class="card__title" id="ac-sec-t">Privileges &amp; Security</h2>
            <p class="card__sub">System permissions and encryption status</p>
          </div>
          ${_("shield","pine","sm")}
        </header>
        <div class="rows">
          <div class="row">
            <span class="row__txt">
              <b>Account Tier</b>
              <small data-k="ac-tier">${h.userType==="SUPER_ADMIN"?"Super Administrator (Full System Privilege)":"Dashboard Staff User"}</small>
            </span>
            <span class="row__end">${F(h.userType==="SUPER_ADMIN"?"Tier 1":"Tier 2","pine")}</span>
          </div>
          <div class="row">
            <span class="row__txt">
              <b>Security Status</b>
              <small>Account Active &amp; Brute-Force Shield Enabled</small>
            </span>
            <span class="row__end">${F("Active","sage")}</span>
          </div>
          <div class="row">
            <span class="row__txt">
              <b>Assigned Role</b>
              <small data-k="ac-priv-role">${d(h.roleName)}</small>
            </span>
            <span class="row__end">${_("key","ocean","sm")}</span>
          </div>
          <div class="row">
            <span class="row__txt">
              <b>Session Protocol</b>
              <small>JWT Bearer + SHA-256 Covering Index</small>
            </span>
            <span class="row__end">${_("lock","teal","sm")}</span>
          </div>
        </div>
      </section>

      <!-- Appearance Card -->
      <section class="card st-look" aria-labelledby="ac-th-t">
        <header class="card__head">
          <div>
            <h2 class="card__title" id="ac-th-t">Appearance</h2>
            <p class="card__sub">Saved locally on this device</p>
          </div>
        </header>
        <div class="st-themes" role="group" aria-label="Theme">
          ${["light","dark","system"].map(e=>`<button type="button" class="st-theme" data-pref="${e}" aria-pressed="${Qe()===e}">
            <span class="st-theme__prev" data-pv="${e}" aria-hidden="true"><i class="st-pv"><i></i><i></i><i></i></i>${e==="system"?'<i class="st-pv st-pv--dark"><i></i><i></i><i></i></i>':""}</span>
            <span class="st-theme__name">${b(e==="light"?"sun":e==="dark"?"moon":"sidebar")}${e==="light"?"Light":e==="dark"?"Dark":"System"}<span class="st-theme__tick">${b("check")}</span></span>
          </button>`).join("")}
        </div>
        <div class="st-accent">
          <div class="st-accent__head">
            <b>Accent colour</b>
            <small data-k="ac-accent-name">${d(Xe())}</small>
          </div>
          <p class="st-accent__sub">Buttons, links, the active page and chart highlights.</p>
          <div data-k="ac-accents">${dt()}</div>
        </div>
      </section>
    </div>
  </div>`}function We(e,t){const a=c('[data-k="ac-sessions"]',e);if(!a)return;if(t&&(I=t),I.length===0){a.innerHTML=`<p class="st-sess__only">${b("shield")}No active sessions found.</p>`;return}a.innerHTML=I.map(i=>{const r=!!i.is_current,{device:o,app:l,ico:m}=Pt(i.user_agent),p=Lt(new Date(i.created_at).getTime()),y=i.ip_address||"127.0.0.1";return`<div class="row st-sess__row" data-key="${i.id}">
        ${_(m,r?"pine":"slate")}
        <span class="row__txt">
          <b>${d(o)}${r?' <span class="st-this">This device</span>':""}</b>
          <small>${d(l)} · IP: ${d(y)}</small>
        </span>
        <span class="row__end">
          ${r?F("Active now","sage"):d(p)}
        </span>
      </div>`}).join("");const s=c('[data-k="ac-s-sub"]',e);s&&(s.textContent=O(I.length,"active session"));const n=c('[data-k="ac-out"]',e);n&&(n.hidden=I.length<2)}function st(e){const t=a=>e.elements.namedItem(a)?.value?.trim()??"";return t("name")!==(h?.name??"")||t("title")!==(h?.jobTitle??"")||t("phone")!==(h?.phone??"")}function Me(e,t){const a=st(e),s=c('[data-k="ac-save"]',t),n=c('[data-k="ac-dirty"]',t),i=c('[data-k="ac-reset"]',t);if(s){const r=!s.disabled;s.disabled=!a,s.innerHTML="<span>Save profile</span>",i&&(i.hidden=!a),n&&(n.hidden=!a,a&&!r&&le(n,{from:.8}))}}function K(e,t){const a=s=>e.elements.namedItem(s);a("name")&&(a("name").value=h?.name||"",ee(a("name"),"")),a("email")&&(a("email").value=h?.email||"",a("email").readOnly=!0,a("email").tabIndex=-1,a("email").setAttribute("aria-readonly","true"),a("email").classList.add("st-in--readonly")),a("title")&&(a("title").value=h?.jobTitle||"",ee(a("title"),"")),a("phone")&&(a("phone").value=h?.phone||"",ee(a("phone"),"")),Me(e,t)}function Oe(e){const t=Qe();v(".st-theme",e).forEach(a=>a.setAttribute("aria-pressed",String(a.dataset.pref===t)))}function Nt(e){const t=c('[data-k="ac-accents"]',e);t&&mt(t,()=>{const s=c('[data-k="ac-accent-name"]',e);s&&(s.textContent=Xe())}),At().then(s=>{if(!s)return;h={id:s.id,email:s.email,firstName:s.firstName,lastName:s.lastName,name:s.name||`${s.firstName||""} ${s.lastName||""}`.trim()||s.email,jobTitle:s.jobTitle||"Super Administrator",phone:s.phone||"",roleName:s.roleName||"Super Administrator",roleId:s.roleId||null,userType:s.userType||"SUPER_ADMIN",permissions:s.permissions||["*"],isActive:!!(s.isActive??!0),lastLoginAt:s.lastLoginAt,createdAt:s.createdAt};const n=c('[data-k="ac-name"]',e);n&&(n.textContent=h.name);const i=c('[data-k="ac-role"]',e);i&&(i.textContent=`${h.jobTitle} · ${h.roleName}`);const r=c('[data-k="ac-av"]',e);r&&(r.innerHTML=Ae(h.name,"xl"));const o=c('[data-k="ac-priv-role"]',e);o&&(o.textContent=h.roleName);const l=c('[data-k="ac-form"]',e);l&&K(l,e)}).catch(s=>console.warn("Could not fetch /api/v1/auth/me:",s)),Mt().then(s=>{We(e,s)}).catch(s=>console.warn("Could not fetch /api/v1/auth/sessions:",s));const a=c('[data-k="ac-form"]',e);a&&(K(a,e),a.addEventListener("input",()=>Me(a,e)),c('[data-k="ac-reset"]',e)?.addEventListener("click",()=>{K(a,e)}),a.addEventListener("submit",async s=>{s.preventDefault();const n=p=>a.elements.namedItem(p),i=n("name").value.trim(),r=n("title").value.trim(),o=n("phone").value.trim(),l=c('[data-k="ac-save"]',e);let m=null;if(ee(n("name"),i.length>=2?"":"Enter your name."),i.length<2&&(m=n("name")),m){m.focus();return}l&&(l.disabled=!0,l.innerHTML="<span>Saving...</span>");try{const p=await Dt({name:i,jobTitle:r,phone:o});h.name=p.name,h.jobTitle=p.jobTitle,h.phone=p.phone;const y=c('[data-k="ac-name"]',e);y&&(y.textContent=p.name);const f=c('[data-k="ac-role"]',e);f&&(f.textContent=`${p.jobTitle} · ${p.roleName}`);const C=c('[data-k="ac-av"]',e);if(C){C.innerHTML=Ae(p.name,"xl");const D=S(".av",C);D&&le(D,{from:.7})}K(a,e),g("Profile saved successfully",{ico:"check"})}catch(p){g(p?.message||"Failed to save profile",{ico:"close"}),Me(a,e)}})),e.addEventListener("click",s=>{const n=s.target.closest(".st-theme");n&&(x(n),ut(n.dataset.pref,n),Oe(e))}),c('[data-k="ac-out"]',e)?.addEventListener("click",async s=>{const n=s.currentTarget;x(n);const i=I.filter(o=>!o.is_current);if(!(!i.length||!await Je("Sign out other sessions?",`${i.length} other active session(s) will be revoked from the database.`,"Sign them out")))try{await It(),I=I.filter(o=>!!o.is_current),We(e,I),g(`Signed out of ${O(i.length,"other session")}`,{ico:"logout"})}catch(o){g(o?.message||"Failed to sign out other sessions",{ico:"close"})}})}function Ut(e){k.timeline().add(ie(e),0).add(J(v(".card",e),{stagger:.07}),.1).add(H(v(".st-field, .st-theme, .st-sess__row",e),{y:10,stagger:.03}),.3);const t=c(".st-profile__id .av",e);t&&le(t,{from:.6,delay:.3})}const Bt=["January","February","March","April","May","June","July","August","September","October","November","December"],Ot=[["Asia/Kolkata","India Standard Time (IST)"],["America/New_York","Eastern (New York)"],["America/Chicago","Central (Chicago)"],["America/Denver","Mountain (Denver)"],["America/Los_Angeles","Pacific (Los Angeles)"]],Ht=[["INR","Indian rupee (INR)"],["USD","US dollar (USD)"],["CAD","Canadian dollar (CAD)"],["EUR","Euro (EUR)"],["GBP","Pound sterling (GBP)"]],Ft=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,jt=/^(\d{2}-?\d{7}|[0-9A-Za-z]{15})$/;function Wt(){const e=u.settings.company,t=u.settings.prefs;return`${ne({eyebrow:"The business behind Vels",title:"Company"})}
  <div class="st-grid st-grid--company">
    <div class="st-stack">
    <section class="card st-co" aria-labelledby="co-d-t">
      <header class="card__head"><div><h2 class="card__title" id="co-d-t">Business details</h2><p class="card__sub">On invoices, packing slips and purchase orders</p></div>${_("building","pine","sm")}</header>
      <form class="st-form" data-k="co-form" novalidate>
        ${M({name:"name",label:"Trading name",value:e.name})}
        ${M({name:"legal",label:"Legal name",value:e.legal})}
        ${M({name:"email",label:"Contact email",value:e.email,type:"email"})}
        ${M({name:"phone",label:"Phone",value:e.phone,type:"tel"})}
        ${M({name:"address",label:"Registered address",value:e.address,wide:!0})}
        ${M({name:"taxId",label:"GSTIN / Tax ID",value:e.taxId,ph:"33AABCV1234A1Z5"})}
        ${Ce("currency","Currency",e.currency,Ht)}
        ${Ce("timezone","Time zone",e.timezone,Ot)}
        ${Ce("fiscalStart","Financial year starts",e.fiscalStart,Bt.map(a=>[a,a]))}
        <div class="st-form__foot st-field--wide"><span class="st-dirty" data-k="co-dirty" hidden>${b("edit")}Unsaved changes</span><button type="submit" class="btn btn--primary btn--sm" data-k="co-save" disabled>${b("check")}Save details</button></div>
      </form>
    </section>
    <section class="card st-data" aria-labelledby="co-x-t">
      <header class="card__head"><div><h2 class="card__title" id="co-x-t">Your data</h2><p class="card__sub">Everything Vels holds, as CSV</p></div></header>
      <div class="st-exports">
        <button type="button" class="st-export" data-export="stock">${_("boxes","pine","sm")}<span><b>Stock</b><small>Every product by location</small></span>${b("download")}</button>
        <button type="button" class="st-export" data-export="orders">${_("orders","sky","sm")}<span><b>Orders</b><small>${O(u.orders.length,"sales order")}</small></span>${b("download")}</button>
        <button type="button" class="st-export" data-export="moves">${_("layers","teal","sm")}<span><b>Stock ledger</b><small>${O(u.moves.length,"movement")}</small></span>${b("download")}</button>
      </div>
    </section>
    </div>
    <div class="st-stack">
    <section class="card st-prefs" aria-labelledby="co-p-t">
      <header class="card__head"><div><h2 class="card__title" id="co-p-t">Stock preferences</h2><p class="card__sub">Every page reads these the moment they change</p></div></header>
      <div class="st-pref" data-k="pref-exp">
        <div class="st-pref__txt"><b>Expiry warning</b><small>Released lots inside this window raise an “Expiring soon” alert. <span data-k="co-exp-n"></span></small></div>
        <div class="st-pref__ctl">${q("Expiry warning",[["30","30 d"],["60","60 d"],["90","90 d"],["120","120 d"]],String(t.expiryWarnDays),"st-seg-exp")}${N}</div>
      </div>
      <div class="st-pref" data-k="pref-low">
        <div class="st-pref__txt"><b>Low stock is judged by</b><small>A fixed reorder point per product, or how many days the stock will last.</small></div>
        <div class="st-pref__ctl">${q("Low stock mode",[["fixed","Reorder point"],["cover","Days of cover"]],t.lowStockMode,"st-seg-low")}${N}</div>
      </div>
      <div class="st-pref" data-k="pref-loc">
        <div class="st-pref__txt"><b>Ship from</b><small>The location new sales orders pick from.</small></div>
        <div class="st-pref__ctl"><select class="select" data-k="co-loc" aria-label="Default ship-from location">${u.locations.map(a=>`<option value="${a.id}"${a.id===t.defaultLoc?" selected":""}>${d(a.name)}</option>`).join("")}</select>${N}</div>
      </div>
      <div class="st-pref" data-k="pref-week">
        <div class="st-pref__txt"><b>Week starts on</b><small>For weekly charts, the order heatmap and counts.</small></div>
        <div class="st-pref__ctl">${q("Week starts on",[["mon","Monday"],["sun","Sunday"]],t.weekStart,"st-seg-week")}${N}</div>
      </div>
    </section>
    <section class="card st-locs" aria-labelledby="co-l-t">
      <header class="card__head"><div><h2 class="card__title" id="co-l-t">Locations</h2><p class="card__sub">${O(u.locations.length,"site")} holding stock</p></div><div class="card__tools"><a class="btn btn--ghost btn--sm" href="/warehouses/locations">${b("warehouse")}Manage</a></div></header>
      <div class="rows" data-k="co-locs"></div>
    </section>
    </div>
  </div>`}function Vt(e){const t=u.settings.company;return Object.keys(t).some(a=>{const s=e.elements.namedItem(a);return s&&s.value.trim()!==t[a]})}function Ee(e,t){const a=Vt(e),s=c('[data-k="co-save"]',t),n=c('[data-k="co-dirty"]',t);if(s){const i=!s.disabled;s.disabled=!a,n&&(n.hidden=!a,a&&!i&&le(n,{from:.8}))}}function Yt(e,t=!1){const a=c('[data-k="co-locs"]',e);a&&(a.innerHTML=u.locations.map(s=>{const n=ft(s.id),i=Math.min(1,n/s.capacity),r=s.kind==="dc"?"pine":s.kind==="lab"?"ocean":"ochre",o=s.kind==="dc"?"warehouse":s.kind==="lab"?"flask":"store",l=gt(s.managerId);return`<a class="row st-loc" href="/warehouses/locations/${s.id}">${_(o,r)}<span class="row__txt"><b>${d(s.name)}</b><small>${d(s.address)}, ${d(s.city)} · ${d(l?.name??"")}</small><span class="meter"><span class="meter__fill" style="--c:var(--${r});transform:scaleX(${t?0:i})" data-to="${Math.max(.02,i)}"></span></span></span><span class="row__end"><b>${Te(n)}</b>of ${Te(s.capacity)}</span></a>`}).join(""),t&&k.to(v(".meter__fill",a),{scaleX:(s,n)=>Number(n.dataset.to),duration:E(1),stagger:E(.08),delay:E(.45),ease:"power3.inOut"}))}function De(e,t=!1){const a=ze().length,s=c('[data-k="co-exp-n"]',e);if(s&&(s.innerHTML=`Right now <b class="num" data-k="co-exp-c">${a}</b> ${a===1?"lot falls":"lots fall"} inside it.`,!t)){const n=c('[data-k="co-exp-c"]',s);n&&et(n)}}function qt(e){Yt(e,!1),De(e,!0);const t=c('[data-k="co-form"]',e);t&&(t.addEventListener("input",()=>Ee(t,e)),t.addEventListener("change",()=>Ee(t,e)),t.addEventListener("submit",o=>{o.preventDefault();const l=f=>t.elements.namedItem(f),m=[["name",l("name").value.trim()?"":"Enter the trading name."],["legal",l("legal").value.trim()?"":"Enter the legal name."],["email",Ft.test(l("email").value.trim())?"":"That email doesn’t look right."],["taxId",jt.test(l("taxId").value.trim())?"":"Enter a valid 15-character GSTIN or 9-digit EIN."]];m.forEach(([f,C])=>ee(l(f),C));const p=m.find(([,f])=>f);if(p){l(p[0]).focus();return}const y=u.settings.company;Object.keys(y).forEach(f=>{const C=l(f);C&&(y[f]=C.value.trim())}),L("settings"),Ee(t,e),g(`${y.name} details saved`,{ico:"building"})}));const a=(o,l,m)=>{l(),ge(c(`[data-k="${o}"]`,e)),g(m,{ico:"check"})},s=S(".st-seg-exp",e);s&&Q(s,o=>a("pref-exp",()=>{u.settings.prefs.expiryWarnDays=Number(o),L("settings","batches"),De(e)},`Expiry alerts now start ${o} days out`));const n=S(".st-seg-low",e);n&&Q(n,o=>a("pref-low",()=>{u.settings.prefs.lowStockMode=o,L("settings")},o==="fixed"?"Low stock follows each reorder point":"Low stock follows days of cover"));const i=S(".st-seg-week",e);i&&Q(i,o=>a("pref-week",()=>{u.settings.prefs.weekStart=o,L("settings")},`Weeks now start on ${o==="mon"?"Monday":"Sunday"}`));const r=c('[data-k="co-loc"]',e);r&&r.addEventListener("change",o=>{const l=o.target.value,m=u.locations.find(p=>p.id===l);a("pref-loc",()=>{u.settings.prefs.defaultLoc=l,L("settings")},`New orders ship from ${m?.name??l}`)}),e.addEventListener("click",o=>{const m=o.target.closest("[data-export]");if(m){x(m);const p=m.dataset.export;p==="stock"?pt():p==="orders"?bt():ht()}})}function Qt(e){k.timeline().add(ie(e),0).add(J(v(".card",e),{stagger:.07}),.1).add(H(v(".st-field, .st-pref, .st-export",e),{y:10,stagger:.025}),.3).add(H(v(".st-loc",e),{y:0,stagger:.06}),.35),v(".st-loc .meter__fill",e).forEach((t,a)=>k.fromTo(t,{scaleX:0},{scaleX:Number(t.dataset.to),duration:E(1),delay:E(.45+a*.08),ease:"power3.inOut"}))}async function Ie(){return(await W("/admin/roles")).data}async function Xt(){return(await W("/admin/roles/permissions")).data}async function Jt(e){return(await W("/admin/roles",{method:"POST",body:JSON.stringify(e)})).data}async function zt(e,t){return(await W(`/admin/roles/${e}`,{method:"PUT",body:JSON.stringify(t)})).data}async function nt(e){return(await W("/admin/dashboard-users")).data}async function Gt(e){const t={...e,password:e.password||"Staff@123456"};return(await W("/admin/dashboard-users",{method:"POST",body:JSON.stringify(t)})).data}async function Kt(e,t){return(await W(`/admin/dashboard-users/${e}`,{method:"PUT",body:JSON.stringify(t)})).data}async function Zt(e,t){return(await W(`/admin/dashboard-users/${e}/status`,{method:"PATCH",body:JSON.stringify({is_active:t})})).data}const it=[{module:"products",label:"Products & Formulas",perms:[{action:"C",actionLabel:"Create",code:"products.create",name:"Create products, raw materials & formulas"},{action:"R",actionLabel:"Read",code:"products.read",name:"View product catalog, formulas & inventory stock"},{action:"U",actionLabel:"Update",code:"products.update",name:"Edit product specifications, pricing & adjustments"},{action:"D",actionLabel:"Delete",code:"products.delete",name:"Delete or archive discontinued products & batches"}]},{module:"orders",label:"Sales Orders & Fulfillment",perms:[{action:"C",actionLabel:"Create",code:"orders.create",name:"Create new sales orders, quotes & invoices"},{action:"R",actionLabel:"Read",code:"orders.read",name:"View sales orders, stages, dispatch & status"},{action:"U",actionLabel:"Update",code:"orders.update",name:"Advance fulfillment stages & update order notes"},{action:"D",actionLabel:"Delete",code:"orders.delete",name:"Cancel, refund or delete sales orders"}]},{module:"partners",label:"Partners",perms:[{action:"R",actionLabel:"read",code:"partners.read",name:"read partners"},{action:"C",actionLabel:"create",code:"partners.create",name:"create partners"},{action:"U",actionLabel:"update",code:"partners.update",name:"update partners"},{action:"U",actionLabel:"approve",code:"partners.approve",name:"approve partners"}]},{module:"commission",label:"Commissions",perms:[{action:"R",actionLabel:"read",code:"commission.read",name:"read commission"},{action:"U",actionLabel:"update",code:"commission.update",name:"update commission"},{action:"U",actionLabel:"approve",code:"commission.approve",name:"approve commission"}]},{module:"customers",label:"Customers & Stockists",perms:[{action:"C",actionLabel:"Create",code:"customers.create",name:"Register new stockists, distributors & shoppers"},{action:"R",actionLabel:"Read",code:"customers.read",name:"View customer directory, order history & credit"},{action:"U",actionLabel:"Update",code:"customers.update",name:"Update customer credit terms, contacts & addresses"},{action:"D",actionLabel:"Delete",code:"customers.delete",name:"Delete or blacklist customer accounts"}]},{module:"purchasing",label:"Purchasing & Raw Materials",perms:[{action:"C",actionLabel:"Create",code:"purchasing.create",name:"Create purchase orders & vendor delivery requests"},{action:"R",actionLabel:"Read",code:"purchasing.read",name:"View purchase orders, supplier logs & raw stock"},{action:"U",actionLabel:"Update",code:"purchasing.update",name:"Update purchase orders & receive vendor deliveries"},{action:"D",actionLabel:"Delete",code:"purchasing.delete",name:"Cancel, void or delete supplier purchase orders"}]},{module:"team",label:"Team & RBAC Permissions",perms:[{action:"C",actionLabel:"Create",code:"team.create",name:"Invite teammates & create custom roles"},{action:"R",actionLabel:"Read",code:"team.read",name:"View staff directory, assigned roles & permissions"},{action:"U",actionLabel:"Update",code:"team.update",name:"Modify teammate details, roles & permission matrix"},{action:"D",actionLabel:"Delete",code:"team.delete",name:"Deactivate/remove teammates & delete custom roles"}]}];let w=[],ot=[],$=[],P={},ve={},ye="",z="all";function lt(e){const t=ot.find(a=>a.code===e);return t?t.id:null}const re=()=>$.length>0?$.filter(e=>!!e.is_active).length:u.team.filter(e=>e.status!=="invited").length;function ea(){for(const e of w){const t=P[e.id]||new Set,a=ve[e.id]||new Set;if(t.size!==a.size)return!0;for(const s of t)if(!a.has(s))return!0}return!1}function ue(e){const t=ea(),a=c('[data-k="tm-matrix-dirty"]',e),s=c('[data-k="tm-matrix-save"]',e),n=c('[data-k="tm-matrix-reset"]',e);a&&(a.hidden=!t),s&&(s.hidden=!t),n&&(n.hidden=!t),t&&a&&le(a,{from:.8})}function $e(){return w.length===0?'<div style="padding: 24px; text-align: center;"><small class="muted">Loading live RBAC roles and permissions from MySQL...</small></div>':`<table class="table st-matrix" data-k="tm-matrix-table">
    <thead>
      <tr>
        <th scope="col" style="min-width: 280px;">Permission (CRUD Action)</th>
        <th scope="col" class="st-matrix__role" data-col="owner">
          <span>Owner</span>
          <span class="st-matrix__role-badge">Tier 1</span>
          <small>Superadmin</small>
        </th>
        ${w.map(e=>`<th scope="col" class="st-matrix__role" data-col="role-${e.id}">
              <span>${d(e.name)}</span>
              ${e.is_system?"":'<span class="st-matrix__role-badge">Custom</span>'}
              <small data-rc="${e.id}">${$.filter(t=>t.role_id===e.id).length} staff</small>
            </th>`).join("")}
      </tr>
    </thead>
    <tbody>
      ${it.map(e=>{const t=`<tr>
          <th colspan="${w.length+2}" class="st-matrix__section-header">
            ${d(e.label)}
          </th>
        </tr>`,a=e.perms.map(s=>{const n=lt(s.code);return`<tr>
            <th scope="row">
              <div class="crud-cell-title">
                <span class="crud-badge ${`crud-badge--${s.action.toLowerCase()}`}">${s.action}</span>
                <span>${d(s.name)}</span>
              </div>
            </th>
            <!-- Owner Column (Always Full Access) -->
            <td data-col="owner">
              <label class="st-perm-toggle" title="Owner has permanent ${s.actionLabel} access">
                <input type="checkbox" class="st-perm-cb" checked disabled />
                <span class="st-perm-indicator st-perm-indicator--locked">
                  <svg class="st-perm-ico" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>
                </span>
              </label>
            </td>
            <!-- Dynamic MySQL Role Columns -->
            ${w.map(r=>{const o=n!==null&&(P[r.id]?.has(n)??!1);return`<td data-col="role-${r.id}">
                  <label class="st-perm-toggle" title="${d(r.name)}: ${s.actionLabel} (${d(s.name)})">
                    <input
                      type="checkbox"
                      class="st-perm-cb"
                      data-role-id="${r.id}"
                      data-perm-id="${n??""}"
                      ${o?"checked":""}
                      ${n===null?"disabled":""}
                    />
                    <span class="st-perm-indicator">
                      <svg class="st-perm-ico" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>
                    </span>
                  </label>
                </td>`}).join("")}
          </tr>`}).join("");return t+a}).join("")}
    </tbody>
  </table>`}function ta(){const e=$.length||u.team.length,t=$.filter(n=>!!n.is_active).length||e,a=u.settings.billing.seats||20,s=Math.max(0,a-t);return`${ne({eyebrow:"Who works in Vels and what they can do",title:"Team & roles",actions:`<button type="button" class="btn btn--primary magnetic" data-k="tm-invite">${b("userPlus")}Invite teammate</button>`,stats:[{key:"members",icon:"users",label:"Members",value:e,ico:"pine"},{key:"active",icon:"check",label:"Active today",value:t,ico:"sage"},{key:"invited",icon:"send",label:"Pending invites",value:$.filter(n=>!n.last_login_at).length,ico:"sky"},{key:"seats",icon:"key",label:"Seats left",value:s,suffix:`of ${a}`,ico:"ochre"}]})}
  <section class="card st-members tcard" aria-labelledby="tm-t">
    <header class="card__head">
      <div>
        <h2 class="card__title" id="tm-t">Members</h2>
        <p class="card__sub" data-k="tm-sub">MySQL Dashboard Users Roster</p>
      </div>
      <div class="card__tools">
        <label class="search">${b("search")}<input type="search" placeholder="Search staff members…" aria-label="Search people" data-k="tm-q" /></label>
      </div>
    </header>
    <div class="toolbar">
      <div class="chips" data-k="tm-roles">
        <button type="button" class="chip" data-role-f="all" aria-pressed="true">Everyone <b data-rn="all">${e}</b></button>
      </div>
    </div>
    <div class="table-wrap"><table class="table table--stack st-mtable" style="--areas:'t x' 's p' 'r r'">
      <thead><tr><th scope="col">Person</th><th scope="col">Phone</th><th scope="col">Role</th><th scope="col">Status</th><th scope="col"><span class="sr">Actions</span></th></tr></thead>
      <tbody data-k="tm-rows">
        <tr><td colspan="5" style="text-align:center; padding: 24px;"><small>Loading staff members from MySQL...</small></td></tr>
      </tbody>
    </table></div>
  </section>

  <div class="st-grid st-grid--team">
    <section class="card st-perms tcard" aria-labelledby="tm-p-t">
      <header class="card__head">
        <div>
          <h2 class="card__title" id="tm-p-t">What each role can do</h2>
          <p class="card__sub">Granular CRUD Matrix: Create (C), Read (R), Update (U), Delete (D)</p>
        </div>
        <div class="st-perms__tools">
          <span class="st-dirty" data-k="tm-matrix-dirty" hidden>${b("edit")}Unsaved changes</span>
          <button type="button" class="btn btn--ghost btn--sm" data-k="tm-matrix-reset" hidden>Discard</button>
          <button type="button" class="btn btn--primary btn--sm" data-k="tm-matrix-save" hidden>${b("check")}Save changes</button>
          <button type="button" class="btn btn--secondary btn--sm magnetic" data-k="tm-add-role">${b("userPlus")}Create role</button>
        </div>
      </header>
      <div class="table-wrap" data-k="tm-matrix-wrap">
        ${$e()}
      </div>
    </section>

    <section class="card st-seats" aria-labelledby="tm-s-t">
      <header class="card__head"><div><h2 class="card__title" id="tm-s-t">Seats</h2><p class="card__sub" data-k="tm-plan"></p></div></header>
      <div class="st-seats__fig"><b class="num" data-k="tm-used">${t}</b><span>of <b data-k="tm-cap">${a}</b> seats in use</span></div>
      <span class="meter st-seats__meter"><span class="meter__fill" data-k="tm-meter" style="--c:var(--pine)"></span><span class="meter__fill st-seats__inv" data-k="tm-meter-inv" style="--c:var(--sky)"></span></span>
      <ul class="st-seats__key"><li><i class="dot" style="--c:var(--pine)"></i>Active and online</li><li><i class="dot" style="--c:var(--sky)"></i>Invited / pending</li></ul>
      <p class="st-seats__note" data-k="tm-note"></p>
      <a class="btn btn--ghost btn--sm" href="/settings/billing">${b("card")}Change seats</a>
    </section>
  </div>`}function aa(e,t){const a=`${e.first_name||""} ${e.last_name||""}`.trim()||e.email.split("@")[0],s=!!e.is_active,n=s?"Active":"Inactive",i=s?"sage":"slate";return`<tr class="is-link" data-key="${e.id}" data-open="${e.id}">
    <td class="a-t">
      <span class="cell-person">
        <span class="av av--md av--pine">${d(a.slice(0,2).toUpperCase())}</span>
        <span>
          <b>${xe(a,t)}</b>
          <small>${xe(e.job_title||"Operations Staff",t)} · ${xe(e.email,t)}</small>
        </span>
      </span>
    </td>
    <td class="a-s" data-label="Phone">${d(e.phone||"—")}</td>
    <td class="a-r">
      <select class="select st-role" data-user-id="${e.id}" aria-label="Role for ${d(a)}">
        ${w.map(r=>`<option value="${r.id}"${r.id===e.role_id?" selected":""}>${d(r.name)}</option>`).join("")}
      </select>
    </td>
    <td class="a-p">${F(n,i)}</td>
    <td class="a-x r">
      <button type="button" class="btn btn--ghost btn--sm" data-toggle-status="${e.id}" title="${s?"Deactivate user":"Activate user"}">
        ${b(s?"close":"check")}<span>${s?"Deactivate":"Activate"}</span>
      </button>
    </td>
  </tr>`}function _e(e){const t=c('[data-k="tm-roles"]',e);if(!t)return;const a=$.length,s=[`<button type="button" class="chip" data-role-f="all" aria-pressed="${z==="all"}">Everyone <b data-rn="all">${a}</b></button>`,...w.map(n=>`<button type="button" class="chip" data-role-f="${n.id}" aria-pressed="${String(n.id)===z}">${d(n.name)} <b data-rn="${n.id}">${$.filter(i=>i.role_id===n.id).length}</b></button>`)].join("");t.innerHTML=s}function R(e,t=!1){const a=ye.trim().toLowerCase(),s=$.filter(o=>{const l=z==="all"||String(o.role_id)===z,m=`${o.first_name||""} ${o.last_name||""}`.toLowerCase(),p=!a||m.includes(a)||o.email.toLowerCase().includes(a)||(o.job_title||"").toLowerCase().includes(a);return l&&p}),n=s.length?s.map(o=>aa(o,a)).join(""):`<tr><td colspan="5">${Ne(a?`No staff match “${ye.trim()}”`:"No staff members in this role","Search by name, job title or email.","users",'<button type="button" class="btn btn--ghost btn--sm" data-k="tm-clear">Show everyone</button>')}</td></tr>`,i=c('[data-k="tm-rows"]',e);i&&(t?Ue(i,()=>{i.innerHTML=n}):i.innerHTML=n);const r=c('[data-k="tm-sub"]',e);r&&(r.textContent=`${O($.length,"staff member")} in MySQL database`)}function pe(e){const t=c(".st-matrix",e);t&&(t.addEventListener("pointerover",a=>{const s=a.target.closest("[data-col]");v("[data-col]",t).forEach(n=>n.classList.toggle("is-col",!!s&&n.dataset.col===s.dataset.col))}),t.addEventListener("pointerleave",()=>v("[data-col]",t).forEach(a=>a.classList.remove("is-col"))))}function sa(e,t){Be({title:"Create new role",sub:"Define a custom role and choose its starting CRUD access",from:e,submit:"Create role",fields:[{name:"name",label:"Role name",required:!0,placeholder:"e.g. Quality Auditor, Dispatch Supervisor"},{name:"description",label:"Role description",placeholder:"Short summary of responsibilities",wide:!0},{name:"crudPreset",label:"Starting CRUD permission preset",type:"select",value:"cru",options:[["crud","Full CRUD (Create, Read, Update, Delete)"],["cru","CRU (Create, Read, Update — No Delete)"],["crd","CRD (Create, Read, Delete — No Edit)"],["read","Read-Only (R — View Only)"],["empty","Clean slate (No permissions initially)"]]}],onSubmit:a=>{const s=(a.name||"").trim();if(!s)return"Role name is required.";if(w.some(r=>r.name.toLowerCase()===s.toLowerCase()))return"A role with this name already exists in the system.";const n=a.crudPreset||"cru",i=[];it.forEach(r=>{r.perms.forEach(o=>{const l=lt(o.code);l!==null&&(n==="crud"||n==="cru"&&["C","R","U"].includes(o.action)||n==="crd"&&["C","R","D"].includes(o.action)||n==="read"&&o.action==="R")&&i.push(l)})}),Jt({name:s,description:a.description||"",permission_ids:i}).then(async()=>{g(`Role "${s}" created successfully in MySQL!`,{ico:"check"}),w=await Ie(),be();const o=c('[data-k="tm-matrix-wrap"]',t);o&&(o.innerHTML=$e(),pe(t)),_e(t),R(t)}).catch(r=>{g(r?.message||"Failed to create role in database.",{ico:"close"})})}})}function na(e,t){Be({title:"Invite new teammate",sub:"Creates a real dashboard user account with immediate access",from:e,submit:"Send invite",fields:[{name:"name",label:"Full name",required:!0,placeholder:"Karthik Raja"},{name:"email",label:"Work email",type:"email",required:!0,placeholder:"user@velsagro.com"},{name:"title",label:"Job title",placeholder:"Warehouse Logistics"},{name:"phone",label:"Phone number",type:"tel",placeholder:"+91 98400 12345"},{name:"roleId",label:"Assigned Role",type:"select",value:String(w[0]?.id||1),options:w.map(a=>[String(a.id),a.name])}],onSubmit:a=>{const s=(a.email||"").trim().toLowerCase(),n=(a.name||"").trim();if(!n)return"Full name is required.";if(!s||!s.includes("@"))return"A valid work email is required.";const i=n.split(/\s+/),r=i[0]||n,o=i.slice(1).join(" ")||"",l=parseInt(a.roleId)||w[0]?.id||1;Gt({email:s,first_name:r,last_name:o,phone:a.phone?.trim()||void 0,job_title:a.title?.trim()||"Operations Staff",role_id:l}).then(async()=>{g(`Teammate "${n}" added to database!`,{ico:"check"}),$=await nt(),_e(t),R(t)}).catch(m=>{g(m?.message||"Failed to create dashboard user.",{ico:"close"})})}})}function be(){P={},ve={},w.forEach(e=>{const t=new Set((e.permissions||[]).map(a=>a.id));P[e.id]=new Set(t),ve[e.id]=new Set(t)})}function ia(e){Et(e),Promise.all([Ie(),Xt(),nt()]).then(([a,s,n])=>{w=a,ot=s.list||[],$=n,be();const i=c('[data-k="tm-matrix-wrap"]',e);i&&(i.innerHTML=$e(),pe(e)),_e(e),R(e),ue(e)}).catch(a=>{console.error("Error fetching team RBAC data:",a),g("Could not load roles and permissions from server.",{ico:"close"})}),c('[data-k="tm-invite"]',e)?.addEventListener("click",a=>{const s=a.currentTarget;x(s),na(s,e)});const t=c('[data-k="tm-q"]',e);t&&t.addEventListener("input",a=>{ye=a.target.value,R(e,!0)}),c('[data-k="tm-roles"]',e)?.addEventListener("click",a=>{const s=a.target.closest("[data-role-f]");s&&(x(s),z=s.dataset.roleF??"all",v("[data-role-f]",e).forEach(n=>n.setAttribute("aria-pressed",String(n===s))),R(e,!0))}),e.addEventListener("change",async a=>{const s=a.target;if(s&&s.classList.contains("st-perm-cb")){x(s);const i=s.dataset.roleId,r=s.dataset.permId;if(!i||!r)return;const o=parseInt(i),l=parseInt(r);if(isNaN(o)||isNaN(l))return;P[o]||(P[o]=new Set),s.checked?P[o].add(l):P[o].delete(l),ue(e);return}const n=a.target.closest("[data-user-id]");if(n){const i=parseInt(n.dataset.userId||"0"),r=parseInt(n.value);if(!i||!r)return;try{await Kt(i,{role_id:r}),g("Staff role updated in database!",{ico:"check"});const o=$.find(l=>l.id===i);o&&(o.role_id=r),_e(e)}catch(o){g(o?.message||"Failed to update staff role.",{ico:"close"})}}}),c('[data-k="tm-matrix-save"]',e)?.addEventListener("click",async a=>{const s=a.currentTarget;x(s),s.disabled=!0,s.innerHTML="<span>Saving...</span>";try{const n=[];for(const r of w){const o=P[r.id]||new Set,l=ve[r.id]||new Set;let m=o.size!==l.size;if(!m){for(const p of o)if(!l.has(p)){m=!0;break}}m&&n.push(zt(r.id,{permission_ids:Array.from(o)}))}await Promise.all(n),w=await Ie(),be(),ue(e),s.disabled=!1,s.innerHTML=`${b("check")}Save changes`,g(`${O(n.length,"role")} permissions updated in MySQL!`,{ico:"check"})}catch(n){s.disabled=!1,s.innerHTML=`${b("check")}Save changes`,g(n?.message||"Failed to save permissions to database.",{ico:"close"})}}),c('[data-k="tm-matrix-reset"]',e)?.addEventListener("click",a=>{x(a.currentTarget),be();const s=c('[data-k="tm-matrix-wrap"]',e);s&&(s.innerHTML=$e(),pe(e)),ue(e),g("Permission changes discarded",{ico:"close"})}),c('[data-k="tm-add-role"]',e)?.addEventListener("click",a=>{const s=a.currentTarget;x(s),sa(s,e)}),e.addEventListener("click",async a=>{const s=a.target,n=s.closest("[data-toggle-status]");if(n){x(n);const i=parseInt(n.dataset.toggleStatus||"0"),r=$.find(l=>l.id===i);if(!r)return;const o=!r.is_active;try{await Zt(i,o),r.is_active=o?1:0,R(e),g(`User ${o?"activated":"deactivated"} successfully!`,{ico:"check"})}catch(l){g(l?.message||"Failed to update user status.",{ico:"close"})}return}if(s.closest('[data-k="tm-clear"]')){ye="",z="all",t&&(t.value=""),v("[data-role-f]",e).forEach(i=>i.setAttribute("aria-pressed",String(i.getAttribute("data-role-f")==="all"))),R(e,!0);return}}),pe(e)}function Pe(e){const t=(r,o)=>{const l=c(`[data-stat="${r}"] b[data-count]`,e);l&&Le(l,o)},a=$.length||u.team.length,s=$.filter(r=>!!r.is_active).length||a,n=u.settings.billing.seats||20;t("members",a),t("active",s),t("invited",$.filter(r=>!r.last_login_at).length),t("seats",Math.max(0,n-s));const i=c('[data-stat="seats"] .stat__suffix',e);i&&(i.textContent=`of ${n}`)}function Ve(e,t=!1){const a=u.settings.billing,s=$.filter(m=>!!m.is_active).length||$.length||u.team.length,n=a.seats||20,i=c('[data-k="tm-used"]',e);i&&tt(i,s,Te,{from:t?0:void 0,duration:1,delay:t?.4:0});const r=c('[data-k="tm-cap"]',e);r&&(r.textContent=String(n));const o=c('[data-k="tm-plan"]',e);o&&(o.textContent=`${a.plan||"Growth"} plan · up to ${n} seats`);const l=c('[data-k="tm-meter"]',e);l&&k.to(l,{scaleX:Math.min(1,s/n),duration:E(1),delay:E(t?.45:0),ease:"power3.inOut"})}function oa(e){const t=$.find(n=>String(n.id)===e),a=t?`${t.first_name||""} ${t.last_name||""}`.trim()||t.email:"Staff Member",s=t?.role_name||"Staff";Ge(`<div class="d-head">${vt(e,"lg")}<div><h2>${d(a)}</h2><small>${d(t?.job_title||"Operations Staff")}</small></div></div>
    <div class="d-pills">${F(t?.is_active?"Active":"Inactive",t?.is_active?"sage":"slate")}${F(s,"pine","shield")}</div>
    <div class="d-sec"><h3>Contact Information</h3><div class="rows"><a class="row" href="mailto:${d(t?.email||"")}">${_("mail","sky","sm")}<span class="row__txt"><b>${d(t?.email||"")}</b><small>Work Email</small></span></a>${t?.phone?`<a class="row" href="tel:${d(t.phone)}">${_("phone","teal","sm")}<span class="row__txt"><b>${d(t.phone)}</b><small>Phone</small></span></a>`:""}</div></div>
    <div class="d-actions"><a class="btn btn--ghost" href="mailto:${d(t?.email||"")}">${b("mail")}Email Staff</a></div>`,{label:a,onClose:()=>{window.location.pathname.startsWith("/settings/team/")&&history.replaceState(null,"","/settings/team")}})}function la(e){k.timeline().add(ie(e),0).add(J(v(".card",e),{stagger:.08}),.15).add(H(v(".st-mtable tbody tr",e),{y:10,stagger:.035}),.35)}const j=[{name:"Studio",price:49,cap:5,blurb:"One maker, one shelf",feats:["Up to 5 seats","1 stock location","Batches with expiry dates","Online and studio orders"]},{name:"Growth",price:149,cap:15,blurb:"A lab that sells wholesale",feats:["Up to 15 seats","3 stock locations","QA release and lot holds","Wholesale orders and stockists","Purchase orders and suppliers"]},{name:"Scale",price:349,cap:50,blurb:"Several sites and a team",feats:["Up to 50 seats","Unlimited locations","Everything in Growth","API and webhooks","SSO and audit export"]}],B=(e,t)=>e?t==="yearly"?e.price*.8:e.price:0;let V="all";function rt(){const e=new Date(Date.now());return new Date(e.getFullYear(),e.getMonth()+ +(e.getDate()>=3),3).getTime()}function ra(e){return/^4/.test(e)?"Visa":/^(5[1-5]|2[2-7])/.test(e)?"Mastercard":/^3[47]/.test(e)?"Amex":/^6/.test(e)?"Discover":"Card"}function He(e){return j.find(t=>t.price===e||B(t,"yearly")===e)?.name??u.settings.billing.plan}function ca(){const e=u.settings.billing,t=j.find(i=>i.name===e.plan),a=re(),s=new Date(Date.now()).getFullYear(),n=e.invoices.filter(i=>i.status==="paid"&&new Date(i.at).getFullYear()===s).reduce((i,r)=>i+r.amount,0);return`${ne({eyebrow:"Your plan, seats and invoices",title:"Billing",stats:[{key:"bill",icon:"dollar",label:"Per month",value:B(t,e.cycle),fmt:"money",ico:"pine"},{key:"seats",icon:"users",label:"Seats in use",value:a,suffix:`of ${e.seats}`,ico:"sky"},{key:"paid",icon:"receipt",label:"Paid this year",value:n,fmt:"money",ico:"sage"}]})}
  <section class="card st-plans-card" aria-labelledby="bi-p-t">
    <header class="card__head"><div><h2 class="card__title" id="bi-p-t">Plan</h2><p class="card__sub" data-k="bi-next"></p></div>
      <div class="card__tools">${q("Billing cycle",[["monthly","Monthly"],["yearly","Yearly · save 20%"]],e.cycle,"st-seg-cycle")}</div></header>
    <div class="st-plans" data-k="bi-plans">${j.map(i=>`<div class="st-plan${i.name===e.plan?" is-current":""}" data-plan="${i.name}">
      <div class="st-plan__top"><b class="st-plan__name">${d(i.name)}</b>${i.name===e.plan?`<span class="st-current" data-k="bi-badge">${b("check")}Current</span>`:""}</div>
      <p class="st-plan__blurb">${d(i.blurb)}</p>
      <p class="st-plan__price"><b class="num" data-price="${i.name}">${fe(B(i,e.cycle))}</b><span>/ month</span></p>
      <p class="st-plan__bill" data-billed="${i.name}"></p>
      <ul class="st-plan__feats">${i.feats.map(r=>`<li>${b("check")}${d(r)}</li>`).join("")}</ul>
      <button type="button" class="btn ${i.name===e.plan?"btn--ghost":"btn--soft"} btn--sm st-plan__go" data-switch="${i.name}" ${i.name===e.plan?"disabled":""}>${i.name===e.plan?"Your plan":`Switch to ${d(i.name)}`}</button>
    </div>`).join("")}</div>
  </section>
  <div class="st-grid st-grid--billing">
    <section class="card st-pay" aria-labelledby="bi-c-t">
      <header class="card__head"><div><h2 class="card__title" id="bi-c-t">Payment method</h2><p class="card__sub">Charged on the 3rd of each ${e.cycle==="yearly"?"year":"month"}</p></div></header>
      <div class="st-cc-wrap"><div class="st-cc" data-k="bi-card"></div></div>
      <div class="st-pay__foot"><button type="button" class="btn btn--ghost btn--sm" data-k="bi-update">${b("edit")}Update card</button></div>
    </section>
    <section class="card st-seatcard" aria-labelledby="bi-s-t">
      <header class="card__head"><div><h2 class="card__title" id="bi-s-t">Seats</h2><p class="card__sub" data-k="bi-seat-sub"></p></div>${N}</header>
      <div class="st-seatrow" data-k="bi-seatrow">${yt("seats",e.seats,"seats",a)}<div><b class="num" data-k="bi-seat-cost"></b><small data-k="bi-seat-note"></small></div></div>
      <span class="meter"><span class="meter__fill" data-k="bi-seat-meter" style="--c:var(--sky)"></span></span>
      <p class="st-seats__note" data-k="bi-seat-help"></p>
      <div class="st-holders"><small>Who holds a seat</small><div class="st-holders__row"><span data-k="bi-holders"></span><a class="btn btn--ghost btn--sm" href="/settings/team">${b("users")}Manage team</a></div></div>
    </section>
  </div>
  <section class="card st-inv tcard" aria-labelledby="bi-i-t">
    <header class="card__head"><div><h2 class="card__title" id="bi-i-t">Invoices</h2><p class="card__sub" data-k="bi-inv-sub"></p></div>
      <div class="card__tools">${q("Show invoices",[["all","All"],["paid","Paid"],["due","Due"]],V,"st-seg-inv")}</div></header>
    <div class="table-wrap"><table class="table table--stack st-itable" style="--areas:'t r' 's p'">
      <thead><tr><th scope="col">Invoice</th><th scope="col">Description</th><th scope="col">Status</th><th scope="col" class="r">Amount</th><th scope="col"><span class="sr">Download</span></th></tr></thead>
      <tbody data-k="bi-rows"></tbody>
    </table></div>
  </section>`}function Re(e){const t=u.settings.billing.card,a=c('[data-k="bi-card"]',e);a&&(a.innerHTML=`<div class="st-cc__face"><div class="st-cc__top"><span class="st-cc__chip" aria-hidden="true"></span><b class="st-cc__brand">${d(t.brand)}</b></div>
    <p class="st-cc__num num" aria-label="Card ending ${d(t.last4)}"><span>••••</span><span>••••</span><span>••••</span><span>${d(t.last4)}</span></p>
    <div class="st-cc__bot"><span><small>Card holder</small><b>${d(t.name)}</b></span><span><small>Expires</small><b class="num">${d(t.exp)}</b></span></div></div>`)}function ke(e,t=!1){const a=u.settings.billing.invoices,s=a.filter(o=>V==="all"||o.status===V),n=s.length?s.map(o=>`<tr class="is-link" data-key="${o.id}" data-inv="${o.id}">
      <td class="a-t"><b class="mono">${d(o.id)}</b><small class="st-sub">${ae(o.at,!0)}</small></td>
      <td class="a-s">Vels ${d(He(o.amount))} · ${new Date(o.at).toLocaleDateString("en-US",{month:"long",year:"numeric"})}</td>
      <td class="a-p">${F(o.status==="paid"?"Paid":"Due",o.status==="paid"?"sage":"ochre")}</td>
      <td class="a-r r"><b class="num">${se(o.amount)}</b></td>
      <td class="a-h r">${Tt("download",`Download ${o.id}`,`data-dl="${o.id}"`,"ibtn--sm")}</td></tr>`).join(""):`<tr><td colspan="5">${Ne(V==="due"?"Nothing due":"No invoices",V==="due"?"Every invoice is paid. The next one arrives on the 3rd.":"Invoices appear after your first billing date.","receipt",V==="all"?"":'<button type="button" class="btn btn--ghost btn--sm" data-k="bi-all">Show all invoices</button>')}</td></tr>`,i=c('[data-k="bi-rows"]',e);i&&(t?Ue(i,()=>{i.innerHTML=n}):i.innerHTML=n);const r=c('[data-k="bi-inv-sub"]',e);if(r){const o=a.reduce((l,m)=>l+m.amount,0);r.textContent=`${O(a.length,"invoice")} · ${se(o)} in total`}}function we(e,t=!1){const a=u.settings.billing,s=j.find(l=>l.name===a.plan);j.forEach(l=>{const m=c(`[data-price="${l.name}"]`,e);m&&tt(m,B(l,a.cycle),fe,{duration:t?.8:0});const p=c(`[data-billed="${l.name}"]`,e);p&&(p.textContent=a.cycle==="yearly"?`${fe(B(l,"yearly")*12)} billed yearly`:"Billed monthly, cancel any time")});const n=c('[data-k="bi-next"]',e);if(n){const l=a.cycle==="yearly"?B(s,"yearly")*12:s?.price??0;n.textContent=`${a.plan} · next invoice ${se(l)} on ${ae(rt(),!0)}`}const i=c('[data-stat="bill"] b[data-count]',e);i&&Le(i,B(s,a.cycle));const r=c('[data-stat="seats"] b[data-count]',e);r&&Le(r,re());const o=c('[data-stat="seats"] .stat__suffix',e);o&&(o.textContent=`of ${a.seats}`)}function G(e,t=!1){const a=u.settings.billing,s=j.find(f=>f.name===a.plan)?.cap??a.seats,n=re(),i=c(".stepper__in",c('[data-k="bi-seatrow"]',e));i&&(document.activeElement!==i&&(i.value=String(a.seats)),i.min=String(n),i.max=String(s));const r=c('[data-k="bi-seat-sub"]',e);r&&(r.textContent=`${a.plan} covers up to ${s}`);const o=c('[data-k="bi-seat-cost"]',e);o&&(o.textContent=`${a.seats} seats`);const l=c('[data-k="bi-seat-note"]',e);l&&(l.textContent=`${n} in use · ${Math.max(0,a.seats-n)} free`);const m=c('[data-k="bi-seat-meter"]',e);m&&k.to(m,{scaleX:Math.max(.02,a.seats/s),duration:E(.7),delay:E(t?.4:0),ease:"power3.inOut"});const p=c('[data-k="bi-holders"]',e);p&&(p.innerHTML=wt(u.team.filter(f=>f.status!=="invited").map(f=>f.id),"sm"));const y=c('[data-k="bi-seat-help"]',e);y&&(y.innerHTML=a.seats>=s?`${b("info")}<span>This is the most ${a.plan} allows — Scale goes to 50.</span>`:`${b("info")}<span>Seats can’t go below the ${n} people using one.</span>`)}function da(e,t){const a=u.settings.billing,s=j.find(r=>r.name===a.plan)?.cap??a.seats,n=re(),i=Math.max(n,Math.min(s,Math.round(t)||n));if(i===a.seats){G(e,!1);return}a.seats=i,L("settings"),ge(S(".st-seatcard",e))}async function ma(e,t){const a=u.settings.billing,s=j.find(D=>D.name===t);if(!s)return;const n=re();if(n>s.cap){g(`${s.name} covers ${s.cap} seats — ${n} people use one now`,{ico:"alert"});return}const i=fe(B(s,a.cycle)),r=a.cycle==="yearly"?", billed yearly":"",o=s.cap<a.seats?` Seats drop to ${s.cap}.`:"";if(!await Je(`Switch to ${s.name}?`,`${i} a month${r}, from the invoice on ${ae(rt(),!0)}.${o}`,`Switch to ${s.name}`,!1))return;const m=c('[data-k="bi-badge"]',e),p=m?je.getState(m):null;a.plan=t,a.seats=Math.min(a.seats,s.cap),v(".st-plan",e).forEach(D=>{const ce=D.dataset.plan===t;D.classList.toggle("is-current",ce);const de=S("[data-switch]",D);de&&(de.disabled=ce,de.className=`btn ${ce?"btn--ghost":"btn--soft"} btn--sm st-plan__go`,de.textContent=ce?"Your plan":`Switch to ${D.dataset.plan}`)});const y=S(`.st-plan[data-plan="${t}"]`,e),f=y?S(".st-plan__top",y):null;m&&f&&(f.append(m),p&&!oe.matches&&je.from(p,{duration:E(.7),ease:"power3.inOut",scale:!0,clearProps:"transform"})),L("settings");const C=S(`[data-price="${t}"]`,e);C&&et(C),g(`You’re on ${t} now`,{ico:"sparkle"})}function ua(e){Be({title:"Update card",sub:"Your next invoice goes on this card. We never store the full number.",from:e,submit:"Save card",fields:[{name:"number",label:"Card number",required:!0,placeholder:"4242 4242 4242 4242",wide:!0},{name:"exp",label:"Expiry",required:!0,placeholder:"MM/YY"},{name:"cvc",label:"Security code",required:!0,placeholder:"3 or 4 digits"},{name:"name",label:"Name on card",required:!0,value:u.settings.billing.card.name,wide:!0}],onMount:t=>{const a=t.elements.namedItem("number"),s=t.elements.namedItem("exp"),n=t.elements.namedItem("cvc");a.inputMode="numeric",s.inputMode="numeric",n.inputMode="numeric",a.autocomplete="cc-number",s.autocomplete="cc-exp",a.addEventListener("input",()=>{a.value=a.value.replace(/\D/g,"").slice(0,19).replace(/(\d{4})(?=\d)/g,"$1 ")}),s.addEventListener("input",()=>{const i=s.value.replace(/\D/g,"").slice(0,4);s.value=i.length>2?`${i.slice(0,2)}/${i.slice(2)}`:i})},onSubmit:t=>{const a=(t.number??"").replace(/\D/g,""),s=ra(a);if(a.length<15||a.length>16||s==="Amex"&&a.length!==15)return"That card number is the wrong length.";let n=0;if([...a].reverse().forEach((p,y)=>{let f=Number(p);y%2&&(f*=2,f>9&&(f-=9)),n+=f}),n%10!==0)return"That card number doesn’t check out — look for a typo.";const i=/^(\d{2})\/(\d{2})$/.exec(t.exp??"");if(!i||Number(i[1])<1||Number(i[1])>12)return"Write the expiry as MM/YY.";const r=new Date(Date.now()),o=2e3+Number(i[2]),l=Number(i[1]);if(o<r.getFullYear()||o===r.getFullYear()&&l<r.getMonth()+1)return"That card has expired.";if(!/^\d{3,4}$/.test(t.cvc??""))return"The security code is 3 or 4 digits.";u.settings.billing.card={brand:s,last4:a.slice(-4),exp:t.exp,name:t.name},L("settings");const m=document.querySelector('[data-k="bi-card"]');m&&(oe.matches?Re(m.parentElement):k.timeline().to(m,{rotationY:90,duration:.28,ease:"power2.in"}).add(()=>Re(m.parentElement)).fromTo(m,{rotationY:-90},{rotationY:0,duration:.5,ease:"back.out(1.6)",clearProps:"transform"})),g(`${s} ending ${a.slice(-4)} saved`,{ico:"card"})}})}function ct(e,t){const a=u.settings.billing.invoices.find(s=>s.id===e);a&&(t&&x(t),_t(`${a.id}.csv`,kt([["Invoice","Date","Description","Amount (INR)","Status"],[a.id,new Date(a.at).toISOString().slice(0,10),`Vels ${He(a.amount)} plan`,a.amount.toFixed(2),a.status]]),"text/csv"),g(`${a.id} downloaded`,{ico:"download"}))}function pa(e){const t=u.settings.billing.invoices.find(n=>n.id===e);if(!t){history.replaceState(null,"","/settings/billing");return}const a=u.settings.company,s=u.settings.billing.card;Ge(`<div class="d-head">${_("receipt",t.status==="paid"?"sage":"ochre")}<div><h2 class="mono">${d(t.id)}</h2><small>Issued ${ae(t.at,!0)}</small></div></div>
    <div class="d-pills">${F(t.status==="paid"?"Paid":"Due",t.status==="paid"?"sage":"ochre")}</div>
    <div class="d-facts"><div><small>Amount</small><b>${se(t.amount)}</b><span>INR, tax included</span></div><div><small>Paid with</small><b>${d(s.brand)} •• ${d(s.last4)}</b><span>${t.status==="paid"?`on ${ae(t.at+ONE_DAY_MS)}`:"Pending"}</span></div></div>
    <div class="d-sec"><h3>Lines</h3><ul class="bom"><li><span>Vels ${d(He(t.amount))} plan</span><small>${new Date(t.at).toLocaleDateString("en-US",{month:"long",year:"numeric"})}</small><b>${se(t.amount)}</b></li></ul></div>
    <div class="d-sec"><h3>Billed to</h3><p class="st-billto"><b>${d(a.legal)}</b><br>${d(a.address)}<br>EIN ${d(a.taxId)}</p></div>
    <div class="d-actions"><button type="button" class="btn btn--primary" data-d-dl="${t.id}">${b("download")}Download CSV</button></div>`,{label:`Invoice ${t.id}`,onClose:()=>{window.location.pathname.startsWith("/settings/billing/")&&history.replaceState(null,"","/settings/billing")},onMount:n=>n.querySelector("[data-d-dl]")?.addEventListener("click",i=>ct(e,i.currentTarget))})}function ba(e){Re(e),ke(e,!1),we(e,!1),G(e,!1);const t=S(".st-seg-cycle",e);t&&Q(t,n=>{u.settings.billing.cycle=n,L("settings"),g(n==="yearly"?"Yearly billing — 20% off from the next invoice":"Monthly billing from the next invoice",{ico:"calendar"})});const a=S(".st-seg-inv",e);a&&Q(a,n=>{V=n,ke(e,!0)});const s=c('[data-k="bi-seatrow"]',e);if(s){$t(s,i=>da(e,Number(i.value)));const n=S(".stepper__in",s);n&&n.addEventListener("blur",()=>G(e,!1))}c('[data-k="bi-update"]',e)?.addEventListener("click",n=>{const i=n.currentTarget;x(i),ua(i)}),e.addEventListener("click",n=>{const i=n.target,r=i.closest("[data-switch]");if(r){x(r),ma(e,r.dataset.switch);return}const o=i.closest("[data-dl]");if(o){ct(o.dataset.dl,o);return}if(i.closest('[data-k="bi-all"]')){v(".st-seg-inv .seg__btn",e)[0]?.click();return}const l=i.closest("[data-inv]");l&&!i.closest("button, a")&&window.navigateTo(`/settings/billing/${l.dataset.inv}`)})}function ha(e){k.timeline().add(ie(e),0).add(J(v(".card",e),{stagger:.07}),.12).add(J(v(".st-plan",e),{stagger:.08,y:22}),.3).add(H(v(".st-plan__feats li",e),{y:0,stagger:.02}),.55).add(H(v(".st-itable tbody tr",e),{y:8,stagger:.04}),.45);const t=c('[data-k="bi-card"]',e);t&&!oe.matches&&k.fromTo(t,{rotationY:-24,rotationX:8,y:16,opacity:0},{rotationY:0,rotationX:0,y:0,opacity:1,duration:E(1.1),delay:E(.35),ease:"power3.out",clearProps:"transform,opacity"}),G(e,!0)}const te=[{key:"lowStock",title:"Low stock",text:()=>`When a product’s free stock at the DC reaches its reorder point. ${Ke().length+Ze().length} items are low right now.`,ico:"alert",tone:"ochre"},{key:"expiry",title:"Lots near expiry",text:()=>`When a released lot comes inside ${u.settings.prefs.expiryWarnDays} days of its expiry date.`,ico:"calX",tone:"teal"},{key:"orders",title:"New orders",text:()=>"Every wholesale order, and online orders over ₹100.",ico:"orders",tone:"sky"},{key:"poUpdates",title:"Purchase orders",text:()=>"When a supplier ships, part-ships or a delivery is late.",ico:"truck",tone:"ocean"},{key:"returns",title:"Returns",text:()=>"When a customer asks to send something back.",ico:"return",tone:"rose"}];let Y="all";function he(e,t,a){return`<button type="button" class="switch" role="switch" aria-checked="${t}" aria-label="${d(a)}" data-n="${e}"></button>`}function fa(){const e=u.settings.notify,t=u.settings.me,s=["06:00","06:30","07:00","07:30","08:00","09:00"].map(n=>{const r=new Date(2026,0,1,Number(n.slice(0,2)),Number(n.slice(3))).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"});return`<option value="${n}"${(e.digestAt??"07:00")===n?" selected":""}>${r}</option>`}).join("");return`${ne({eyebrow:"What Vels tells you, and where",title:"Notifications",actions:`<button type="button" class="btn btn--ghost" data-k="nt-test">${b("bell")}Send a test</button>`})}
  <div class="st-grid st-grid--notif">
    <section class="card" aria-labelledby="nt-a-t">
      <header class="card__head"><div><h2 class="card__title" id="nt-a-t">Alerts</h2><p class="card__sub" data-k="nt-sub"></p></div>
        <div class="card__tools">${q("Show alerts",[["all","All"],["on","On"],["off","Off"]],Y,"st-seg-nf")}</div></header>
      <div class="st-nlist" data-k="nt-list"></div>
    </section>
    <div class="st-stack">
      <section class="card" aria-labelledby="nt-c-t">
        <header class="card__head"><div><h2 class="card__title" id="nt-c-t">Where they go</h2><p class="card__sub">${d(t.email)}</p></div></header>
        <div class="st-nlist">
          <div class="st-nrow" data-row="email">${_("mail","sky","sm")}<span class="st-nrow__txt"><b>Email</b><small>To ${d(t.email)}</small></span>${N}${he("email",e.email,"Email notifications")}</div>
          <div class="st-nrow" data-row="push">${_("mobile","pine","sm")}<span class="st-nrow__txt"><b>Push</b><small>On the iPhone with Vels installed</small></span>${N}${he("push",e.push,"Push notifications")}</div>
        </div>
      </section>
      <section class="card st-digest" aria-labelledby="nt-d-t">
        <header class="card__head"><div><h2 class="card__title" id="nt-d-t">Morning digest</h2><p class="card__sub">One email instead of many</p></div></header>
        <div class="st-nrow" data-row="digest">${_("sun","ochre","sm")}<span class="st-nrow__txt"><b>Send a digest</b><small>Weekdays, before the first pick</small></span>${N}${he("digest",e.digest,"Morning digest")}</div>
        <label class="st-digest__at" data-k="nt-at-row"><span>Arrives at</span><select class="select" data-k="nt-at">${s}</select></label>
        <div class="st-digest__prev" data-k="nt-prev"></div>
      </section>
    </div>
  </div>`}function Z(e,t=!1){const a=u.settings.notify,s=te.filter(l=>Y==="all"?!0:Y==="on"?a[l.key]:!a[l.key]),n=s.length?s.map(l=>`<div class="st-nrow" data-key="${l.key}" data-row="${l.key}">${_(l.ico,l.tone,"sm")}<span class="st-nrow__txt"><b>${d(l.title)}</b><small>${d(l.text())}</small></span>${N}${he(l.key,a[l.key],l.title)}</div>`).join(""):Ne(Y==="on"?"Every alert is off":"Every alert is on",Y==="on"?"Vels won’t tell you about anything. Turn on the ones you need.":"Nothing is muted. Turn off what you don’t need to hear.","bell",'<button type="button" class="btn btn--ghost btn--sm" data-k="nt-all">Show all alerts</button>'),i=c('[data-k="nt-list"]',e);i&&(t?Ue(i,()=>{i.innerHTML=n}):i.innerHTML=n);const r=te.filter(l=>a[l.key]).length,o=c('[data-k="nt-sub"]',e);o&&(o.textContent=`${r} of ${te.length} on${!a.email&&!a.push?" — but no channel is on, so nothing arrives":""}`)}function X(e){const t=u.settings.notify,a=c('[data-k="nt-at-row"]',e);a&&a.classList.toggle("is-off",!t.digest);const s=c('[data-k="nt-at"]',e);s&&(s.disabled=!t.digest);const n=Ke().length+Ze().length,i=ze().length,r=xt().length,o=[["alert","items running low",n],["calX","lots near expiry",i],["truck","orders to ship",r]],l=c('[data-k="nt-prev"]',e);l&&(l.innerHTML=t.digest?`<small>Tomorrow’s would say</small>${o.map(([m,p,y])=>`<span>${b(m)}<b class="num">${y}</b> ${d(p)}</span>`).join("")}`:`<small>${b("pause")}Digest is off — alerts arrive one at a time.</small>`)}function ga(e,t){Z(e,!1),X(e);const a=S(".st-seg-nf",e);a&&Q(a,n=>{Y=n,Z(e,!0)}),e.addEventListener("click",n=>{const i=n.target,r=i.closest("[data-n]");if(r){const l=r.dataset.n,p=!!!u.settings.notify[l];if(u.settings.notify[l]=p,r.setAttribute("aria-checked",String(p)),L("settings"),ge(r.closest(".st-nrow")),l==="digest")X(e);else if(["email","push"].includes(l))Z(e,!1);else{const y=c('[data-k="nt-sub"]',e),f=te.filter(C=>u.settings.notify[C.key]).length;y&&(y.textContent=`${f} of ${te.length} on`),Y!=="all"&&setTimeout(()=>{t()&&Z(e,!0)},650)}return}if(i.closest('[data-k="nt-all"]')){v(".st-seg-nf .seg__btn",e)[0]?.click();return}const o=i.closest('[data-k="nt-test"]');if(o){x(o);const l=u.settings.notify;if(!l.push&&!l.email){g("Turn on email or push first — there’s nowhere to send it",{ico:"alert"});return}St("stock","Test alert — this is how Vels tells you something needs a hand","/settings/notifications"),L("notices");const m=`${l.push?" to your iPhone":""}${l.push&&l.email?" and":""}${l.email?` to ${u.settings.me.email}`:""}`;g(`Test sent${m} — and to the bell`,{ico:"bell"})}});const s=c('[data-k="nt-at"]',e);s&&s.addEventListener("change",n=>{const i=n.target.value;u.settings.notify.digestAt=i,L("settings"),ge(S('.st-digest [data-row="digest"]',e));const r=s.selectedOptions[0]?.textContent??"";g(`Digest arrives at ${r}`,{ico:"clock"})})}function va(e){k.timeline().add(ie(e),0).add(J(v(".card",e),{stagger:.08}),.1).add(H(v(".st-nrow",e),{y:0,stagger:.04}),.3).add(H(v(".st-digest__prev > *",e),{y:6,stagger:.05}),.6)}let U=null,Fe="account";const Se=new Set,Ye=["account","company","team","billing","notifications"],ya={account:"Account",company:"Company",team:"Team & roles",billing:"Billing",notifications:"Notifications"},T=e=>U?S(`[data-sub="${e}"]`,U):null,A=e=>!!U&&!U.hidden&&Fe===e;function $a(e){Fe=e,U&&v("[data-sub]",U).forEach(a=>{a.hidden=a.dataset.sub!==e});const t=T(e);if(t){if(!Se.has(e))switch(Se.add(e),e){case"account":t.innerHTML=Rt(),Nt(t);break;case"company":t.innerHTML=Wt(),qt(t);break;case"team":t.innerHTML=ta(),ia(t);break;case"billing":t.innerHTML=ca(),ba(t);break;case"notifications":t.innerHTML=fa(),ga(t,()=>A("notifications"));break}switch(e){case"account":Oe(t),Ut(t);break;case"company":Qt(t);break;case"team":R(t,!1),Pe(t),la(t);break;case"billing":we(t,!1),ke(t,!1),ha(t);break;case"notifications":Z(t,!1),X(t),va(t);break}}}function qe(e,t){t&&(e==="team"?oa(t):e==="billing"&&pa(t))}const La={title:e=>ya[e[0]??""]??"Settings",mount(e){U=e,U.innerHTML=Ye.map(t=>`<div data-sub="${t}" hidden></div>`).join(""),me("team",()=>{const t=T("team");A("team")&&t&&(R(t,!0),Pe(t),Ve(t,!1));const a=T("billing");A("billing")&&a&&(we(a,!1),G(a,!1));const s=T("account");if(A("account")&&s){const n=c('[data-k="ac-form"]',s);n&&!st(n)&&K(n,s)}}),me("settings",()=>{const t=T("billing");if(A("billing")&&t){we(t,!0),G(t,!1),ke(t,!1);const n=c(".st-pay .card__sub",U);n&&(n.textContent=`Charged on the 3rd of each ${u.settings.billing.cycle==="yearly"?"year":"month"}`)}const a=T("team");A("team")&&a&&(Pe(a),Ve(a,!1));const s=T("notifications");A("notifications")&&s&&X(s)}),me("batches",()=>{const t=T("company");A("company")&&t&&De(t);const a=T("notifications");A("notifications")&&a&&X(a)}),me("products",()=>{const t=T("notifications");A("notifications")&&t&&X(t)}),Ct(()=>{const t=T("account");Se.has("account")&&t&&Oe(t)})},enter({params:e,same:t}){const a=Ye.includes(e[0]??"")?e[0]:"account";if(t&&a===Fe&&Se.has(a)){qe(a,e[1]);return}$a(a),e[1]&&setTimeout(()=>qe(a,e[1]),E(350))},leave(){}};export{La as page};
