import{d as c,q as _,a as y,e as k}from"./dom-AugTbWhw.js";import{r as D,b as se,u as ne,ak as de,Y as B,E as O,b4 as m,b5 as he,s as X,b6 as pe,S as ue,B as fe,b7 as me}from"./main-C0ONM3Hp.js";import{b as be,c as V,d as oe,m as v,e as j,f as re,i as ke,p as H}from"./motion-DrcPIXHc.js";import{r as f,a as ge}from"./icons-Bw7BhHXA.js";import{p as L,f as ye,a as ve}from"./formatters-DXe0xKFi.js";import{g,F as W}from"./Flip-94-q9E2E.js";const A={batches:{id:"batches",name:"Batches & QA",icon:"flask",tone:"ocean",text:"Making lots, release, holds, expiry"},stock:{id:"stock",name:"Stock & counts",icon:"boxes",tone:"pine",text:"Transfers, counts, reorder points"},orders:{id:"orders",name:"Orders & returns",icon:"orders",tone:"sky",text:"Wholesale, online, the board, returns"},buying:{id:"buying",name:"Purchasing",icon:"cart",tone:"ochre",text:"Suppliers, POs, receiving"},team:{id:"team",name:"Team & data",icon:"users",tone:"teal",text:"Roles, exports, settings"},keys:{id:"keys",name:"Shortcuts",icon:"command",tone:"slate",text:"Get around without the mouse"}},P=[{id:"batch-to-shelf",cat:"batches",q:"How does a batch get from assembly onto the shelf?",a:"Make a batch from Products › Batches or from a product’s page. Vels checks the bill of materials, allocates raw components out of the Assembly Bay stock and books the lot In QA. Its units don’t count as available until someone allowed to release batches opens the lot and presses Release — then they land at Coimbatore Main Hub and show up in the ledger.",link:["/products/batches","Open batches"]},{id:"hold-lot",cat:"batches",q:"What happens when I put a lot on hold?",a:"Its remaining units come off sale straight away, so they can’t be reserved for an order, and the lot keeps the reason you gave. Release it again once the problem is fixed — for example when replacement seals arrive for a hydraulic pump lot on hold."},{id:"expiry",cat:"batches",q:"When does Vels warn me that a lot is about to expire?",a:"A lot’s expiry date is its make date plus the product’s shelf life. Once a released lot with stock left is inside the warning window — 90 days unless you change it — it raises an “Expiring soon” alert. Set the window to 30, 60, 90 or 120 days in Settings › Company › Stock preferences; the alerts, the dashboard and Stock health all follow at once.",link:["/settings/company","Change the window"]},{id:"transfer",cat:"stock",q:"How do I move stock between the DC, the lab and the shop?",a:"Use New › Transfer, or Move stock on the dashboard. Choose where it comes from, where it goes and the lines. A transfer goes Planned → In transit → Received: the units leave the source when it ships and arrive at the destination when someone receives it, and both moves are written to the stock ledger.",link:["/warehouses/transfers","Open transfers"]},{id:"counts",cat:"stock",q:"How do cycle counts work?",a:"Schedule a count for one zone from Warehouses › Counts. When it starts, Vels snapshots what it expects on each shelf; the counter enters what is really there, line by line, then finishes the count. Any difference is booked as a count variance in the ledger, and the Stock accuracy dial in Analytics updates. To split aisles between two people, schedule one count per zone.",link:["/warehouses/counts","Open counts"]},{id:"reorder-point",cat:"stock",q:"What is a reorder point, and why is a product marked low?",a:"Every product has a reorder point and a run size. It is marked low when the stock you can sell at Riverside DC — what’s on hand minus what open orders have reserved — is at or under that point. Analytics › Stock health shows days of cover too: how long that stock lasts at the last 30 days’ rate.",link:["/analytics/stock","See days of cover"]},{id:"adjust",cat:"stock",q:"Can I correct stock without running a count?",a:"Yes. On a product, choose Adjust stock, select the location, add or remove units and give a reason such as “broken in aisle” or “sent as samples”. The change is logged in the ledger with your name, and the toast offers an undo for a few seconds."},{id:"wholesale",cat:"orders",q:"How are wholesale orders different from online orders?",a:"Wholesale orders are for stockists, priced at wholesale and packed in cases of six. They ship within three days and can be on Net 30 terms, so they stay unpaid until you mark them paid. Online orders are priced at retail and ship the next working day. Both move New → Packing → Packed → Shipped → Delivered on the board.",link:["/orders/board","Open the board"]},{id:"returns",cat:"orders",q:"How do I handle a return?",a:"Open it from Orders › Returns. Mark it Received when the parcel arrives, then either Restock it — the units go back on the shelf at Coimbatore Main Hub — or Refund it. Damaged or defective parts should be refunded or replaced, never restocked. You can also Reject a request.",link:["/orders/returns","Open returns"]},{id:"goal",cat:"orders",q:"How do I change the monthly sales goal?",a:"On the dashboard, open the ⋯ menu on Sales overview and choose Edit monthly goal, or press Edit goal under the chart in Analytics › Reports. The goal covers every channel together, before tax.",link:["/analytics/overview","Open reports"]},{id:"reorder-materials",cat:"buying",q:"How do I reorder materials that are running low?",a:"Dashboard › Alerts has Draft every reorder: it writes one draft purchase order per supplier for every low material, at its reorder quantity. Check the drafts and Send them. When the delivery arrives, Receive all of it or just the part that came, and the lab’s stock goes up.",link:["/purchasing/orders","Purchase orders"]},{id:"roles",cat:"team",q:"What can each role do?",a:"Viewers can see stock, orders and reports. Staff can also process, pack, ship, adjust stock and run counts. Managers can also release batches and send purchase orders. Admins can also change prices and costs and invite people. Only the owner sees billing. Change someone’s role in Settings › Team & roles.",link:["/settings/team","Team & roles"]},{id:"export",cat:"team",q:"How do I export my data as CSV?",a:"Settings › Company › Your data exports stock by location, every sales order and the full stock ledger. Analytics › Reports exports whatever report is on screen, row by row, and each invoice in Billing downloads on its own.",link:["/settings/company","Your data"]},{id:"heatmap",cat:"orders",q:"When do most orders come in?",a:"Analytics › Sales has a heatmap of orders by day of the week and hour. Hover a square to see how many orders landed then and what they were worth; the busiest hour is named above it. Plan fulfillment shifts around it.",link:["/analytics/sales","Open the heatmap"]},{id:"keys",cat:"keys",q:"What keyboard shortcuts are there?",a:"Most of Vels works from the keyboard. Press ? anywhere to see this list.",keys:[[["⌘","K"],"Search everything"],[["g","d"],"Go to the dashboard (g then p, o, u, w, a, c, s or h for the others)"],[["n"],"New sales order"],[["c"],"The create menu"],[["["],"Collapse or expand the sidebar"],[["?"],"Every shortcut"]]}],we=["Batches & QA","Stock & counts","Orders & returns","Purchasing","Printing & labels","Billing","Something else"],G={open:["sky","Open"],answered:["sage","Answered"],closed:["faint","Closed"]};let u=null,w="all",S="";const Q=new Set;let F="";function $e(){const e=F;return F="",e}function Se(){return`<section class="hp-hero" aria-labelledby="hp-hero-t">
    <div class="hp-hero__txt">
      <p class="head__eyebrow">Help center</p>
      <h1 class="head__title" id="hp-hero-t" tabindex="-1">How can we help?</h1>
      <p class="hp-hero__sub">Answers about batches, stock, orders and the team — written by the people who run Vels.</p>
    </div>
    <label class="hp-search">
      ${f("search")}
      <input type="search" placeholder="Search the help center…" aria-label="Search the help center" aria-controls="hp-faq" data-k="hp-q" autocomplete="off" />
      <kbd data-k="hp-n"></kbd>
    </label>
    <div class="hp-popular">
      <span>Popular:</span>
      ${["expiry","transfer","count","return","shortcuts"].map(e=>`<button type="button" class="chip" data-pop="${e}">${k(e)}</button>`).join("")}
    </div>
  </section>
  <div class="hp-cats" role="group" aria-label="Topic" data-k="hp-cats">
    ${Object.keys(A).map(e=>{const t=A[e],a=P.filter(s=>s.cat===e).length;return`<button type="button" class="hp-cat" data-cat="${e}" aria-pressed="false" style="--c:var(--${t.tone})">
          ${B(t.icon,t.tone)}
          <span><b>${k(t.name)}</b><small>${k(t.text)}</small></span>
          <em class="num">${a}</em>
        </button>`}).join("")}
  </div>
  <div class="hp-grid">
    <section class="card hp-faq" aria-labelledby="hp-faq-t">
      <header class="card__head">
        <div>
          <h2 class="card__title" id="hp-faq-t">Questions and answers</h2>
          <p class="card__sub" data-k="hp-sub"></p>
        </div>
        <div class="card__tools">
          <button type="button" class="btn btn--ghost btn--sm" data-k="hp-all" hidden>${f("close")}Clear</button>
        </div>
      </header>
      <div class="hp-list" id="hp-faq" data-k="hp-list"></div>
    </section>
    <aside class="hp-side">
      <section class="card hp-stuck" aria-labelledby="hp-st-t">
        ${B("chat","pine")}
        <h2 class="card__title" id="hp-st-t">Still stuck?</h2>
        <p>Write to the Vels team. A person — not a bot — replies, usually within three working hours.</p>
        <ul class="hp-stuck__facts">
          <li>${f("clock")}Mon–Fri, 8 am–6 pm Eastern</li>
          <li>${f("chat")}<span data-k="hp-open"></span></li>
        </ul>
        <a class="btn btn--primary magnetic" href="#/help/tickets" data-k="hp-ask">${f("send")}Open a ticket</a>
      </section>
      <section class="card hp-keys" aria-labelledby="hp-k-t">
        <header class="card__head">
          <h2 class="card__title" id="hp-k-t">Quick keys</h2>
        </header>
        <dl class="keys">${[[["⌘","K"],"Search"],[["g","d"],"Dashboard"],[["n"],"New order"],[["?"],"All shortcuts"]].map(([e,t])=>`<div><dt>${k(t)}</dt><dd>${e.map(a=>`<kbd>${k(a)}</kbd>`).join("")}</dd></div>`).join("")}</dl>
      </section>
    </aside>
  </div>`}function _e(e,t){const a=Q.has(e.id)||t.length>=3&&e.a.toLowerCase().includes(t)&&!e.q.toLowerCase().includes(t),s=A[e.cat];return`<div class="hp-item${a?" is-open":""}" data-key="${e.id}" data-faq="${e.id}">
    <h3>
      <button type="button" class="hp-q" aria-expanded="${a}" aria-controls="ans-${e.id}" id="q-${e.id}">
        ${B(s.icon,s.tone,"sm")}
        <span>${O(e.q,t)}</span>
        <i class="hp-q__chev">${f("down")}</i>
      </button>
    </h3>
    <div class="hp-a" id="ans-${e.id}" role="region" aria-labelledby="q-${e.id}" ${a?"":"hidden"}>
      <div class="hp-a__in">
        <p>${O(e.a,t)}</p>
        ${e.keys?`<dl class="keys hp-a__keys">${e.keys.map(([p,n])=>`<div><dt>${k(n)}</dt><dd>${p.map(h=>`<kbd>${k(h)}</kbd>`).join("")}</dd></div>`).join("")}</dl>`:""}
        <div class="hp-a__foot">
          ${e.link?`<a class="btn btn--soft btn--xs" href="${e.link[0]}">${k(e.link[1])}${f("chevR")}</a>`:""}
          <span class="hp-a__cat">${k(s.name)}</span>
          <span class="hp-help" data-k="hp-vote-${e.id}">
            <span>Did this help?</span>
            <button type="button" class="btn btn--ghost btn--xs" data-vote="yes:${e.id}">Yes</button>
            <button type="button" class="btn btn--ghost btn--xs" data-vote="no:${e.id}">No</button>
          </span>
        </div>
      </div>
    </div>
  </div>`}function C(e){if(!u)return;const t=S.trim().toLowerCase(),a=P.filter(o=>(w==="all"||o.cat===w)&&(!t||`${o.q} ${o.a} ${A[o.cat].name} ${o.keys?.map(r=>r[1]).join(" ")??""}`.toLowerCase().includes(t))),s=c('[data-k="hp-list"]',u),p=a.length?a.map(o=>_e(o,t)).join(""):D(t?`Nothing about “${S.trim()}” yet`:"No answers here",t?"Try another word — “lot”, “stock”, “ship” — or ask the team, who reply within a working day.":"This topic has no answers yet.","search",'<span class="hp-empty__acts"><button type="button" class="btn btn--ghost btn--sm" data-k="hp-clear">Clear search</button><a class="btn btn--primary btn--sm" href="#/help/tickets" data-k="hp-ask2">'+f("send")+"Ask the team</a></span>");e?se(s,()=>{s.innerHTML=p}):s.innerHTML=p;const n=c('[data-k="hp-sub"]',u);n&&(n.textContent=t||w!=="all"?`${L(a.length,"answer")}${w==="all"?"":` in ${A[w].name}`}${t?` matching “${S.trim()}”`:""}`:`${L(P.length,"answer")} across ${Object.keys(A).length} topics`);const h=c('[data-k="hp-n"]',u);h&&(h.textContent=t?String(a.length):"/");const i=c('[data-k="hp-all"]',u);i&&(i.hidden=!t&&w==="all"),y("[data-cat]",u).forEach(o=>o.setAttribute("aria-pressed",String(o.dataset.cat===w)))}function ie(e,t){const a=e.dataset.faq;if(!a)return;const s=c(".hp-q",e),p=c(".hp-a",e),n=t??s.getAttribute("aria-expanded")!=="true";if(n===(s.getAttribute("aria-expanded")==="true"))return;const h=[];for(let l=e.nextElementSibling;l;l=l.nextElementSibling)h.push(l);const i=W.getState(h),o=()=>{s.setAttribute("aria-expanded",String(n)),e.classList.toggle("is-open",n),p.hidden=!n,n?Q.add(a):Q.delete(a),H.matches||W.from(i,{duration:v(.45),ease:"power3.inOut",clearProps:"transform"})},r=c(".hp-a__in",e);g.killTweensOf(r),g.to(c(".hp-q__chev",e),{rotation:n?180:0,duration:v(.4),ease:"back.out(2)"}),n?(o(),g.fromTo(r,{opacity:0,y:-8},{opacity:1,y:0,duration:v(.4),ease:"power3.out",clearProps:"transform,opacity"})):g.to(r,{opacity:0,y:-6,duration:v(.16),ease:"power2.in",onComplete:()=>{o(),g.set(r,{clearProps:"opacity,transform"})}}),n&&location.hash!==`#/help/center/${a}`?history.replaceState(null,"",`#/help/center/${a}`):!n&&location.hash===`#/help/center/${a}`&&history.replaceState(null,"","#/help/center")}function Te(e){if(!u)return;let t=_(`[data-faq="${CSS.escape(e)}"]`,u);if(!t){if(!P.some(s=>s.id===e)){history.replaceState(null,"","#/help/center");return}S="",w="all";const a=c('[data-k="hp-q"]',u);if(a&&(a.value=""),C(!1),t=_(`[data-faq="${CSS.escape(e)}"]`,u),!t)return}ie(t,!0),setTimeout(()=>t.scrollIntoView({block:"center",behavior:H.matches?"auto":"smooth"}),v(200)),oe(c(".hp-q .tile",t),{from:.7,delay:.2})}function le(){if(!u)return;const e=m.tickets.filter(s=>s.status==="open").length,t=m.tickets.filter(s=>s.status==="answered").length,a=_('[data-k="hp-open"]',u);a&&(a.innerHTML=e?`<a href="#/help/tickets">${L(e,"ticket")} waiting on the team</a>`:t?`<a href="#/help/tickets">${L(t,"reply","replies")} to read in your tickets</a>`:"You have no open tickets")}function xe(e){u=e,u.innerHTML=Se(),be(u);const t=c('[data-k="hp-q"]',u);t.addEventListener("input",()=>{S=t.value,C(!0)}),t.addEventListener("keydown",a=>{a.key==="Escape"&&t.value&&(a.stopPropagation(),t.value="",S="",C(!0))}),u.addEventListener("click",a=>{const s=a.target,p=s.closest(".hp-q");if(p){ie(p.closest(".hp-item"));return}const n=s.closest("[data-cat]");if(n){V(n),w=w===n.dataset.cat?"all":n.dataset.cat,C(!0);return}const h=s.closest("[data-pop]");if(h){V(h),t.value=h.dataset.pop,S=t.value,w="all",C(!0),t.focus();return}if(s.closest('[data-k="hp-clear"], [data-k="hp-all"]')){t.value="",S="",w="all",C(!0);return}s.closest('[data-k="hp-ask2"]')&&(F=S.trim());const i=s.closest("[data-vote]");if(i){const[r,l]=i.dataset.vote.split(":"),b=_(`[data-k="hp-vote-${l}"]`,u);b&&(b.innerHTML=r==="yes"?`<span class="hp-help__done">${f("check")}Thanks — glad it helped</span>`:'<span class="hp-help__done">Sorry about that. <a href="#/help/tickets" data-ask-about="'+l+'">Ask the team</a></span>',oe(b.firstElementChild,{from:.8}));return}const o=s.closest("[data-ask-about]");o&&(F=P.find(l=>l.id===o.dataset.askAbout)?.q??"")})}function Ce(e){g.timeline().add(ne(e),0).fromTo(c(".hp-hero",e),{opacity:0,y:20,scale:.99},{opacity:1,y:0,scale:1,duration:v(.8),ease:"power3.out",clearProps:"transform,opacity"},0).add(j(y(".hp-hero__sub, .hp-search, .hp-popular > *",e),{y:10,stagger:.04}),.15).add(de(y(".hp-cat",e),{stagger:.05}),.2).add(re(y(".card",e),{stagger:.08}),.3).add(j(y(".hp-item",e).slice(0,12),{y:10,stagger:.035}),.45),ke(e),le()}let d=null,$="all",I="";const Y=new Set;let M="";function qe(){return`${ue({eyebrow:"Questions you’ve sent the Vels team",title:"My tickets",actions:`<a class="btn btn--ghost" href="#/help/center">${f("book")}Help center</a>`,stats:[{key:"open",icon:"inbox",label:"Open",value:0,ico:"sky"},{key:"answered",icon:"chat",label:"Answered",value:0,ico:"sage"},{key:"closed",icon:"check",label:"Closed",value:0,ico:"slate"},{key:"reply",icon:"clock",label:"Typical first reply",value:3,suffix:"hours",ico:"pine"}]})}
  <div class="hp-tgrid">
    <section class="card hp-new" aria-labelledby="tk-n-t">
      <header class="card__head">
        <div>
          <h2 class="card__title" id="tk-n-t">Ask the team</h2>
          <p class="card__sub">From ${k(m.settings?.me?.name??"Admin")} · ${k(m.settings?.me?.email??"team@vels.agro")}</p>
        </div>
        ${B("send","pine","sm")}
      </header>
      <form class="hp-form" data-k="tk-form" novalidate>
        <label class="field">
          <span class="field__label">Subject</span>
          <input name="subject" maxlength="90" placeholder="Barcode labels print off-centre" autocomplete="off" />
          <span class="hp-err" role="alert"></span>
        </label>
        <label class="field">
          <span class="field__label">Topic</span>
          <select name="topic">
            ${we.map(e=>`<option>${k(e)}</option>`).join("")}
          </select>
        </label>
        <label class="field">
          <span class="field__label">What happened?</span>
          <textarea name="body" rows="6" maxlength="1200" placeholder="What you did, what you expected and what Vels did instead. Lot numbers and order numbers help."></textarea>
          <span class="hp-count">
            <span class="hp-err" role="alert"></span>
            <small data-k="tk-count">0 / 1200</small>
          </span>
        </label>
        <div class="hp-form__foot">
          <span class="hp-form__note">${f("clock")}Replies within three working hours</span>
          <button type="submit" class="btn btn--primary">${f("send")}Send ticket</button>
        </div>
      </form>
    </section>
    <section class="card hp-tlist" aria-labelledby="tk-l-t">
      <header class="card__head">
        <div>
          <h2 class="card__title" id="tk-l-t">Your tickets</h2>
          <p class="card__sub" data-k="tk-sub"></p>
        </div>
        <div class="card__tools">
          <label class="search">
            ${f("search")}
            <input type="search" placeholder="Search tickets…" aria-label="Search tickets" data-k="tk-q" />
          </label>
        </div>
      </header>
      <div class="toolbar">
        <div class="chips" data-k="tk-filter">
          ${["all","open","answered","closed"].map(e=>`<button type="button" class="chip" data-tf="${e}" aria-pressed="${e===$}">${e==="all"?"All":G[e][1]} <b data-tn="${e}"></b></button>`).join("")}
        </div>
      </div>
      <div class="hp-tickets" data-k="tk-list"></div>
    </section>
  </div>`}function Ae(e,t){const a=G[e.status]??["slate","Unknown"],[s,p]=a,n=Y.has(e.id);return`<div class="hp-ticket${n?" is-open":""}${e.id===M?" is-fresh":""}" data-key="${e.id}" data-tk="${e.id}">
    <button type="button" class="hp-ticket__head" aria-expanded="${n}" aria-controls="tk-${e.id}">
      <span class="hp-ticket__txt">
        <b>${O(e.subject,t)}</b>
        <small><span class="mono">${O(String(e.number),t)}</span> · ${k(e.topic)} · ${ye(e.at)}</small>
      </span>
      ${ge(p,s)}
      <i class="hp-q__chev">${f("down")}</i>
    </button>
    <div class="hp-ticket__body" id="tk-${e.id}" ${n?"":"hidden"}>
      <div class="hp-a__in">
        <div class="hp-msg hp-msg--me">
          <span class="hp-msg__who">You · ${ve(e.at,!0)}</span>
          <p>${O(e.body,t)}</p>
        </div>
        ${e.reply?`<div class="hp-msg hp-msg--team"><span class="hp-msg__who">${f("logo")}Vels support</span><p>${k(e.reply)}</p></div>`:`<p class="hp-wait">${f("hourglass")}Waiting for the team — usually within three working hours.</p>`}
        <div class="hp-ticket__acts">
          ${e.status==="answered"?`<button type="button" class="btn btn--soft btn--xs" data-solve="${e.id}">${f("check")}That solved it</button>`:""}
          ${e.status==="closed"?`<button type="button" class="btn btn--ghost btn--xs" data-reopen="${e.id}">${f("refresh")}Reopen</button>`:""}
        </div>
      </div>
    </div>
  </div>`}function q(e){if(!d)return;const t=I.trim().toLowerCase();["all","open","answered","closed"].forEach(i=>{const o=_(`[data-tn="${i}"]`,d);o&&(o.textContent=String(i==="all"?m.tickets.length:m.tickets.filter(r=>r.status===i).length))});const a=m.tickets.filter(i=>($==="all"||i.status===$)&&(!t||`${i.subject} ${i.body} ${i.number} ${i.topic}`.toLowerCase().includes(t))),s=c('[data-k="tk-list"]',d),p=a.length?a.map(i=>Ae(i,t)).join(""):m.tickets.length?D(t?`No ticket mentions “${I.trim()}”`:`No ${G[$]?.[1]?.toLowerCase()??""} tickets`,t?"Search by subject, number or what you wrote.":"Nothing is in this state right now.","inbox",'<button type="button" class="btn btn--ghost btn--sm" data-k="tk-clear">Show every ticket</button>'):D("No tickets yet","When something in Vels doesn’t work the way you expect, ask here — the answer lands in this list.","chat");e?se(s,()=>{s.innerHTML=p}):s.innerHTML=p;const n=c('[data-k="tk-sub"]',d);n&&(n.textContent=`${L(m.tickets.length,"ticket")} · ${m.tickets.filter(i=>i.status==="open").length} waiting on the team`);const h=(i,o)=>fe(_(`[data-stat="${i}"] b[data-count]`,d),o);h("open",m.tickets.filter(i=>i.status==="open").length),h("answered",m.tickets.filter(i=>i.status==="answered").length),h("closed",m.tickets.filter(i=>i.status==="closed").length)}function ce(e,t){const a=e.dataset.tk;if(!a)return;const s=c(".hp-ticket__head",e),p=c(".hp-ticket__body",e),n=t??s.getAttribute("aria-expanded")!=="true";if(n===(s.getAttribute("aria-expanded")==="true"))return;const h=[];for(let l=e.nextElementSibling;l;l=l.nextElementSibling)h.push(l);const i=W.getState(h),o=c(".hp-a__in",e),r=()=>{s.setAttribute("aria-expanded",String(n)),e.classList.toggle("is-open",n),p.hidden=!n,n?Y.add(a):Y.delete(a),H.matches||W.from(i,{duration:v(.45),ease:"power3.inOut",clearProps:"transform"})};g.to(c(".hp-q__chev",e),{rotation:n?180:0,duration:v(.4),ease:"back.out(2)"}),g.killTweensOf(o),n?(r(),g.fromTo(o,{opacity:0,y:-8},{opacity:1,y:0,duration:v(.4),ease:"power3.out",clearProps:"transform,opacity"}),j(y(".hp-msg",e),{y:8,stagger:.08,delay:.05})):g.to(o,{opacity:0,y:-6,duration:v(.16),ease:"power2.in",onComplete:()=>{r(),g.set(o,{clearProps:"opacity,transform"})}}),n?history.replaceState(null,"",`#/help/tickets/${a}`):location.hash.startsWith("#/help/tickets/")&&history.replaceState(null,"","#/help/tickets")}function Ie(e){if(!d)return;let t=_(`[data-tk="${CSS.escape(e)}"]`,d);if(!t){if(!m.tickets.some(s=>s.id===e)){history.replaceState(null,"","#/help/tickets");return}$="all",I="";const a=c('[data-k="tk-q"]',d);if(a&&(a.value=""),y("[data-tf]",d).forEach(s=>s.setAttribute("aria-pressed",String(s.getAttribute("data-tf")==="all"))),q(!1),t=_(`[data-tk="${CSS.escape(e)}"]`,d),!t)return}ce(t,!0),setTimeout(()=>t.scrollIntoView({block:"center",behavior:H.matches?"auto":"smooth"}),v(200))}function He(e){d=e,d.innerHTML=qe();const t=c('[data-k="tk-form"]',d),a=t.elements.namedItem("subject"),s=t.elements.namedItem("body"),p=t.elements.namedItem("topic"),n=(o,r)=>{const l=o.closest(".field")?.querySelector(".hp-err");l&&(l.textContent=r,o.setAttribute("aria-invalid",String(!!r)),r&&!H.matches&&g.fromTo(l,{x:-6},{x:0,duration:.5,ease:"elastic.out(1, 0.3)",clearProps:"transform"}))};t.addEventListener("input",o=>{const r=o.target;(r===a||r===s)&&n(r,"");const l=c('[data-k="tk-count"]',d);l&&(l.textContent=`${s.value.length} / 1200`)}),t.addEventListener("submit",o=>{o.preventDefault();const r=a.value.trim(),l=s.value.trim(),b=r.length<6?"Give it a subject of a few words.":"",T=l.length<20?"Tell us a little more — at least a sentence.":"";if(n(a,b),n(s,T),b){a.focus();return}if(T){s.focus();return}const x=he(r,l,p.value);M=m.tickets[0]?.id??"",$!=="all"&&$!=="open"&&($="all",y("[data-tf]",d).forEach(K=>K.setAttribute("aria-pressed",String(K.getAttribute("data-tf")==="all")))),I="";const R=c('[data-k="tk-q"]',d);R&&(R.value=""),q(!0);const N=_(`[data-tk="${M}"]`,d);N&&!H.matches&&g.fromTo(N,{y:-24,scale:.96,opacity:0},{y:0,scale:1,opacity:1,duration:v(.7),ease:"back.out(1.6)",clearProps:"transform,opacity"}),t.reset();const J=c('[data-k="tk-count"]',d);J&&(J.textContent="0 / 1200"),X(`${x} sent — we’ll reply within three working hours`,{ico:"send"}),setTimeout(()=>{M="",N?.classList.remove("is-fresh")},2400)});const h=c('[data-k="tk-q"]',d);h.addEventListener("input",o=>{I=o.target.value,q(!0)}),c('[data-k="tk-filter"]',d).addEventListener("click",o=>{const r=o.target.closest("[data-tf]");r&&(V(r),$=r.dataset.tf,y("[data-tf]",d).forEach(l=>l.setAttribute("aria-pressed",String(l===r))),q(!0))}),d.addEventListener("click",o=>{const r=o.target,l=r.closest(".hp-ticket__head");if(l){ce(l.closest(".hp-ticket"));return}const b=r.closest("[data-solve], [data-reopen]");if(b){V(b);const T=b.dataset.solve??b.dataset.reopen,x=m.tickets.find(R=>R.id===T);if(!x)return;x.status=b.dataset.solve?"closed":x.reply?"answered":"open",pe("tickets"),X(b.dataset.solve?`${x.number} closed — glad it’s sorted`:`${x.number} reopened`,{ico:b.dataset.solve?"check":"refresh"});return}r.closest('[data-k="tk-clear"]')&&(I="",$="all",h.value="",y("[data-tf]",d).forEach(T=>T.setAttribute("aria-pressed",String(T.getAttribute("data-tf")==="all"))),q(!0))})}function Ee(e){g.timeline().add(ne(e),0).add(re(y(".card",e),{stagger:.1}),.12).add(j(y(".hp-form .field, .hp-form__foot",e),{y:10,stagger:.05}),.3).add(j(y(".hp-ticket, [data-tf]",e),{y:10,stagger:.04}),.35);const t=$e();if(t){const a=c('[name="subject"]',e);a&&(a.value=t.slice(0,90),setTimeout(()=>{matchMedia("(pointer: fine)").matches&&c('[name="body"]',e)?.focus()},v(500)))}}const Z=["center","tickets"];let E=null,U="center";const z=new Set;function ee(e){return c(`[data-sub="${e}"]`,E)}function te(e){return!!E&&!E.hidden&&U===e}function Oe(e){if(U=e,y("[data-sub]",E).forEach(a=>{a.hidden=a.dataset.sub!==e}),!z.has(e)){z.add(e);const a=ee(e);e==="center"?xe(a):He(a)}const t=ee(e);e==="center"?(C(!1),Ce(t)):(q(!1),Ee(t))}function ae(e,t){t&&(e==="center"?Te(t):Ie(t))}const Ve={title(e=[]){return e[0]==="tickets"?"My tickets":"Help center"},mount(e){E=e,E.innerHTML=Z.map(t=>`<div data-sub="${t}" hidden></div>`).join(""),me("tickets",()=>{te("tickets")?q(!0):te("center")&&le()})},enter({params:e,same:t}){const a=e[0],s=Z.includes(a)?a:"center";if(t&&s===U&&z.has(s)){ae(s,e[1]);return}Oe(s),e[1]&&setTimeout(()=>ae(s,e[1]),v(450))},leave(){}};export{Ve as page};
