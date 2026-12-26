import{b4 as ce,bk as A,b9 as de,bf as X,s as Y,o as Z,x as me,b3 as ue,a1 as ee,aq as pe,$ as fe,br as be,aW as he,r as $e,b as ve,aw as te,S as ye,N,J as f,H as E,ax as ge,b7 as V}from"./main-C0ONM3Hp.js";import{c as we,k as W}from"./motion-DrcPIXHc.js";import{d as ae,a as Ce,e as p,q as x}from"./dom-AugTbWhw.js";import{b as F,O as Se,o as Ee,d as w,a as D,e as q,f as Ne,p as _}from"./formatters-DXe0xKFi.js";import{r as S}from"./icons-Bw7BhHXA.js";import{r as ke}from"./column-bar-chart-CK42pZ7_.js";import{g as Le}from"./Flip-94-q9E2E.js";import"./math-oUHj7Rlf.js";function se(e){const t=[];let a=F(Date.now());for(let s=0;s<e;s++)t.unshift(a),a=F(a-Se);return t}function U(e){const t=ce.orders.filter(c=>c.customerId===e.id).sort((c,o)=>o.createdAt-c.createdAt),a=t.filter(c=>c.status!=="cancelled"),s=a.reduce((c,o)=>c+A(o),0),l=se(6),r=l.map((c,o)=>{const n=l[o+1]??Date.now()+864e5;return a.filter(i=>i.createdAt>=c&&i.createdAt<n).reduce((i,h)=>i+A(h),0)}),b=a.filter(c=>!c.paid).reduce((c,o)=>c+A(o),0);return{orders:t,n:a.length,revenue:s,last:a[0]?.createdAt??0,avg:a.length?s/a.length:0,monthly:r,unpaid:b}}function Ae(e){const t=new Map;return e.orders.filter(a=>a.status!=="cancelled").forEach(a=>a.lines.forEach(s=>{t.set(s.productId,(t.get(s.productId)??0)+s.qty)})),[...t.entries()].sort((a,s)=>s[1]-a[1]).slice(0,4).map(([a,s])=>({p:de(a),u:s})).filter(a=>!!a.p)}const Me={vip:"pine",net30:"sky",new:"sage",subscriber:"ocean"};function Te(e){const t=Me[e]??"slate",a=Ee[e]??e;return`<span class="tag" style="--c:var(--${t})">${a}</span>`}const O=6;let v=null;const M=()=>ae("#drawer");function re(e){const t=M();t&&t.dataset.closing?Le.delayedCall(.26,()=>re(e)):e()}function oe(e){return e.orders.length?e.orders.slice(0,O).map(t=>`<a class="row cd-ord" href="#/orders/all/${t.id}" data-key="${t.id}">
              <span class="row__txt">
                <b class="mono">${p(t.number)}</b>
                <small>${p(D(t.createdAt,!0))} · ${_(be(t),"unit")}</small>
              </span>
              ${he(t.status)}
              <b class="cd-ord__tot">${w(A(t))}</b>
            </a>`).join("")+(e.orders.length>O?`<p class="cd-more">${_(e.orders.length-O,"older order")} — <a href="#/orders/all">see the order book</a></p>`:""):$e("No orders yet","Their first order will show up here.","orders")}function xe(e){const t=U(e),a=Ae(t),s=e.kind==="stockist";return`<header class="d-head">
    ${pe(e.id,"lg")}
    <div>
      <h2>${p(e.name)}</h2>
      <small>${s?`${p(e.contact??"")} · Stockist`:"Shopper"} · ${p(e.city)}, ${p(e.region??"")}</small>
    </div>
  </header>
  <div class="d-pills">
    ${e.tags.map(Te).join("")}
    <span class="tag" style="--c:var(--slate)">Since ${p(D(e.since??Date.now(),!0))}</span>
  </div>
  <div class="cd-contact">
    <a class="cd-ch" href="mailto:${p(e.email)}">
      ${S("mail")}
      <span><small>Email</small><b>${p(e.email)}</b></span>
    </a>
    ${e.phone?`<a class="cd-ch" href="tel:${p(e.phone.replace(/[^\d+]/g,""))}">
            ${S("phone")}
            <span><small>Phone</small><b>${p(e.phone)}</b></span>
          </a>`:""}
    <span class="cd-ch">
      ${S("map")}
      <span><small>${s?"Ships to":"Lives in"}</small><b>${p(e.city)}, ${p(e.region??"")}</b></span>
    </span>
  </div>
  <div class="d-facts" data-ds="facts">
    <div>
      <small>Orders</small>
      <b class="num" data-cf="n">${q(t.n)}</b>
      <span>${t.orders.length-t.n?`${t.orders.length-t.n} cancelled`:"none cancelled"}</span>
    </div>
    <div>
      <small>Revenue</small>
      <b class="num" data-cf="rev">${w(t.revenue)}</b>
      <span>${t.unpaid?`${w(t.unpaid)} unpaid`:"All paid"}</span>
    </div>
    <div>
      <small>Average order</small>
      <b class="num">${w(t.avg)}</b>
      <span>${s?"Wholesale prices":"Retail prices"}</span>
    </div>
    <div>
      <small>Last order</small>
      <b>${p(t.last?Ne(t.last):"—")}</b>
      <span>${t.last?p(D(t.last,!0)):"Hasn’t ordered yet"}</span>
    </div>
  </div>
  <section class="d-sec">
    <h3>Monthly spend</h3>
    <div class="cd-bars" data-ds="bars"></div>
  </section>
  <section class="d-sec">
    <h3>Orders</h3>
    <div class="rows" data-ds="orders">${oe(t)}</div>
  </section>
  ${a.length?`<section class="d-sec">
          <h3>Buys most</h3>
          <div class="cd-top">
            ${a.map(({p:l,u:r})=>`<a class="cd-prod" href="#/products/item/${l.id}">
                    ${fe(l,"lg")}
                    <b>${p(l.name)}</b>
                    <small>${p(l.size)} · ${_(r,"unit")}</small>
                  </a>`).join("")}
          </div>
        </section>`:""}
  <section class="d-sec">
    <h3>Note</h3>
    ${e.note?`<p class="note">${S("note")}<span>${p(e.note)}</span></p>`:'<p class="cd-nonote">No note on this account yet.</p>'}
  </section>
  <footer class="d-actions">
    <button type="button" class="btn btn--primary" data-do="order">${S("plus")}New order</button>
    <a class="btn btn--ghost" href="mailto:${p(e.email)}">${S("mail")}Email ${p(s?(e.contact??"").split(" ")[0]??"":e.name.split(" ")[0]??"")}</a>
  </footer>`}function Oe(e,t){const a=X(e),s=`#/customers/${t}`;if(!a){Y("That customer isn’t on file",{ico:"alert"}),history.replaceState(null,"",s);return}const l=M();v?.id===e&&l?.open&&!l?.dataset.closing||re(()=>{const{el:r}=Z(xe(a),{label:a.name,onClose:()=>{v?.id===e&&(v=null),(location.pathname.startsWith(`/customers/${t}/${e}`)||location.hash.startsWith(`${s}/${e}`))&&history.replaceState(null,"",s)}}),b=se(6),c=U(a),o=ke(ae('[data-ds="bars"]',r),{labels:b.map(n=>new Date(n).toLocaleDateString("en-US",{month:"short"})),values:c.monthly,format:w,tone:a.kind==="stockist"?"pine":"sky",label:`Monthly spend of ${a.name}`,highlight:5});o.play(.3),v={id:e,el:r,chart:o},me(Ce(".cd-prod .thumb",r),{from:.5,delay:.35,stagger:.07}),r.addEventListener("click",n=>{const i=n.target.closest('[data-do="order"]');i&&(we(i),ue({customerId:e},i,h=>{window.navigateTo?.(`/orders/all/${h.id}`)}))})})}function Re(){const e=M();if(!v||!e?.open)return;const t=X(v.id);if(!t){ee();return}const a=U(t),s=x('[data-ds="orders"]',v.el);s&&ve(s,()=>{s.innerHTML=oe(a)});const l=x('[data-cf="n"]',v.el),r=x('[data-cf="rev"]',v.el);l&&l.textContent!==q(a.n)&&(l.textContent=q(a.n),W(l)),r&&r.textContent!==w(a.revenue)&&(r.textContent=w(a.revenue),W(r)),v.chart?.update(a.monthly)}function G(){const e=M();v&&e?.open&&ee()}const B={all:"All customers",active:"Active",verified:"Verified contact",ordered:"With orders"};async function ne(e,t,a,s){const l=new URLSearchParams({filter:e,search:t,page:String(a),limit:String(s)});return(await te("/admin/customers?"+l,{method:"GET"})).data}async function De(e,t,a){return(await te(`/admin/customers/${encodeURIComponent(e)}/orders?page=${t}&limit=${a}`,{method:"GET"})).data}const qe={all:"users",active:"check",verified:"mobile",ordered:"orders"},J={all:"sky",active:"teal",verified:"pine",ordered:"ochre"},R=Object.keys(B),le=e=>{const t=e.fullName.trim().split(/\s+/).slice(0,2).map(a=>a[0]).join("");return`<span class="directory-avatar" aria-hidden="true">${f(t.toUpperCase()||"?")}</span>`},K=25,j=e=>new Date(e.createdAt).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}),P=e=>e.location?[e.location.cityDistrict,e.location.state].filter(Boolean).join(", "):"",I=e=>[e.mobileVerified&&"Mobile",e.emailVerified&&"Email"].filter(Boolean).join(" & ")||"Unverified";function z(e){const t=(n,i,h)=>`
    <div class="row od-cust">
      <span class="row__txt"><small>${n}</small><b>${f(i||"Not provided")}</b></span>
      ${i?h?E("Verified","good","check"):E("Unverified","warn"):""}
    </div>`,a={Orders:String(e.orders),Joined:j(e),Business:e.businessName,Location:P(e)},{el:s,close:l}=Z(`
    <header class="d-head customer-profile">
      ${le(e)}
      <div><h2>${f(e.fullName)}</h2><small>Customer #${f(e.id)} · Mobile app</small></div>
    </header>
    <div class="d-pills">
      ${E(f(e.status.charAt(0)+e.status.slice(1).toLowerCase()),e.status==="ACTIVE"?"good":"warn")}
      <span data-order-badge></span>
    </div>
    <section class="d-sec customer-contact">
      <h3>Contact details</h3>
      ${t("Mobile",e.mobile,e.mobileVerified)}
      ${t("Email",e.email,e.emailVerified)}
    </section>
    <section class="d-sec">
      <h3>Account details</h3>
      <div class="d-facts customer-facts">
        ${Object.entries(a).map(([n,i])=>`<div><small>${n}</small><b ${n==="Orders"?"data-order-count":""}>${f(i||"Not provided")}</b></div>`).join("")}
      </div>
    </section>
    <section class="d-sec">
      <h3>Order history</h3>
      <div class="customer-history" aria-live="polite"></div>
    </section>
    <footer class="d-actions">
      ${e.mobile?`<a class="btn btn--primary" href="tel:${f(e.mobile.replace(/[^+0-9]/g,""))}">${N("mobile")}Call customer</a>`:""}
      ${e.email?`<a class="btn btn--ghost" href="mailto:${f(encodeURIComponent(e.email).replace("%40","@"))}">Send email</a>`:""}
    </footer>`,{label:"Customer profile",wide:!0}),r=s.querySelector(".customer-history"),b=5,c=new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"});async function o(n){r.textContent="Loading orders…";try{const{orders:i,total:h}=await De(e.id,n,b);if(!r.isConnected)return;s.querySelector("[data-order-count]").textContent=String(h),s.querySelector("[data-order-badge]").innerHTML=E(h===1?"1 order":h+" orders","sky");const g=Math.max(1,Math.ceil(h/b));if(n>g)return void o(g);if(!h){r.textContent="No orders yet";return}r.innerHTML=i.map($=>{const d=$.status==="DELIVERED"?"good":$.status==="CANCELLED"?"rose":"sky";return`<article><a href="/orders/all/api-${encodeURIComponent($.id)}">
          <header><b>${f($.orderNumber)}</b>${E(f($.status.replaceAll("_"," ")),d)}</header>
          <small>${new Date($.placedAt).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</small>
          ${$.items.map(u=>`<div>${f(u.productName)} × ${u.quantity}</div>`).join("")}
          <footer><small>${f($.paymentMethod)}</small><b>${c.format(Number($.grandTotal))} ${N("chevR")}</b></footer>
        </a></article>`}).join("")+(g>1?`<nav aria-label="Order history pages">
        <button class="btn btn--ghost btn--sm" data-page="${n-1}" ${n===1?"disabled":""}>Previous</button>
        <small>${n} / ${g}</small>
        <button class="btn btn--ghost btn--sm" data-page="${n+1}" ${n===g?"disabled":""}>Next</button>
      </nav>`:"")}catch(i){if(i instanceof ge&&i.statusCode===403){r.textContent="Order history requires permission to view orders.";return}r.innerHTML=`Could not load orders. <button class="btn btn--ghost btn--sm" data-page="${n}">Retry</button>`}}r.onclick=n=>{n.target.closest("a")&&!n.ctrlKey&&!n.metaKey&&!n.shiftKey&&!n.altKey&&l();const i=n.target.closest("[data-page]");i&&o(Number(i.dataset.page))},o(1)}async function _e(e,t){const a=[["ID","Name","Mobile","Email","Business","Location","Verified contact","Status","Orders","Joined"]];for(let r=1;;r++){const{items:b,total:c}=await ne(e,t,r,100);for(const o of b)a.push([o.id,o.fullName,o.mobile??"",o.email??"",o.businessName??"",P(o),I(o),o.status,String(o.orders),j(o)]);if(!b.length||r*100>=c)break}const s=a.map(r=>r.map(b=>'"'+(/^\s*[=+@-]/.test(b)?"'"+b:b).replace(/"/g,'""')+'"').join(",")).join(`\r
`),l=document.createElement("a");l.href=URL.createObjectURL(new Blob(["\uFEFF",s],{type:"text/csv;charset=utf-8"})),l.download="mobile-customers.csv",l.click(),setTimeout(()=>URL.revokeObjectURL(l.href),1e3)}function Q(e){let t="all",a=1,s=0,l;e.innerHTML=`
    <div class="directory">
      ${ye({eyebrow:"Mobile app accounts",title:"Customers",actions:`<button class="btn btn--ghost" id="farmer-export-csv-btn" disabled>${N("download")}Export CSV</button>
          <button class="btn btn--primary magnetic" id="farmer-refresh">${N("refresh")}Refresh</button>`,stats:R.map(d=>({key:d,icon:qe[d],label:B[d],value:0,ico:J[d]}))})}
      <section class="card oa-card" aria-label="Customer directory">
        <div class="toolbar oa-toolbar">
          <div class="chips" id="farmer-filter-pills" role="group" aria-label="Filter customers">
            ${R.map(d=>`<button class="chip" data-filter="${d}" aria-pressed="${d===t}">
              ${d==="all"?"":`<i class="dot" style="--c:var(--${J[d]})"></i>`}${B[d]} <b>–</b>
            </button>`).join("")}
          </div>
          <span class="toolbar__spacer"></span>
          <label class="search oa-search">${N("search")}
            <input type="search" id="farmer-search-input" maxlength="150" aria-label="Search customers" placeholder="Name, mobile, email or ID">
          </label>
        </div>
        <div class="table-wrap" id="farmer-table-container" aria-live="polite"></div>
        <footer class="oa-foot" id="farmer-pages"></footer>
      </section>
    </div>`;const r=e.querySelector("#farmer-search-input"),b=new URLSearchParams(location.search).get("customer");let c=!!b&&/^\d+$/.test(b);c&&(r.value=b);const o=e.querySelector("#farmer-table-container"),n=e.querySelector("#farmer-filter-pills"),i=e.querySelector("#farmer-pages"),h=e.querySelector("#farmer-export-csv-btn");function g(d){for(const u of R){const y=d?.[u].toLocaleString("en-IN")??"–";n.querySelector(`[data-filter="${u}"] b`).textContent=y;const C=e.querySelector(`[data-stat="${u}"] .stat__value b`);C.removeAttribute("data-count"),C.textContent=y}}async function $(){clearTimeout(l);const d=++s;h.disabled=!0,i.replaceChildren(),o.innerHTML='<p style="padding:24px">Loading customers…</p>';try{const{items:u,total:y,counts:C}=await ne(t,r.value.trim(),a,K);if(d!==s||!e.contains(o))return;const k=Math.max(1,Math.ceil(y/K));if(a>k){a=k,$();return}if(g(C),c){c=!1;const m=u.find(T=>T.id===b);m&&z(m)}h.disabled=!y,o.innerHTML=u.length?`
        <table class="table table--stack directory-table" style="--areas:'t r' 's p'">
          <thead><tr><th>Customer</th><th>Contact</th><th>Location</th><th class="r">Orders</th><th>Joined</th><th>Status</th></tr></thead>
          <tbody>${u.map(m=>`
            <tr class="is-link" data-farmer-id="${f(m.id)}">
              <td class="a-t"><button class="cell-person farmer-btn-view-profile">${le(m)}
                <span><b>${f(m.fullName)}</b><small class="oa-city">#${f(m.id)}</small></span>
              </button></td>
              <td class="a-s oa-date">${f(m.mobile||m.email||"—")}
                ${m.mobile&&m.email?`<small>${f(m.email)}</small>`:""}
                <small>${I(m)==="Unverified"?"Unverified":I(m)+" verified"}</small></td>
              <td class="a-h">${f(P(m)||"—")}</td>
              <td class="a-p r"><b>${m.orders}</b><span class="oa-sub">Orders</span></td>
              <td class="a-h oa-date">${j(m)}</td>
              <td class="a-r">${E(f(m.status.charAt(0)+m.status.slice(1).toLowerCase()),m.status==="ACTIVE"?"good":"warn")}</td>
            </tr>`).join("")}</tbody>
        </table>`:`<div class="directory-empty">${N("users")}
          <b>${C.all?"No matching customers":"No mobile customers registered yet"}</b>
          ${C.all?'<button class="btn btn--ghost btn--sm" data-clear>Clear filters</button>':""}</div>`,o.onclick=m=>{if(m.target.closest("[data-clear]")){r.value="",n.querySelector('[data-filter="all"]').click();return}const T=m.target.closest("[data-farmer-id]")?.dataset.farmerId,H=u.find(ie=>ie.id===T);H&&z(H)},i.innerHTML=`<span>${y} customer${y===1?"":"s"} · Page ${a} of ${k}</span>
        <div ${k===1?"hidden":""}><button class="btn btn--ghost btn--sm" data-step="-1" ${a===1?"disabled":""}>Previous</button>
        <button class="btn btn--ghost btn--sm" data-step="1" ${a===k?"disabled":""}>Next</button></div>`}catch(u){if(d!==s)return;g(),o.innerHTML=`<p role="alert" style="padding:24px">${f(u.message||"Unable to load customers")} · Use Refresh to retry.</p>`}}n.onclick=d=>{const u=d.target.closest("[data-filter]")?.dataset.filter;u&&(t=u,n.querySelectorAll("button").forEach(y=>y.setAttribute("aria-pressed",String(y.dataset.filter===u))),a=1,$())},i.onclick=d=>{const u=Number(d.target.dataset.step);u&&(a+=u,$())},r.oninput=()=>{++s,a=1,h.disabled=!0,clearTimeout(l),l=window.setTimeout($,250)},e.querySelector("#farmer-refresh").addEventListener("click",$),h.onclick=async()=>{h.disabled=!0;const d=s;try{await _e(t,r.value.trim())}catch{Y("Could not export customers",{ico:"alert"})}finally{d===s&&(h.disabled=!1)}},$()}let L;const Fe={title:()=>"Customers",mount(e){L=e;const t=()=>{L.hidden||Q(L),Re()};V("customers",t),V("orders",t)},enter({params:e,same:t}){(!t||!L.querySelector(".directory"))&&Q(L);const[a,s]=e;s&&(a==="stockists"||a==="shoppers")?Oe(s,a):G()},leave(){G()}};export{Fe as page};
