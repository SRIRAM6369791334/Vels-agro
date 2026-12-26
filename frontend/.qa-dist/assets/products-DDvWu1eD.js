import{aB as Ke,f as wt,q as m,j as T,ac as at,a0 as Y,aC as At,a9 as Nt,aA as Wa,s as w,o as Ga,d as y,x as z,aD as de,aE as za,aF as bt,ab as te,aG as Ka,a as P,y as Ae,C as ce,t as A,K as x,R as xt,O as ee,I as k,B as Xa,aH as Ya,aI as et,b as pe,r as V,aJ as Za,S as ct,aK as It,p as ue,h as Xe,u as be,w as me,v as ht,J as l,N as p,W as Ye,l as Ja,ay as ts,aL as es,aM as Ze,aN as Je,H as B,L as D,$ as fe,m as qt,aO as as,aP as ss,aQ as he,aR as ta,z as ea,Z as ge,G as J,aS as ve,aT as ye,aU as is,aq as $e,aV as rs,an as os,aW as ns,Y as Ut,ad as aa,a8 as we,F as ke,D as sa,am as ia,E as Rt,aX as ls,_ as ae,aY as ds,aZ as cs,a_ as ps,ae as us,a$ as bs,M as Ne,b0 as ms,b1 as fs,b2 as hs,b3 as gs,af as vs,a1 as Le}from"./main-C0ONM3Hp.js";import{r as ys}from"./line-chart-BMeJ72jC.js";import{m as Ot}from"./motion-DrcPIXHc.js";/* empty css                   */import{l as $s,a as ws,r as gt,v as ra}from"./categoryService-D1yAMyJ_.js";import{d as Ie,a as Se,q as Z,e as qe}from"./dom-AugTbWhw.js";import{c as ks}from"./popover-CaFY8pNF.js";import{g as S,F as Re}from"./Flip-94-q9E2E.js";import"./math-oUHj7Rlf.js";import"./icons-Bw7BhHXA.js";const _e={dashboard:{label:"Dashboard",icon:"grid",subs:[["overview","Overview"],["activity","Activity"],["alerts","Alerts"]]},categories:{label:"Categories",icon:"grid",subs:[["list","Main Categories"],["sub","Sub-categories"],["brands","Brands & Matrix"]]},products:{label:"Products",icon:"box",subs:[["catalog","Catalog"],["batches","Batches"]]},orders:{label:"Orders",icon:"orders",subs:[["all","All orders"],["board","Board"],["returns","Returns"],["payments","Payments"],["shipments","Shipments"]]},purchasing:{label:"Purchasing",icon:"cart",subs:[["orders","Purchase orders"],["suppliers","Suppliers"],["materials","Materials"]]},warehouses:{label:"Warehouses",icon:"warehouse",subs:[["locations","Locations"],["transfers","Transfers"],["counts","Counts"]]},partners:{label:"Partners",icon:"store",subs:[["dealers","Dealers"],["mechanics","Mechanics"],["approvals","Approvals"],["referrals","Referrals"],["commissions","Commissions"]]},promotions:{label:"Promotions",icon:"tag",subs:[["coupons","Coupon Codes"],["discounts","Product & Category Offers"],["dealers","Dealer Special Schemes"],["banners","Banners & Featured"]]},reviews:{label:"Reviews",icon:"star",subs:[["all","All Reviews"],["products","Product Ratings"],["feedback","Customer Feedback"]]},analytics:{label:"Analytics",icon:"chart",subs:[["overview","Overview"],["sales","Sales"],["stock","Stock health"]]},customers:{label:"Customers",icon:"users",subs:[["farmers","Customers"]]},settings:{label:"Settings",icon:"gear",subs:[["account","Account"],["company","Company"],["team","Team & roles"],["notifications","Notifications"]]},help:{label:"Help",icon:"help",subs:[["center","Help center"],["tickets","My tickets"]]},login:{label:"Login",icon:"help",subs:[["","Sign in"]]}},Ss=Object.keys(_e),_s=["purchasing","analytics","customers","settings","help"];let Zt={};const xs=new Proxy(Zt,{get(t,e){return Zt[e]},set(t,e,a){return Zt[e]=a,!0}});function Ps(t){const[e,a=""]=(t||"").split("?"),s=e.replace(/^#?\/?/,""),[i,...r]=s.split("/").filter(Boolean).map(decodeURIComponent),o=a?`?${a}`:"";if(i==="login")return{name:"login",params:[],search:o};if(i==="payments")return{name:"orders",params:["payments",...r],search:o};if(i==="shipments")return{name:"orders",params:["shipments",...r],search:o};if(i==="offers")return{name:"promotions",params:["coupons",...r],search:o};if(i==="customers"&&r[1]&&["stockists","shoppers"].includes(r[0]))return{name:i,params:r,search:o};if(i==="dealers")return{name:"partners",params:["dealers"],search:o};if(i==="farmers")return{name:"customers",params:["farmers",...r],search:o};if(i==="ratings")return{name:"reviews",params:["products",...r],search:o};if(!i||!Ss.includes(i))return{name:"dashboard",params:["overview"],search:o};const n=_e[i],d=n.subs.some(([g])=>g===r[0])||i==="products"&&r[0]==="item",u=n.subs[0][0],b=d?r:[u,...r.slice(r[0]&&!d?1:0)];return{name:i,params:b,search:o}}function Cs(t,e){let a=typeof t.title=="function"?t.title(e):t.title;a==="Cycle counts"&&(a="Counts"),document.title=`${a} · Vels`}function oa(t){let e=(t||"").replace(/^#/,"");e.startsWith("/")||(e="/"+e),`${location.pathname}${location.search||""}`!==e&&history.pushState(null,"",e),He()}typeof window<"u"&&typeof window.navigateTo!="function"&&(window.navigateTo=oa);const Oe=new Set;let je=null,Te,Be=0,Jt=null;function Ms(t,e,a=!1){const s=Z("#tabs");if(!s)return;if(t==="login"){s.innerHTML="",Jt=null;return}const i=_e[t];if(!i)return;const r=t==="products"&&e==="item"?"catalog":e;(Jt!==t||!Z(".tabs__pill",s))&&(Jt=t,s.innerHTML=`<span class="tabs__pill" aria-hidden="true"></span>${i.subs.map(([d,u],b)=>`<a class="tab" href="${Ke(t,d)}" data-sub="${d}">${b===0?`<span class="tab__sec">${qe(i.label)}</span>`:""}<span>${qe(u)}</span></a>`).join("")}`),Se(".tab",s).forEach(d=>{d.dataset.sub===r?d.setAttribute("aria-current","page"):d.removeAttribute("aria-current")});const o=Z('.tab[aria-current="page"]',s),n=Z(".tabs__pill",s);n&&o&&(requestAnimationFrame(()=>{if(!o.offsetWidth)return;const u=Math.max(s.scrollWidth,s.clientWidth),b=Math.max(s.scrollHeight,s.clientHeight),g=o.offsetLeft,O=Math.max(0,u-(g+o.offsetWidth)),M=o.offsetTop,_=Math.max(0,b-(M+o.offsetHeight));S.to(n,{clipPath:`inset(${M}px ${O}px ${_}px ${g}px round 999px)`,opacity:1,x:0,duration:Ot(a?.3:0),ease:"power3.out"})}),o.scrollIntoView({block:"nearest",inline:"nearest"}))}function As(t){const e=Z(".nav__track");if(!e)return;Se(".nav__item[data-route]",e).forEach(r=>{r.getAttribute("data-route")===t?r.setAttribute("aria-current","page"):r.removeAttribute("aria-current")});const a=window.matchMedia("(max-width: 760px)").matches,s=Z('.nav__track > .nav__item[aria-current="page"]',e)??(a&&_s.includes(t)?Z(".nav__more",e):null),i=Z(".nav__pill",e);i&&s&&S.to(i,{y:s.offsetTop,height:s.offsetHeight,duration:Ot(.3),ease:"power3.out"})}async function He(t=!1){let e=`${location.pathname}${location.search||""}`;location.hash&&location.hash.startsWith("#/")&&(e=location.hash.replace(/^#/,""),history.replaceState(null,"",e)),(!e||e==="/"||e==="")&&(e="/dashboard/overview");let a=!1;try{const $=localStorage.getItem("Vels:token");a=!!($&&$.length>20)}catch{}!a&&!e.startsWith("/login")?e="/login":a&&(e==="/login"||e==="/login/")&&(e="/dashboard/overview");const{name:s,params:i,search:r}=Ps(e),o=s==="login"?"/login":Ke(s,...i)+r;(`${location.pathname}${location.search||""}`!==o||location.hash)&&history.replaceState(null,"",o);const n=++Be;ks(!0);const d=document.querySelector(".toast");d&&d.parentElement!==document.body&&document.body.appendChild(d);const u=document.querySelector("#modal");u?.open&&u.close();const b=document.querySelector("#drawer");b?.open&&b.close(),document.documentElement.setAttribute("data-route",s);const g=xs[s];if(!g)return;const M=(await g()).page;if(n!==Be)return;const _=Ie(`[data-view="${s}"]`),H=Oe.has(s);Se(".view").forEach($=>{$!==_&&($.hidden=!0)}),H||(Oe.add(s),M.mount(_));const E=je,f=E?.name===s;i[0],Te=i[0],Ms(s,i[0]??"",!0),As(s),Cs(M,i),E&&!f&&E.page.leave?.();const c=Ie("#main");c&&_&&c.prepend(_),_.hidden=!1;const h=()=>{window.scrollTo({top:0,left:0}),M.enter({params:i,first:!H,same:f}),_.dataset.entered="1",t||_.querySelector(".head__title")?.focus({preventScroll:!0})};!f&&!t&&Ot(.26)>0&&S.fromTo(_,{opacity:0},{opacity:1,duration:Ot(.26),ease:"power2.out",clearProps:"opacity"}),h(),je={name:s,params:i,page:M}}let v=[],st=[],q=[],mt=!1,nt="all",se="all",R,vt="catalog";const U=new Set,N=t=>A(`:scope > [data-sub="${t}"]`,R),F=t=>A(`[data-k="${t}"]`,R),j=t=>!!R&&!R.hidden&&vt===t,Ee={dc:"pine",lab:"ocean",shop:"ochre"},Ns={dc:"warehouse",lab:"flask",shop:"store"},na={production:["flask","ocean"],sale:["truck","pine"],transfer:["swap","teal"],return:["return","sky"],adjust:["edit","ochre"],count:["clipCheck","sage"],receipt:["cart","ochre"]},jt=t=>Math.max(0,Math.min(1,t)),Ls=t=>/^[A-Z]{1,4}-?\d/.test(t),Is=(t,e)=>he(t)||e<14?"rose":e<30?"ochre":isFinite(e)?"sage":"slate",De=t=>he(t)?"out":ta(t)?"low":"",qs=t=>he(t)?B("Out at DC","rose","alert"):ta(t)?B("Running low","ochre"):"",Pt=(t,e,a="")=>`<span class="meter__fill" ${a} data-v="${jt(t)}" style="--c:var(--${e});transform:scaleX(${jt(t)})"></span>`;function la(t,e,a){t instanceof HTMLElement&&(t.dataset.v=String(jt(e)),S.to(t,{scaleX:jt(e),duration:qt(.75),ease:"power3.inOut",overwrite:!0}))}function Lt(t,e=0){t.length&&S.fromTo(t,{scaleX:0},{scaleX:(a,s)=>Number(s.dataset.v??0),duration:qt(1.1),ease:"power3.inOut",stagger:qt(.018),delay:qt(e),overwrite:!0})}function da(t,e){!t||t.textContent===e||(t.textContent=e,ce(t))}function Ct(t,e,a){e.forEach(s=>{let i=m(`[data-stat="${s.key}"]`,t);if(!i)return;let r=m("b[data-count]",i);r&&Number(r.dataset.count)!==s.value&&(a?(Xa(r,s.value),ce(m(".stat__value",i))):r.dataset.count=String(s.value));let o=m(".badge",i);o&&s.badge&&(o.textContent=s.badge,o.className=`badge badge--${s.tone??"plain"}`)})}function xe(t,e){let a=At(t);a&&as({title:`Put ${a.lot} on hold`,sub:"Its units come off sale until QA releases the lot again.",from:e,submit:"Hold lot",fields:[{name:"note",label:"Reason",wide:!0,required:!0,value:"Customer complaint — checking the retained sample",placeholder:"What QA is checking"}],onSubmit:s=>{$t=t,Dt=t,ss(t,s.note)}})}function ca(t){return t.status==="quarantine"?`<a class="btn btn--primary btn--xs" href="/products/batches/${t.id}">${p("shield")}QA &amp; release</a>`:t.status==="hold"?`<button type="button" class="btn btn--soft btn--xs" data-rel="${t.id}">${p("shield")}Release</button>`:t.status==="released"&&t.left>0&&et(t)>0?`<button type="button" class="btn btn--ghost btn--xs" data-hold="${t.id}">${p("pause")}Hold</button>`:""}const K=t=>t.status==="released"&&et(t)<=0?"expired":t.status,Tt=t=>{let e=et(t);return e<30?"rose":e<90?"ochre":"sage"},ie=[["order","Priority","Storefront priority"],["name","Name","Name, A to Z"],["stock","Stock","Most stock first"],["price_desc","Price ↓","Highest price"],["price_asc","Price ↑","Lowest price"]];let W="all",St="grid",G="order",_t="",ut=!1,re=0,pa=null,X=null;function ua(t=!0){const e=_t.trim().toLowerCase(),a=v.filter(s=>se!=="all"&&String(s.brandId||"")!==se||t&&W!=="all"&&String(s.categoryId)!==W||t&&nt!=="all"&&String(s.subcategoryId||"")!==nt||ut&&s.stockStatus==="in_stock"?!1:e?[s.name,s.sku,s.partNumber,s.modelCode,s.brandName,s.categoryName,s.subcategoryName,s.compatibleModels,s.hsnCode].filter(Boolean).join(" ").toLowerCase().includes(e):!0);return a.sort((s,i)=>G==="stock"?i.stockQty-s.stockQty:G==="price_desc"?i.sellingPrice-s.sellingPrice:G==="price_asc"?s.sellingPrice-i.sellingPrice:G==="name"?s.name.localeCompare(i.name,"en",{numeric:!0}):(s.sortOrder??0)-(i.sortOrder??0)||s.id-i.id),a}function pt(){const t=document.querySelector(".toast");t&&t.parentElement!==document.body&&document.body.appendChild(t)}let kt=null;function Ue(t){if(!t)return q;const e=q.filter(a=>String(a.brandId||"")===t);return e.length?e:q.filter(a=>!a.brandId)}async function Q(t=!1){return kt||(mt=!0,kt=(async()=>{try{const[e,a,s]=await Promise.all([Wa(),$s().catch(()=>[]),ws().catch(()=>[])]);v=e,st=a,q=s,mt=!1;const i=v.filter(r=>r.stockStatus!=="in_stock").length;if(window.dispatchEvent(new CustomEvent("vels:live-products-count",{detail:{lowCount:i}})),R&&U.has("catalog")&&(Mt(),t&&ha()),j("item")&&I){const r=v.find(o=>String(o.id)===String(I));r&&ne(r)}}catch(e){mt=!1,w(e?.message||"Failed to sync products catalog from server",{ico:"alert"}),R&&U.has("catalog")&&Mt()}finally{mt=!1,kt=null}})(),kt)}function Rs(t){return t?Array.isArray(t)?t.map(e=>`${e.label}: ${e.value}`).join(`
`):Object.entries(t).map(([e,a])=>`${e}: ${a}`).join(`
`):""}function Os(t){const e=t.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(!e.length)return null;const a=[];for(const s of e){const i=s.indexOf(":");if(i>0){const r=s.slice(0,i).trim(),o=s.slice(i+1).trim();r&&o&&a.push({label:r,value:o})}else a.push({label:"Spec",value:s})}return a.length?a:null}function Pe(){const t=v.filter(i=>i.isActive).length,e=v.filter(i=>i.stockStatus!=="in_stock").length,a=v.reduce((i,r)=>i+(r.stockQty||0),0),s=v.reduce((i,r)=>i+(r.sellingPrice||0)*(r.stockQty||0),0);return[{key:"skus",icon:"box",label:"Direct Products",value:t,badge:`${q.length} ${q.length===1?"category":"categories"} · ${x(st.length||1,"brand")}`,tone:"plain",ico:"pine"},{key:"units",icon:"boxes",label:"Units on hand",value:a,ico:"teal",badge:"Direct Stock · No Variants",tone:"plain"},{key:"retail",icon:"tag",label:"Catalog stock value",value:s,fmt:"money",ico:"ochre"},{key:"low",icon:"alert",label:"Low / out of stock",value:e,badge:e?`${e} product(s) need restock`:"All products stocked",tone:e?"bad":"good",ico:"rose"}]}async function oe(t){const e=m("#modal");if(!e)return;(!q.length||!st.length)&&await Q(!1),pt();const a=!!t,s=t?.brandId?String(t.brandId):st[0]?String(st[0].id):"";let i=Ue(s);if(t?.categoryId&&!i.some(c=>String(c.id)===String(t.categoryId))){const c=q.find(h=>String(h.id)===String(t.categoryId));i=c?[c,...i]:q}const r=t?.categoryId?String(t.categoryId):i[0]?String(i[0].id):"",n=q.find(c=>String(c.id)===r)?.subcategories||[],d=t?.subcategoryId?String(t.subcategoryId):"",u=t?.imageUrl?gt(t.imageUrl):"";let b;e.innerHTML=`
    <div class="cat-dialog agro-prod-dialog">
      <header class="cat-dialog__header">
        <div class="cat-dialog__header-left">
          <h3 class="cat-dialog__title">${a?"Edit Vels Product":"Add New Product"}</h3>
          <p class="cat-dialog__sub">Cascade Brand → Category → Sub-category → Product (No Variants, 1:1 DB Images)</p>
        </div>
        <button type="button" class="btn btn--icon btn--ghost btn-close-modal" aria-label="Close modal">${p("close")}</button>
      </header>
      <div class="cat-dialog__body">
        <!-- 1. Cascading Hierarchy: Brand -> Category -> Sub-category -->
        <div class="agro-grid-3">
          <div class="cat-form-group">
            <label for="prod-in-brand">1. Brand</label>
            <select id="prod-in-brand">
              ${st.length?st.map(c=>`<option value="${c.id}" ${String(c.id)===s?"selected":""}>${l(c.name)} (${c.tier})</option>`).join(""):'<option value="">Vels (Default)</option>'}
            </select>
          </div>
          <div class="cat-form-group">
            <label for="prod-in-cat">2. Category *</label>
            <select id="prod-in-cat" required>
              ${i.length?i.map(c=>`<option value="${c.id}" ${String(c.id)===r?"selected":""}>${l(c.name)}</option>`).join(""):t?.categoryId?`<option value="${t.categoryId}" selected>${l(t.categoryName||`Category #${t.categoryId}`)}</option>`:'<option value="">Create a category first</option>'}
            </select>
          </div>
          <div class="cat-form-group">
            <label for="prod-in-subcat">3. Sub-category</label>
            <select id="prod-in-subcat">
              <option value="">None / General</option>
              ${n.map(c=>`<option value="${c.id}" ${String(c.id)===d?"selected":""}>${l(c.name)}</option>`).join("")}
            </select>
          </div>
        </div>

        <!-- 2. Identity -->
        <div class="cat-form-group">
          <label for="prod-in-name">Product Name *</label>
          <input type="text" id="prod-in-name" value="${t?l(t.name):""}" placeholder="e.g. Vels Titanium RH Planting Claw Assembly" required />
        </div>

        <div class="agro-grid-3">
          <div class="cat-form-group">
            <label for="prod-in-sku">SKU *</label>
            <input type="text" id="prod-in-sku" value="${t?l(t.sku):`VA-${Date.now().toString().slice(-6)}`}" placeholder="e.g. VA-CLW-001" required />
          </div>
          <div class="cat-form-group">
            <label for="prod-in-part">OEM Part Number</label>
            <input type="text" id="prod-in-part" value="${t?.partNumber?l(t.partNumber):""}" placeholder="e.g. 5T051-53110" />
          </div>
          <div class="cat-form-group">
            <label for="prod-in-model">Model Code</label>
            <input type="text" id="prod-in-model" value="${t?.modelCode?l(t.modelCode):""}" placeholder="e.g. SPV-6MD / NSPU-68C" />
          </div>
        </div>

        <!-- 3. Pricing, Tax & HSN -->
        <div class="agro-grid-pricing">
          <div class="cat-form-group">
            <label for="prod-in-mrp">MRP (₹) *</label>
            <input type="number" id="prod-in-mrp" value="${t?.mrp??1450}" min="1" step="0.01" required />
          </div>
          <div class="cat-form-group">
            <label for="prod-in-price">Selling Price (₹) *</label>
            <input type="number" id="prod-in-price" value="${t?.sellingPrice??1180}" min="1" step="0.01" required />
          </div>
          <div class="cat-form-group">
            <label for="prod-in-wholesale">Dealer Price (₹)</label>
            <input type="number" id="prod-in-wholesale" value="${t?.wholesalePrice??""}" min="0" step="0.01" />
          </div>
          <div class="cat-form-group">
            <label for="prod-in-gst">GST Slab (%)</label>
            <select id="prod-in-gst">
              <option value="12" ${t?.gstRate===12?"selected":""}>12% GST</option>
              <option value="18" ${!t||t.gstRate===18?"selected":""}>18% GST</option>
              <option value="5" ${t?.gstRate===5?"selected":""}>5% GST</option>
              <option value="28" ${t?.gstRate===28?"selected":""}>28% GST</option>
              <option value="0" ${t?.gstRate===0?"selected":""}>0% GST</option>
            </select>
          </div>
          <div class="cat-form-group">
            <label for="prod-in-hsn">HSN Code</label>
            <input type="text" id="prod-in-hsn" value="${t?.hsnCode?l(t.hsnCode):"84329090"}" placeholder="84329090" />
          </div>
        </div>

        <!-- 4. Stock & Dimensions -->
        <div class="agro-grid-stock">
          <div class="cat-form-group">
            <label for="prod-in-stock">${a?"Stock Qty (Use Adjust)":"Opening Stock *"}</label>
            <input type="number" id="prod-in-stock" value="${t?.stockQty??50}" min="0" ${a?'disabled title="Use Stock Adjust action to track stock movement history"':""} />
          </div>
          <div class="cat-form-group">
            <label for="prod-in-threshold">Low Stock Alert</label>
            <input type="number" id="prod-in-threshold" value="${t?.lowStockThreshold??10}" min="0" />
          </div>
          <div class="cat-form-group">
            <label for="prod-in-weight">Weight (kg)</label>
            <input type="number" id="prod-in-weight" value="${t?.weightKg??.5}" min="0.01" step="0.01" />
          </div>
          <div class="cat-form-group">
            <label for="prod-in-sort">Sort Order</label>
            <input type="number" id="prod-in-sort" value="${t?.sortOrder??v.length+1}" min="0" />
          </div>
        </div>

        <!-- 5. 1:1 Primary Product Photo Upload -->
        <div class="cat-form-group">
          <label for="prod-in-file">Primary Product Photo (1:1 Square · 200×200–2048×2048 · Max 2MB)</label>
          <input type="file" id="prod-in-file" accept="image/jpeg,image/png,image/webp" />
          <div id="prod-img-preview-wrap" style="margin-top:8px; display:flex; align-items:center; gap:12px;">
            ${u?`<img src="${l(u)}" alt="Product preview" style="width:64px; height:64px; border-radius:10px; object-fit:cover; border:1px solid var(--border);" /><span class="text-xs">Current primary 1:1 photo (${t?.images?.length||1} total in gallery)</span>`:'<span class="text-xs" style="color:var(--muted);">No photo selected yet — optional on create, stored as 1:1 binary in DB</span>'}
          </div>
        </div>

        <!-- 6. Compatibility, Specs & Description -->
        <div class="cat-form-group">
          <label for="prod-in-compat">Compatible Machinery Models (Comma separated)</label>
          <input type="text" id="prod-in-compat" value="${t?.compatibleModels?l(t.compatibleModels):""}" placeholder="e.g. Vels 6R, Kubota SPV-6MD, NSPU-68C" />
        </div>

        <div class="agro-grid-2">
          <div class="cat-form-group">
            <label for="prod-in-specs">Specifications (one Label: Value per line)</label>
            <textarea id="prod-in-specs" rows="3" placeholder="Material: Boron Alloy&#10;Fitment: 6-Row Transplanter">${l(Rs(t?.specifications??null))}</textarea>
          </div>
          <div class="cat-form-group">
            <label for="prod-in-blurb">Technical Description</label>
            <textarea id="prod-in-blurb" rows="3" placeholder="Engineering notes & application overview...">${t?.description?l(t.description):""}</textarea>
          </div>
        </div>

        <div class="agro-grid-2">
          <div class="cat-form-group">
            <label for="prod-in-active">Storefront Status</label>
            <select id="prod-in-active">
              <option value="true" ${!t||t.isActive?"selected":""}>Active (Sellable)</option>
              <option value="false" ${t&&!t.isActive?"selected":""}>Inactive (Hidden)</option>
            </select>
          </div>
          <div class="cat-form-group">
            <label for="prod-in-featured">Featured on App Home</label>
            <select id="prod-in-featured">
              <option value="false" ${t?.isFeatured?"":"selected"}>Standard Listing</option>
              <option value="true" ${t?.isFeatured?"selected":""}>Featured Product</option>
            </select>
          </div>
        </div>
      </div>
      <footer class="cat-dialog__footer">
        <button type="button" class="btn btn--ghost btn-close-modal">Cancel</button>
        <button type="button" class="btn btn--primary" id="btn-save-prod-modal">${a?"Save Changes":"Create Product"}</button>
      </footer>
    </div>
  `,e.open||e.showModal();const g=m(".cat-dialog",e);g&&z(g);const O=()=>{pt(),S.to(e,{opacity:0,y:10,scale:.98,duration:.2,ease:"power2.in",onComplete:()=>{e.open&&e.close(),e.innerHTML="",S.set(e,{clearProps:"all"})}})};y(".btn-close-modal",e).forEach(c=>c.addEventListener("click",O)),e.onclick=c=>{c.target===e&&O()};const M=m("#prod-in-brand",e),_=m("#prod-in-cat",e),H=m("#prod-in-subcat",e),E=()=>{if(!_||!H)return;const h=q.find($=>String($.id)===_.value)?.subcategories||[];H.innerHTML=`<option value="">None / General</option>${h.map($=>`<option value="${$.id}">${l($.name)}</option>`).join("")}`};M?.addEventListener("change",()=>{if(!_)return;const c=Ue(M.value);_.innerHTML=c.length?c.map(h=>`<option value="${h.id}">${l(h.name)}</option>`).join(""):'<option value="">No categories under this brand</option>',E()}),_?.addEventListener("change",E);const f=m("#prod-in-file",e);f?.addEventListener("change",async()=>{const c=f.files?.[0];if(!c)return;const h=await ra(c);if(!h.valid||!h.dataUrl){w(h.error||"Product image must be 1:1 square",{ico:"alert"}),f.value="";return}b=h.dataUrl;const $=m("#prod-img-preview-wrap",e);$&&($.innerHTML=`<img src="${h.dataUrl}" alt="Product preview" style="width:64px; height:64px; border-radius:10px; object-fit:cover; border:1px solid var(--border);" /><span class="text-xs" style="color:#15803d;">✅ ${h.width}×${h.height} (1:1 · ${((h.sizeBytes||0)/1024).toFixed(1)} KB)</span>`)}),e.querySelector("#btn-save-prod-modal")?.addEventListener("click",async()=>{const c=e.querySelector("#btn-save-prod-modal"),h=e.querySelector("#prod-in-name")?.value?.trim(),$=e.querySelector("#prod-in-sku")?.value?.trim(),C=Number(_?.value||0),Na=M?.value?Number(M.value):null,La=H?.value?Number(H.value):null,Qt=Number(e.querySelector("#prod-in-mrp")?.value||0),Vt=Number(e.querySelector("#prod-in-price")?.value||0);if(!C){w("Please select a parent Category",{ico:"alert"});return}if(!h||!$){w("Product Name and SKU are required",{ico:"alert"});return}if(Qt<=0||Vt<=0){w("MRP and Selling Price must be greater than 0",{ico:"alert"});return}if(Vt>Qt){w("Selling price cannot exceed MRP",{ico:"alert"});return}const Wt=e.querySelector("#prod-in-wholesale")?.value?.trim()??"",Ia=e.querySelector("#prod-in-part")?.value?.trim()||null,qa=e.querySelector("#prod-in-model")?.value?.trim()||null,Ra=e.querySelector("#prod-in-hsn")?.value?.trim()||null,Gt=e.querySelector("#prod-in-gst")?.value,Oa=Gt!==""&&Number.isFinite(Number(Gt))?Number(Gt):18,zt=e.querySelector("#prod-in-stock")?.value?.trim()??"",ja=zt!==""&&Number.isFinite(Number(zt))?Math.max(0,Math.round(Number(zt))):0,Kt=e.querySelector("#prod-in-threshold")?.value?.trim()??"",Ta=Kt!==""&&Number.isFinite(Number(Kt))?Math.max(0,Math.round(Number(Kt))):5,Xt=e.querySelector("#prod-in-weight")?.value?.trim()??"",Ba=Xt!==""&&Number(Xt)>0?Number(Xt):1,Yt=e.querySelector("#prod-in-sort")?.value?.trim()??"",Ha=Yt!==""&&Number.isFinite(Number(Yt))?Math.max(0,Math.round(Number(Yt))):0,Ea=e.querySelector("#prod-in-compat")?.value?.trim()||null,Da=e.querySelector("#prod-in-specs")?.value||"",Ua=e.querySelector("#prod-in-blurb")?.value?.trim()||null,Fa=e.querySelector("#prod-in-active")?.value==="true",Qa=e.querySelector("#prod-in-featured")?.value==="true",Me={brandId:Na,categoryId:C,subcategoryId:La,sku:$,partNumber:Ia,modelCode:qa,name:h,description:Ua,specifications:Os(Da),compatibleModels:Ea,hsnCode:Ra,mrp:Qt,sellingPrice:Vt,wholesalePrice:Wt!==""&&Number.isFinite(Number(Wt))?Number(Wt):null,gstRate:Oa,lowStockThreshold:Ta,weightKg:Ba,sortOrder:Ha,isActive:Fa,isFeatured:Qa,...b?{imageDataUrl:b}:{}};try{c&&(c.disabled=!0),a&&t?(await cs(t.id,Me),w(`Updated "${h}"!`,{ico:"check"})):(await ps({...Me,stockQty:ja}),w(`Created "${h}"!`,{ico:"check"})),O(),await Q(!0)}catch(Va){w(Va?.message||"Failed to save product",{ico:"alert"})}finally{c&&(c.disabled=!1)}})}function ba(t){const e=m("#modal");if(!e)return;pt(),e.innerHTML=`
    <div class="cat-dialog" style="max-width:460px;">
      <header class="cat-dialog__header">
        <div class="cat-dialog__header-left">
          <h3 class="cat-dialog__title">Adjust Product Stock</h3>
          <p class="cat-dialog__sub">${l(t.name)} · Current: <b>${t.stockQty}</b> units</p>
        </div>
        <button type="button" class="btn btn--icon btn--ghost btn-close-modal" aria-label="Close modal">${p("close")}</button>
      </header>
      <div class="cat-dialog__body">
        <div class="cat-form-group">
          <label for="stk-delta">Quantity Change (+ add / - remove) *</label>
          <input type="number" id="stk-delta" value="10" step="1" required />
        </div>
        <div class="cat-form-group">
          <label for="stk-reason">Reason * (min 3 chars)</label>
          <input type="text" id="stk-reason" value="Warehouse stock inward" placeholder="e.g. Received from Coimbatore factory" required />
        </div>
        <div class="cat-form-group">
          <label for="stk-ref">Reference / Challan (Optional)</label>
          <input type="text" id="stk-ref" placeholder="e.g. PO-2026-041" />
        </div>
      </div>
      <footer class="cat-dialog__footer">
        <button type="button" class="btn btn--ghost btn-close-modal">Cancel</button>
        <button type="button" class="btn btn--primary" id="btn-confirm-stk-adj">Apply Stock Change</button>
      </footer>
    </div>
  `,e.open||e.showModal();const a=()=>{pt(),e.open&&e.close(),e.innerHTML=""};y(".btn-close-modal",e).forEach(s=>s.addEventListener("click",a)),e.onclick=s=>{s.target===e&&a()},m("#btn-confirm-stk-adj",e)?.addEventListener("click",async()=>{const s=m("#btn-confirm-stk-adj",e),i=Number(m("#stk-delta",e)?.value||0),r=m("#stk-reason",e)?.value?.trim()||"",o=m("#stk-ref",e)?.value?.trim()||null;if(!Number.isInteger(i)||i===0){w("Enter a non-zero whole number change",{ico:"alert"});return}if(r.length<3){w("Reason must be at least 3 characters",{ico:"alert"});return}try{s&&(s.disabled=!0),await Ze(t.id,{delta:i,reason:r,reference:o}),w(`Stock updated (${i>0?`+${i}`:i})`,{ico:"check"}),a(),await Q(!1)}catch(n){w(n?.message||"Failed to adjust stock",{ico:"alert"})}finally{s&&(s.disabled=!1)}})}function ma(t){const e=m("#modal");if(!e)return;const a=s=>{pt();const i=s.images||[];e.innerHTML=`
      <div class="cat-dialog" style="max-width:580px;">
        <header class="cat-dialog__header">
          <div class="cat-dialog__header-left">
            <h3 class="cat-dialog__title">Product 1:1 Gallery (${i.length}/8)</h3>
            <p class="cat-dialog__sub">${l(s.name)} (${l(s.sku)})</p>
          </div>
          <button type="button" class="btn btn--icon btn--ghost btn-close-modal" aria-label="Close modal">${p("close")}</button>
        </header>
        <div class="cat-dialog__body">
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(115px, 1fr)); gap:10px;">
            ${i.length?i.map(r=>`
                  <div style="border:1px solid ${r.isPrimary?"#009140":"var(--border, #e2e8f0)"}; border-radius:10px; padding:6px; display:flex; flex-direction:column; gap:6px; background:var(--surface, #fff);">
                    <img src="${l(gt(r.imageUrl))}" alt="Product photo" style="width:100%; aspect-ratio:1/1; object-fit:cover; border-radius:8px;" />
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:4px;">
                      ${r.isPrimary?'<span class="tag" style="--c:#009140; font-size:10px;">Primary</span>':`<button type="button" class="btn btn--ghost btn--xs" data-gal-primary="${r.id}">Make #1</button>`}
                      <button type="button" class="ibtn ibtn--sm" data-gal-del="${r.id}" title="Remove photo">${p("trash")}</button>
                    </div>
                  </div>
                `).join(""):'<p style="color:var(--muted); font-size:13px; grid-column:1/-1;">No gallery images yet. Upload a 1:1 photo below.</p>'}
          </div>
          ${i.length<8?`<div class="cat-form-group" style="margin-top:12px;">
                   <label for="gal-add-file">Upload New 1:1 Photo (200×200–2048×2048, Max 2MB)</label>
                   <input type="file" id="gal-add-file" accept="image/jpeg,image/png,image/webp" />
                 </div>`:""}
        </div>
        <footer class="cat-dialog__footer">
          <button type="button" class="btn btn--primary btn-close-modal">Done</button>
        </footer>
      </div>
    `,y(".btn-close-modal",e).forEach(r=>r.addEventListener("click",()=>{pt(),e.open&&e.close(),e.innerHTML=""})),e.onclick=r=>{r.target===e&&(pt(),e.open&&e.close(),e.innerHTML="")},m("#gal-add-file",e)?.addEventListener("change",async r=>{const o=r.target.files?.[0];if(!o)return;const n=await ra(o);if(!n.valid||!n.dataUrl){w(n.error||"Invalid 1:1 image",{ico:"alert"});return}try{await ms(s.id,{imageDataUrl:n.dataUrl,isPrimary:i.length===0}),w("Photo uploaded to gallery!",{ico:"check"});const d=await It(s.id);a(d),Q(!1)}catch(d){w(d?.message||"Failed to upload image",{ico:"alert"})}}),y("[data-gal-primary]",e).forEach(r=>{r.addEventListener("click",async()=>{const o=Number(r.dataset.galPrimary),n=[o,...i.map(d=>d.id).filter(d=>d!==o)];try{await fs(s.id,n);const d=await It(s.id);a(d),Q(!1)}catch(d){w(d?.message||"Failed to reorder images",{ico:"alert"})}})}),y("[data-gal-del]",e).forEach(r=>{r.addEventListener("click",async()=>{const o=Number(r.dataset.galDel);try{await hs(s.id,o);const n=await It(s.id);a(n),Q(!1)}catch(n){w(n?.message||"Failed to delete image",{ico:"alert"})}})})};a(t),e.open||e.showModal()}function fa(t,e,a=""){const s=t?gt(t):"",i=`<span class="prod-thumb-fallback" style="display:${s?"none":"flex"};width:100%;height:100%;align-items:center;justify-content:center;background:#f8fafc;color:#64748b;">${p("box")}</span>`;return s?`<img src="${l(s)}" alt="${l(e)}" loading="lazy" decoding="async"${a?` style="${a}"`:""} onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';" />${i}`:i}function js(t){const e=_t.trim(),a=gt(t.imageUrl),s=t.stockStatus==="out_of_stock"?"rose":t.stockStatus==="low_stock"?"ochre":"pine",i=t.stockStatus==="out_of_stock"?"Out of stock":t.stockStatus==="low_stock"?"Low stock":"In stock",r=(t.compatibleModels||"").split(",").map(n=>n.trim()).filter(Boolean),o=Math.min(1,t.stockQty/Math.max(1,t.lowStockThreshold*4));return`<article class="pcard pcard--agro" data-key="${t.id}" data-id="${t.id}">
    <a class="pcard__photo" href="/products/item/${t.id}" tabindex="-1" aria-hidden="true">
      <span class="thumb thumb--xl">
        ${fa(a,t.name)}
      </span>
      <span class="pcard-gst-badge">${t.gstRate??"—"}% GST</span>
      <span class="pcard__flag" data-f="flag">${t.isActive?B(i,s):B("Inactive","faint")}</span>
    </a>
    <div class="pcard__name">
      <div class="pcard-brand-row">
        <span class="pcard-brand">${l(t.brandName||"Vels")}</span>
        <span class="mono pcard-sku">${Rt(t.sku,e)}</span>
      </div>
      <a href="/products/item/${t.id}" class="pcard-title-link"><b>${Rt(t.name,e)}</b></a>
      <div class="pcard-tags-row">
        <span class="tag pcard__cat" style="--c:var(--pine)">${l(t.categoryName||"Category")}</span>
        ${t.subcategoryName?`<span class="tag pcard__size">${l(t.subcategoryName)}</span>`:""}
      </div>

      <div class="pcard-specs-row">
        ${t.partNumber?`<span class="pcard-spec-chip">Part: <b>${l(t.partNumber)}</b></span>`:""}
        ${t.modelCode?`<span class="pcard-spec-chip">${l(t.modelCode)}</span>`:""}
        ${t.images?.length?`<span class="pcard-spec-chip">${t.images.length} photo${t.images.length>1?"s":""}</span>`:""}
      </div>

      ${r.length?`<div class="pcard-compat">
              <span class="pcard-compat-label">Fits:</span>
              <span class="pcard-compat-tags">
                ${r.slice(0,2).map(n=>`<span class="compat-pill">${l(n)}</span>`).join("")}
                ${r.length>2?`<span class="compat-more">+${r.length-2}</span>`:""}
              </span>
            </div>`:""}

      <div class="pcard-price-row">
        <div class="pcard-price-main">
          <span class="pcard-price-curr">${D(t.sellingPrice)}</span>
          ${t.mrp>t.sellingPrice?`<span class="pcard-price-mrp">${D(t.mrp)}</span>`:""}
          ${t.discountPct>0?`<span class="pcard-price-disc">${t.discountPct}% OFF</span>`:""}
        </div>
        ${t.wholesalePrice!=null?`<div class="pcard-dealer-price"><small>Dealer:</small> <b>${D(t.wholesalePrice)}</b></div>`:""}
      </div>
    </div>

    <div class="pcard__locs" role="list" aria-label="Product Inventory & HSN">
      <div class="pcard__loc" role="listitem">
        <span>Stock</span>
        <span class="meter"><span class="meter__fill" style="--c:var(--${s});transform:scaleX(${o})"></span></span>
        <b class="num">${k(t.stockQty)}</b>
      </div>
      <div class="pcard__loc" role="listitem">
        <span>Alert At</span>
        <span style="white-space:nowrap;">Min ${k(t.lowStockThreshold)}</span>
        <span class="mono" style="white-space:nowrap;">${l(t.hsnCode||"-")}</span>
      </div>
    </div>

    <div class="pcard__avail">
      <span><b class="num">${k(t.stockQty)}</b> units ready</span>
      <span>${t.weightKg??"—"} kg</span>
    </div>

    <div class="pcard__acts">
      <span class="pcard__adj" role="group" aria-label="Quick stock adjust">
        ${Ne("minus","Decrease stock by 1",'data-adj="-1"',"ibtn--sm")}
        <span class="pcard__dc"><b class="num">${k(t.stockQty)}</b><small>stock</small></span>
        ${Ne("plus","Increase stock by 1",'data-adj="1"',"ibtn--sm")}
      </span>
      <button type="button" class="ibtn ibtn--sm" data-gallery-id="${t.id}" title="Manage 1:1 product photos" aria-label="Manage gallery">${p("layers")}</button>
      <button type="button" class="ibtn ibtn--sm" data-stk-id="${t.id}" title="Adjust stock with reason" aria-label="Adjust stock">${p("swap")}</button>
      <button type="button" class="ibtn ibtn--sm btn-edit-prod" data-edit-id="${t.id}" title="Edit product" aria-label="Edit product">${p("edit")}</button>
      <button type="button" class="ibtn ibtn--sm btn-del-prod" data-del-id="${t.id}" title="Delete product" aria-label="Delete product">${p("trash")}</button>
    </div>
  </article>`}function Mt(){const t=N("catalog"),e=[["all","All"],...q.map(o=>[String(o.id),o.name])],s=q.find(o=>String(o.id)===W)?.subcategories||[];if(t.innerHTML=`${ct({eyebrow:"Vels Direct Catalog: Brand → Category → Sub-category → Product (No Variants)",title:"Machinery & Spares Catalog",stats:Pe(),actions:`<button type="button" class="btn btn--primary" id="btn-add-agro-prod">${p("plus")}<span>Add Product</span></button><button type="button" class="btn btn--ghost pc-export" data-do="export">${p("download")}<span>Export CSV</span></button>`})}
  <div class="pc-bar">
    <div class="chips pc-cats" role="group" aria-label="Category">
      ${e.map(([o,n])=>`<button type="button" class="chip" data-cat="${l(o)}" aria-pressed="${W===o}">${o==="all"?"":'<i class="dot" style="--c:var(--pine)"></i>'}${l(n)} <b data-cn="${l(o)}">0</b></button>`).join("")}
    </div>
    <div class="pc-tools">
      ${s.length?`<select id="prod-filter-sub" class="btn btn--ghost btn--sm" aria-label="Filter by sub-category">
               <option value="all">All Sub-categories</option>
               ${s.map(o=>`<option value="${o.id}" ${nt===String(o.id)?"selected":""}>${l(o.name)}</option>`).join("")}
             </select>`:""}
      <button type="button" class="chip pc-low" data-low aria-pressed="${ut}">${p("alert")}Low / Out <b data-k="low-n">0</b></button>
      <label class="search pc-search">${p("search")}<input type="search" placeholder="Name, SKU, part # or model…" aria-label="Search products" data-k="q" value="${l(_t)}" /></label>
      <button type="button" class="btn btn--ghost btn--sm pc-sort" data-k="sort" aria-haspopup="menu" aria-expanded="false">${p("filter")}<span>Sort: ${ie.find(o=>o[0]===G)?.[1]||"Priority"}</span>${p("down")}</button>
      ${Ye("View",[["grid","Grid"],["list","List"]],St,"pc-view")}
    </div>
  </div>
  <div class="pc-wrap" data-k="wrap" data-view="${St}">
    <div class="pc-lhead" aria-hidden="true"><span></span><span>Product</span><span>Inventory</span><span>Qty / Weight</span><span>Actions</span></div>
    <div class="pc-grid" data-k="grid"></div>
  </div>
  <p class="pc-foot" data-k="foot"></p>`,pa=ue(A(".pc-view",t),o=>Bs(o)),it(!1),F("q")?.addEventListener("input",o=>{_t=o.target.value,it(!0)}),m("#prod-filter-sub",t)?.addEventListener("change",o=>{nt=o.target.value||"all",it(!0)}),F("sort")?.addEventListener("click",o=>{const n=o.currentTarget;T(n),Ja(n,ie.map(([d,u,b])=>({label:b,checked:d===G,onSelect:()=>{if(d!==G){G=d;const g=A("span",n);g&&(g.textContent=`Sort: ${u}`),it(!0)}}})),{align:"end"})}),t.dataset.liveBound==="1")return;t.dataset.liveBound="1",t.addEventListener("click",o=>{const n=o.target;if(n.closest("#btn-add-agro-prod")){oe();return}const d=n.closest("[data-gallery-id]");if(d){o.stopPropagation();const f=v.find(c=>String(c.id)===d.dataset.galleryId);f&&ma(f);return}const u=n.closest("[data-stk-id]");if(u){o.stopPropagation();const f=v.find(c=>String(c.id)===u.dataset.stkId);f&&ba(f);return}const b=n.closest(".btn-edit-prod");if(b){o.stopPropagation();const f=v.find(c=>String(c.id)===b.dataset.editId);f&&oe(f);return}const g=n.closest(".btn-del-prod");if(g){o.stopPropagation();const f=v.find(c=>String(c.id)===g.dataset.delId);if(!f)return;ts(`Delete product "${f.name}" (${f.sku})? Products with existing orders cannot be deleted.`,"Delete Product","Delete",!0).then(c=>{c&&es(f.id).then(()=>(w(`Deleted "${f.name}"`,{ico:"trash"}),Q(!0))).catch(h=>w(h?.message||"Failed to delete product",{ico:"alert"}))});return}const O=n.closest("[data-adj]");if(O){const f=O.closest(".pcard"),c=v.find($=>String($.id)===f?.dataset.id);if(!c)return;const h=Number(O.dataset.adj||0);if(h<0&&c.stockQty<=0){w(`${c.name} is already out of stock`,{ico:"info"});return}Ze(c.id,{delta:h,reason:h>0?"Quick UI increment (+1)":"Quick UI decrement (-1)"}).then(()=>Q(!1)).catch($=>w($?.message||"Stock adjustment failed",{ico:"alert"}));return}const M=n.closest("[data-cat]");if(M){const f=M.dataset.cat||"all";W!==f&&(W=f,nt="all",Mt());return}const _=n.closest("[data-low]");if(_){ut=!ut,_.setAttribute("aria-pressed",String(ut)),it(!0);return}const H=n.closest("[data-do]");if(H){if(H.dataset.do==="export"){const f=["ID,SKU,Name,Brand,Category,Subcategory,MRP,SellingPrice,WholesalePrice,GST%,HSN,StockQty,Status",...v.map(C=>[C.id,`"${C.sku}"`,`"${(C.name||"").replace(/"/g,'""')}"`,`"${(C.brandName||"Vels").replace(/"/g,'""')}"`,`"${(C.categoryName||"").replace(/"/g,'""')}"`,`"${(C.subcategoryName||"").replace(/"/g,'""')}"`,C.mrp,C.sellingPrice,C.wholesalePrice??"",C.gstRate,`"${C.hsnCode||""}"`,C.stockQty,C.stockStatus].join(","))],c=new Blob([f.join(`
`)],{type:"text/csv;charset=utf-8;"}),h=URL.createObjectURL(c),$=document.createElement("a");$.href=h,$.download=`vels_products_${Date.now()}.csv`,$.click(),URL.revokeObjectURL(h),w("Products CSV exported!",{ico:"check"})}else H.dataset.do==="clear"&&(W="all",nt="all",se="all",_t="",ut=!1,Mt());return}const E=n.closest(".pcard");if(E&&!n.closest("a, button, input, label, select")){const f=window.navigateTo;typeof f=="function"?f(`/products/item/${E.dataset.id}`):oa(`/products/item/${E.dataset.id}`)}});let i=F("grid"),r=(o,n)=>{!o||!us.matches||Nt()||!bs.v||S.to(o,n&&St==="grid"?{y:-5,duration:.45,ease:"power3.out",overwrite:"auto"}:{y:0,duration:.5,ease:"power3.out",overwrite:"auto",clearProps:"transform"})};i.addEventListener("pointerover",o=>{let n=o.target.closest(".pcard");n!==X&&(r(X,!1),X=n,r(n,!0))}),i.addEventListener("pointerleave",()=>{r(X,!1),X=null})}function Ts(){y("[data-cn]",R).forEach(t=>{const e=t.dataset.cn||"all",a=ua(!1);t.textContent=String(e==="all"?a.length:a.filter(s=>String(s.categoryId)===e).length)}),y("[data-cat]",R).forEach(t=>t.setAttribute("aria-pressed",String(t.dataset.cat===W))),da(m('[data-k="low-n"]',R),String(v.filter(t=>t.stockStatus!=="in_stock").length))}function it(t){const e=F("grid");if(!e)return;const a=ua(!0),s=a.length?a.map(js).join(""):`<div class="card pc-empty">${v.length?V("No products match","Try another category, clear the search or turn off Low / Out.","search",`<button type="button" class="btn btn--ghost btn--sm" data-do="clear">${p("refresh")}Clear filters</button>`):V(mt?"Loading Vels catalog…":"No products yet",mt?"Fetching products, brands & categories from server…":'Click "Add Product" to create your first item under Brand → Category → Sub-category.',"box")}</div>`;X=null,t?pe(e,()=>{e.innerHTML=s}):e.innerHTML=s,!a.length&&t&&z(m(".pc-empty",e),{from:.92}),Ts();const i=F("foot");if(i){i.hidden=!a.length;const r=ie.find(o=>o[0]===G)?.[2]?.toLowerCase()||"priority";i.textContent=`Showing ${a.length} of ${x(v.length,"product")} · ${r}`}}function Fe(){it(!0),Ct(N("catalog"),Pe(),!0)}function Bs(t){if(t===St)return;St=t;let e=F("wrap"),a=y(".pcard",e),s=y(".pcard > *",e);S.killTweensOf(a),S.killTweensOf(s),S.set([a,s],{clearProps:"all"}),X=null;let i=Re.getState(a);e.dataset.view=t,Nt()||(Re.from(i,{duration:.35,ease:"power3.out",absolute:!1,onComplete:()=>S.set(a,{clearProps:"all"})}),t==="list"&&S.fromTo(A(".pc-lhead",e),{opacity:0,y:-6},{opacity:1,y:0,duration:.32,ease:"power3.out",clearProps:"transform,opacity"}))}function ha(){let t=N("catalog");Ct(t,Pe(),!1),pa?.place(!1),S.timeline().add(be(t),0).add(ht(y(".pc-cats > .chip, .pc-tools > *",t),{y:10,stagger:.03}),.12).add(me(y('.pcard, .pc-empty, .pc-wrap[data-view="list"] .pc-lhead',t),{y:28,stagger:.045}),.18).add(ht(y(".pc-foot",t),{y:6}),.6),Lt(y(".pcard .meter__fill",t),.5);const e=y(".pcard__photo .pcard__flag > .spill, .pcard__photo .pcard-gst-badge",t);e.length&&z(e,{from:.4,delay:.85,stagger:.08})}let I="",lt=30,Bt=0,Qe=0,ft=null;function ga(t,e){let a=ds(t.id,e),s=a.map((i,r)=>{let o=a.slice(Math.max(0,r-6),r+1);return Math.round(o.reduce((n,d)=>n+d,0)/o.length*10)/10});return{labels:a.map((i,r)=>J(ea()-(e-1-r)*ge)),series:[{name:"Units sold",values:a,tone:"pine"},{name:"7-day average",values:s,tone:"ochre",dashed:!0}]}}function Hs(t,e){let a=ea()-(e-1)*ge,s=0,i=0;return P.orders.forEach(r=>{r.createdAt<a||r.status==="cancelled"||r.lines.forEach(o=>{o.productId===t.id&&(s+=o.qty,i+=o.qty*o.price)})}),{units:s,rev:i}}const va=(t,e)=>{let a=te(t.id,e.id);return e.kind==="dc"?`Bin ${t.bin}${a?` · ${k(a)} reserved`:""}`:e.kind==="lab"?"QA hold and retained samples":a?`${k(a)} reserved`:e.city};function Es(t,e){return e==="kg"?`${xt(t*1e3)} g`:e==="L"?`${xt(t*1e3)} ml`:e==="rolls"?x(Math.round(t*1e3),"label"):x(t,"piece")}const ya=t=>P.batches.filter(e=>e.productId===t.id).sort((e,a)=>a.madeAt-e.madeAt),$a=t=>P.orders.filter(e=>is.includes(e.status)&&e.lines.some(a=>a.productId===t.id)).sort((e,a)=>e.shipBy-a.shipBy),wa=t=>t.bom.reduce((e,a)=>{let s=sa(a.materialId);return s&&a.per>0?Math.min(e,Math.floor(s.onHand/a.per)):e},1/0);function Ds(t){let e=P.products,a=e.indexOf(t),s=e.length,i=e[(a-1+s)%s],r=e[(a+1)%s],o=(t.price-t.cost)/t.price,n=(t.wholesale-t.cost)/t.wholesale,d=Math.max(1,bt(t));return`${ct({back:"/products/catalog",title:l(t.name),eyebrow:`${l(t.category)} · ${l(t.line)} line · ${l(t.size)}`,actions:`<span class="pi-nav" role="group" aria-label="Browse products"><a class="ibtn ibtn--sm" href="/products/item/${i.id}" data-dir="-1" aria-label="Previous: ${l(Y(i))}" title="Previous: ${l(Y(i))}">${p("chevL")}</a><span class="pi-pos">${a+1} of ${s}</span><a class="ibtn ibtn--sm" href="/products/item/${r.id}" data-dir="1" aria-label="Next: ${l(Y(r))}" title="Next: ${l(Y(r))}">${p("chevR")}</a></span>
      <button type="button" class="btn btn--primary" data-do="edit-prod">${p("edit")}<span>Edit Product</span></button><button type="button" class="btn btn--ghost" data-do="move">${p("swap")}<span>Move stock</span></button><button type="button" class="btn btn--ghost" data-do="order">${p("orders")}<span>New order</span></button>`})}
  <div class="pi-grid">
    <aside class="card pi-hero" aria-label="Product facts">
      <div class="pi-photo">${fe(t,"xl")}<span class="pcard__flag" data-i="flag" data-s=""></span></div>
      <div class="pi-about">
        <div class="pi-tags">
          <span class="tag" style="--c:var(--${ls[t.category]||"pine"})">${l(t.category)}</span>
          <span class="tag">${l(t.size||(t.hp?`${t.hp} HP`:"Standard"))}</span>
          <span class="tag" style="--c:var(--teal)">${t.gstPct||12}% GST Slab</span>
          ${t.active?B("On sale","sage"):B("Archived","faint")}
        </div>
        ${t.hp||t.hitch?`
          <div class="pi-specs-card">
            <h3 style="margin:0 0 8px; font-size:13px; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; color:var(--primary);">Agricultural Specifications</h3>
            <div class="pi-specs-grid">
              ${t.hp?`<div class="pi-spec-item"><dt>Horsepower</dt><dd>${t.hp} HP Rating</dd></div>`:""}
              ${t.driveType?`<div class="pi-spec-item"><dt>Drive Type</dt><dd>${t.driveType}</dd></div>`:""}
              ${t.hitch?`<div class="pi-spec-item"><dt>3-Point Hitch</dt><dd>${t.hitch}</dd></div>`:""}
              ${t.ptoRPM?`<div class="pi-spec-item"><dt>PTO Speed</dt><dd>${t.ptoRPM} RPM</dd></div>`:""}
              ${t.hsnCode?`<div class="pi-spec-item"><dt>HSN Code</dt><dd class="mono">${t.hsnCode}</dd></div>`:""}
              ${t.brand?`<div class="pi-spec-item"><dt>Brand / OEM</dt><dd>${l(t.brand)}</dd></div>`:""}
            </div>
            ${t.compatibleModels?.length?`
              <div style="margin-top:12px; padding-top:10px; border-top:1px dashed var(--line);">
                <dt style="font-size:11px; font-weight:700; text-transform:uppercase; color:var(--muted); margin-bottom:6px;">Compatible Machinery Models</dt>
                <div style="display:flex; flex-wrap:wrap; gap:6px;">
                  ${t.compatibleModels.map(u=>`<span class="tag" style="font-size:11px; background:var(--surface-2); border:1px solid var(--line);">${l(u)}</span>`).join("")}
                </div>
              </div>
            `:""}
          </div>
        `:""}
        <p class="pi-blurb">${l(t.blurb)}</p>
        <dl class="pi-ids">
          <div><dt>SKU</dt><dd class="mono">${l(t.sku)}</dd></div>
          <div><dt>Barcode</dt><dd class="mono pi-code">${p("barcode")}${l(t.barcode)}</dd></div>
          <div><dt>Bin</dt><dd>${l(t.bin)} · Coimbatore Main Hub</dd></div>
          <div><dt>Shelf life</dt><dd>${t.shelfMonths} months</dd></div>
          <div><dt>Reorder</dt><dd>At ${k(t.reorderAt)} · runs of ${k(t.reorderQty)}</dd></div>
        </dl>
        <div class="d-facts pi-money">
          <div><small>Retail price</small><b>${D(t.price)}</b><span>${D(t.price-t.cost)} a unit</span></div>
          <div><small>Wholesale</small><b>${D(t.wholesale)}</b><span>${ae(n)} margin</span></div>
          <div><small>Unit cost</small><b>${D(t.cost)}</b><span>Materials and fill</span></div>
          <div><small>Retail margin</small><b>${ae(o)}</b><span>Before shipping</span></div>
        </div>
      </div>
    </aside>
    <div class="pi-main">
      <section class="card pi-stock" aria-labelledby="pist-t">
        <header class="card__head"><div><h2 class="card__title" id="pist-t">Stock</h2><p class="card__sub">Finished units on the shelves, by location</p></div>
          <div class="card__tools"><button type="button" class="btn btn--ghost btn--sm" data-do="move">${p("swap")}Move stock</button></div></header>
        <dl class="pi-figs">
          <div class="pi-fig"><dt>On hand</dt><dd><b class="num" data-if="onhand">0</b><small>units</small></dd></div>
          <div class="pi-fig"><dt>Reserved</dt><dd><b class="num" data-if="res">0</b><small>on open orders</small></dd></div>
          <div class="pi-fig"><dt>Available</dt><dd><b class="num" data-if="avail">0</b><small>free to sell</small></dd></div>
          <div class="pi-fig" data-i="cover-fig"><dt>Cover</dt><dd><b class="num" data-if="cover">0</b><small>days at the 30-day pace</small></dd></div>
        </dl>
        <div class="pi-locs">${P.locations.map(u=>`<div class="pi-loc">${Ut(Ns[u.kind],Ee[u.kind])}<span class="pi-loc__txt"><b>${l(u.name)}</b><small data-il="${u.id}">${l(va(t,u))}</small></span>
          <span class="meter pi-loc__meter">${Pt(bt(t,u.id)/d,Ee[u.kind],`data-im="${u.id}"`)}</span><b class="num pi-loc__n" data-if="loc-${u.id}">0</b>
          <button type="button" class="btn btn--ghost btn--xs pi-loc__adj" data-adjust="${u.id}" aria-label="Adjust stock at ${l(u.name)}">${p("edit")}Adjust</button></div>`).join("")}</div>
      </section>
      <section class="card pi-sales" aria-labelledby="pis-t">
        <header class="card__head"><div><h2 class="card__title" id="pis-t">Units sold</h2><p class="card__sub" data-i="sales-sub"></p></div>
          <div class="card__tools">${Ye("Range",[["30","30 days"],["90","90 days"]],String(lt),"pi-range")}</div></header>
        <div class="pi-chart" data-i="chart"></div>
        <div class="legend pi-legend"><span><i class="tone--pine"></i>Units sold a day</span><span><i class="tone--ochre"></i>7-day average</span></div>
      </section>
      <div class="pi-pair">
        <section class="card" aria-labelledby="pib-t"><header class="card__head"><div><h2 class="card__title" id="pib-t">Batches</h2><p class="card__sub" data-i="batches-sub"></p></div>
          <div class="card__tools"><a class="btn btn--ghost btn--xs" href="/products/batches">${p("layers")}All lots</a></div></header><div class="rows" data-i="batches"></div></section>
        <section class="card" aria-labelledby="pio-t"><header class="card__head"><div><h2 class="card__title" id="pio-t">Open orders</h2><p class="card__sub" data-i="orders-sub"></p></div>
          <div class="card__tools"><button type="button" class="btn btn--ghost btn--xs" data-do="order">${p("plus")}New order</button></div></header><div class="rows" data-i="orders"></div></section>
      </div>
      <div class="pi-pair">
        <section class="card" aria-labelledby="pim-t"><header class="card__head"><div><h2 class="card__title" id="pim-t">Recent movements</h2><p class="card__sub">Every unit in or out, newest first</p></div></header><div class="rows" data-i="moves"></div></section>
        <section class="card" aria-labelledby="pibom-t"><header class="card__head"><div><h2 class="card__title" id="pibom-t">Bill of materials</h2><p class="card__sub" data-i="bom-sub"></p></div></header><div class="rows" data-i="bom"></div></section>
      </div>
    </div>
  </div>`}function Us(t){let e=ya(t);return e.length?e.map(a=>{let s=K(a),i=et(a);return`<div class="row pi-batch" data-key="${a.id}"><a class="row__txt" href="/products/batches/${a.id}"><b class="mono">${l(a.lot)}</b><small>${i>0&&i<=90?`Expires ${J(a.expiresAt)} · <span class="pb-d pb-d--${Tt(a)}">${i} d left</span>`:i<=0?'<span class="pb-d pb-d--rose">Past its date</span>':`Made ${J(a.madeAt)} · expires ${new Date(a.expiresAt).toLocaleDateString("en-US",{month:"short",year:"numeric"})}`}</small></a>
      <span class="row__end"><b class="num">${k(a.left)}</b>of ${k(a.qty)}</span>${B(ye[s],ve[s])}${ca(a)}</div>`}).join(""):V("No batches yet","Make one and it shows here while it waits on QA.","flask")}function Fs(t){let e=$a(t);return e.length?e.map(a=>{let s=a.lines.filter(i=>i.productId===t.id).reduce((i,r)=>i+r.qty,0);return`<a class="row" href="/orders/all/${a.id}" data-key="${a.id}">${$e(a.customerId,"md")}<span class="row__txt"><b>${l(rs(a.customerId)?.name??"")}</b><small><span class="mono">${l(a.number)}</span> · ${x(s,"unit")} · ship by ${os(a.shipBy).toLowerCase()}</small></span>${ns(a.status)}</a>`}).join(""):V("No open orders","Nothing is waiting on this product right now.","orders")}function Qs(t){let e=P.moves.filter(a=>a.itemId===t.id).slice(0,7);return e.length?e.map(a=>{let[s,i]=na[a.kind];return`<div class="row" data-key="${a.id}">${Ut(s,i,"sm")}<span class="row__txt"><b>${l(aa[a.kind])}${a.kind==="transfer"?a.qty<0?" out":" in":""}</b><small>${Ls(a.ref)?`<span class="mono">${l(a.ref)}</span>`:l(a.ref)} · ${l(we(a.locId)?.name??"")}</small></span>
      <span class="row__end"><b class="${a.qty>=0?"pp-up":"pp-down"}">${a.qty>=0?"+":"−"}${k(Math.abs(a.qty))}</b>${ke(a.at)}</span></div>`}).join(""):V("No movements yet","Sales, released lots and adjustments land here.","layers")}function Vs(t){let e=wa(t);return t.bom.length?t.bom.map(a=>{let s=sa(a.materialId);if(!s)return"";let i=a.per>0?Math.floor(s.onHand/a.per):1/0,r=i===e;return`<a class="row pi-bom${r?" is-limit":""}" href="/purchasing/materials/${s.id}" data-key="${s.id}">${Ut(s.kind==="Ingredient"?"drop":"box",s.kind==="Ingredient"?"teal":"ocean","sm")}<span class="row__txt"><b>${l(s.name)}</b><small><span class="mono">${l(s.code)}</span> · ${Es(a.per,s.unit)} a unit</small></span>
      <span class="row__end"><b class="num">${xt(s.onHand)} ${l(s.unit)}</b>${isFinite(i)?`${r?"limits at ":"enough for "}${k(i)}`:""}</span></a>`}).join(""):V("No bill of materials","Add the ingredients and packaging one unit uses.","drop")}function rt(t,e=!1){let a=at(I);if(!a)return;let s=N("item"),i=o=>t==="all"||t.includes(o),r=(o,n)=>{let d=m(`[data-i="${o}"]`,s);d&&(e?d.innerHTML=n:pe(d,()=>{d.innerHTML=n}))};if(i("figs")){let o=m('[data-i="flag"]',s);o&&o.dataset.s!==De(a)&&(o.dataset.s=De(a),o.innerHTML=qs(a),e||z(o.firstElementChild,{from:.4}));let n=za(a);[["onhand",bt(a)],["res",te(a.id)],["avail",Ka(a)],["cover",isFinite(n)?Math.max(0,n):-1],...P.locations.map(u=>[`loc-${u.id}`,bt(a,u.id)])].forEach(([u,b])=>{let g=m(`[data-if="${u}"]`,s);if(!g)return;if(b<0){g.textContent="—",g.dataset.v="-1";return}let O=Number(g.dataset.v??NaN);g.dataset.v=String(b),e?Ae(g,b,k,{from:0,duration:1.3,delay:.3}):O!==b&&(Ae(g,b,k,{duration:.8}),ce(g))}),A('[data-i="cover-fig"]',s).dataset.tone=Is(a,n);let d=Math.max(1,bt(a));P.locations.forEach(u=>{e||la(m(`[data-im="${u.id}"]`,s),bt(a,u.id)/d);let b=m(`[data-il="${u.id}"]`,s);b&&(b.textContent=va(a,u))})}if(i("chart")){let o=Hs(a,lt);if(A('[data-i="sales-sub"]',s).textContent=`${x(o.units,"unit")} in ${lt} days · ${xt(o.units/lt)} a day · ${ee(o.rev)}`,!e&&ft){let n=ga(a,lt);ft.update(n.series,n.labels)}}if(i("batches")){let o=ya(a);A('[data-i="batches-sub"]',s).textContent=`${x(o.length,"lot")} · ${x(o.filter(n=>n.status==="released").reduce((n,d)=>n+d.left,0),"unit")} left in released lots`,r("batches",Us(a))}if(i("orders")){let o=$a(a);A('[data-i="orders-sub"]',s).textContent=o.length?`${x(o.length,"order")} holding ${x(te(a.id),"unit")}`:"None waiting",r("orders",Fs(a))}if(i("moves")&&r("moves",Qs(a)),i("bom")){let o=wa(a);A('[data-i="bom-sub"]',s).textContent=isFinite(o)?`Per unit · the lab can make ${k(o)} more`:"Per unit",r("bom",Vs(a))}}function ne(t){const e=N("item");if(!e)return;const a=v.findIndex(b=>b.id===t.id),s=v.length||1,i=v[(a-1+s)%s],r=v[(a+1)%s],o=gt(t.imageUrl),n=t.stockStatus==="out_of_stock"?"rose":t.stockStatus==="low_stock"?"ochre":"pine",d=Array.isArray(t.specifications)?t.specifications:t.specifications?Object.entries(t.specifications).map(([b,g])=>({label:b,value:String(g)})):[],u=(t.compatibleModels||"").split(",").map(b=>b.trim()).filter(Boolean);e.innerHTML=`${ct({back:"/products/catalog",title:l(t.name),eyebrow:`${l(t.brandName||"Vels")} → ${l(t.categoryName||"Category")}${t.subcategoryName?` → ${l(t.subcategoryName)}`:""}`,actions:`${i&&r&&s>1?`<span class="pi-nav" role="group" aria-label="Browse products">
             <a class="ibtn ibtn--sm" href="/products/item/${i.id}" data-dir="-1" title="${l(i.name)}">${p("chevL")}</a>
             <span class="pi-pos">${a+1} of ${s}</span>
             <a class="ibtn ibtn--sm" href="/products/item/${r.id}" data-dir="1" title="${l(r.name)}">${p("chevR")}</a>
           </span>`:""}
      <button type="button" class="btn btn--ghost" data-do="gallery-prod">${p("layers")}<span>1:1 Gallery (${t.images?.length||0})</span></button>
      <button type="button" class="btn btn--ghost" data-do="stk-prod">${p("swap")}<span>Adjust Stock</span></button>
      <button type="button" class="btn btn--primary" data-do="edit-prod">${p("edit")}<span>Edit Product</span></button>`})}
  <div class="pi-grid">
    <aside class="card pi-hero" aria-label="Product facts">
      <div class="pi-photo">
        <span class="thumb thumb--xl">
          ${fa(o,t.name)}
        </span>
        <span class="pcard__flag" data-i="flag">
          ${B(t.stockStatus==="out_of_stock"?"Out of stock":t.stockStatus==="low_stock"?"Low stock":"In stock",n)}
        </span>
      </div>
      <div class="pi-about">
        <div class="pi-tags">
          <span class="tag" style="--c:var(--pine)">${l(t.brandName||"Vels")}</span>
          <span class="tag">${l(t.categoryName||"Category")}</span>
          ${t.subcategoryName?`<span class="tag">${l(t.subcategoryName)}</span>`:""}
          <span class="tag" style="--c:var(--teal)">${t.gstRate??"—"}% GST</span>
          ${t.isActive?B("Active","sage"):B("Inactive","faint")}
        </div>
        ${t.description?`<p class="pi-blurb">${l(t.description)}</p>`:""}
        <dl class="pi-ids">
          <div><dt>SKU</dt><dd class="mono">${l(t.sku)}</dd></div>
          <div><dt>Part Number</dt><dd class="mono">${l(t.partNumber||"-")}</dd></div>
          <div><dt>Model Code</dt><dd>${l(t.modelCode||"-")}</dd></div>
          <div><dt>HSN Code</dt><dd class="mono">${l(t.hsnCode||"-")}</dd></div>
          <div><dt>Weight / Dims</dt><dd>${t.weightKg??"—"} kg · ${t.lengthCm??"—"}×${t.widthCm??"—"}×${t.heightCm??"—"} cm</dd></div>
        </dl>
        <div class="d-facts pi-money">
          <div><small>MRP</small><b>${D(t.mrp)}</b><span>${t.discountPct}% discount</span></div>
          <div><small>Selling Price</small><b>${D(t.sellingPrice)}</b><span>GST ${t.gstRate??"—"}%</span></div>
          <div><small>Dealer Price</small><b>${t.wholesalePrice!=null?D(t.wholesalePrice):"-"}</b><span>Wholesale tier</span></div>
          <div><small>Stock On Hand</small><b>${k(t.stockQty)} units</b><span>Alert at ${t.lowStockThreshold}</span></div>
        </div>
      </div>
    </aside>
    <div class="pi-main">
      <section class="card" style="padding:18px;">
        <header class="card__head">
          <div>
            <h2 class="card__title">Technical Specifications & Compatibility</h2>
            <p class="card__sub">Direct single-SKU product attributes (No Variants)</p>
          </div>
          <div class="card__tools">
            <button type="button" class="btn btn--ghost btn--sm" data-do="stk-prod">${p("swap")}<span>Adjust Stock (${t.stockQty})</span></button>
          </div>
        </header>
        ${d.length?`<div class="pi-specs-grid" style="margin-bottom:14px;">
                 ${d.map(b=>`<div class="pi-spec-item"><dt>${l(b.label)}</dt><dd>${l(b.value)}</dd></div>`).join("")}
               </div>`:'<p style="font-size:13px; color:var(--muted);">No technical specifications added yet.</p>'}
        ${u.length?`<div style="margin-top:10px; padding-top:10px; border-top:1px dashed var(--line);">
                 <div style="font-size:11px; font-weight:700; text-transform:uppercase; color:var(--muted); margin-bottom:6px;">Compatible Machinery Models</div>
                 <div style="display:flex; flex-wrap:wrap; gap:6px;">
                   ${u.map(b=>`<span class="tag">${l(b)}</span>`).join("")}
                 </div>
               </div>`:""}
      </section>
      <section class="card" style="padding:18px;">
        <header class="card__head">
          <div>
            <h2 class="card__title">Product 1:1 Gallery (${t.images?.length||0} / 8)</h2>
            <p class="card__sub">Persisted square images stored in database binary storage</p>
          </div>
          <div class="card__tools">
            <button type="button" class="btn btn--ghost btn--sm" data-do="gallery-prod">${p("layers")}<span>Manage Gallery</span></button>
          </div>
        </header>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(110px, 1fr)); gap:12px;">
          ${t.images?.length?t.images.map(b=>`
                  <div style="border:1px solid ${b.isPrimary?"#009140":"var(--border, #e2e8f0)"}; border-radius:10px; padding:6px; text-align:center;">
                    <img src="${l(gt(b.imageUrl))}" alt="${l(t.name)}" style="width:100%; aspect-ratio:1/1; object-fit:cover; border-radius:8px;" />
                    <small style="display:block; margin-top:4px; color:var(--muted);">${b.isPrimary?"Primary":`#${b.sortOrder+1}`}</small>
                  </div>
                `).join(""):'<p style="font-size:13px; color:var(--muted);">No gallery images uploaded yet.</p>'}
        </div>
      </section>
    </div>
  </div>`}function Ve(t){let e=N("item");const a=v.find(r=>String(r.id)===String(t));if(a){I=String(a.id),ft=null,ne(a);return}if(/^\d+$/.test(String(t))){I=String(t),e.innerHTML=`${ct({back:"/products/catalog",eyebrow:"Products",title:"Loading product…"})}`,It(Number(t)).then(r=>{v.some(o=>o.id===r.id)||v.push(r),ne(r)}).catch(()=>{e.innerHTML=`${ct({back:"/products/catalog",eyebrow:"Products",title:"Product not found"})}<section class="card">${V("That product isn’t in the catalog","It may have been removed. Pick another from the catalog.","box",`<a class="btn btn--ghost btn--sm" href="/products/catalog">${p("back")}Back to the catalog</a>`)}</section>`});return}let s=at(t);if(I=s?t:"",ft=null,!s){e.innerHTML=`${ct({back:"/products/catalog",eyebrow:"Products",title:"Product not found"})}<section class="card">${V("That product isn’t in the catalog","It may have been removed. Pick another from the catalog.","box",`<a class="btn btn--ghost btn--sm" href="/products/catalog">${p("back")}Back to the catalog</a>`)}</section>`;return}e.innerHTML=Ds(s);let i=ga(s,lt);ft=ys(A('[data-i="chart"]',e),{labels:i.labels,series:i.series,format:r=>xt(r),height:230,label:`Units of ${Y(s)} sold a day`}),ue(A(".pi-range",e),r=>{lt=Number(r),rt(["chart"])}),rt("all",!0),Xe(e)}function Ws(){N("item").addEventListener("click",t=>{let e=t.target,a=e.closest("[data-dir]");if(a){Bt=Number(a.dataset.dir),T(a);return}let s=e.closest("[data-adjust]");if(s){T(s),Za(I,s);let n=m('#modal select[name="loc"]');n&&(n.value=s.dataset.adjust);return}let i=e.closest("[data-rel]");if(i){T(i),de(i.dataset.rel);return}let r=e.closest("[data-hold]");if(r){T(r),xe(r.dataset.hold,r);return}let o=e.closest("[data-do]");if(!(!o||!I)){const n=v.find(d=>String(d.id)===String(I));if(o.dataset.do==="edit-prod"){n&&oe(n);return}if(o.dataset.do==="stk-prod"){n&&ba(n);return}if(o.dataset.do==="gallery-prod"){n&&ma(n);return}T(o),o.dataset.do==="order"?gs({productId:I},o):o.dataset.do==="move"?vs({from:"dc",to:"shop",productId:I},o):o.dataset.do==="batch"&&Je(I,o)}})}function We(t){let e=N("item"),a=S.timeline().add(be(e),0);t||a.add(me(y(".pi-hero, .pi-main .card, :scope > .card",e),{stagger:.06}),.06),a.add(ht(y(".pi-loc, .pi-fig, .pi-main .rows > *",e).slice(0,34),{y:10,stagger:.022}),t?.08:.32),Lt(y(".pi-main .meter__fill",e),t?.15:.45),ft?.play(t?.12:.45),z(y('[data-i="flag"] > .spill',e),{from:.4,delay:.7})}function Gs(t,e){let a=vt;if(a==="catalog"&&j("catalog")&&(re=window.scrollY),Aa("item"),U.has("item")||(U.add("item"),Ws()),!e&&a==="item"&&t===I)return;let s=N("item"),i=Bt;Bt=0;let r=++Qe;if(!e&&a==="item"&&i&&!Nt()){S.to(s,{x:-32*i,opacity:0,duration:.18,ease:"power2.in",overwrite:!0,onComplete:()=>{r===Qe&&(Ve(t),window.scrollTo({top:0}),S.fromTo(s,{x:32*i,opacity:0},{x:0,opacity:1,duration:.5,ease:"power3.out",clearProps:"transform,opacity"}),We(!0))}});return}S.set(s,{clearProps:"transform,opacity"}),Ve(t),(a!=="item"||!e)&&window.scrollTo({top:0}),We(!1)}const ka=[["all","All"],["quarantine","In QA"],["released","Released"],["hold","On hold"],["expired","Expired"]];let tt="all",yt="",Ht=null;var $t="";function Et(){let t=P.batches.filter(i=>i.status==="quarantine"),e=P.batches.filter(i=>i.status==="hold"),a=Ya(),s=a[0];return[{key:"qa",icon:"flask",label:"Waiting on QA",value:t.length,badge:x(t.reduce((i,r)=>i+r.qty,0),"unit"),tone:"plain",ico:"ocean"},{key:"rel",icon:"shield",label:"Units in released lots",value:P.batches.filter(i=>K(i)==="released").reduce((i,r)=>i+r.left,0),ico:"sage"},{key:"exp",icon:"calX",label:`Expiring in ${P.settings.prefs.expiryWarnDays} days`,value:a.length,badge:s?`next in ${x(et(s),"day")}`:"none soon",tone:s&&et(s)<30?"bad":s?"warn":"good",ico:"ochre"},{key:"hold",icon:"pause",label:"On hold",value:e.length,badge:x(e.reduce((i,r)=>i+r.left,0),"unit"),tone:e.length?"warn":"plain",ico:"rose"}]}function zs(){let t=yt.trim().toLowerCase();return P.batches.filter(e=>{let a=at(e.productId);return(tt==="all"||K(e)===tt)&&(!t||`${e.lot} ${a?`${Y(a)} ${a.sku}`:""}`.toLowerCase().includes(t))}).sort((e,a)=>a.madeAt-e.madeAt)}function Ks(t){let e=at(t.productId);e||(e={id:t.productId,name:t.productName||"Agricultural Machinery",size:"Heavy Spec",photo:"",image:"",sku:t.lot||"AGRO"});let a=K(t),s=et(t),i=yt.trim(),r=Math.max(1,(t.expiresAt-t.madeAt)/ge),o=ia(t.chemistId);return`<tr class="is-link" data-key="${t.id}" data-open="${t.id}">
    <td class="a-t"><span class="prod">${fe(e,"sm")}<span><b>${Rt(e.name,i)}</b><small>${l(e.size)}</small></span></span></td>
    <td class="a-s"><a class="mono pb-lot" href="/products/batches/${t.id}">${Rt(t.lot,i)}</a><small class="pb-made-s">Made ${J(t.madeAt)}</small></td>
    <td class="a-h pb-made">${J(t.madeAt,!0)}</td>
    <td class="a-m"><span class="pb-exp"><span><b>${J(t.expiresAt,!0)}</b><small class="pb-d pb-d--${a==="expired"?"rose":Tt(t)}">${s<=0?"Expired":`${k(s)} d left`}</small></span><span class="meter">${Pt(s/r,a==="expired"?"rose":Tt(t))}</span></span></td>
    <td class="a-p r"><span class="pb-qty"><span><b class="num">${k(t.left)}</b> of ${k(t.qty)}</span><span class="meter">${Pt(t.left/Math.max(1,t.qty),"teal")}</span></span></td>
    <td class="a-h"><span class="pb-chem">${$e(t.chemistId,"sm")}<span>${l(o?.name?.split(" ")[0]??"QC")}</span></span></td>
    <td class="a-r">${B(ye[a],ve[a])}</td>
    <td class="a-x r">${ca(t)}</td>
  </tr>`}function Xs(){let t=N("batches");t.innerHTML=`${ct({eyebrow:"Production lots · QA release and expiry",title:"Batches",stats:Et(),actions:`<button type="button" class="btn btn--primary magnetic" data-do="make">${p("flask")}Make a batch</button>`})}
  <section class="card pb-card" aria-label="Production lots">
    <div class="toolbar pb-bar">
      <div class="seg pb-seg" role="group" aria-label="Status"><span class="seg__pill" aria-hidden="true"></span>${ka.map(([e,a])=>`<button type="button" class="seg__btn" data-value="${e}" aria-pressed="${e===tt}">${l(a)}<b class="pb-n" data-bn="${e}">0</b></button>`).join("")}</div>
      <span class="toolbar__spacer"></span>
      <label class="search pb-search">${p("search")}<input type="search" placeholder="Lot or product…" aria-label="Search lots" data-k="bq" /></label>
    </div>
    <div class="table-wrap"><table class="table table--stack pb-table">
      <thead><tr><th scope="col">Product</th><th scope="col">Lot</th><th scope="col">Made</th><th scope="col">Expires</th><th scope="col" class="r">Left</th><th scope="col">Chemist</th><th scope="col">Status</th><th scope="col" class="r"><span class="sr">Action</span></th></tr></thead>
      <tbody data-k="btable"></tbody>
    </table></div>
    <div class="pb-more" data-k="bmore" hidden></div>
    <div data-k="bempty"></div>
  </section>`,Xe(t),Ht=ue(A(".pb-seg",t),e=>{tt=e,dt=12,ot(!0)}),F("bq").addEventListener("input",e=>{yt=e.target.value,dt=12,ot(!0)}),ot(!1),t.addEventListener("click",e=>{let a=e.target,s=a.closest("[data-rel]");if(s){T(s),$t=s.dataset.rel,de($t);return}let i=a.closest("[data-hold]");if(i){T(i),xe(i.dataset.hold,i);return}let r=a.closest("[data-do]");if(r){T(r),r.dataset.do==="make"?Je(void 0,r):r.dataset.do==="bmore"?(dt+=12,ot(!0)):r.dataset.do==="bclear"&&(tt="all",yt="",A('[data-k="bq"]',t).value="",Ht?.select("all",{silent:!0}),ot(!0));return}if(a.closest("a, button, input, label"))return;let o=a.closest("tr[data-open]");o&&window.navigateTo(`/products/batches/${o.dataset.open}`)})}var dt=12;function ot(t){let e=zs(),a=F("btable"),s=e.slice(0,dt),i=s.map(Ks).join(""),r=F("bmore");r.hidden=e.length<=dt,r.innerHTML=`<button type="button" class="btn btn--ghost btn--sm" data-do="bmore">Show more <span class="pb-more-n">${k(Math.min(12,e.length-dt))} of ${k(e.length-dt)}</span></button>`,t?pe(a,()=>{a.innerHTML=i}):a.innerHTML=i,a.closest(".table-wrap").hidden=!s.length;let o=F("bempty");o.innerHTML=s.length?"":P.batches.length?V(tt==="expired"&&!yt.trim()?"No expired lots":"No lots match",tt==="expired"&&!yt.trim()?"Every lot on the shelves is in date. Lots past their date show here.":"Try another status or clear the search.",tt==="expired"?"calX":"search",`<button type="button" class="btn btn--ghost btn--sm" data-do="bclear">${p("refresh")}Show every lot</button>`):V("No batches yet","Make a batch and it waits here for QA.","flask",`<button type="button" class="btn btn--primary btn--sm" data-do="make">${p("flask")}Make a batch</button>`),!s.length&&t&&z(o.firstElementChild,{from:.92}),ka.forEach(([n])=>{let d=m(`[data-bn="${n}"]`,R);d&&(d.textContent=String(n==="all"?P.batches.length:P.batches.filter(u=>K(u)===n).length))}),Ht?.place(!1),$t&&=(z(m(`tr[data-key="${$t}"] .spill`,a),{from:.4}),"")}function Ys(){let t=N("batches");Ct(t,Et(),!1),Ht?.place(!1),S.timeline().add(be(t),0).add(me(y(".pb-card",t)),.1).add(ht(y(".pb-bar > *",t),{y:8,stagger:.05}),.2).add(ht(y(".pb-table thead tr, .pb-table tbody tr",t).slice(0,16),{y:10,stagger:.03}),.28),Lt(y(".pb-table .meter__fill",t),.45)}let L="",le="";var Dt="";const Ge=new Map,Ft=t=>{let e=Ge.get(t);return e||Ge.set(t,e=new Set),e},Ce=t=>[["torque","Torque & fastener check","Critical chassis & gearbox bolts torqued to OEM spec"],["fitment","PTO & linkage alignment","Spline runout and 3-point hitch clearance within tolerance"],["finish","Surface & seal integrity","No weld porosity, oil seepage, or protective coating defects"],["pack","Parts & kit count","All fasteners, pins, manuals & labels verified against BOM"]];function Sa(t){let e=K(t);if(e==="quarantine")return"";let[a,s,i]=e==="released"?["Released","QA passed","sage"]:e==="hold"?["On hold","Off sale","rose"]:["Expired","Do not sell","slate"];return`<span class="pb-stamp__ink" style="--c:var(--${i})"><span class="pb-stamp__ring" aria-hidden="true"></span>${a}<small>${s}</small></span>`}function _a(t){let e=K(t),a=ia(t.chemistId);return`${B(ye[e],ve[e])}<span class="pb-chip">${$e(t.chemistId,"xs")}Made by ${l(a?.name??"the lab")}</span><span class="pb-chip">${p("warehouse")}${l(we(t.locId)?.name??"")}</span>`}function xa(t,e){let a=et(t);return`<div><small>Made on</small><b>${J(t.madeAt,!0)}</b><span>${ke(t.madeAt)}</span></div>
    <div><small>Expires</small><b>${J(t.expiresAt,!0)}</b><span class="pb-d pb-d--${Tt(t)}">${a<=0?"Past its date":`in ${x(a,"day")}`}</span></div>
    <div><small>Run size</small><b>${x(t.qty,"unit")}</b><span>${ee(t.qty*e.cost)} at cost</span></div>
    <div><small>Left</small><b>${x(t.left,"unit")}</b><span>${t.status==="quarantine"?"Not on sale until released":`${ee(t.left*e.price)} at retail`}</span></div>`}function Pa(t,e){let a=K(t),s=Ce();if(a==="quarantine"){let i=Ft(t.id),r=s.filter(([o])=>i.has(o)).length;return`<div class="pb-qahead"><h3>QA checklist</h3><b class="num" data-qan>${r} of ${s.length}</b></div>
      <span class="meter pb-qameter">${Pt(r/s.length,"good","data-qam")}</span>
      <ul class="pb-qa">${s.map(([o,n,d])=>`<li><label class="pb-check"><input type="checkbox" class="check" data-qa="${o}"${i.has(o)?" checked":""} /><span><b>${l(n)}</b><small>${l(d)}</small></span></label></li>`).join("")}</ul>
      ${t.note?`<p class="note">${p("info")}<span>${l(t.note)}</span></p>`:""}`}return a==="released"?`<h3>QA</h3><p class="note">${p("shield")}<span>Passed ${s.map(([,i])=>i.toLowerCase()).join(", ").replace(/, ([^,]*)$/," and $1")}. Signed off by <b>QC Inspector</b>.</span></p>`:a==="hold"?`<h3>Why it’s on hold</h3><p class="note note--warn">${p("alert")}<span>${l(t.note??"No reason recorded.")}</span></p>`:`<h3>Past its date</h3><p class="note note--warn">${p("calX")}<span>Pull any units left and record them as damaged.</span></p>`}function Ca(t){let e=P.moves.filter(i=>i.ref===t.lot),a=Math.max(0,t.qty-t.left),s=a/Math.max(1,t.qty);return`<h3>Where its units went</h3>
    <div class="pb-drawn"><span>${k(a)} of ${x(t.qty,"unit")} shipped or drawn down</span><b class="num">${ae(s)}</b></div>
    <span class="meter">${Pt(s,"pine")}</span>
    <div class="rows">${e.length?e.map(i=>{let[r,o]=na[i.kind];return`<div class="row">${Ut(r,o,"sm")}<span class="row__txt"><b>${l(aa[i.kind])}</b><small>${l(we(i.locId)?.name??"")} · ${ke(i.at)}</small></span><span class="row__end"><b class="${i.qty>=0?"pp-up":"pp-down"}">${i.qty>=0?"+":"−"}${k(Math.abs(i.qty))}</b></span></div>`}).join(""):`<p class="pb-none">${t.status==="quarantine"?"Nothing yet — its units join stock at Coimbatore Main Hub when QA releases the lot.":"Nothing logged under this lot in the last six weeks. Orders draw on the oldest lots first."}</p>`}</div>`}function Ma(t,e){let a=K(t),s=`<a class="btn btn--ghost" href="/products/item/${e.id}">${p("box")}Open product</a>`;if(a==="quarantine"){let i=Ce(),r=i.filter(([n])=>Ft(t.id).has(n)).length,o=r===i.length;return`<button type="button" class="btn btn--primary" data-drel ${o?"":"disabled"}>${p("shield")}Release lot</button>${s}<span class="pb-hint" data-hint>${o?"Every check passed":`Tick ${i.length-r} more to release`}</span>`}return a==="hold"?`<button type="button" class="btn btn--primary" data-drel>${p("shield")}Release lot</button>${s}`:a==="released"&&t.left>0?`<button type="button" class="btn btn--ghost" data-dhold>${p("pause")}Put on hold</button>${s}`:s}function Zs(t,e){return`<header class="d-head pb-dhead">${fe(e,"lg")}<div class="pb-dtitle"><h2 class="mono">${l(t.lot)}</h2><small>${l(Y(e))} · <span class="mono">${l(e?.sku||"")}</span></small></div><span class="pb-stamp" data-ds="stamp">${Sa(t)}</span></header>
    <div class="d-pills" data-ds="pills">${_a(t)}</div>
    <div class="d-facts" data-ds="facts">${xa(t,e)}</div>
    <section class="d-sec" data-ds="qa">${Pa(t)}</section>
    <section class="d-sec" data-ds="went">${Ca(t)}</section>
    <div class="d-actions" data-ds="acts">${Ma(t,e)}</div>`}function Js(t){let e=At(t),a=e?at(e.productId):void 0;if(!e||!a){w("That lot isn’t on file any more",{ico:"info"}),history.replaceState(null,"","/products/batches");return}L=t,le=e.status;let{el:s}=Ga(Zs(e,a),{label:`Lot ${e.lot}`,onClose:()=>{L="",location.pathname.startsWith("/products/batches/")&&history.replaceState(null,"","/products/batches")}});Lt(y(".meter__fill",s),.3),s.addEventListener("change",i=>{let r=i.target.closest("[data-qa]");if(!r)return;let o=Ft(L);r.checked?o.add(r.dataset.qa):o.delete(r.dataset.qa),r.checked&&z(r,{from:.5}),ti(s)}),s.addEventListener("click",i=>{let r=i.target,o=r.closest("[data-drel]");if(o&&!o.disabled){T(o),Dt=L,$t=L,de(L);return}let n=r.closest("[data-dhold]");n&&(T(n),xe(L,n))})}function ti(t){let e=At(L),a=e?at(e.productId):void 0;if(!e||!a)return;let s=Ce(),i=s.filter(([d])=>Ft(e.id).has(d)).length,r=i===s.length;da(m("[data-qan]",t),`${i} of ${s.length}`),la(m("[data-qam]",t),i/s.length);let o=m("[data-drel]",t);if(o){let d=o.disabled;o.disabled=!r,d&&r&&!Nt()&&S.fromTo(o,{scale:.9},{scale:1,duration:.6,ease:"back.out(3)",clearProps:"transform"})}let n=m("[data-hint]",t);n&&(n.textContent=r?"Every check passed":`Tick ${s.length-i} more to release`)}function ei(){let t=At(L),e=t?at(t.productId):void 0,a=m("#drawer .drawer__inner");if(!t||!e||!a)return;let s={stamp:Sa(t),pills:_a(t),facts:xa(t,e),qa:Pa(t),went:Ca(t),acts:Ma(t,e)};Object.entries(s).forEach(([r,o])=>{let n=m(`[data-ds="${r}"]`,a);n&&(n.innerHTML=o)});let i=le!==t.status;le=t.status,i&&(ht(y('[data-ds="qa"] > *, [data-ds="acts"] > *, [data-ds="facts"] > *',a),{y:8,stagger:.04}),z(m('[data-ds="pills"] > .spill',a),{from:.4}),Lt(y('[data-ds="went"] .meter__fill',a),.2)),Dt===t.id&&(Dt="",ai(a))}function ai(t){let e=m(".pb-stamp__ink",t),a=m(".pb-stamp__ring",t),s=m(".pb-dhead",t);if(!e||Nt())return;let i=S.timeline();i.fromTo(e,{scale:2.8,opacity:0,rotation:-18},{scale:1,opacity:1,rotation:0,duration:.34,ease:"power4.in",clearProps:"transform,opacity"}),s&&i.fromTo(s,{y:4},{y:0,duration:.6,ease:"elastic.out(1.1, 0.35)",clearProps:"transform"}),a&&i.fromTo(a,{scale:.92,opacity:.6},{scale:1.5,opacity:0,duration:.7,ease:"power2.out"},"<")}function Aa(t){vt=t,y(":scope > [data-sub]",R).forEach(e=>{e.hidden=e.dataset.sub!==t})}function ze(t,e){let a=vt;if(Aa(t),t==="catalog"){let s=!U.has("catalog");if(s&&(U.add("catalog"),Mt()),!e)return;if(s||it(!1),ha(),a==="item"&&re){let i=re;requestAnimationFrame(()=>window.scrollTo({top:i}))}else a!==t&&window.scrollTo({top:0})}else{let s=!U.has("batches");if(s&&(U.add("batches"),Xs()),!e)return;s||ot(!1),Ys(),a!==t&&window.scrollTo({top:0})}}const bi={title:t=>{if(t[0]==="item"){const e=v.find(s=>String(s.id)===String(t[1]??""));if(e)return e.name;let a=at(t[1]??"");return a?Y(a):"Product"}if(t[0]==="batches"){let e=At(t[1]??"");return e?`Lot ${e.lot}`:"Batches"}return"Catalog"},mount(t){R=t,R.innerHTML='<div data-sub="catalog" hidden></div><div data-sub="item" hidden></div><div data-sub="batches" hidden></div>',Q(!1),wt("products",()=>{j("catalog")?Fe():j("item")?rt(["figs"]):j("batches")&&Ct(N("batches"),Et(),!0)}),wt("orders",()=>{j("catalog")?Fe():j("item")&&rt(["figs","orders","chart"])}),wt("batches",()=>{j("batches")?(ot(!0),Ct(N("batches"),Et(),!0)):j("item")&&rt(["batches"]),L&&ei()}),wt("moves",()=>{j("item")&&rt(["moves"])}),wt("materials",()=>{j("item")&&rt(["bom"])}),document.addEventListener("keydown",e=>{if(!j("item")||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.key!=="ArrowLeft"&&e.key!=="ArrowRight"||e.target.closest('input, textarea, select, [contenteditable="true"], .chart')||document.querySelector("dialog[open]"))return;let a=m(`.pi-nav [data-dir="${e.key==="ArrowLeft"?-1:1}"]`,N("item"));a&&(Bt=e.key==="ArrowLeft"?-1:1,T(a),window.navigateTo(a.getAttribute("href")))})},enter({params:t,same:e}){let a=t[0]==="item"?"item":t[0]==="batches"?"batches":"catalog";if(L&&!(a==="batches"&&t[1])&&Le(),a==="catalog"){const s=new URLSearchParams(window.location.search||""),i=s.get("categoryId"),r=s.get("subcategoryId");i&&(W=i),r&&(nt=r)}if(a==="item"){if(t[1]){Gs(t[1],!e);return}history.replaceState(null,"","/products/catalog"),ze("catalog",!e||vt!=="catalog"||!U.has("catalog"));return}ze(a,!e||vt!==a||!U.has(a)),a==="catalog"&&Q(!e),a==="batches"&&t[1]&&t[1]!==L&&Js(t[1])},leave(){L&&Le(),X=null}};export{bi as page};
