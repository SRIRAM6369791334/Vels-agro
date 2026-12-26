import{b4 as p,b8 as Lt,b9 as D,ba as yt,bb as gt,bc as kt,s as X,b3 as Yt,aN as It,h as dt,bd as Jt,N as $,M as P,be as ct,$ as C,Y as B,r as W,bf as ut,aq as Y,aW as Ot,aO as Ct,bg as Zt,bh as pt,a0 as j,bi as te,p as ee,V as ae,a5 as se,aD as oe,aP as ne,bj as le,H as re,bk as ie,W as de,b7 as A}from"./main-C0ONM3Hp.js";import{q as c,a as k,e as b}from"./dom-AugTbWhw.js";import{c as N,m as _,b as ce,i as Dt,g as _t,e as I,f as F,a as J,d as ue,h as pe,j as st}from"./motion-DrcPIXHc.js";import{r as Et}from"./sparkline-CIIZ9k9A.js";import{r as he,a as be}from"./fan-meter-CnlTZ2X0.js";import{s as ht,O as q,K as ot,b as bt,p as x,c as Bt,d as E,e as M,f as Z,g as me,h as fe,i as qt,S as ve,j as ye,a as ge,k as ke}from"./formatters-DXe0xKFi.js";import{o as R}from"./popover-CaFY8pNF.js";import{F as tt,g as w}from"./Flip-94-q9E2E.js";import"./math-oUHj7Rlf.js";import"./icons-Bw7BhHXA.js";let et=null;function xt(){const t=et;if(!t)return;et=null;const s=t.previousElementSibling,e=Array.from(t.children),a=c(".scrim");a&&w.to(a,{autoAlpha:0,duration:_(.3)}),w.to(e,{opacity:0,duration:_(.14),onComplete:()=>{const n=tt.getState(t);t.classList.remove("is-focus"),document.documentElement.classList.remove("has-focus"),s?.classList.contains("card-ph")&&s.remove(),t.querySelector("[data-expand]")?.setAttribute("aria-label","Expand"),t.dispatchEvent(new CustomEvent("card:resize")),tt.from(n,{duration:_(.5),ease:"power3.inOut",scale:!0,onComplete:()=>w.set(t,{clearProps:"transform"})}),w.to(e,{opacity:1,duration:_(.3),delay:_(.3),clearProps:"opacity"})}})}function _e(t,s){if(t.classList.contains("is-focus")){xt();return}et&&xt();const e=Array.from(t.children),a=Object.assign(document.createElement("div"),{className:"card-ph"}),n=getComputedStyle(t);Object.assign(a.style,{gridArea:n.gridArea,gridColumn:n.gridColumn,gridRow:n.gridRow,height:`${t.offsetHeight}px`}),t.before(a);const l=tt.getState(t);t.classList.add("is-focus"),document.documentElement.classList.add("has-focus"),et=t,s?.setAttribute("aria-label","Collapse"),w.set(e,{opacity:0});const d=c(".scrim");d&&w.to(d,{autoAlpha:1,duration:_(.35)}),tt.from(l,{duration:_(.6),ease:"power3.inOut",scale:!0,onComplete:()=>t.dispatchEvent(new CustomEvent("card:resize"))}),w.to(e,{opacity:1,duration:_(.35),delay:_(.4),stagger:_(.04),clearProps:"opacity"}),t.dispatchEvent(new CustomEvent("card:resize")),(s??t).focus?.()}function $e(t){t.addEventListener("click",s=>{const e=s.target.closest("[data-expand]");if(!e||!t.contains(e))return;N(e);const a=e.closest(".card");a&&_e(a,e)})}function $t(){return p.products?p.products.reduce((t,s)=>t+Lt(s),0):0}function nt(t){return p.products?p.products.reduce((s,e)=>s+(e.stock?.[t]??0),0):0}function we(t){let s=$t();const e=ht(),a=[];for(let n=0;n<t;n++){a.unshift(s);const l=e-n*q;s-=p.moves.filter(d=>d.at>=l&&d.at<l+q&&D(d.itemId)).reduce((d,f)=>d+f.qty,0)}return a}function Se(){const t=bt(Date.now());return $t()-p.moves.filter(s=>s.at>=t&&D(s.itemId)).reduce((s,e)=>s+e.qty,0)}function Ht(){const t=(p.products??[]).reduce((e,a)=>e+Lt(a)*(a.cost??0),0),s=(p.materials??[]).reduce((e,a)=>e+(a.onHand??0)*(a.cost??0),0);return t+s}function Ee(){return p.months?.[p.months.length-2]?.value??Ht()}function mt(t){const s=t==="weekly"?p.weeks:p.months;if(t!=="quarterly")return(s??[]).map(a=>({label:a.label,values:[a.stockIn,a.stockOut,a.value]}));const e=[];return(p.months??[]).forEach((a,n)=>{const l=Math.floor(n/3),d=e[l]??(e[l]={label:`Q${l+1}`,values:[0,0,0]});d.values[0]+=a.stockIn,d.values[1]+=a.stockOut,d.values[2]=a.value}),e}function Mt(t){return!t||!t.lines?0:t._liveGrandTotal??t.lines.reduce((s,e)=>s+e.qty*e.price,0)}function xe(t){const s=bt(Date.now());if(t==="month"){const l=(p.orders??[]).filter(f=>f.createdAt>=s&&f.createdAt<=Date.now()+q&&f.status!=="cancelled");return{rev:l.reduce((f,r)=>f+Mt(r),0),n:l.length,label:"Sales goal"}}const e=bt(s-q),a=(p.orders??[]).filter(l=>l.createdAt>=e&&l.createdAt<s&&l.status!=="cancelled");return{rev:a.reduce((l,d)=>l+Mt(d),0),n:a.length,label:"Last month"}}function Nt(){const t=ht()+q;return(p.orders??[]).filter(s=>s.status!=="cancelled"&&(ot.indexOf(s.status)<3?s.shipBy<t:(s.history?.find(e=>e.to==="shipped")?.at??0)>=ht())).sort((s,e)=>ot.indexOf(s.status)-ot.indexOf(e.status)||s.shipBy-e.shipBy)}function Pt(t){const s=p.settings?.prefs?.expiryWarnDays??90,e=Date.now()+s*q;return(p.batches??[]).filter(a=>a.expiresAt<=e&&a.left>0)}function Rt(){return(p.orders??[]).filter(t=>t.status!=="delivered"&&t.status!=="cancelled")}function Me(t,s){return(p.orders??[]).filter(e=>e.status!=="delivered"&&e.status!=="cancelled"&&e.locId===s).reduce((e,a)=>e+a.lines.filter(n=>n.productId===t).reduce((n,l)=>n+l.qty,0),0)}function Te(){const t=yt(),s=gt().filter(d=>!t.includes(d)),e=kt(),a=Pt(),n=Rt(),l=(p.batches??[]).filter(d=>d.status==="quarantine");return[{key:"out",tone:"rose",ico:"box",title:"Out of stock",text:t.length?`${x(t.length,"product")} out at Coimbatore Main Hub`:"Nothing is out of stock",href:"/dashboard/alerts",n:t.length},{key:"exp",tone:"teal",ico:"calX",title:"Expiring soon",text:a.length?`${x(a.length,"lot")} expire within ${p.settings?.prefs?.expiryWarnDays??90} days`:"No lots near expiry",href:"/products/batches",n:a.length},{key:"low",tone:"ochre",ico:"alert",title:"Low stock alert",text:`${x(s.length+e.length,"item")} running low`,href:"/dashboard/alerts",n:s.length+e.length},{key:"pend",tone:"sky",ico:"hourglass",title:"Pending orders",text:`${x(n.length,"order")} waiting to ship`,href:"/orders/board",n:n.length},{key:"qa",tone:"ocean",ico:"flask",title:"Batches in QA",text:`${x(l.length,"batch","batches")} waiting for release`,href:"/products/batches",n:l.length}]}function Ae(t=3,s=30){const e=Date.now()-s*q,a=new Map;return(p.orders??[]).filter(n=>n.createdAt>=e&&n.status!=="cancelled").forEach(n=>n.lines.forEach(l=>{const d=a.get(l.productId)??{units:0,revenue:0,orders:0};d.units+=l.qty,d.revenue+=l.qty*l.price,d.orders+=1,a.set(l.productId,d)})),Array.from(a.entries()).map(([n,l])=>({product:D(n),...l})).filter(n=>!!n.product).sort((n,l)=>l.revenue-n.revenue).slice(0,t)}function Tt(t){return(p.pos??[]).filter(s=>s.status==="sent"||s.status==="partial").reduce((s,e)=>s+e.lines.filter(a=>a.materialId===t).reduce((a,n)=>a+(n.qty-n.received),0),0)}let V=null,lt=null,L="monthly",H="month";const rt={units:0,value:0,low:0},Le={stock:["box","pine"],ship:["truck","teal"],order:["orders","sky"],return:["return","ocean"],po:["cart","ochre"],batch:["flask","ocean"],transfer:["swap","teal"],count:["clipCheck","sage"],team:["users","slate"],note:["note","slate"]},At={new:"Start picking",picking:"Packed",packed:"Ship"};function Ie(){const t=p.settings?.me?.name?.split(" ")[0]??"there";return`
  <div class="db-top">
    <section class="db-hello" aria-label="Welcome">
      <p class="db-hello__clock"><i aria-hidden="true"></i><span data-k="clock"></span></p>
      <h1 class="head__title db-hello__title" tabindex="-1">Welcome back, ${b(t)}!</h1>
      <p class="db-hello__sub" data-k="hello-sub"></p>
      <div class="db-hello__acts">
        <button type="button" class="btn btn--primary btn--sm magnetic" data-act="order">${$("plus")}New order</button>
        <button type="button" class="btn btn--ghost btn--sm" data-act="batch">${$("flask")}Make a batch</button>
      </div>
    </section>
    <a class="kpi" href="/products/catalog" data-lift data-k="kpi-units"></a>
    <a class="kpi" href="/analytics/stock" data-lift data-k="kpi-value"></a>
    <a class="kpi" href="/dashboard/alerts" data-lift data-k="kpi-low"></a>
  </div>
  <div class="db-mid">
    <section class="card db-inv" aria-labelledby="inv-t">
      <header class="card__head"><h2 class="card__title" id="inv-t">Inventory statistics</h2>
        <div class="card__tools"><div class="legend db-legend" data-k="legend">
          <button type="button" data-s="0" aria-pressed="true"><i class="tone--teal"></i>Stock in</button>
          <button type="button" data-s="1" aria-pressed="true"><i class="tone--pine"></i>Stock out</button>
          <button type="button" data-s="2" aria-pressed="true"><i class="tone--sky"></i>Stock value</button>
        </div>
        <button type="button" class="btn btn--ghost btn--sm db-range" data-k="range" aria-haspopup="menu" aria-expanded="false"><span>Monthly</span>${$("down")}</button>
        ${P("arrow","Expand","data-expand","card__expand ibtn--sm")}</div>
      </header>
      <div data-k="hb"></div>
      <p class="db-inv__foot" data-k="inv-foot"></p>
    </section>
    <section class="card db-sales" aria-labelledby="sales-t">
      <header class="card__head"><h2 class="card__title" id="sales-t">Sales overview</h2><div class="card__tools">${P("moreV","Sales options",'data-k="sales-menu" aria-haspopup="menu" aria-expanded="false"',"ibtn--sm")}</div></header>
      <div data-k="fan"></div>
      <dl class="db-sales__figs">
        <div><dt>Number of sales</dt><dd><b class="num" data-k="n-sales">0</b></dd></div>
        <div><dt>Total sales</dt><dd><b class="num" data-k="t-sales">₹0</b></dd></div>
      </dl>
      <p class="db-sales__goal" data-k="goal-line"></p>
    </section>
  </div>
  <div class="db-low">
    <section class="card" aria-labelledby="act-t">
      <header class="card__head"><h2 class="card__title" id="act-t">Recent activities</h2><div class="card__tools">${P("moreV","Activity options",'data-k="act-menu" aria-haspopup="menu" aria-expanded="false"',"ibtn--sm")}</div></header>
      <div class="rows" data-k="acts"></div>
    </section>
    <section class="card" aria-labelledby="al-t">
      <header class="card__head"><h2 class="card__title" id="al-t">Alerts &amp; notifications</h2><div class="card__tools">${P("moreV","Alert options",'data-k="al-menu" aria-haspopup="menu" aria-expanded="false"',"ibtn--sm")}</div></header>
      <div class="rows" data-k="alerts"></div>
    </section>
    <section class="card" aria-labelledby="top-t">
      <header class="card__head"><div><h2 class="card__title" id="top-t">Top sellers</h2><p class="card__sub">Last 30 days, by revenue</p></div><div class="card__tools">${P("moreV","Top seller options",'data-k="top-menu" aria-haspopup="menu" aria-expanded="false"',"ibtn--sm")}</div></header>
      <div class="rows" data-k="top"></div>
    </section>
  </div>
  <div class="db-tail">
    <section class="card db-ship" aria-labelledby="ship-t">
      <header class="card__head"><div><h2 class="card__title" id="ship-t">Ships today</h2><p class="card__sub" data-k="ship-sub"></p></div>
        <div class="card__tools"><a class="btn btn--ghost btn--sm" href="/orders/board">${$("board")}Open board</a></div></header>
      <div class="db-ship__meter"><span class="meter"><span class="meter__fill" data-k="ship-fill" style="--c:var(--teal)"></span></span><b class="num" data-k="ship-pct">0%</b></div>
      <div class="rows" data-k="ship"></div>
    </section>
    <section class="card db-locs" aria-labelledby="loc-t">
      <header class="card__head"><div><h2 class="card__title" id="loc-t">Stock by location</h2><p class="card__sub">Finished goods on the shelves</p></div>
        <div class="card__tools"><button type="button" class="btn btn--ghost btn--sm" data-act="transfer">${$("swap")}Move stock</button></div></header>
      <div class="db-locs__list" data-k="locs"></div>
    </section>
  </div>`}function it(t){return`<span class="kpi__head"><span class="kpi__label">${b(t.label)}</span><span class="kpi__ico" style="--c:var(--${t.tone})">${$(t.ico)}</span></span>
    <span class="kpi__value"><b class="num" data-kv="${t.key}">${b(t.fmt(t.value))}</b>${t.delta??""}</span>
    <span class="kpi__note">${t.note}</span>
    <span class="kpi__art" aria-hidden="true">${t.art}</span>`}function jt(t){const s=c('[data-k="clock"]',t);s&&(s.textContent=`${new Date().toLocaleDateString("en-US",{weekday:"long",month:"short",day:"numeric"})} · ${Bt(Date.now())}`)}function ft(t){const s=Nt(),e=c('[data-k="hello-sub"]',t);if(e){const a=s.filter(l=>["new","picking","packed"].includes(l.status)).length,n=(p.batches??[]).filter(l=>l.status==="quarantine").length;e.innerHTML=`Here’s what’s moving in the stockroom today — <b>${x(a,"order")}</b> to ship and <b>${x(n,"batch","batches")}</b> waiting on QA.`}}function z(t,s){const e=$t(),a=Se(),n=Ht(),l=Ee(),d=gt(),f=yt(),r=kt(),u=c('[data-k="kpi-units"]',t);u&&(u.innerHTML=it({key:"units",label:"Units on hand",value:e,fmt:M,ico:"boxes",tone:"pine",delta:ct((e-a)/Math.max(1,a)),note:`${p.products?.length??0} SKUs · ${p.locations?.length??0} sites`,art:Et(we(14),120,34)}));const i=c('[data-k="kpi-value"]',t);i&&(i.innerHTML=it({key:"value",label:"Total stock value",value:n,fmt:E,ico:"layers",tone:"ocean",delta:ct((n-l)/Math.max(1,l)),note:"At cost",art:Et((p.weeks??[]).map(m=>m.value),120,34)}));const v=c('[data-k="kpi-low"]',t);v&&(v.innerHTML=it({key:"low",label:"Low stock items",value:d.length+r.length,fmt:M,ico:"alert",tone:"ochre",delta:f.length?`<span class="delta delta--bad">${$("alert")}${f.length} out</span>`:"",note:`${d.length} products · ${r.length} materials`,art:`<span class="kpi__thumbs">${[...f,...d.filter(m=>!f.includes(m))].slice(0,4).map(m=>C(m,"sm")).join("")}</span>`})),["units","value","low"].forEach(m=>{const o=c(`[data-kv="${m}"]`,t);if(!o)return;const h=m==="units"?e:m==="value"?n:d.length+r.length,g=m==="value"?E:M;s?J(o,h,g,{from:0,duration:1.5,delay:.25}):(J(o,h,g,{from:rt[m],duration:.9}),rt[m]!==h&&pe(o)),rt[m]=h}),s&&(k(".kpi__art .spark path",t).forEach((m,o)=>{const h=m.getTotalLength();w.fromTo(m,{strokeDasharray:h,strokeDashoffset:h},{strokeDashoffset:0,duration:_(1.3),delay:_(.4+o*.12),ease:"power2.inOut",clearProps:"strokeDasharray,strokeDashoffset"})}),ue(c(".kpi__thumbs",t),{from:.4,delay:.6,stagger:.08}))}function Vt(t){const s=mt(L),e=s[s.length-1],a=s[s.length-2],n=c('[data-k="inv-foot"]',t);if(!n||!e)return;const l=(e.values[0]??0)-(e.values[1]??0),d=L==="weekly"?"This week":L==="monthly"?"This month":"This quarter",f=L==="weekly"?"week":L==="monthly"?"month":"quarter";n.innerHTML=`${d} so far: <b>${E(e.values[0]??0)}</b> in, <b>${E(e.values[1]??0)}</b> out — net <b class="${l>=0?"is-up":"is-down"}">${l>=0?"+":"−"}${E(Math.abs(l))}</b>${a?` · value ${ct(((e.values[2]??0)-(a.values[2]??0))/Math.max(1,a.values[2]??1))} on the last ${f}`:""}`}function G(t,s){const e=xe(H),a=p.settings?.goal??0,n=a>0?e.rev/a:0,l=c('[data-k="fan"]',t);l&&(lt?s||lt.update(n,e.label):lt=be(l,n));const d=c('[data-k="n-sales"]',t),f=c('[data-k="t-sales"]',t);d&&(d.textContent=M(e.n)),f&&(f.textContent=E(e.rev));const r=c('[data-k="goal-line"]',t);if(r){const u=new Date(new Date().getFullYear(),new Date().getMonth()+1,0).getDate()-new Date().getDate();r.innerHTML=a?H==="month"?e.rev>=a?`${$("sparkle")}Goal of <b>${E(a)}</b> reached — ${E(e.rev-a)} over.`:`${$("trend")}<b>${E(a-e.rev)}</b> to the <b>${E(a)}</b> goal, ${x(u,"day")} left.`:`${$("calendar")}Last month closed at <b>${E(e.rev)}</b>.`:"Set a sales goal to track progress."}}function Kt(t,s){const e=c('[data-k="acts"]',t);if(!e)return;const a=(p.activity??[]).slice(0,4).map(n=>{const[l,d]=Le[n.kind]??["clock","slate"];return`<a class="row" href="${n.href??"/dashboard/activity"}" data-key="${n.id}">${B(l,d)}<span class="row__txt"><b>${b(n.title)}</b><small>${b(n.text)}</small></span><span class="row__end">${Z(n.at)}</span></a>`}).join("")||W("Nothing yet today","Stock moves, orders and batches show up here.","clock");s?e.innerHTML=a:st(e,()=>{e.innerHTML=a})}function K(t){const s=c('[data-k="alerts"]',t);s&&(s.innerHTML=Te().slice(0,4).map(e=>`<a class="row row--tint db-alert${e.n?"":" is-clear"}" href="${e.href}" style="--c:var(--${e.tone})" data-key="${e.key}">${B(e.ico,e.tone)}<span class="row__txt"><b>${b(e.title)}</b><small>${b(e.text)}</small></span>${$("chevR","row__go")}</a>`).join(""))}function Ft(t){const s=c('[data-k="top"]',t);if(!s)return;const e=Ae(3);s.innerHTML=e.map(a=>`<a class="row db-top__row" href="/products/item/${a.product.id}" data-key="${a.product.id}">${C(a.product,"lg")}<span class="row__txt"><b>${b(a.product.name)}</b><small>${b(a.product.size)} · <span class="mono">${b(a.product.sku)}</span></small></span><span class="row__end"><b>${E(a.revenue)}</b>${x(a.orders,"order")}</span></a>`).join("")||W("No sales yet","Top sellers appear after the first orders.","chart")}function Qt(t,s){const e=Nt(),a=e.filter(i=>["shipped","delivered"].includes(i.status)).length,n=e.length?a/e.length:1,l=c('[data-k="ship-sub"]',t);l&&(l.textContent=`${a} of ${x(e.length,"order")} out the door`);const d=c('[data-k="ship-fill"]',t);d&&w.to(d,{scaleX:Math.max(.02,n),duration:_(s?1.2:.7),delay:_(s?.5:0),ease:"power3.inOut"});const f=c('[data-k="ship-pct"]',t);f&&J(f,n,i=>`${Math.round(i*100)}%`,{duration:.9,delay:s?.5:0});const r=c('[data-k="ship"]',t);if(!r)return;const u=e.slice(0,5).map(i=>{const v=ut(i.customerId),m=(i.lines??[]).reduce((h,g)=>h+g.qty,0),o=(i.lines??[]).reduce((h,g)=>h+g.qty*g.price,0);return`<div class="row db-ship__row" data-key="${i.id}">
          ${Y(i.customerId,"md")}<a class="row__txt" href="/orders/all/${i.id}"><b>${b(v?.name??"")}</b><small><span class="mono">${i.number}</span> · ${x(m,"unit")} · ${me(o)}</small></a>
          <span class="db-ship__st">${Ot(i.status)}</span>
          ${At[i.status]?`<button type="button" class="btn btn--soft btn--xs" data-adv="${i.id}">${b(At[i.status])}${$("chevR")}</button>`:`<span class="db-ship__done">${$("check")}</span>`}
        </div>`}).join("")||W("Nothing due today","Every order due today is out the door.","truck");s?r.innerHTML=u:st(r,()=>{r.innerHTML=u})}function Ut(t,s){const e=c('[data-k="locs"]',t);e&&(e.innerHTML=(p.locations??[]).map(a=>{const n=nt(a.id),l=Math.min(1,n/(a.capacity||1)),d=a.kind==="dc"?"pine":a.kind==="lab"?"ocean":"ochre",f=a.kind==="dc"?"warehouse":a.kind==="lab"?"flask":"store";return`<a class="db-loc" href="/warehouses/locations/${a.id}" data-lift>
        ${B(f,d)}
        <span class="db-loc__txt"><b>${b(a.name)}</b><small>${b(a.city)}</small></span>
        <span class="db-loc__fig"><b class="num" data-lu="${a.id}">${M(n)}</b><small>${a.capacity?"of "+M(a.capacity):"units"}</small></span>
        <span class="meter db-loc__meter" ${a.capacity?"":"hidden"}><span class="meter__fill" data-lf="${a.id}" style="--c:var(--${d});transform:scaleX(${s?0:l})"></span></span>
      </a>`}).join(""),s&&(p.locations??[]).forEach((a,n)=>{const l=c(`[data-lf="${a.id}"]`,t),d=c(`[data-lu="${a.id}"]`,t);l&&w.to(l,{scaleX:Math.max(.02,Math.min(1,nt(a.id)/(a.capacity||1))),duration:_(1.1),delay:_(.5+n*.1),ease:"power3.inOut"}),d&&J(d,nt(a.id),M,{from:0,duration:1.2,delay:.5+n*.1})}),Dt(e))}function Oe(t){t.innerHTML=Ie();const s=c('[data-k="hb"]',t);s&&(V=he(s,{groups:mt(L),series:[{name:"Stock in",tone:"teal"},{name:"Stock out",tone:"pine"},{name:"Stock value",tone:"sky"}],format:E,axis:fe,label:"Inventory statistics by month: stock in, stock out and stock value at cost",pick:matchMedia("(max-width: 760px)").matches?-1:(p.months?.length??1)-1})),$e(t),ce(t),Dt(t);const e=c('[data-k="legend"]',t);e?.addEventListener("click",r=>{const u=r.target.closest("button[data-s]");if(!u||!V)return;N(u);const i=V.toggle(Number(u.dataset.s));if(i===!1&&u.getAttribute("aria-pressed")==="true"&&k('button[aria-pressed="true"]',e).length===1){X("Keep at least one series on",{ico:"info"});return}u.setAttribute("aria-pressed",String(i))}),c('[data-k="range"]',t)?.addEventListener("click",r=>{const u=r.currentTarget;R(u,["weekly","monthly","quarterly"].map(i=>({label:i[0].toUpperCase()+i.slice(1),checked:i===L,onSelect:()=>{if(i===L)return;L=i;const v=c("span",u);v&&(v.textContent=i[0].toUpperCase()+i.slice(1));const m=mt(i);V?.update(m,matchMedia("(max-width: 760px)").matches?-1:m.length-1),Vt(t)}})),{align:"end"})}),c('[data-k="sales-menu"]',t)?.addEventListener("click",r=>{const u=r.currentTarget;R(u,[{label:"This month",checked:H==="month",onSelect:()=>{H="month",G(t,!1)}},{label:"Last month",checked:H==="last",onSelect:()=>{H="last",G(t,!1)}},"-",{label:"Edit monthly goal",icon:"edit",onSelect:()=>Ct({title:"Monthly sales goal",sub:"Every channel together, before tax.",from:u,submit:"Save goal",fields:[{name:"goal",label:"Goal (INR)",type:"number",value:p.settings?.goal??0,min:1e3,step:500,wide:!0}],onSubmit:i=>{const v=Number(i.goal);if(!(v>=1e3))return"Set a goal of at least ₹1,000.";Zt(v),X(`Goal set to ${E(v)}`,{ico:"trend"})}})},{label:"Sales analytics",icon:"chart",onSelect:()=>{window.navigateTo("/analytics/sales")}}])}),c('[data-k="act-menu"]',t)?.addEventListener("click",r=>R(r.currentTarget,[{label:"All activity",icon:"list",onSelect:()=>{window.navigateTo("/dashboard/activity")}},{label:"Stock ledger",icon:"layers",onSelect:()=>{window.navigateTo("/dashboard/activity")}}])),c('[data-k="al-menu"]',t)?.addEventListener("click",r=>R(r.currentTarget,[{label:"Every alert",icon:"bell",onSelect:()=>{window.navigateTo("/dashboard/alerts")}},{label:"Alert settings",icon:"gear",onSelect:()=>{window.navigateTo("/settings/notifications")}}])),c('[data-k="top-menu"]',t)?.addEventListener("click",r=>R(r.currentTarget,[{label:"Full catalog",icon:"box",onSelect:()=>{window.navigateTo("/products/catalog")}},{label:"Sales by product",icon:"chart",onSelect:()=>{window.navigateTo("/analytics/sales")}}])),t.addEventListener("click",r=>{const u=r.target.closest("[data-act]");if(u){N(u);const v=u.dataset.act;v==="order"?Yt({},u,m=>{window.navigateTo(`/orders/all/${m.id}`)}):v==="batch"?It(void 0,u):v==="transfer"&&dt({});return}const i=r.target.closest("[data-adv]");if(i){N(i);const v=Jt(i.dataset.adv);v&&X(v,{ico:"alert"})}})}function Ce(t){w.timeline().add(_t(c(".db-hello__title",t)),0).add(I(k(".db-hello__clock, .db-hello__sub, .db-hello__acts > *",t),{y:10,stagger:.06}),.1).add(F(k(".kpi",t),{stagger:.08}),.05).add(F(k(".db-mid > .card",t),{stagger:.1}),.2).add(F(k(".db-low > .card, .db-tail > .card",t),{stagger:.07}),.35).add(I(k(".db-low .row",t),{y:12,stagger:.04}),.6).add(I(k(".db-tail .row, .db-loc",t),{y:12,stagger:.05}),.75).add(I(k(".db-legend > *, .db-range",t),{y:-6,stagger:.05}),.45),jt(t),ft(t),z(t,!0),V?.play(.45),Vt(t),G(t,!0),Kt(t,!0),K(t),Ft(t),Qt(t,!0),Ut(t,!0)}let wt="all",Gt="",Q=24;const Wt=[["all","Everything",[]],["stock","Stock",["stock","count"]],["ship","Orders & shipping",["order","ship","return"]],["batch","Batches",["batch"]],["po","Purchasing",["po"]],["transfer","Transfers",["transfer"]],["team","Team",["team","note"]]],De={stock:["box","pine"],ship:["truck","teal"],order:["orders","sky"],return:["return","ocean"],po:["cart","ochre"],batch:["flask","ocean"],transfer:["swap","teal"],count:["clipCheck","sage"],team:["users","slate"],note:["note","slate"]};function Be(){return`
    <header class="head">
      <div class="head__lead">
        <div class="head__text">
          <p class="head__eyebrow">Everything that happened in the stockroom</p>
          <h1 class="head__title" tabindex="-1">Activity</h1>
        </div>
      </div>
      <div class="head__actions">
        <a class="btn btn--ghost" href="/dashboard/overview">${$("back")}Overview</a>
      </div>
    </header>
    <div class="db-actgrid">
      <section class="card" aria-label="Activity log">
        <div class="toolbar">
          <div class="chips" data-k="a-kinds">
            ${Wt.map(([t,s])=>`<button type="button" class="chip" data-kind="${t}" aria-pressed="${t===wt}">${b(s)}</button>`).join("")}
          </div>
          <span class="toolbar__spacer"></span>
          <label class="search">
            ${$("search")}
            <input type="search" placeholder="Search activity…" aria-label="Search activity" data-k="a-q" />
          </label>
        </div>
        <div class="tl" data-k="a-list"></div>
        <div class="db-more">
          <button type="button" class="btn btn--ghost btn--sm" data-k="a-more">Show more</button>
        </div>
      </section>
      <aside class="db-actside">
        <section class="card" aria-labelledby="mv-t">
          <header class="card__head">
            <div>
              <h2 class="card__title" id="mv-t">Last 7 days</h2>
              <p class="card__sub">Finished goods, in units</p>
            </div>
          </header>
          <div class="db-flow" data-k="flow"></div>
        </section>
        <section class="card" aria-labelledby="led-t">
          <header class="card__head">
            <div>
              <h2 class="card__title" id="led-t">Stock ledger</h2>
              <p class="card__sub">The latest movements</p>
            </div>
          </header>
          <div class="rows db-ledger" data-k="ledger"></div>
        </section>
      </aside>
    </div>
  `}function qe(t){t.innerHTML=Be();const s=c('[data-k="a-kinds"]',t);s?.addEventListener("click",n=>{const l=n.target.closest("[data-kind]");l&&(N(l),wt=l.dataset.kind??"all",Q=24,k("[data-kind]",s).forEach(d=>d.setAttribute("aria-pressed",String(d===l))),U(t,!0))}),c('[data-k="a-q"]',t)?.addEventListener("input",n=>{Gt=n.target.value,Q=24,U(t,!0)}),c('[data-k="a-more"]',t)?.addEventListener("click",()=>{Q+=24,U(t,!0)})}function U(t,s=!1){const e=Wt.find(([i])=>i===wt)?.[2]??[],a=Gt.trim().toLowerCase(),n=(p.activity??[]).filter(i=>{const v=!e.length||e.includes(i.kind),m=pt(i.who)?.name??"",o=!a||`${i.title} ${i.text} ${m}`.toLowerCase().includes(a);return v&&o}),l=n.slice(0,Q);let d="";const f=l.length?l.map(i=>{const v=qt(i.at),m=v===d?"":`<h3 class="tl__day" data-key="d-${v}">${b(v)}</h3>`;d=v;const[o,h]=De[i.kind]??["clock","slate"],g=pt(i.who)?.name??(i.who==="web"?"Online store":"");return`${m}<a class="tl__item" href="${i.href??"/dashboard/activity"}" data-key="${i.id}">
            ${B(o,h,"sm")}
            <span class="tl__txt">
              <b>${b(i.title)}</b>
              <span>${b(i.text)}</span>
              <small>${Y(i.who,"xs")}${b(g)} · ${Bt(i.at)}</small>
            </span>
          </a>`}).join(""):W("No activity matches","Try another filter or clear the search.","search"),r=c('[data-k="a-list"]',t);if(!r)return;s?st(r,()=>{r.innerHTML=f}):r.innerHTML=f;const u=c('[data-k="a-more"]',t);u&&(u.hidden=n.length<=Q)}function Xt(t){const s=c('[data-k="ledger"]',t);s&&(s.innerHTML=(p.moves??[]).slice(0,9).map(r=>{const u=D(r.itemId),i=u?j(u):p.materials?.find(o=>o.id===r.itemId)?.name??r.itemId,v=te(r.locId),m=ve[r.kind]??r.kind;return`<div class="row db-ledger__row">
          ${u?C(u,"sm"):B("drop","ocean","sm")}
          <span class="row__txt">
            <b>${b(i)}</b>
            <small>${b(m)} · <span class="mono">${b(r.ref)}</span> · ${b(v?.name??"")}</small>
          </span>
          <span class="row__end">
            <b class="${r.qty>=0?"is-up":"is-down"}">${r.qty>=0?"+":"−"}${M(Math.abs(r.qty))}</b>
            ${Z(r.at)}
          </span>
        </div>`}).join(""));const e=Date.now()-7*864e5,a=(p.moves??[]).filter(r=>r.at>=e&&D(r.itemId)),n=(r,u)=>a.filter(i=>r(i.kind)&&Math.sign(i.qty)===u).reduce((i,v)=>i+Math.abs(v.qty),0),l=[["Released from QA",n(r=>r==="production",1),"ocean"],["Shipped to customers",n(r=>r==="sale",-1),"pine"],["Moved between sites",n(r=>r==="transfer",1),"teal"],["Returned to shelf",n(r=>r==="return",1),"sky"],["Adjusted or counted",n(r=>r==="adjust"||r==="count",-1)+n(r=>r==="adjust"||r==="count",1),"ochre"]],d=Math.max(1,...l.map(r=>r[1])),f=c('[data-k="flow"]',t);f&&(f.innerHTML=l.map(([r,u,i])=>`<div class="db-flow__row">
            <span>${b(r)}</span>
            <b class="num">${M(u)}</b>
            <span class="meter">
              <span class="meter__fill" data-to="${Math.max(.02,u/d)}" style="--c:var(--${i});transform:scaleX(${Math.max(.02,u/d)})"></span>
            </span>
          </div>`).join(""))}function He(t){w.timeline().add(_t(c(".head__title",t)),0).add(I(k(".head__eyebrow, .head__actions > *",t),{y:8}),.05).add(F(k(".card",t),{stagger:.08}),.1).add(I(k(".tl__item, .tl__day",t).slice(0,16),{y:12,stagger:.035}),.3).add(I(k(".db-ledger__row",t),{y:0,stagger:.04}),.4),w.fromTo(k(".db-flow .meter__fill",t),{scaleX:0},{scaleX:(s,e)=>Number(e.dataset.to??1),duration:_(1),stagger:_(.08),delay:_(.4),ease:"power3.inOut"})}let at="all";function Ne(){return`
    <header class="head">
      <div class="head__lead">
        <div class="head__text">
          <p class="head__eyebrow">What wants a decision today</p>
          <h1 class="head__title" tabindex="-1">Alerts</h1>
        </div>
      </div>
      <div class="head__actions">
        ${de("Show",[["all","All"],["stock","Stock"],["expiry","Expiry & QA"],["orders","Orders"]],at)}
      </div>
    </header>
    <div class="db-alerts" data-k="al-groups"></div>
  `}function Pe(t){t.innerHTML=Ne();const s=c(".seg",t);s&&ee(s,e=>{at=e,O(t,!0)}),t.addEventListener("click",e=>{const a=e.target.closest("[data-do]");if(!a)return;N(a);const[n,l]=(a.dataset.do??"").split(":");if(n==="batch")It(l,a);else if(n==="move")dt({from:"dc",to:"shop",productId:l});else if(n==="movein")dt({from:"shop",to:"dc",productId:l});else if(n==="po")ae({materialId:l},a);else if(n==="reorder"){const d=se();X(d.length?`Drafted ${x(d.length,"purchase order")}`:"Everything low is already on order",{ico:"truck"})}else n==="release"?oe(l):n==="hold"&&Ct({title:"Put lot on hold",sub:"Its units come off sale until it is released.",from:a,submit:"Hold lot",fields:[{name:"note",label:"Reason",wide:!0,required:!0,placeholder:"Selling at the studio as a sample",value:"Near expiry — moving to sample stock"}],onSubmit:d=>{ne(l,d.note)}})})}function O(t,s=!1){const e=yt(),a=gt().filter(o=>!e.includes(o)),n=kt(),l=Pt(),d=(p.batches??[]).filter(o=>o.status==="quarantine"),f=Rt(),r=f.filter(o=>o.shipBy<Date.now()),u=(o,h,g,T="btn--ghost")=>`<button type="button" class="btn ${T} btn--xs" data-do="${o}">${$(g)}${b(h)}</button>`,i=[{key:"out",tab:"stock",title:"Out of stock",tone:"rose",ico:"box",items:e.map(o=>{const h=(p.batches??[]).filter(T=>T.productId===o.id&&T.status==="quarantine").reduce((T,zt)=>T+zt.qty,0),g=Me(o.id,"dc");return`<div class="row al-item" data-key="o-${o.id}">
          ${C(o,"md")}
          <span class="row__txt">
            <b>${b(j(o))}</b>
            <small>${o.stock?.dc??0} at the DC${g?` · ${g} promised to orders`:""} · ${o.stock?.shop??0} at the shop · ${h||"none"} in QA</small>
          </span>
          <span class="al-acts">
            ${u(`batch:${o.id}`,"Make a batch","flask","btn--primary")}
            ${(o.stock?.shop??0)>0?u(`movein:${o.id}`,"Pull from shop","swap"):""}
          </span>
        </div>`})},{key:"low",tab:"stock",title:"Running low",tone:"ochre",ico:"alert",items:a.map(o=>{const h=le(o,"dc");return`<div class="row al-item" data-key="l-${o.id}">
          ${C(o,"md")}
          <span class="row__txt">
            <b>${b(j(o))}</b>
            <small>${h} free · reorder at ${o.reorderAt} · makes ${o.reorderQty} a run</small>
          </span>
          <span class="al-acts">
            ${u(`batch:${o.id}`,"Make a batch","flask","btn--soft")}
          </span>
        </div>`})},{key:"mat",tab:"stock",title:"Materials to reorder",tone:"ochre",ico:"drop",items:n.map(o=>{const h=Tt(o.id);return`<div class="row al-item" data-key="m-${o.id}">
          ${B("drop","ochre")}
          <span class="row__txt">
            <b>${b(o.name)}</b>
            <small>${o.onHand} ${o.unit} on hand · reorder at ${o.reorderAt}${h?` · <b>${M(h)} on order</b>`:""}</small>
          </span>
          <span class="al-acts">
            ${h?re("On order","sky"):u(`po:${o.id}`,"Order","cart","btn--soft")}
          </span>
        </div>`})},{key:"exp",tab:"expiry",title:"Expiring soon",tone:"teal",ico:"calX",items:l.map(o=>{const h=D(o.productId),g=ye(o),T=h?j(h):o.productName||"Agro Machinery";return`<div class="row al-item" data-key="e-${o.id}">
          ${C(h,"md")}
          <span class="row__txt">
            <b>${b(T)} <span class="mono al-lot">${b(o.lot)}</span></b>
            <small>${o.left} left · expires ${ge(o.expiresAt,!0)} (${g<=0?"expired":`in ${x(g,"day")}`})</small>
          </span>
          <span class="al-acts">
            ${u(`move:${h?.id||""}`,"Sell at the shop","store","btn--soft")}
            ${u(`hold:${o.id}`,"Hold","pause")}
          </span>
        </div>`})},{key:"qa",tab:"expiry",title:"Waiting on QA",tone:"ocean",ico:"flask",items:d.map(o=>{const h=D(o.productId),g=pt(o.chemistId),T=h?j(h):o.productName||"Agro Machinery";return`<div class="row al-item" data-key="q-${o.id}">
          ${C(h,"md")}
          <span class="row__txt">
            <b>${b(T)} <span class="mono al-lot">${b(o.lot)}</span></b>
            <small>${o.qty} units · made ${Z(o.madeAt)} by ${b(g?.name??"QC Inspector")}${o.note?` · ${b(o.note)}`:""}</small>
          </span>
          <span class="al-acts">
            ${u(`release:${o.id}`,"Release","shield","btn--primary")}
          </span>
        </div>`})},{key:"late",tab:"orders",title:"Late to ship",tone:"rose",ico:"clock",items:r.map(o=>{const h=ut(o.customerId);return`<a class="row al-item" href="/orders/all/${o.id}" data-key="t-${o.id}">
          ${Y(o.customerId,"md")}
          <span class="row__txt">
            <b>${b(h?.name??"")}</b>
            <small><span class="mono">${o.number}</span> · due ${Z(o.shipBy)} · ${ke[o.status]?.name??o.status}</small>
          </span>
          ${$("chevR","row__go")}
        </a>`})},{key:"pend",tab:"orders",title:"Waiting to ship",tone:"sky",ico:"hourglass",items:f.filter(o=>!r.includes(o)).slice(0,8).map(o=>{const h=ut(o.customerId);return`<a class="row al-item" href="/orders/all/${o.id}" data-key="p-${o.id}">
            ${Y(o.customerId,"md")}
            <span class="row__txt">
              <b>${b(h?.name??"")}</b>
              <small><span class="mono">${o.number}</span> · ship by ${qt(o.shipBy).toLowerCase()} · ${M(ie(o))}</small>
            </span>
            ${Ot(o.status)}
          </a>`})}].filter(o=>(at==="all"||o.tab===at)&&o.items.length),v=i.length?i.map(o=>`<section class="card al-group" data-key="g-${o.key}" style="--c:var(--${o.tone})" aria-labelledby="alg-${o.key}">
            <header class="card__head">
              <h2 class="card__title" id="alg-${o.key}">${B(o.ico,o.tone,"sm")}${b(o.title)} <span class="al-n">${o.items.length}</span></h2>
              ${o.key==="mat"&&n.some(h=>!Tt(h.id))?`<div class="card__tools">${u("reorder","Draft every reorder","truck","btn--primary")}</div>`:""}
            </header>
            <div class="rows">${o.items.join("")}</div>
          </section>`).join(""):`<section class="card">${W("All clear","Nothing here wants a decision right now. New alerts appear as stock moves.","shield")}</section>`,m=c('[data-k="al-groups"]',t);m&&(s?st(m,()=>{m.innerHTML=v}):m.innerHTML=v)}function Re(t){w.timeline().add(_t(c(".head__title",t)),0).add(I(k(".head__eyebrow, .head__actions > *",t),{y:8}),.05).add(F(k(".al-group, .db-alerts > .card",t),{stagger:.08}),.12).add(I(k(".al-item",t).slice(0,14),{y:10,stagger:.035}),.3)}let y=null,St="overview";const vt=new Set,S=t=>!!y&&!y.hidden&&St===t;function je(t,s){St=t,y&&k("[data-sub]",y).forEach(a=>{a.hidden=a.dataset.sub!==t});const e=y?c(`[data-sub="${t}"]`,y):null;e&&(vt.has(t)||(vt.add(t),t==="overview"?Oe(e):t==="activity"?qe(e):Pe(e)),t==="overview"?Ce(e):t==="activity"?(U(e,!1),Xt(e),He(e)):(O(e,!1),Re(e)))}const Je={title:(t=[])=>({activity:"Activity",alerts:"Alerts"})[t[0]??""]??"Dashboard",mount(t){y=t,y.innerHTML=`
      <div data-sub="overview" hidden></div>
      <div data-sub="activity" hidden></div>
      <div data-sub="alerts" hidden></div>
    `,A("orders",()=>{const e=c('[data-sub="overview"]',y),a=c('[data-sub="alerts"]',y);S("overview")&&e?(z(e,!1),G(e,!1),Qt(e,!1),Ft(e),K(e),ft(e)):S("alerts")&&a&&O(a,!0)}),A("products",()=>{const e=c('[data-sub="overview"]',y),a=c('[data-sub="alerts"]',y);S("overview")&&e?(z(e,!1),K(e),Ut(e,!1)):S("alerts")&&a&&O(a,!0)}),A("materials",()=>{const e=c('[data-sub="overview"]',y),a=c('[data-sub="alerts"]',y);S("overview")&&e?(z(e,!1),K(e)):S("alerts")&&a&&O(a,!0)}),A("batches",()=>{const e=c('[data-sub="overview"]',y),a=c('[data-sub="alerts"]',y);S("overview")&&e?(K(e),ft(e)):S("alerts")&&a&&O(a,!0)}),A("pos",()=>{const e=c('[data-sub="alerts"]',y);S("alerts")&&e&&O(e,!0)}),A("activity",()=>{const e=c('[data-sub="overview"]',y),a=c('[data-sub="activity"]',y);S("overview")&&e?Kt(e,!1):S("activity")&&a&&U(a,!0)}),A("moves",()=>{const e=c('[data-sub="activity"]',y);S("activity")&&e&&Xt(e)}),A("history",()=>{}),A("settings",()=>{const e=c('[data-sub="overview"]',y);S("overview")&&e&&G(e,!1)});let s=0;w.ticker.add(()=>{const e=Date.now();if(e-s>1e4&&S("overview")){s=e;const a=c('[data-sub="overview"]',y);a&&jt(a)}})},enter({params:t,same:s}){const e=["overview","activity","alerts"].includes(t[0]??"")?t[0]:"overview";s&&e===St&&vt.has(e)||je(e)},leave(){}};export{Je as page};
