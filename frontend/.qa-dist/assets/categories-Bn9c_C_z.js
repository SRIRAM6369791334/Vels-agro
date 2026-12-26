/* empty css                   */import{a1 as Yt,t as ba,q as u,J as c,N as C,d as U,i as vt,w as Ne,aw as pt,s as S,u as ft,ak as Jt,x as yt,S as ht,W as $t,p as wt,j as xt,l as St,ay as Ye,E as Be,M as le,az as ga,Y as ma,o as va,aA as fa,L as ya}from"./main-C0ONM3Hp.js";import{l as ha,a as $a,u as Ee,d as wa,b as xa,c as Xt,e as Sa,f as Ca,r as Fe,v as Ct,g as _a,h as Pa,i as La}from"./categoryService-D1yAMyJ_.js";import{g as B,F as ae}from"./Flip-94-q9E2E.js";/*! Vels Agro — Enterprise Category & Brand Management Feature Module
 * 100% Cloned from Products Catalog UI, DOM Architecture and GSAP Animations
 * Capabilities:
 * - Subtab 1: Main Machinery Categories (Grid / List views, Storefront Priority Flip Re-order, Quick Adjuster)
 * - Subtab 2: Sub-categories & Implements (Parent Filters, Equipment Specs, View Products Drawer)
 * - Subtab 3: Live Brand & Machinery Model Compatibility (Interactive Matrix & Card Grid Views)
 */function xe(e,t){const a=new URL(location.href);t==="all"?a.searchParams.delete(e):a.searchParams.set(e,t),history.replaceState(history.state,"",a)}function _t(e){const t=window.navigateTo;typeof t=="function"?t(e):(window.history.pushState(null,"",e),window.dispatchEvent(new PopStateEvent("popstate")))}function je(){const e=document.querySelector(".toast");e&&e.parentElement!==document.body&&document.body.appendChild(e)}function ka(e){je(),B.to(e,{opacity:0,y:10,scale:.97,duration:.18,ease:"power2.in",onComplete:()=>{e.open&&e.close(),e.innerHTML="",B.set(e,{clearProps:"all"})}})}function et(e){const t=()=>ka(e);return e.querySelectorAll(".btn-close-modal").forEach(a=>{a.addEventListener("click",t)}),e.onclick=a=>{a.target===e&&t()},t}function ea(e,t){const a=e.trim(),n=a.split(/\s+/)[0]||a;return t.filter(o=>(o.trim().split(/\s+/)[0]||"")===n).length<=1?n:a.length>18?`${a.slice(0,17)}…`:a}function qe(e,t,a="grid",n="#64748b",r=""){const o=C(a||"grid"),d=`<span class="cat-thumb-fallback" style="display:${e?"none":"flex"};width:100%;height:100%;align-items:center;justify-content:center;background:#f8fafc;color:${c(n||"#64748b")};">${o}</span>`;return e?`<img src="${c(e)}" alt="${c(t)}" loading="lazy" decoding="async"${r?` style="${r}"`:""} onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';" />${d}`:d}let E=[],tt=[],F=[],Ue=null,N="all";function Ma(e,t=""){return{id:String(e.id),parentId:String(e.categoryId),parentName:e.parentName||t||"Category",name:e.name,slug:e.slug,code:e.code||`SUB-${e.id}`,description:e.description||"",implementType:e.implementType||"Standard",productCount:e.productCount||0,order:e.sortOrder??0,active:e.isActive,minHPRange:e.minHPRange||"",bannerUrl:Fe(e.imageUrl)||void 0}}function Ia(e){return{id:String(e.id),brandId:e.brandId?String(e.brandId):null,brandName:e.brandName||null,name:e.name,slug:e.slug,code:e.code||`CAT-${e.id}`,description:e.description||"",icon:e.icon||"grid",accentColor:e.accentColor||"#009140",order:e.sortOrder??0,subCategoryCount:e.subCategoryCount??e.subcategories?.length??0,productCount:e.productCount||0,featured:e.isFeatured,active:e.isActive,bannerUrl:Fe(e.imageUrl)||void 0}}async function j(e=!1){return Ue||(Ue=(async()=>{try{const[t,a,n]=await Promise.all([ha(),$a(),pt("/admin/compatibility").then(s=>s.data).catch(s=>(S(s.message||"Could not load compatibility data",{ico:"alert"}),null))]);D=n,E=t,tt=a.map(Ia);const r=[];for(const s of a)for(const i of s.subcategories||[])r.push(Ma(i,s.name));F=r;const o=L("list");o&&(o.innerHTML=ta(),O(e&&Ze==="list"),aa());const d=L("sub");d&&(d.innerHTML=na(),ne(e&&Ze==="sub"),ia());const l=L("brands");l&&(l.innerHTML=Lt(),Y(e&&Ze==="brands"),Mt())}catch(t){S(t?.message||"Failed to load brands & categories from server",{ico:"alert"})}finally{Ue=null}})(),Ue)}function J(){return[...tt]}function ce(){return[...F]}let D;const Te=()=>D?.rules??[],Me=()=>D?.models??[];async function ut(e,t,a){await pt("/admin/compatibility/"+e,{method:t,body:a&&JSON.stringify(a)});try{D=(await pt("/admin/compatibility")).data,D.models.some(n=>n.brandId===X)||(X="all")}catch{D=null,S("Saved. Reload to see updated compatibility data.",{ico:"alert"})}(e.startsWith("rules/")||t==="DELETE")&&sa()}const Wt=["list","sub","brands"];let bt=null,Ze="list",Oe="grid",G="all",de=!1,ge="",se="order",z=1,re=8,De="grid",H="all",me="",Ie="parent",pe=!1,T=1,he=8,K="grid",X="all",Se="",be=!1,oe="hp",Z=1,$e=8,ye=1;const ke=4,L=e=>ba(`[data-sub="${e}"]`,bt);function Pt(e,t){const a=t.map(r=>r.map(o=>{const d=String(o??"");return'"'+(typeof o=="string"&&/^\s*[=+@-]/.test(d)?"'"+d:d).replace(/"/g,'""')+'"'}).join(",")).join(`\r
`),n=document.createElement("a");n.href=URL.createObjectURL(new Blob(["\uFEFF",a],{type:"text/csv;charset=utf-8"})),n.download=`vels_${e}_${Date.now()}.csv`,n.click(),setTimeout(()=>URL.revokeObjectURL(n.href),1e3)}function ta(){const e=J().sort((r,o)=>r.order-o.order),t=ce(),a=e.reduce((r,o)=>r+(o.productCount||0),0),n={order:"Storefront Priority",name:"Name (A-Z)",skus:"Most SKUs",subs:"Sub-categories"};return`
    ${ht({eyebrow:"Catalog taxonomy across prime movers, harvesters, tillers, sprayers & spares",title:"Machinery Categories",actions:`
        <button type="button" class="btn btn--ghost pc-export" id="btn-export-cats">
          ${C("download")}<span>Export CSV</span>
        </button>
        <button type="button" class="btn btn--primary magnetic" id="btn-add-main-cat">
          ${C("plus")}<span>Add Category</span>
        </button>
      `,stats:[{key:"cats",icon:"grid",label:"Main categories",value:e.length,suffix:"categories",ico:"pine"},{key:"subs",icon:"layers",label:"Active sub-categories",value:t.filter(r=>r.active).length,suffix:"types",ico:"ocean"},{key:"prods",icon:"box",label:"Machinery & spares mapped",value:a,suffix:"SKUs",ico:"teal"},{key:"status",icon:"check",label:"Active categories",value:e.filter(r=>r.active).length,suffix:"active",ico:"sage"}]})}

    <!-- Products Catalog Clone Toolbar (.pc-bar) -->
    <div class="pc-bar">
      <!-- Category Filter Chips -->
      <div class="chips pc-cats" role="group" aria-label="Category Filters" id="cat-chips">
        <button type="button" class="chip" data-cat="all" aria-pressed="${G==="all"}">
          All <b data-count-cat="all">${e.length}</b>
        </button>
        ${e.map(r=>{const o=ea(r.name,e.map(d=>d.name));return`
          <button type="button" class="chip" data-cat="${r.id}" aria-pressed="${G===r.id}" title="${c(r.name)}">
            <i class="dot" style="--c:${r.accentColor||"#009140"}"></i>
            ${c(o)} <b>${r.subCategoryCount||0}</b>
          </button>
        `}).join("")}
      </div>

      <!-- Action & View Tools -->
      <div class="pc-tools">
        ${E.length?`<select id="cat-brand-filter-select" class="btn btn--ghost btn--sm" aria-label="Filter categories by brand">
                 <option value="all" ${N==="all"?"selected":""}>All Brands</option>
                 ${E.map(r=>`<option value="${r.id}" ${String(r.id)===String(N)?"selected":""}>Brand: ${c(r.name)}</option>`).join("")}
               </select>`:""}
        <button type="button" class="chip pc-low" id="cat-btn-featured" aria-pressed="${de}">
          ${C("star")}Featured only <b id="cat-featured-count">${e.filter(r=>r.featured).length}</b>
        </button>
        <label class="search pc-search">
          ${C("search")}
          <input
            type="search"
            placeholder="Name, code or slug…"
            aria-label="Search categories"
            id="cat-search-input"
            value="${c(ge)}"
          />
        </label>
        <button type="button" class="btn btn--ghost btn--sm pc-sort" id="btn-cat-sort" aria-haspopup="menu" aria-expanded="false">
          ${C("filter")}
          <span>Sort: ${n[se]}</span>
          ${C("down")}
        </button>
        ${$t("View",[["grid","Grid"],["list","List"]],Oe,"cat-view-seg")}
      </div>
    </div>

    <!-- Products Catalog Cards / List Wrapper (.pc-wrap) -->
    <div class="pc-wrap" id="cat-pc-wrap" data-k="wrap" data-view="${Oe}">
      <div class="pc-lhead" aria-hidden="true">
        <span>Photo</span>
        <span>Category</span>
        <span>Catalog Composition</span>
        <span>Availability</span>
        <span>Storefront Priority</span>
        <span>Actions</span>
      </div>
      <div class="pc-grid" id="cat-grid-container" data-k="grid"></div>
    </div>
    <div class="cat-pgn-bar" id="cat-pgn-bar" aria-label="Categories pagination">
      <p class="pc-foot" id="cat-foot"></p>
      <div class="cat-pgn-controls" id="cat-pgn-controls"></div>
    </div>
  `}function Aa(e,t,a,n){const r=e.bannerUrl||null,o=n?Be(e.name,n):c(e.name),d=n?Be(e.code,n):c(e.code);return`
    <article class="pcard" data-key="${e.id}" data-id="${e.id}">
      <!-- Photo with spill badge -->
      <div class="pcard__photo">
        <span class="thumb thumb--xl">
          ${qe(r,e.name,e.icon||"grid",e.accentColor||"#009140")}
        </span>
        <span class="pcard__flag">
          <span class="spill" style="--c:${e.accentColor||"#009140"}">${c(e.code)}</span>
        </span>
      </div>

      <!-- Category Name & Tags -->
      <div class="pcard__name">
        <a href="/categories/sub?parent=${e.id}" class="cat-open-subs-link" data-id="${e.id}">
          <b>${o}</b>
        </a>
        <small>${e.brandName?`<b>${c(e.brandName)}</b> · `:""}/${c(e.slug)} · <span class="mono">${d}</span></small>
        <span class="tag pcard__cat" style="--c:${e.accentColor||"#009140"}">#${e.order} Storefront</span>
        <span class="pcard__nflag"></span>
      </div>

      <!-- Catalog Composition Meters (.pcard__locs) -->
      <div class="pcard__locs" role="list" aria-label="Catalog Composition">
        <div class="pcard__loc" role="listitem">
          <span>Types</span>
          <span class="meter">
            <i style="width:${e.subCategoryCount>0?Math.max(12,Math.min(100,e.subCategoryCount/6*100)):0}%; background:${e.accentColor||"#009140"}"></i>
          </span>
          <b class="num">${e.subCategoryCount||0}</b>
        </div>
        <div class="pcard__loc" role="listitem">
          <span>SKUs</span>
          <span class="meter">
            <i style="width:${e.productCount>0?Math.max(12,Math.min(100,e.productCount/70*100)):0}%; background:${e.accentColor||"#009140"}"></i>
          </span>
          <b class="num">${e.productCount||0}</b>
        </div>
        <div class="pcard__loc" role="listitem">
          <span>Active</span>
          <span class="meter"><i style="width:${e.active?"100%":"0%"}; background:var(--pine)"></i></span>
          <b class="num">${e.active?"Yes":"No"}</b>
        </div>
      </div>

      <!-- Availability metrics -->
      <div class="pcard__avail">
        <span><b class="num">${e.subCategoryCount||0}</b> Sub-categories</span>
        <span><b class="num">${e.productCount||0}</b> Machinery SKUs</span>
      </div>

      <!-- Priority Cover Bar -->
      <div class="pcard__cover" title="Storefront display rank">
        <span>Priority</span>
        <span class="meter">
          <i style="width:${Math.max(10,(6-e.order)*20)}%; background:var(--pine, #009140)"></i>
        </span>
        <b class="num">Rank #${e.order}</b>
      </div>

      <!-- Action Controls (.pcard__acts) -->
      <div class="pcard__acts">
        <span class="pcard__adj" role="group" aria-label="Quick storefront priority fix">
          <button type="button" class="ibtn ibtn--sm btn-reorder-up" data-id="${e.id}" ${t?'disabled style="opacity:0.3; cursor:not-allowed"':""} title="Move Up">▲</button>
          <span class="pcard__dc">
            <b class="num">#${e.order}</b>
            <small>Priority</small>
          </span>
          <button type="button" class="ibtn ibtn--sm btn-reorder-down" data-id="${e.id}" ${a?'disabled style="opacity:0.3; cursor:not-allowed"':""} title="Move Down">▼</button>
        </span>
        ${le("layers",`View sub-categories of ${e.name}`,`data-act="view-subs" data-id="${e.id}"`,"ibtn--sm")}
        ${le("edit",`Edit ${e.name}`,`data-act="edit" data-id="${e.id}"`,"ibtn--sm")}
        ${le("trash",`Delete ${e.name}`,`data-act="delete" data-id="${e.id}"`,"ibtn--sm")}
      </div>
    </article>
  `}function Ba(e,t){if(t<=7)return Array.from({length:t},(o,d)=>d+1);const a=[1],n=Math.max(2,e-1),r=Math.min(t-1,e+1);n>2&&a.push("ellipsis");for(let o=n;o<=r;o+=1)a.push(o);return r<t-1&&a.push("ellipsis"),a.push(t),a}function He(e,t,a){const n=Math.max(1,Math.ceil(t/a));return{page:Math.max(1,Math.min(n,e)),totalPages:n}}function at(e){const t=u(e.footSelector,e.view),a=u(e.controlsSelector,e.view),{page:n,totalPages:r}=He(e.currentPage,e.totalFiltered,e.pageSize);if(t&&(t.innerHTML=e.summaryHtml),!a)return;if(e.totalFiltered===0){a.innerHTML="";return}const o=Ba(n,r),d=e.pageSizes??[4,8,12,24],l=e.showSizeSelect===!1?"":`
    <label class="cat-pgn-size" title="Items per page">
      <span>Per page</span>
      <select id="${e.sizeSelectId}" aria-label="Items per page">
        ${d.map(s=>`<option value="${s}" ${e.pageSize===s?"selected":""}>${s}</option>`).join("")}
      </select>
    </label>`;a.innerHTML=`
    ${l}
    <nav class="cat-pgn-track" role="navigation" aria-label="${c(e.ariaLabel)}">
      <button type="button" class="cat-pgn-btn cat-pgn-nav" data-page="${n-1}" ${n<=1?"disabled":""} aria-label="Previous page">
        ${C("chevL")}<span>Prev</span>
      </button>
      <div class="cat-pgn-pages">
        ${o.map(s=>s==="ellipsis"?'<span class="cat-pgn-ellipsis" aria-hidden="true">&hellip;</span>':`<button type="button" class="cat-pgn-btn cat-pgn-num ${s===n?"is-active":""}" data-page="${s}" aria-label="Page ${s}" ${s===n?'aria-current="page"':""}>${s}</button>`).join("")}
      </div>
      <button type="button" class="cat-pgn-btn cat-pgn-nav" data-page="${n+1}" ${n>=r?"disabled":""} aria-label="Next page">
        <span>Next</span>${C("chevR")}
      </button>
    </nav>
  `}function nt(e){const t=u(e.containerSelector,e.view),a=e.wrapSelector?u(e.wrapSelector,e.view):t;if(!t)return;const{page:n}=He(e.nextPage,Math.max(1,e.totalFiltered),e.pageSize);if(n===e.currentPage)return;const r=n>e.currentPage?1:-1,o=U(e.itemSelector,t),d=typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,l=()=>{if(e.setPage(n),e.rerender(),!d){const i=U(e.itemSelector,t);B.killTweensOf(i),B.fromTo(i,{opacity:0,x:22*r,y:8,scale:.985},{opacity:1,x:0,y:0,scale:1,duration:.34,stagger:.04,ease:"power3.out",clearProps:"transform,opacity"});const g=u(".cat-pgn-num.is-active",e.view);g&&yt(g)}const s=a?.getBoundingClientRect();s&&s.top<72&&a?.scrollIntoView({behavior:d?"auto":"smooth",block:"start"})};o.length&&!d?(B.killTweensOf(o),B.to(o,{opacity:0,x:-14*r,duration:.14,ease:"power2.in",onComplete:l})):l()}function Je(e){const t=u(e.controlsSelector,e.view);t&&(t.addEventListener("click",a=>{const n=a.target.closest("button[data-page]");if(!n||n.disabled)return;const r=Number(n.dataset.page);Number.isFinite(r)&&e.onPageChange(r)}),e.sizeSelectId&&e.getPageSize&&e.setPageSize&&e.onSizeChange&&t.addEventListener("change",a=>{const n=a.target.closest(`#${e.sizeSelectId}`);if(!n)return;const r=Number(n.value);Number.isFinite(r)&&r>0&&r!==e.getPageSize()&&(e.setPageSize(r),e.onSizeChange())}))}function Xe(){const t=J().filter(a=>{if(N!=="all"&&String(a.brandId||"")!==String(N)||G!=="all"&&a.id!==G||de&&!a.featured)return!1;if(ge){const n=ge.toLowerCase();if(!a.name.toLowerCase().includes(n)&&!a.code.toLowerCase().includes(n)&&!a.slug.toLowerCase().includes(n))return!1}return!0});return se==="order"?t.sort((a,n)=>a.order-n.order):se==="name"?t.sort((a,n)=>a.name.localeCompare(n.name)):se==="skus"?t.sort((a,n)=>(n.productCount||0)-(a.productCount||0)):se==="subs"&&t.sort((a,n)=>(n.subCategoryCount||0)-(a.subCategoryCount||0)),t}function Na(e,t,a){const{page:n}=He(z,e,re);z=n;const r=e===0?0:(n-1)*re+1,o=Math.min(e,n*re),d=e===0?`Showing 0 of ${t} machinery categories`:`Showing <b>${r}&ndash;${o}</b> of <b>${e}</b>${e!==t?` (from ${t} total)`:""} machinery categories &middot; <b>${a}</b> SKUs mapped`;at({view:L("list"),footSelector:"#cat-foot",controlsSelector:"#cat-pgn-controls",sizeSelectId:"cat-pgn-size-select",ariaLabel:"Category pages",summaryHtml:d,currentPage:n,pageSize:re,totalFiltered:e})}function qa(e){nt({view:L("list"),containerSelector:"#cat-grid-container",itemSelector:".pcard",wrapSelector:"#cat-pc-wrap",nextPage:e,currentPage:z,totalFiltered:Xe().length,pageSize:re,setPage:t=>{z=t},rerender:()=>O(!1)})}function O(e=!1){const t=u("#cat-pc-wrap",L("list")),a=u("#cat-grid-container",L("list"));if(!t||!a)return;const n=J(),r=Xe(),o=u("#cat-brand-filter-select",L("list"));o&&(o.value=N);const d=Math.max(1,Math.ceil(r.length/re));z>d&&(z=d),z<1&&(z=1);const l=(z-1)*re,s=r.slice(l,l+re);if(r.length===0){const g=N!=="all"&&!n.some(w=>w.brandId===N)?E.find(w=>String(w.id)===String(N)):null;a.innerHTML=`
      <div class="card pc-empty" style="grid-column: 1/-1; padding: 40px 20px; text-align: center;">
        <div style="font-size: 32px; margin-bottom: 8px;">🚜</div>
        <p class="empty__title" style="font-weight:700; font-size:16px;">${g?`No categories under "${c(g.name)}" yet`:"No categories match"}</p>
        <p class="empty__text" style="color:var(--muted); font-size:13px; margin-bottom:14px;">${g?"Create the first machinery category for this brand or switch back to view all brands.":"Try another filter or clear your search query."}</p>
        <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
          ${g?`<button type="button" class="btn btn--primary btn--sm" id="btn-empty-add-cat-for-brand">${C("plus")}<span>Add Category</span></button>`:""}
          <button type="button" class="btn btn--ghost btn--sm" id="btn-clear-cat-filters">Clear filters</button>
        </div>
      </div>
    `,u("#btn-empty-add-cat-for-brand",a)?.addEventListener("click",()=>{gt()}),u("#btn-clear-cat-filters",a)?.addEventListener("click",()=>{G="all",N="all",xe("brand","all"),de=!1,ge="",z=1;const w=u("#cat-search-input",L("list"));w&&(w.value=""),O(!0)})}else a.innerHTML=s.map((g,w)=>{const y=l+w,b=se==="order";return Aa(g,!b||y===0,!b||y===r.length-1,ge)}).join("");const i=r.reduce((g,w)=>g+(w.productCount||0),0);if(Na(r.length,n.length,i),u("#cat-featured-count",L("list"))?.replaceChildren(document.createTextNode(String(n.filter(g=>g.featured).length))),u("#cat-btn-featured",L("list"))?.setAttribute("aria-pressed",String(de)),U("#cat-chips button",L("list")).forEach(g=>{g.setAttribute("aria-pressed",String(g.dataset.cat===G))}),vt(a),e){const g=U(".pcard",a);Ne(g,{y:24,stagger:.05})}}function aa(){const e=L("list");if(!e)return;const t=u(".cat-view-seg",e);t&&wt(t,s=>{if(s===Oe)return;const i=u("#cat-pc-wrap",e);if(!i)return;const g=U(".pcard",i);B.killTweensOf(g),B.set(g,{clearProps:"all"});const w=ae.getState(g);Oe=s,i.dataset.view=Oe,ae.from(w,{duration:.32,ease:"power3.out",absolute:!1,onComplete:()=>{B.set(g,{clearProps:"all"})}})}),u("#cat-search-input",e)?.addEventListener("input",s=>{ge=s.target.value,z=1,O(!0)});const n=u("#cat-btn-featured",e);n?.addEventListener("click",()=>{de=!de,z=1,n.setAttribute("aria-pressed",String(de)),O(!0)});const r=u("#cat-brand-filter-select",e);r?.addEventListener("change",()=>{N=r.value||"all",G="all",xe("brand",N),z=1,O(!0)}),u("#cat-chips",e)?.addEventListener("click",s=>{const i=s.target.closest("[data-cat]");if(!i)return;const g=i.dataset.cat||"all";if(g==="all"&&N!=="all"){N="all",xe("brand","all"),G="all",z=1,O(!0);return}G!==g&&(G=g,z=1,O(!0))}),Je({view:e,controlsSelector:"#cat-pgn-controls",sizeSelectId:"cat-pgn-size-select",getPageSize:()=>re,setPageSize:s=>{re=s},onPageChange:qa,onSizeChange:()=>{z=1,O(!0)}}),u("#btn-cat-sort",e)?.addEventListener("click",s=>{const i=s.currentTarget;xt(i),St(i,[{key:"order",label:"Storefront Priority"},{key:"name",label:"Name (A-Z)"},{key:"skus",label:"Most SKUs"},{key:"subs",label:"Sub-categories"}].map(g=>({label:g.label,checked:g.key===se,onSelect:()=>{if(se!==g.key){se=g.key,z=1;const w=u("span",i);w&&(w.textContent=`Sort: ${g.label}`),O(!0)}}})),{align:"end"})}),u("#btn-add-main-cat",e)?.addEventListener("click",()=>{gt()}),u("#btn-export-cats",e)?.addEventListener("click",()=>{const s=J().sort((i,g)=>i.order-g.order);Pt("categories",[["ID","Name","Code","Slug","Order","SubCategories","SKUs","Featured"],...s.map(i=>[i.id,i.name,i.code,i.slug,i.order,i.subCategoryCount,i.productCount,i.featured])]),S("Categories CSV exported!",{ico:"check"})}),u("#cat-grid-container",e)?.addEventListener("click",s=>{const i=s.target,g=i.closest(".btn-reorder-up");if(g){s.stopPropagation();const v=g.dataset.id,p=Xe(),f=p.findIndex($=>$.id===v);if(f>0){const $=u("#cat-pc-wrap",e),M=U(".pcard",$),I=ae.getState(M),x=p[f],P=p[f-1],k=P.order===x.order?Math.max(0,x.order-1):P.order,A=P.order===x.order?x.order+1:x.order;x.order=k,P.order=A,O(!1),ae.from(I,{duration:.32,ease:"power3.out",onComplete:()=>B.set(U(".pcard",$),{clearProps:"all"})}),Promise.all([Ee(Number(x.id),{sortOrder:k}),Ee(Number(P.id),{sortOrder:A})]).then(()=>S(`Moved "${x.name}" up to #${k}`,{ico:"check"})).catch(V=>{S(V?.message||"Failed to save category order",{ico:"alert"}),j(!1)})}return}const w=i.closest(".btn-reorder-down");if(w){s.stopPropagation();const v=w.dataset.id,p=Xe(),f=p.findIndex($=>$.id===v);if(f!==-1&&f<p.length-1){const $=u("#cat-pc-wrap",e),M=U(".pcard",$),I=ae.getState(M),x=p[f],P=p[f+1],k=P.order===x.order?x.order+1:P.order,A=P.order===x.order?Math.max(0,x.order-1):x.order;x.order=k,P.order=A,O(!1),ae.from(I,{duration:.32,ease:"power3.out",onComplete:()=>B.set(U(".pcard",$),{clearProps:"all"})}),Promise.all([Ee(Number(x.id),{sortOrder:k}),Ee(Number(P.id),{sortOrder:A})]).then(()=>S(`Moved "${x.name}" down to #${k}`,{ico:"check"})).catch(V=>{S(V?.message||"Failed to save category order",{ico:"alert"}),j(!1)})}return}const y=i.closest('[data-act="edit"]');if(y){s.stopPropagation();const v=y.dataset.id,p=J().find(f=>f.id===v);p&&gt(p);return}const b=i.closest('[data-act="delete"]');if(b){s.stopPropagation();const v=b.dataset.id,f=J().find($=>$.id===v);if(!f)return;Ye(`Delete category "${f.name}"? Linked sub-categories or products may block deletion until reassigned.`,"Delete Category","Delete",!0).then($=>{$&&wa(Number(f.id)).then(()=>(S(`Deleted category "${f.name}"`,{ico:"trash"}),j(!0))).catch(M=>S(M?.message||"Failed to delete category",{ico:"alert"}))});return}const h=i.closest('[data-act="view-subs"]');if(h){s.stopPropagation();const v=h.dataset.id||"all";H=v,_t(`/categories/sub?parent=${encodeURIComponent(v)}`)}})}function Ha(){const e=L("list");if(!e)return;ft(e);const t=U(".pcard",e);Ne(t,{y:32,delay:.05,stagger:.06}),Jt(t,{delay:.1,stagger:.04}),yt(u("#cat-chips",e),{delay:.12})}function na(){const e=J(),t=ce(),a=t.reduce((o,d)=>o+(d.productCount||0),0),n=t.flatMap(o=>(o.minHPRange||"").match(/\d+/g)||[]).map(Number).filter(o=>Number.isFinite(o)&&o>0&&o<=300),r=n.length?Math.max(...n):0;return`
    ${ht({eyebrow:"Classify equipment lines, implements and power machinery attachments",title:"Sub-Categories & Implements",actions:`
        <button type="button" class="btn btn--ghost pc-export" id="btn-export-subs">
          ${C("download")}<span>Export CSV</span>
        </button>
        <button type="button" class="btn btn--primary magnetic" id="btn-add-sub-cat">
          ${C("plus")}<span>Add Sub-Category</span>
        </button>
      `,stats:[{key:"subs",icon:"layers",label:"Total Sub-categories",value:t.length,suffix:"types",ico:"pine"},{key:"active",icon:"check",label:"Storefront Active",value:t.filter(o=>o.active).length,suffix:"active",ico:"ocean"},{key:"prods",icon:"box",label:"Machinery SKUs",value:a,suffix:"SKUs",ico:"teal"},{key:"hp",icon:"truck",label:"Max Power Rating",value:r,suffix:"HP rating",ico:"sage"}]})}

    <!-- Products Catalog Clone Toolbar (.pc-bar) -->
    <div class="pc-bar">
      <!-- Parent Category Filter Chips -->
      <div class="chips pc-cats" role="group" aria-label="Parent Category Filter" id="sub-parent-chips">
        <button type="button" class="chip" data-parent="all" aria-pressed="${H==="all"}">
          All <b data-subcount="all">${t.length}</b>
        </button>
        ${e.map(o=>{const d=ea(o.name,e.map(l=>l.name));return`
          <button type="button" class="chip" data-parent="${o.id}" aria-pressed="${H===o.id}" title="${c(o.name)}">
            <i class="dot" style="--c:${o.accentColor||"#009140"}"></i>
            ${c(d)} <b>${t.filter(l=>l.parentId===o.id).length}</b>
          </button>
        `}).join("")}
      </div>

      <!-- Tools -->
      <div class="pc-tools">
        <button type="button" class="chip pc-low" id="sub-btn-active" aria-pressed="${pe}">
          ${C("check")}Active only <b id="sub-active-count">${t.filter(o=>o.active).length}</b>
        </button>
        <label class="search pc-search" style="min-width:225px;">
          ${C("search")}
          <input
            type="search"
            placeholder="Sub-category or code…"
            aria-label="Search sub-categories"
            id="sub-search-input"
            value="${c(me)}"
          />
        </label>
        <button type="button" class="btn btn--ghost btn--sm pc-sort" id="btn-sub-sort" aria-haspopup="menu" aria-expanded="false">
          ${C("filter")}
          <span>Sort: Parent Line</span>
          ${C("down")}
        </button>
        ${$t("View",[["grid","Grid"],["list","List"]],De,"sub-view-seg")}
      </div>
    </div>

    <!-- Products Catalog Cards / List Wrapper (.pc-wrap) -->
    <div class="pc-wrap" id="sub-pc-wrap" data-k="wrap" data-view="${De}">
      <div class="pc-lhead" aria-hidden="true">
        <span>Photo</span>
        <span>Sub-Category & Implement</span>
        <span>Equipment Specs</span>
        <span>Products Mapped</span>
        <span>Power Rating</span>
        <span>Actions</span>
      </div>
      <div class="pc-grid" id="sub-grid-container" data-k="grid"></div>
    </div>
    <div class="cat-pgn-bar" id="sub-pgn-bar" aria-label="Sub-categories pagination">
      <p class="pc-foot" id="sub-foot"></p>
      <div class="cat-pgn-controls" id="sub-pgn-controls"></div>
    </div>
  `}function za(e,t,a){const n=t.find(l=>l.id===e.parentId),r=e.bannerUrl||n?.bannerUrl||null,o=a?Be(e.name,a):c(e.name),d=a?Be(e.code,a):c(e.code);return`
    <article class="pcard" data-key="${e.id}" data-id="${e.id}">
      <!-- Photo thumbnail with implement badge -->
      <div class="pcard__photo">
        <span class="thumb thumb--xl">
          ${qe(r,e.name,n?.icon||"grid",n?.accentColor||"#009140")}
        </span>
        <span class="pcard__flag">
          <span class="spill" style="--c:${n?.accentColor||"#009140"}">${c(e.code)}</span>
        </span>
      </div>

      <!-- Sub-Category Name, Parent Line, Tags -->
      <div class="pcard__name">
        <button type="button" class="btn-inspect-sub" data-id="${e.id}" style="background:none;border:0;padding:0;text-align:left;cursor:pointer;color:inherit;font:inherit;">
          <b>${o}</b>
        </button>
        <small>${c(e.parentName)} · <span class="mono">${d}</span></small>
        <span class="tag pcard__cat" style="--c:${n?.accentColor||"#009140"}">${c(e.minHPRange||"All HP")}</span>
        <span class="pcard__nflag"></span>
      </div>

      <!-- Equipment Specs (.pcard__locs) -->
      <div class="pcard__locs" role="list" aria-label="Equipment Specs">
        <div class="pcard__loc" role="listitem">
          <span>Hitch</span>
          <span class="meter"><i style="width:75%; background:${n?.accentColor||"#009140"}"></i></span>
          <b class="num" style="font-size:11px;">${c(e.implementType.split(" ")[0])}</b>
        </div>
        <div class="pcard__loc" role="listitem">
          <span>Power</span>
          <span class="meter"><i style="width:85%; background:var(--pine, #009140)"></i></span>
          <b class="num" style="font-size:11px;">${c(e.minHPRange||"N/A")}</b>
        </div>
        <div class="pcard__loc" role="listitem">
          <span>Active</span>
          <span class="meter"><i style="width:${e.active?"100%":"20%"}; background:${e.active?"var(--pine, #009140)":"var(--bad, #e11d48)"}"></i></span>
          <b class="num">${e.active?"Yes":"No"}</b>
        </div>
      </div>

      <!-- Availability metrics -->
      <div class="pcard__avail">
        <span><b class="num">${e.productCount||0}</b> Machinery SKUs</span>
        <span><b>${e.active?"🟢 Live Storefront":"⚪ Inactive"}</b></span>
      </div>

      <!-- Power Rating Cover Bar -->
      <div class="pcard__cover" title="Implement compatibility range">
        <span>Specs</span>
        <span class="meter">
          <i style="width:80%; background:${n?.accentColor||"#009140"}"></i>
        </span>
        <b class="num" style="white-space:normal;overflow-wrap:anywhere">${c(e.implementType)}</b>
      </div>

      <!-- Action Controls (.pcard__acts) -->
      <div class="pcard__acts">
        <button type="button" class="btn btn--ghost btn--xs btn-view-drawer" data-id="${e.id}">
          ${C("box")}<span>View Products (${e.productCount})</span>
        </button>
        <span style="margin-left:auto; display:flex; gap:6px;">
          ${le("edit",`Edit ${e.name}`,`data-act="edit-sub" data-id="${e.id}"`,"ibtn--sm")}
          ${le("trash",`Delete ${e.name}`,`data-act="del-sub" data-id="${e.id}"`,"ibtn--sm")}
        </span>
      </div>
    </article>
  `}function ra(){const t=ce().filter(a=>{if(H!=="all"&&a.parentId!==H||pe&&!a.active)return!1;if(me){const n=me.toLowerCase();if(!a.name.toLowerCase().includes(n)&&!a.code.toLowerCase().includes(n)&&!a.implementType.toLowerCase().includes(n)&&!a.parentName.toLowerCase().includes(n))return!1}return!0});return Ie==="parent"?t.sort((a,n)=>a.parentName.localeCompare(n.parentName)):Ie==="name"?t.sort((a,n)=>a.name.localeCompare(n.name)):Ie==="products"&&t.sort((a,n)=>(n.productCount||0)-(a.productCount||0)),t}function Ua(e){nt({view:L("sub"),containerSelector:"#sub-grid-container",itemSelector:".pcard",wrapSelector:"#sub-pc-wrap",nextPage:e,currentPage:T,totalFiltered:ra().length,pageSize:he,setPage:t=>{T=t},rerender:()=>ne(!1)})}function ne(e=!1){const t=L("sub"),a=u("#sub-pc-wrap",t),n=u("#sub-grid-container",t);if(!a||!n)return;const r=J(),o=ce(),d=ra(),{page:l}=He(T,d.length,he);T=l;const s=(l-1)*he,i=d.slice(s,s+he);if(d.length===0){const b=H!=="all"&&!o.some(h=>h.parentId===H)?r.find(h=>String(h.id)===String(H)):null;n.innerHTML=`
      <div class="card pc-empty" style="grid-column: 1/-1; padding: 40px 20px; text-align: center;">
        <div style="font-size: 32px; margin-bottom: 8px;">⚙️</div>
        <p class="empty__title" style="font-weight:700; font-size:16px;">${b?`No sub-categories under "${c(b.name)}" yet`:"No sub-categories match"}</p>
        <p class="empty__text" style="color:var(--muted); font-size:13px; margin-bottom:14px;">${b?"Add the first sub-category / implement type under this category, or view all sub-categories.":"Try another parent category filter or clear your search."}</p>
        <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
          ${b?`<button type="button" class="btn btn--primary btn--sm" id="btn-empty-add-sub-for-cat">${C("plus")}<span>Add Sub-Category</span></button>`:""}
          <button type="button" class="btn btn--ghost btn--sm" id="btn-clear-sub-filters">Clear filters</button>
        </div>
      </div>
    `,u("#btn-empty-add-sub-for-cat",n)?.addEventListener("click",()=>{mt()}),u("#btn-clear-sub-filters",n)?.addEventListener("click",()=>{H="all",xe("parent",H),pe=!1,me="",T=1;const h=u("#sub-search-input",L("sub"));h&&(h.value=""),ne(!0)})}else n.innerHTML=i.map(b=>za(b,r,me)).join("");const g=d.length===0?0:s+1,w=Math.min(d.length,s+i.length),y=d.length===0?`Showing 0 of ${o.length} sub-categories &amp; implement types`:`Showing <b>${g}&ndash;${w}</b> of <b>${d.length}</b>${d.length!==o.length?` (from ${o.length} total)`:""} sub-categories &amp; implement types`;if(at({view:t,footSelector:"#sub-foot",controlsSelector:"#sub-pgn-controls",sizeSelectId:"sub-pgn-size-select",ariaLabel:"Sub-category pages",summaryHtml:y,currentPage:l,pageSize:he,totalFiltered:d.length}),U("#sub-parent-chips button",L("sub")).forEach(b=>{b.setAttribute("aria-pressed",String(b.dataset.parent===H))}),u("#sub-btn-active",L("sub"))?.setAttribute("aria-pressed",String(pe)),vt(n),e){const b=U(".pcard",n);Ne(b,{y:24,stagger:.04})}}function ia(){const e=L("sub");if(!e)return;const t=u(".sub-view-seg",e);t&&wt(t,l=>{if(l===De)return;const s=u("#sub-pc-wrap",e);if(!s)return;const i=U(".pcard",s);B.killTweensOf(i),B.set(i,{clearProps:"all"});const g=ae.getState(i);De=l,s.dataset.view=De,ae.from(g,{duration:.32,ease:"power3.out",absolute:!1,onComplete:()=>{B.set(i,{clearProps:"all"})}})}),u("#sub-search-input",e)?.addEventListener("input",l=>{me=l.target.value,T=1,ne(!0)});const n=u("#sub-btn-active",e);n?.addEventListener("click",()=>{pe=!pe,T=1,n.setAttribute("aria-pressed",String(pe)),ne(!0)}),u("#sub-parent-chips",e)?.addEventListener("click",l=>{const s=l.target.closest("[data-parent]");if(!s)return;const i=s.dataset.parent||"all";H!==i&&(H=i,xe("parent",H),T=1,ne(!0))}),Je({view:e,controlsSelector:"#sub-pgn-controls",sizeSelectId:"sub-pgn-size-select",getPageSize:()=>he,setPageSize:l=>{he=l},onPageChange:Ua,onSizeChange:()=>{T=1,ne(!0)}}),u("#btn-sub-sort",e)?.addEventListener("click",l=>{const s=l.currentTarget;xt(s),St(s,[{key:"parent",label:"Parent Line"},{key:"name",label:"Sub-Category Name"},{key:"products",label:"Most Products"}].map(i=>({label:i.label,checked:i.key===Ie,onSelect:()=>{if(Ie!==i.key){Ie=i.key,T=1;const g=u("span",s);g&&(g.textContent=`Sort: ${i.label}`),ne(!0)}}})),{align:"end"})}),u("#btn-add-sub-cat",e)?.addEventListener("click",()=>{mt()}),u("#btn-export-subs",e)?.addEventListener("click",()=>{const l=ce();Pt("subcategories",[["ID","ParentName","Name","Code","ImplementType","ProductsCount","HPRange","Active"],...l.map(s=>[s.id,s.parentName,s.name,s.code,s.implementType,s.productCount,s.minHPRange,s.active])]),S("Sub-categories CSV exported!",{ico:"check"})}),u("#sub-grid-container",e)?.addEventListener("click",l=>{const s=l.target,i=s.closest(".btn-view-drawer, .btn-inspect-sub");if(i){l.stopPropagation();const y=i.dataset.id;y&&ja(y);return}const g=s.closest('[data-act="edit-sub"]');if(g){l.stopPropagation();const y=g.dataset.id,b=ce().find(h=>h.id===y);b&&mt(b);return}const w=s.closest('[data-act="del-sub"]');if(w){l.stopPropagation();const y=w.dataset.id,h=ce().find(v=>v.id===y);if(!h)return;Ye(`Delete sub-category "${h.name}"? Linked products must be reassigned first.`,"Delete Sub-Category","Delete",!0).then(v=>{v&&xa(Number(h.id)).then(()=>(S(`Deleted "${h.name}"`,{ico:"trash"}),j(!0))).catch(p=>S(p?.message||"Failed to delete sub-category",{ico:"alert"}))});return}})}function Ea(){const e=L("sub");if(!e)return;ft(e);const t=U(".pcard",e);Ne(t,{y:28,delay:.05,stagger:.05}),Jt(t,{delay:.1,stagger:.03})}function sa(){const e=L("brands");if(!e)return;const t=e.querySelector("#brand-matrix-view")?.scrollLeft??0;e.innerHTML=Lt();const a=e.querySelector("#brand-matrix-view");Y(),a&&(a.scrollLeft=t),Mt()}function oa(e,t){const a=new Set(t.filter(n=>n.status==="not_recommended").map(n=>n.modelId));return e.filter(n=>a.has(n.id)).length}function Lt(){const e=Me(),t=Array.from(new Map(e.map(i=>[i.brandId,i.brandName])),([i,g])=>({id:i,name:g})),a=Te(),n=oa(e,a),r=E[0]||null,o=r?tt.filter(i=>i.brandId===String(r.id)):[],d=o[0]||null,l=d?F.filter(i=>i.parentId===d.id):[],s={hp:"Horsepower (High to Low)",name:"Model Name (A-Z)",brand:"Brand Line",price:"Price (High to Low)"};return`
    ${ht({eyebrow:"Catalog hierarchy: Brands → Categories → Sub-categories → Products & compatibility matrix",title:"Brands & Compatibility",actions:`
        <button type="button" class="btn btn--primary magnetic" id="btn-add-brand">
          ${C("plus")}<span>Add Brand</span>
        </button>
        <button type="button" class="btn btn--ghost pc-export" id="btn-export-matrix" ${D?"":"disabled"}>
          ${C("download")}<span>Export Matrix</span>
        </button>
        <button type="button" class="btn btn--ghost" id="btn-add-model" ${D?"":"disabled"}>
          ${C("plus")}<span>Add Model</span>
        </button>
      `,stats:[{key:"liveBrands",icon:"grid",label:"Catalog Brands",value:E.length,suffix:"total",ico:"pine"},{key:"models",icon:"truck",label:"Machinery Models",value:e.length,suffix:"tractors/combines",ico:"ocean"},{key:"implements",icon:"box",label:"Subcategories",value:F.length,suffix:"columns",ico:"teal"},{key:"flagged",icon:"alert",label:"Ballast Required",value:n,suffix:"safety flagged",ico:"rose"}]})}

    <!-- Brand -> Category -> Subcategory -> Product Hierarchy Cascade Explorer -->
    <div class="card" style="padding:16px 18px; margin-bottom:16px; border:1px solid var(--border, #e2e8f0);">
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-bottom:12px;">
        <div>
          <b style="font-size:14px;">Product Catalog Hierarchy: Brand → Category → Sub-category → Product</b>
          <div style="font-size:12px; color:var(--muted, #64748b);">Select a Brand to cascade its Categories and Sub-categories for product creation</div>
        </div>
        <span class="tag" id="cascade-summary-badge" style="--c:#009140">
          ${r?`${c(r.name)}${d?` → ${c(d.name)}`:""}${l[0]?` → ${c(l[0].name)}`:""}`:"Add a Brand to begin"}
        </span>
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:12px;">
        <div class="cat-form-group" style="margin:0;">
          <label for="cascade-brand">1. Brand</label>
          <select id="cascade-brand">
            ${E.length?E.map(i=>`<option value="${i.id}">${c(i.name)} (${i.tier})</option>`).join(""):'<option value="">No brands yet</option>'}
          </select>
        </div>
        <div class="cat-form-group" style="margin:0;">
          <label for="cascade-cat">2. Category</label>
          <select id="cascade-cat">
            ${o.length?o.map(i=>`<option value="${i.id}">${c(i.name)}</option>`).join(""):'<option value="">No categories linked</option>'}
          </select>
        </div>
        <div class="cat-form-group" style="margin:0;">
          <label for="cascade-sub">3. Sub-category</label>
          <select id="cascade-sub">
            ${l.length?l.map(i=>`<option value="${i.id}">${c(i.name)}</option>`).join(""):'<option value="">No sub-categories</option>'}
          </select>
        </div>
      </div>
    </div>

    <!-- Live Brands Directory Cards (Synced with MySQL / TiDB) -->
    <div style="display:flex; flex-wrap:wrap; align-items:center; gap:10px; margin-bottom:12px;">
      <label class="search pc-search" style="min-width:220px; max-width:320px; flex:1 1 220px;">
        ${C("search")}
        <input
          type="search"
          placeholder="Search brand, code, origin…"
          aria-label="Search brands"
          id="live-brand-search-input"
          value="${c(kt)}"
        />
      </label>
      <select id="live-brand-tier-filter" aria-label="Filter brands by tier" style="height:36px; padding:0 10px; border-radius:10px; border:1px solid var(--border, #e2e8f0); background:var(--surface, #fff); font-size:12.5px;">
        <option value="all" ${we==="all"?"selected":""}>All Tiers</option>
        <option value="OEM" ${we==="OEM"?"selected":""}>OEM</option>
        <option value="PARTNER" ${we==="PARTNER"?"selected":""}>PARTNER</option>
        <option value="COMPATIBLE" ${we==="COMPATIBLE"?"selected":""}>COMPATIBLE</option>
      </select>
      <select id="live-brand-status-filter" aria-label="Filter brands by status" style="height:36px; padding:0 10px; border-radius:10px; border:1px solid var(--border, #e2e8f0); background:var(--surface, #fff); font-size:12.5px;">
        <option value="all" ${Ae==="all"?"selected":""}>All Status</option>
        <option value="active" ${Ae==="active"?"selected":""}>Active</option>
        <option value="inactive" ${Ae==="inactive"?"selected":""}>Inactive</option>
      </select>
    </div>
    <div id="live-brands-grid" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(310px, 1fr)); gap:14px; align-items:stretch; margin-bottom:20px;"></div>
    <div class="cat-pgn-bar" id="live-brands-pgn-bar" aria-label="Live brands pagination" style="margin-top:-6px; margin-bottom:20px;" hidden>
      <p class="pc-foot" id="live-brands-foot"></p>
      <div class="cat-pgn-controls" id="live-brands-pgn-controls"></div>
    </div>

    <h2 class="card__title">Compatibility matrix</h2>
    <p class="card__sub">${D===void 0?"Loading matrix…":D?F.length?"Choose a rating for each model and subcategory. Changes save immediately. Choose Unrated to remove a rating.":"Add a subcategory to create a matrix column.":"Matrix unavailable. Reload to retry."}</p>
    <div class="pc-bar">
      <!-- Brand Filter Chips -->
      <div class="chips pc-cats" role="group" aria-label="Brand Filter" id="brand-chips">
        <button type="button" class="chip" data-brand="all" aria-pressed="${X==="all"}">
          All Brands <b data-brandcount="all">${e.length}</b>
        </button>
        ${t.map(i=>`
          <button type="button" class="chip" data-brand="${c(i.id)}" aria-pressed="${X===i.id}">
            ${c(i.name)} <b>${e.filter(g=>g.brandId===i.id).length}</b>
          </button>
        `).join("")}
      </div>

      <!-- Tools -->
      <div class="pc-tools">
        <button type="button" class="chip pc-low" id="brand-btn-flagged" aria-pressed="${be}">
          ${C("alert")}Needs Ballast <b id="brand-flagged-count">${n}</b>
        </button>
        <label class="search pc-search" style="min-width:225px;">
          ${C("search")}
          <input
            type="search"
            placeholder="Search model, HP, PTO…"
            aria-label="Search models"
            id="brand-search-input"
            value="${c(Se)}"
          />
        </label>
        <button type="button" class="btn btn--ghost btn--sm pc-sort" id="btn-brand-sort" aria-haspopup="menu" aria-expanded="false">
          ${C("filter")}
          <span>Sort: ${s[oe]||"Horsepower"}</span>
          ${C("down")}
        </button>
        ${$t("View",[["grid","Grid"],["list","List"],["matrix","Matrix"]],K,"brand-view-seg")}
      </div>
    </div>

    <!-- Cards Grid & List View Wrapper (.pc-wrap) -->
    <div class="pc-wrap" id="brand-pc-wrap" data-k="wrap" data-view="${K==="list"?"list":"grid"}" ${K==="matrix"?"hidden":""}>
      <div class="pc-lhead" aria-hidden="true">
        <span>Photo</span>
        <span>Brand & Model</span>
        <span>Equipment Specs</span>
        <span>Attachments & Fit</span>
        <span>Power & Hitch</span>
        <span>Actions</span>
      </div>
      <div class="pc-grid" id="brand-cards-container" data-k="grid"></div>
    </div>

    <!-- Matrix View Wrap -->
    <div id="brand-matrix-view" class="cat-matrix-wrap card" ${K!=="matrix"?"hidden":""}>
      <table class="cat-matrix" id="brand-matrix-table">
        <thead>
          <tr>
            <th>Machinery Model / Specs</th>
            ${F.map(i=>`<th>${c(i.name)}<br><small>${c(i.parentName)} · ${c(i.code)}</small></th>`).join("")}
          </tr>
        </thead>
        <tbody id="brand-matrix-tbody"></tbody>
      </table>
    </div>
    <div class="cat-pgn-bar" id="brand-pgn-bar" aria-label="Brand models pagination">
      <p class="pc-foot" id="brand-foot"></p>
      <div class="cat-pgn-controls" id="brand-pgn-controls"></div>
    </div>
  `}function Ra(e,t,a){const n=F.filter(s=>(t.find(w=>w.modelId===e.id&&w.implementId===s.id)?.status||"unrated")==="compatible"),r=F.filter(s=>t.find(g=>g.modelId===e.id&&g.implementId===s.id)?.status==="not_recommended"),o=e.imageUrl||null,d=a?Be(e.name,a):c(e.name),l=a?Be(e.modelCode,a):c(e.modelCode);return`
    <article class="pcard" data-key="${e.id}" data-id="${e.id}">
      <!-- Photo thumbnail with HP & Drive flag spill -->
      <div class="pcard__photo">
        <span class="thumb thumb--xl">
          ${qe(o,e.name,"truck","#009140")}
        </span>
        <span class="pcard__flag">
          <span class="spill" style="--c:var(--pine, #009140)">${e.horsePower} HP · ${e.driveType}</span>
        </span>
      </div>

      <!-- Machinery Model Name, Brand Origin, Hitch Tag -->
      <div class="pcard__name">
        <button type="button" class="btn-open-matrix" data-id="${e.id}" style="background:none;border:0;padding:0;text-align:left;cursor:pointer;color:inherit;font:inherit;">
          <b>${d}</b>
        </button>
        <small>${c(e.brandName)} · <span class="mono">${l}</span></small>
        <span class="tag pcard__cat" style="--c:var(--pine, #009140)">${e.driveType} · ${e.hitchCategory}</span>
        <span class="pcard__nflag"></span>
      </div>

      <!-- Equipment Specs (.pcard__locs) -->
      <div class="pcard__locs" role="list" aria-label="Machinery Specs">
        <div class="pcard__loc" role="listitem">
          <span>Power</span>
          <span class="meter"><i style="width:${Math.min(100,e.horsePower/120*100)}%; background:var(--pine, #009140)"></i></span>
          <b class="num">${e.horsePower} HP</b>
        </div>
        <div class="pcard__loc" role="listitem">
          <span>PTO</span>
          <span class="meter"><i style="width:${e.ptoRPM>=1e3?"90%":"60%"}; background:var(--ocean, #0284c7)"></i></span>
          <b class="num">${e.ptoRPM} RPM</b>
        </div>
        <div class="pcard__loc" role="listitem">
          <span>Price</span>
          <span class="meter"><i style="width:${Math.min(100,e.price/2e6*100)}%; background:var(--sage, #10b981)"></i></span>
          <b class="num">${ga(e.price)}</b>
        </div>
      </div>

      <!-- Attachments & Fit Status (.pcard__avail) -->
      <div class="pcard__avail">
        <span><b class="num">${n.length}</b> / ${F.length} Compatible</span>
        <span>${r.length>0?`<b style="color:var(--amber, #f59e0b);">⚠️ ${r.length} Needs Ballast</b>`:`<b>${F.filter(s=>!t.some(i=>i.modelId===e.id&&i.implementId===s.id)).length} unrated</b>`}</span>
      </div>

      <!-- Hitch Cover Bar (.pcard__cover) -->
      <div class="pcard__cover" title="Hitch and Chassis Spec">
        <span>Linkage</span>
        <span class="meter"><i style="width:85%; background:var(--pine, #009140)"></i></span>
        <b class="num">${e.hitchCategory} Linkage</b>
      </div>

      <!-- Action Controls (.pcard__acts) -->
      <div class="pcard__acts">
        <button type="button" class="btn btn--ghost btn--xs btn-open-matrix" data-id="${e.id}" title="Inspect compatibility matrix for this model">
          ${C("check")}<span>Matrix (${n.length})</span>
        </button>
        <span style="margin-left:auto; display:flex; gap:6px;">
          ${le("edit",`Edit ${e.name}`,`data-act="edit-model" data-id="${e.id}"`,"ibtn--sm")}
          ${le("trash",`Delete ${e.name}`,`data-act="del-model" data-id="${e.id}"`,"ibtn--sm")}
        </span>
      </div>
    </article>
  `}let kt="",we="all",Ae="all";function la(){const e=kt.trim().toLowerCase();return E.filter(t=>we!=="all"&&t.tier!==we||Ae==="active"&&!t.isActive||Ae==="inactive"&&t.isActive?!1:e?[t.name,t.code,t.slug,t.origin,t.description].filter(Boolean).some(a=>String(a).toLowerCase().includes(e)):!0)}function Re(){const e=L("brands"),t=u("#live-brands-grid",e),a=u("#live-brands-pgn-bar",e);if(!t)return;const n=la();if(E.length===0){t.innerHTML=`<div class="card" style="grid-column:1/-1; padding:28px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:6px;">
      <b>No catalog brands loaded yet</b>
      <p style="font-size:13px; color:var(--muted, #64748b); margin:0 0 8px;">Create your Vels brand with its 1:1 logo to organize Categories → Sub-categories → Products.</p>
      <button type="button" class="btn btn--primary btn--sm" id="btn-empty-add-brand">${C("plus")}<span>Add Brand</span></button>
    </div>`,a&&(a.hidden=!0);return}if(n.length===0){t.innerHTML=`<div class="card" style="grid-column:1/-1; padding:24px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:6px;">
      <b>No brands match your filter</b>
      <p style="font-size:12.5px; color:var(--muted, #64748b); margin:0;">Try clearing the brand search, tier, or status filter.</p>
    </div>`,a&&(a.hidden=!0);return}const{page:r}=He(ye,n.length,ke);ye=r;const o=(r-1)*ke,d=n.slice(o,o+ke);if(t.innerHTML=d.map(l=>{const s=Fe(l.imageUrl),i=l.tier==="OEM"?"#009140":l.tier==="PARTNER"?"#0284c7":"#d97706";return`
        <article class="card" style="padding:14px 16px; height:100%; display:flex; flex-direction:column; gap:10px; border:1px solid var(--border, #e2e8f0); opacity:${l.isActive?"1":"0.72"};" data-brand-card="${l.id}">
          <div style="display:flex; align-items:center; gap:12px;">
            <span style="width:52px; height:52px; border-radius:12px; overflow:hidden; border:1px solid var(--border, #e2e8f0); flex-shrink:0; display:flex; align-items:center; justify-content:center; background:#f8fafc;">
              ${qe(s,l.name,"award",i,"width:100%;height:100%;object-fit:cover;")}
            </span>
            <div style="min-width:0; flex:1;">
              <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                <b style="font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px;">${c(l.name)}</b>
                <span class="tag" style="--c:${i}; font-size:10px;">${l.tier}</span>
                ${l.isActive?"":'<span class="tag" style="--c:#64748b; font-size:10px;">Inactive</span>'}
              </div>
              <small style="color:var(--muted, #64748b); display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${c(l.code||l.slug)} · ${c(l.origin||"India")}</small>
            </div>
          </div>
          <div style="font-size:12px; color:var(--muted, #64748b); line-height:1.45; min-height:35px; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden;">${c(l.description||"")}</div>
          <div style="margin-top:auto; display:flex; align-items:center; gap:8px; padding-top:10px; border-top:1px solid var(--border, #f1f5f9); font-size:12px; flex-wrap:nowrap; white-space:nowrap;">
            <span style="white-space:nowrap;"><b>${l.categoryCount}</b> ${l.categoryCount===1?"Category":"Categories"}</span>
            <span style="margin-left:auto; display:flex; gap:4px; align-items:center; flex-shrink:0;">
              <button type="button" class="btn btn--ghost btn--xs" data-act="toggle-brand-active" data-id="${l.id}" title="${l.isActive?"Deactivate brand":"Activate brand"}" style="color:${l.isActive?"#15803d":"#64748b"};">${l.isActive?"Active":"Inactive"}</button>
              <button type="button" class="btn btn--ghost btn--xs" data-act="view-brand-cats" data-id="${l.id}">Cats →</button>
              ${le("edit",`Edit ${l.name}`,`data-act="edit-brand" data-id="${l.id}"`,"ibtn--sm")}
              ${le("trash",`Delete ${l.name}`,`data-act="del-brand" data-id="${l.id}"`,"ibtn--sm")}
            </span>
          </div>
        </article>
      `}).join(""),a&&(a.hidden=n.length<=ke,!a.hidden)){const l=o+1,s=Math.min(n.length,o+d.length);at({view:e,footSelector:"#live-brands-foot",controlsSelector:"#live-brands-pgn-controls",sizeSelectId:"live-brands-size-select",ariaLabel:"Live brands pages",summaryHtml:`Showing <b>${l}&ndash;${s}</b> of <b>${n.length}</b> brands`,currentPage:r,pageSize:ke,totalFiltered:n.length,showSizeSelect:!1})}}function ca(e){const t=Me(),a=F,n=t.filter(r=>{if(X!=="all"&&r.brandId!==X||be&&!a.some(d=>e.find(s=>s.modelId===r.id&&s.implementId===d.id)?.status==="not_recommended"))return!1;if(Se){const o=Se.toLowerCase();if(!r.name.toLowerCase().includes(o)&&!r.modelCode.toLowerCase().includes(o)&&!r.brandName.toLowerCase().includes(o)&&!String(r.horsePower).includes(o)&&!r.driveType.toLowerCase().includes(o))return!1}return!0});return n.sort((r,o)=>oe==="hp"?o.horsePower-r.horsePower:oe==="name"?r.name.localeCompare(o.name):oe==="brand"?r.brandName.localeCompare(o.brandName):oe==="price"?o.price-r.price:0),n}function Oa(e){const t=K==="matrix",a=Te();nt({view:L("brands"),containerSelector:t?"#brand-matrix-tbody":"#brand-cards-container",itemSelector:t?"tr":".pcard",wrapSelector:t?"#brand-matrix-view":"#brand-pc-wrap",nextPage:e,currentPage:Z,totalFiltered:ca(a).length,pageSize:$e,setPage:n=>{Z=n},rerender:()=>Y(!1)})}function Y(e=!1){Re();const t=L("brands"),a=u("#brand-pc-wrap",t),n=u("#brand-cards-container",t),r=u("#brand-matrix-tbody",t);if(!a||!n||!r)return;const o=Me(),d=F,l=Te(),s=ca(l),{page:i}=He(Z,s.length,$e);Z=i;const g=(i-1)*$e,w=s.slice(g,g+$e);if(s.length===0?(n.innerHTML=`
      <div class="card pc-empty" style="grid-column: 1/-1; padding: 44px 20px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; text-align: center;">
        <div style="font-size: 32px; line-height: 1; margin-bottom: 4px;">🚜</div>
        <p class="empty__title" style="margin: 0;">${D===void 0?"Loading matrix…":D?o.length?"No machinery models match":"No machinery models yet":"Matrix unavailable"}</p>
        <p class="empty__text" style="margin: 0; max-width: 420px;">${o.length?"Try another filter.":D?"Use Add Model to register a model under a catalog brand.":""}</p>
        ${o.length?'<button type="button" class="btn btn--ghost btn--sm" id="btn-clear-brand-filters" style="margin-top: 6px;">Clear filters</button>':""}
      </div>
    `,u("#btn-clear-brand-filters",n)?.addEventListener("click",()=>{X="all",be=!1,Se="",Z=1;const p=u("#brand-search-input",L("brands"));p&&(p.value=""),Y(!0)})):n.innerHTML=w.map(p=>Ra(p,l,Se)).join(""),r.innerHTML=w.map(p=>{const f=d.map($=>{const I=l.find(x=>x.modelId===p.id&&x.implementId===$.id)?.status||"";return`
            <td>
              <select class="matrix-pill matrix-pill--${I||"unrated"}" data-rule data-model="${p.id}" data-imp="${$.id}"
                aria-label="${c(p.name)} / ${c($.name)}">
                <option value="">Unrated</option>
                <option value="compatible" ${I==="compatible"?"selected":""}>Compatible</option>
                <option value="not_recommended" ${I==="not_recommended"?"selected":""}>Needs ballast</option>
                <option value="incompatible" ${I==="incompatible"?"selected":""}>Incompatible</option>
              </select>
            </td>
          `}).join("");return`
        <tr data-model-row="${p.id}">
          <td>
            <div style="display:flex; align-items:center; gap:10px;">
              <span class="thumb thumb--sm" style="width:36px; height:36px; border-radius:6px; overflow:hidden; flex-shrink:0;">
                ${qe(p.imageUrl||null,p.name,"truck","#009140","width:100%;height:100%;object-fit:cover;")}
              </span>
              <div style="display:flex; flex-direction:column; gap:2px">
                <b>${c(p.name)}</b>
                <small class="wh-dim" style="color:var(--muted); font-size:11px;">
                  ${p.horsePower} HP · ${p.driveType} · ${p.ptoRPM} RPM PTO · ${p.hitchCategory}
                </small>
              </div>
            </div>
          </td>
          ${f}
        </tr>
      `}).join(""),!w.length){const p=D?o.length?"No matching models":"Add a model to start rating compatibility.":"No data available";r.innerHTML=`<tr><td colspan="${d.length+1}">${p}</td></tr>`}const y=s.length===0?0:g+1,b=Math.min(s.length,g+w.length),h=s.length===0?`Showing compatibility for 0 of ${o.length} machinery models &middot; ${d.length} subcategories`:`Showing <b>${y}&ndash;${b}</b> of <b>${s.length}</b>${s.length!==o.length?` (from ${o.length} total)`:""} machinery models &middot; <b>${d.length}</b> subcategories`;at({view:t,footSelector:"#brand-foot",controlsSelector:"#brand-pgn-controls",sizeSelectId:"brand-pgn-size-select",ariaLabel:"Brand models pages",summaryHtml:h,currentPage:i,pageSize:$e,totalFiltered:s.length});const v=oa(o,l);if(u("#brand-flagged-count",L("brands"))?.replaceChildren(document.createTextNode(String(v))),u("#brand-btn-flagged",L("brands"))?.setAttribute("aria-pressed",String(be)),U("#brand-chips button",L("brands")).forEach(p=>{p.setAttribute("aria-pressed",String(p.dataset.brand===X))}),vt(n),e&&(K==="grid"||K==="list")){const p=U(".pcard",n);Ne(p,{y:24,stagger:.04})}}function Mt(){const e=L("brands");if(!e)return;const t={hp:"Horsepower (High to Low)",name:"Model Name (A-Z)",brand:"Brand Line",price:"Price (High to Low)"},a=u(".brand-view-seg",e);a&&wt(a,y=>{const b=y,h=u("#brand-matrix-view",e),v=u("#brand-pc-wrap",e),p=u("#brand-cards-container",e);if(b==="matrix")K="matrix",v&&(v.hidden=!0),h&&(h.hidden=!1);else if(h&&(h.hidden=!0),v&&(v.hidden=!1),p&&(K==="grid"||K==="list")){const f=U(".pcard",p);B.killTweensOf(f),B.set(f,{clearProps:"all"});const $=ae.getState(f);K=b,v&&(v.dataset.view=b),ae.from($,{duration:.32,ease:"power3.out",absolute:!1,onComplete:()=>B.set(f,{clearProps:"all"})})}else{K=b,v&&(v.dataset.view=b);const f=U(".pcard",p);Ne(f,{y:24,stagger:.04})}}),u("#btn-brand-sort",e)?.addEventListener("click",y=>{const b=y.currentTarget;xt(b),St(b,[{key:"hp",label:"Horsepower (High to Low)"},{key:"name",label:"Model Name (A-Z)"},{key:"brand",label:"Brand Line"},{key:"price",label:"Price (High to Low)"}].map(h=>({label:h.label,checked:h.key===oe,onSelect:()=>{if(oe!==h.key){oe=h.key,Z=1;const v=u("span",b);v&&(v.textContent=`Sort: ${t[oe]}`),Y(!0)}}})),{align:"end"})});const r=u("#brand-btn-flagged",e);r?.addEventListener("click",()=>{be=!be,Z=1,r.setAttribute("aria-pressed",String(be)),Y(!0)}),u("#brand-chips",e)?.addEventListener("click",y=>{const b=y.target.closest("[data-brand]");if(!b)return;const h=b.dataset.brand||"all";X!==h&&(X=h,Z=1,Y(!0))}),u("#live-brand-search-input",e)?.addEventListener("input",y=>{kt=y.target.value,ye=1,Re()}),u("#live-brand-tier-filter",e)?.addEventListener("change",y=>{we=y.target.value||"all",ye=1,Re()}),u("#live-brand-status-filter",e)?.addEventListener("change",y=>{Ae=y.target.value||"all",ye=1,Re()}),u("#brand-search-input",e)?.addEventListener("input",y=>{Se=y.target.value,Z=1,Y(!1)}),Je({view:e,controlsSelector:"#live-brands-pgn-controls",onPageChange:y=>{nt({view:e,containerSelector:"#live-brands-grid",itemSelector:"[data-brand-card]",nextPage:y,currentPage:ye,totalFiltered:la().length,pageSize:ke,setPage:b=>{ye=b},rerender:()=>Re()})}}),Je({view:e,controlsSelector:"#brand-pgn-controls",sizeSelectId:"brand-pgn-size-select",getPageSize:()=>$e,setPageSize:y=>{$e=y},onPageChange:Oa,onSizeChange:()=>{Z=1,Y(!0)}});const s=()=>{const y=Me(),b=F,h=Te();Pt("machinery_compatibility",[["Model","Brand","HP","Drive","PTO","Linkage","Price",...b.map(v=>v.parentName+" / "+v.name+" ("+v.code+")")],...y.map(v=>[v.name,v.brandName,v.horsePower,v.driveType,v.ptoRPM,v.hitchCategory,v.price,...b.map(p=>h.find($=>$.modelId===v.id&&$.implementId===p.id)?.status||"unrated")])]),S("Machinery matrix CSV exported!",{ico:"check"})},i=()=>{const y=u("#cascade-brand",e),b=u("#cascade-cat",e),h=u("#cascade-sub",e),v=u("#cascade-summary-badge",e);if(!v)return;const p=y?.selectedOptions[0]?.textContent?.trim()||"Any Brand",f=b?.selectedOptions[0]?.textContent?.trim()||"Any Category",$=h?.selectedOptions[0]?.textContent?.trim()||"Any Sub-category";v.textContent=`${p} → ${f} → ${$}`},g=()=>{const y=u("#cascade-cat",e),b=u("#cascade-sub",e);if(!b)return;const h=y?.value||"",v=ce().filter(p=>String(p.parentId)===h);b.innerHTML=v.length?v.map(p=>`<option value="${p.id}">${c(p.name)} (${c(p.code)})</option>`).join(""):'<option value="">No sub-categories yet</option>',i()},w=()=>{const y=u("#cascade-brand",e),b=u("#cascade-cat",e);if(!b)return;const h=y?.value||"",v=J().filter(p=>String(p.brandId||"")===h);b.innerHTML=v.length?v.map(p=>`<option value="${p.id}">${c(p.name)} (${c(p.code)})</option>`).join(""):'<option value="">No categories linked</option>',g()};e.dataset.clickBound!=="1"&&(e.dataset.clickBound="1",e.addEventListener("click",y=>{const b=y.target;if(b.closest("#btn-add-brand")||b.closest("#btn-empty-add-brand")){Kt();return}if(b.closest("#btn-add-model")){Zt();return}if(b.closest("#btn-export-matrix")){s();return}const h=b.closest('[data-act="toggle-brand-active"]');if(h){const x=Number(h.dataset.id),P=E.find(A=>Number(A.id)===x);if(!P)return;const k=!P.isActive;h.disabled=!0,Xt(x,{isActive:k}).then(async()=>{S(`Brand "${P.name}" is now ${k?"Active":"Inactive"}.`,{ico:"check"}),await j(!0)}).catch(A=>{S(A?.message||"Failed to update brand status",{ico:"alert"}),h.disabled=!1});return}const v=b.closest('[data-act="view-brand-cats"]');if(v){const x=v.dataset.id||"all";N=x,_t(`/categories/list?brand=${encodeURIComponent(x)}`);return}const p=b.closest('[data-act="edit-brand"]');if(p){const x=Number(p.dataset.id),P=E.find(k=>Number(k.id)===x);P&&Kt(P);return}const f=b.closest('[data-act="del-brand"]');if(f){const x=Number(f.dataset.id),P=E.find(k=>Number(k.id)===x);if(!P)return;Ye(`Delete brand "${P.name}"? Linked categories will block deletion until reassigned.`,"Delete Brand","Delete",!0).then(async k=>{if(k)try{await Sa(x),S(`Deleted brand "${P.name}"`,{ico:"check"}),await j(!0)}catch(A){S(A?.message||"Unable to delete brand (unlink categories first)",{ico:"alert"})}});return}const $=b.closest(".btn-open-matrix");if($){const x=$.dataset.id;if(x){u('.brand-view-seg [data-value="matrix"]',e)?.click();const P=u("#brand-matrix-view",e),k=u(`tr[data-model-row="${x}"]`,P);k&&(k.scrollIntoView({behavior:"smooth",block:"center"}),yt(k))}return}const M=b.closest('[data-act="edit-model"]');if(M){const x=M.dataset.id,k=Me().find(A=>A.id===x);k&&Zt(k);return}const I=b.closest('[data-act="del-model"]');if(I){const x=I.dataset.id,k=Me().find(A=>A.id===x);if(!k)return;Ye(`Delete model "${k.name}"?`,"This also removes its compatibility ratings.","Delete",!0).then(async A=>{if(A)try{await ut("models/"+k.id,"DELETE"),S("Model deleted",{ico:"trash"})}catch(V){S(V.message||"Could not delete model",{ico:"alert"})}});return}}),e.addEventListener("change",async y=>{const b=y.target;if(b instanceof HTMLSelectElement&&b.matches("[data-rule]")){const{model:h,imp:v}=b.dataset,p=b.value,f=e.querySelectorAll("[data-rule]");f.forEach($=>$.disabled=!0);try{await ut(`rules/${h}/${v}`,p?"PUT":"DELETE",p?{status:p}:void 0),S(p?"Rating saved":"Rating removed",{ico:"check"})}catch($){b.value=Te().find(M=>M.modelId===h&&M.implementId===v)?.status??"",S($.message||"Could not save rating",{ico:"alert"})}finally{f.forEach($=>$.disabled=!1)}return}b.id==="cascade-brand"?w():b.id==="cascade-cat"?g():b.id==="cascade-sub"&&i()})),i()}function Da(){const e=L("brands");if(!e)return;ft(e);const t=U(".cat-matrix tbody tr",e);t.length&&B.fromTo(t,{opacity:0},{opacity:1,duration:.25,stagger:.03,clearProps:"opacity"})}function Kt(e){const t=u("#modal");if(!t)return;je();const a=!!e;let n,r=!1;const o=e?.imageUrl?Fe(e.imageUrl):"";t.innerHTML=`
    <div class="cat-dialog">
      <header class="cat-dialog__header">
        <div class="cat-dialog__header-left">
          <h3 class="cat-dialog__title">${a?"Edit Machinery Brand":"Add New Machinery Brand"}</h3>
          <p class="cat-dialog__sub">Configure OEM/partner brand metadata and 1:1 square storefront logo</p>
        </div>
        <button type="button" class="btn btn--icon btn--ghost btn-close-modal" aria-label="Close modal">${C("close")}</button>
      </header>
      <div class="cat-dialog__body">
        <div class="cat-form-group">
          <label for="brand-in-name">Brand Name *</label>
          <input type="text" id="brand-in-name" value="${e?c(e.name):""}" placeholder="e.g. Kubota Precision Agro" required />
        </div>
        <div class="cat-form-row">
          <div class="cat-form-group">
            <label for="brand-in-code">Brand Code</label>
            <input type="text" id="brand-in-code" value="${e?c(e.code||""):""}" placeholder="e.g. BRD-KUB" />
          </div>
          <div class="cat-form-group">
            <label for="brand-in-slug">URL Slug</label>
            <input type="text" id="brand-in-slug" value="${e?c(e.slug||""):""}" placeholder="auto-generated-if-empty" />
          </div>
        </div>
        <div class="cat-form-row">
          <div class="cat-form-group">
            <label for="brand-in-origin">Origin Country / HQ</label>
            <input type="text" id="brand-in-origin" value="${e?c(e.origin||""):""}" placeholder="e.g. Japan / India" />
          </div>
          <div class="cat-form-group">
            <label for="brand-in-tier">Support Tier</label>
            <select id="brand-in-tier">
              <option value="OEM" ${!e||e.tier==="OEM"?"selected":""}>OEM</option>
              <option value="PARTNER" ${e?.tier==="PARTNER"?"selected":""}>PARTNER</option>
              <option value="COMPATIBLE" ${e?.tier==="COMPATIBLE"?"selected":""}>COMPATIBLE</option>
            </select>
          </div>
        </div>
        <div class="cat-form-group">
          <label for="brand-in-image">Brand Logo (1:1 Square, 200x200 to 2048x2048, max 2MB)</label>
          <input type="file" id="brand-in-image" accept="image/jpeg,image/png,image/webp" />
          <div id="brand-img-preview-wrap" style="margin-top:8px;display:flex;align-items:center;gap:12px;">
            ${o?`<img id="brand-img-preview" src="${c(o)}" alt="Brand logo preview" style="width:64px;height:64px;object-fit:cover;border-radius:10px;border:1px solid var(--border);" />`:'<span class="text-muted" id="brand-img-empty">No logo selected</span>'}
            ${o?'<button type="button" class="btn btn--ghost btn--sm" id="brand-btn-remove-img">Remove Logo</button>':""}
          </div>
        </div>
        <div class="cat-form-group">
          <label for="brand-in-desc">Description</label>
          <textarea id="brand-in-desc" rows="2" placeholder="Primary brand overview for spare parts catalog...">${e?c(e.description||""):""}</textarea>
        </div>
        <div class="cat-form-row">
          <div class="cat-form-group">
            <label for="brand-in-active">Status</label>
            <select id="brand-in-active">
              <option value="true" ${!e||e.isActive?"selected":""}>Active</option>
              <option value="false" ${e&&!e.isActive?"selected":""}>Inactive</option>
            </select>
          </div>
          <div class="cat-form-group">
            <label for="brand-in-sort">Sort Order</label>
            <input type="number" id="brand-in-sort" value="${e?.sortOrder??0}" min="0" />
          </div>
        </div>
      </div>
      <footer class="cat-dialog__footer">
        <button type="button" class="btn btn--ghost btn-close-modal">Cancel</button>
        <button type="button" class="btn btn--primary btn-save-brand">${a?"Update Brand":"Create Brand"}</button>
      </footer>
    </div>
  `,t.showModal();const d=t.querySelector("#brand-in-image");d?.addEventListener("change",async()=>{const s=d.files?.[0];if(!s)return;const i=await Ct(s);if(!i.valid||!i.dataUrl){S(i.error||"Logo must be a valid 1:1 square image",{ico:"alert"}),d.value="";return}n=i.dataUrl,r=!1;const g=t.querySelector("#brand-img-preview-wrap");g&&(g.innerHTML=`<img id="brand-img-preview" src="${i.dataUrl}" alt="Brand logo preview" style="width:64px;height:64px;object-fit:cover;border-radius:10px;border:1px solid var(--border);" /><span class="text-xs">${i.width}×${i.height} (1:1 · ${((i.sizeBytes||0)/1024).toFixed(1)} KB)</span>`)}),t.querySelector("#brand-btn-remove-img")?.addEventListener("click",()=>{n=void 0,r=!0;const s=t.querySelector("#brand-img-preview-wrap");s&&(s.innerHTML='<span class="text-muted">Logo will be removed on save</span>')});const l=et(t);t.querySelector(".btn-save-brand")?.addEventListener("click",async()=>{const s=t.querySelector(".btn-save-brand"),i=t.querySelector("#brand-in-name").value.trim(),g=t.querySelector("#brand-in-code").value.trim(),w=t.querySelector("#brand-in-slug").value.trim(),y=t.querySelector("#brand-in-origin").value.trim(),b=t.querySelector("#brand-in-tier").value,h=t.querySelector("#brand-in-desc").value.trim(),v=t.querySelector("#brand-in-active").value==="true",p=t.querySelector("#brand-in-sort").value.trim(),f=p===""?0:Number(p);if(!i){S("Please enter brand name",{ico:"alert"});return}const $={name:i,code:g||(a?null:void 0),slug:w||void 0,origin:y||(a?null:void 0),tier:b,description:h||(a?null:void 0),isActive:v,sortOrder:Number.isFinite(f)?f:0,...n?{imageDataUrl:n}:{},...a&&r&&!n?{clearImage:!0}:{}};try{s.disabled=!0,a&&e?(await Xt(Number(e.id),$),S(`Updated brand "${i}"`,{ico:"check"})):(await La($),S(`Created brand "${i}"`,{ico:"check"})),l(),await j(!0)}catch(M){S(M?.message||"Failed to save brand",{ico:"alert"})}finally{s.disabled=!1}})}function Gt(e){return e.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,120)}function Qt(e){const t=e.trim().toUpperCase().replace(/[^A-Z0-9\s]+/g," ").split(/\s+/).filter(Boolean);if(!t.length)return"";let a=t[0];return a.length<3&&t.length>1&&(a=`${a}${t[1]}`),`CAT-${a.slice(0,6)}`}const Ta=[{id:"tractor",label:"Tractor"},{id:"truck",label:"Haulage"},{id:"harvester",label:"Harvester"},{id:"layers",label:"Tillers"},{id:"sprayer",label:"Sprayer"},{id:"gear",label:"Spares"},{id:"box",label:"Implement"},{id:"grid",label:"General"}],Fa=["#009140","#0284c7","#d97706","#dc2626","#475569"];function gt(e){const t=u("#modal");if(!t)return;je();const a=!!e,n=!!(e?.bannerUrl&&!e.bannerUrl.includes("/brand/")),r=e?.bannerUrl&&/^https?:\/\//i.test(e.bannerUrl)&&!e.bannerUrl.includes("/api/v1/categories/")?e.bannerUrl:"",o=n&&e?.bannerUrl||"";let d=e?.accentColor||"#009140",l=e?.icon||"tractor";l==="drop"&&(l="sprayer");const s=e?.brandId?String(e.brandId):!a&&N!=="all"?N:"",i=r?"url":"upload",g=e?.description||"",w=e?.code||"",y=e?.slug||"",b=e?.order||J().length+1;t.innerHTML=`
    <div class="cat-dialog cat-dialog--studio" style="--cat-accent:${c(d)};">
      <header class="cat-dialog__header">
        <div class="cat-dialog__header-left">
          <h3 class="cat-dialog__title">${a?"Edit Machinery Category":"Add New Machinery Category"}</h3>
          <p class="cat-dialog__sub">Configure category basics, media, visibility and storefront theme</p>
        </div>
        <button type="button" class="btn btn--icon btn--ghost btn-close-modal" aria-label="Close modal">${C("close")}</button>
      </header>

      <div class="cat-studio-body">
        <div class="cat-studio-form">
          <!-- Section 1: Basics -->
          <section class="cat-section">
            <div class="cat-section__head">
              <h4 class="cat-section__title">Basics</h4>
              <span class="cat-section__sub">Primary catalog identity</span>
            </div>

            <div class="cat-form-row">
              <div class="cat-form-group">
                <label for="cat-in-name">Category Name *</label>
                <input
                  type="text"
                  id="cat-in-name"
                  value="${e?c(e.name):""}"
                  placeholder="e.g. Laser Land Levelers"
                  autocomplete="off"
                  required
                />
                <div class="cat-field-msg" id="cat-name-msg">Shown in app navigation & storefront cards</div>
              </div>

              <div class="cat-form-group">
                <label for="cat-in-brand">Brand (optional)</label>
                <select id="cat-in-brand">
                  <option value="">Unassigned / Universal</option>
                  ${E.map(m=>`<option value="${m.id}" ${String(m.id)===s?"selected":""}>${c(m.name)}${m.code?` (${c(m.code)})`:""}</option>`).join("")}
                </select>
                <div class="cat-field-msg">Optional OEM or partner brand link</div>
              </div>
            </div>

            <div class="cat-form-group">
              <div class="cat-field-label-row">
                <label for="cat-in-desc">Description</label>
                <span class="cat-char-count" id="cat-desc-count">${g.length}/160</span>
              </div>
              <textarea
                id="cat-in-desc"
                rows="3"
                maxlength="160"
                placeholder="Short summary of machinery & spare parts in this category..."
              >${c(g)}</textarea>
            </div>
          </section>

          <!-- Section 2: Media & Icon -->
          <section class="cat-section">
            <div class="cat-section__head">
              <h4 class="cat-section__title">Media &amp; Icon</h4>
              <div class="cat-media-tabs" role="tablist" aria-label="Category image source">
                <button type="button" class="cat-media-tab ${i==="upload"?"is-active":""}" data-media-tab="upload" role="tab" aria-selected="${i==="upload"}">Upload</button>
                <button type="button" class="cat-media-tab ${i==="url"?"is-active":""}" data-media-tab="url" role="tab" aria-selected="${i==="url"}">URL</button>
              </div>
            </div>

            <div class="cat-form-row cat-media-row">
              <!-- Drag & Drop / URL Image Panel -->
              <div class="cat-form-group">
                <label>Category Image (1:1)</label>
                <input type="file" id="cat-in-file" accept="image/jpeg,image/png,image/webp" hidden />

                <div class="cat-dropzone" id="cat-dropzone" tabindex="0" role="button" aria-label="Upload 1:1 category image" style="display:${i==="upload"?"flex":"none"};">
                  <div class="cat-dropzone__empty" id="cat-dz-empty" style="display:${o?"none":"flex"}; flex-direction:column; align-items:center; gap:5px;">
                    <span class="cat-dropzone__icon">${C("upload")}</span>
                    <span class="cat-dropzone__title">Drop 1:1 image or click to upload</span>
                    <span class="cat-dropzone__hint">200×200 – 2048×2048 px · Max 2 MB</span>
                  </div>
                  <div class="cat-dropzone__preview" id="cat-dz-preview" style="display:${o?"flex":"none"};">
                    <img id="cat-img-preview" src="${c(o)}" alt="Category 1:1 preview" />
                    <div class="cat-dropzone__meta">
                      <div class="cat-img-status" id="cat-img-status">${a&&n?"Current 1:1 image active":"200×200 – 2048×2048 px · Max 2 MB"}</div>
                      <div class="cat-dropzone__actions">
                        <button type="button" class="btn btn--ghost btn--xs" id="cat-btn-change-img">Change</button>
                        <button type="button" class="btn btn--ghost btn--xs" id="cat-btn-remove-img">Remove</button>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="cat-url-panel" id="cat-url-panel" style="display:${i==="url"?"flex":"none"};">
                  <input type="url" id="cat-in-banner" value="${c(r)}" placeholder="https://example.com/category-square.jpg" />
                  <div class="cat-url-preview-mini">
                    <img id="cat-url-preview-img" src="${c(r)}" alt="External URL preview" style="display:${r?"block":"none"};" />
                    <div class="cat-field-msg" id="cat-url-msg">Paste a direct https:// 1:1 square image link</div>
                  </div>
                </div>
              </div>

              <!-- Visual Icon Grid -->
              <div class="cat-form-group">
                <label>Fallback Icon</label>
                <div class="cat-icon-grid" id="cat-icon-grid" role="radiogroup" aria-label="Category icon">
                  ${Ta.map(m=>`
                    <button
                      type="button"
                      class="cat-icon-tile ${l===m.id?"is-selected":""}"
                      data-icon="${m.id}"
                      role="radio"
                      aria-checked="${l===m.id}"
                      title="${m.label}"
                    >
                      ${C(m.id)}
                      <span>${m.label}</span>
                    </button>
                  `).join("")}
                </div>
              </div>
            </div>
          </section>

          <!-- Section 3: Visibility -->
          <section class="cat-section">
            <div class="cat-section__head">
              <h4 class="cat-section__title">Visibility</h4>
              <span class="cat-section__sub">Storefront &amp; home placement</span>
            </div>

            <div class="cat-form-row">
              <label class="cat-toggle-card" for="cat-in-active">
                <div class="cat-toggle-card__text">
                  <span class="cat-toggle-card__title">Active in app</span>
                  <span class="cat-toggle-card__sub">Show category in mobile &amp; web catalog</span>
                </div>
                <span class="cat-switch">
                  <input type="checkbox" id="cat-in-active" role="switch" ${e?.active!==!1?"checked":""} />
                  <span class="cat-switch__track"></span>
                </span>
              </label>

              <label class="cat-toggle-card" for="cat-in-featured">
                <div class="cat-toggle-card__text">
                  <span class="cat-toggle-card__title">Feature on Home</span>
                  <span class="cat-toggle-card__sub">Highlight in home screen spotlight</span>
                </div>
                <span class="cat-switch">
                  <input type="checkbox" id="cat-in-featured" role="switch" ${e?.featured!==!1?"checked":""} />
                  <span class="cat-switch__track"></span>
                </span>
              </label>
            </div>
          </section>

          <!-- Section 4: Appearance -->
          <section class="cat-section">
            <div class="cat-section__head">
              <h4 class="cat-section__title">Appearance</h4>
              <span class="cat-section__sub">Accent tint for badges, icons &amp; focus ring</span>
            </div>

            <div class="cat-appearance-bar">
              <div class="cat-swatches" role="radiogroup" aria-label="Accent theme color">
                ${Fa.map(m=>`
                  <button
                    type="button"
                    class="cat-swatch-btn ${d.toLowerCase()===m?"is-active":""}"
                    data-color="${m}"
                    style="background:${m}; --swatch-col:${m};"
                    title="${m}"
                    aria-label="Accent ${m}"
                    aria-checked="${d.toLowerCase()===m}"
                  >
                    ${C("check")}
                  </button>
                `).join("")}
              </div>

              <label class="cat-custom-color" for="cat-in-color" title="Choose custom hex accent color">
                <input type="color" id="cat-in-color" value="${c(d)}" />
                <span class="cat-custom-color__hex" id="cat-color-preview">${c(d.toUpperCase())}</span>
              </label>
            </div>
          </section>

          <!-- Section 5: Collapsible Advanced (Auto-generated Code & Slug) -->
          <details class="cat-advanced" id="cat-advanced-box">
            <summary class="cat-advanced__summary">
              <span class="cat-advanced__left">
                <span class="cat-advanced__chev">▸</span>
                <span>Advanced</span>
              </span>
              <span class="cat-advanced__auto-pill" id="cat-adv-summary">${w||y?`${c(w||"AUTO")} · /${c(y||"auto-slug")}`:"Auto-generated from name"}</span>
            </summary>
            <div class="cat-advanced__body">
              <div class="cat-form-row">
                <div class="cat-form-group">
                  <label for="cat-in-code">Category Code</label>
                  <input type="text" id="cat-in-code" value="${c(w)}" placeholder="Auto e.g. CAT-LASER" />
                </div>
                <div class="cat-form-group">
                  <label for="cat-in-slug">URL Slug</label>
                  <input type="text" id="cat-in-slug" value="${c(y)}" placeholder="Auto e.g. laser-land-levelers" />
                </div>
              </div>
            </div>
          </details>
        </div>

        <!-- Right Pane: Live Storefront Preview -->
        <aside class="cat-studio-preview" aria-label="Live category card preview">
          <div class="cat-preview-head">
            <span class="cat-preview-label">Live Preview</span>
            <span class="tag" id="cat-prev-order" style="--c:${c(d)};">#${b} Storefront</span>
          </div>

          <div class="cat-preview-card">
            <div class="cat-preview-card__photo" id="cat-prev-photo">
              <img id="cat-prev-img" src="${c(o)}" alt="Live category preview" style="display:${o?"block":"none"};" />
              <div class="cat-preview-card__icon-fallback" id="cat-prev-icon-wrap" style="display:${o?"none":"flex"};">
                <span id="cat-prev-icon">${C(l)}</span>
              </div>
              <span class="cat-preview-card__flag">
                <span class="spill" id="cat-prev-code" style="--c:${c(d)};">${c(w||"CAT-NEW")}</span>
              </span>
              <div class="cat-preview-card__badges">
                <span class="cat-preview-chip cat-preview-chip--featured" id="cat-prev-featured" style="display:${e?.featured!==!1?"inline-flex":"none"};">★ Featured</span>
              </div>
            </div>

            <div class="cat-preview-card__body">
              <div class="cat-preview-card__title" id="cat-prev-title">${e?c(e.name):"Category Name"}</div>
              <div class="cat-preview-card__meta" id="cat-prev-meta">/${c(y||"category-slug")}</div>
              <div class="cat-preview-card__desc" id="cat-prev-desc">${g?c(g):"Description preview will appear here as you type."}</div>
            </div>

            <div class="cat-preview-card__foot">
              <span class="cat-preview-status ${e?.active!==!1?"is-on":"is-off"}" id="cat-prev-status">${e?.active!==!1?"● Active in App":"○ Hidden"}</span>
              <span class="cat-section__sub" id="cat-prev-brand-pill">Universal</span>
            </div>
          </div>
        </aside>
      </div>

      <footer class="cat-dialog__footer">
        <button type="button" class="btn btn--ghost btn-close-modal">Cancel</button>
        <button type="button" class="btn btn--primary btn-save-cat" ${e?.name?.trim()?"":"disabled"}>
          ${C("check")}<span>${a?"Save Changes":"Create Category"}</span>
        </button>
      </footer>
    </div>
  `,t.showModal(),B.fromTo(t,{opacity:0,y:16,scale:.97},{opacity:1,y:0,scale:1,duration:.32,ease:"back.out(1.4)",clearProps:"transform"});const h=t.querySelector(".cat-dialog--studio"),v=t.querySelector(".btn-save-cat"),p=t.querySelector("#cat-in-name"),f=t.querySelector("#cat-name-msg"),$=t.querySelector("#cat-in-brand"),M=t.querySelector("#cat-in-desc"),I=t.querySelector("#cat-desc-count"),x=t.querySelector("#cat-in-code"),P=t.querySelector("#cat-in-slug"),k=t.querySelector("#cat-adv-summary"),A=t.querySelector("#cat-in-active"),V=t.querySelector("#cat-in-featured"),W=t.querySelector("#cat-in-file"),R=t.querySelector("#cat-dropzone"),Ce=t.querySelector("#cat-dz-empty"),It=t.querySelector("#cat-dz-preview"),At=t.querySelector("#cat-img-preview"),_e=t.querySelector("#cat-img-status"),ee=t.querySelector("#cat-in-banner"),Bt=t.querySelector("#cat-url-panel"),ie=t.querySelector("#cat-url-preview-img"),ze=t.querySelector("#cat-url-msg"),Nt=t.querySelector("#cat-prev-order"),rt=t.querySelector("#cat-prev-img"),qt=t.querySelector("#cat-prev-icon-wrap"),Ht=t.querySelector("#cat-prev-icon"),it=t.querySelector("#cat-prev-code"),zt=t.querySelector("#cat-prev-featured"),Ut=t.querySelector("#cat-prev-title"),Et=t.querySelector("#cat-prev-meta"),Rt=t.querySelector("#cat-prev-desc"),st=t.querySelector("#cat-prev-status"),Ot=t.querySelector("#cat-prev-brand-pill");let Pe=null,ot=!1,Ve=!1,We=o,Dt=a&&!!w,Tt=a&&!!y,lt=!1;const Q=()=>{const m=p.value.trim(),_=P.value.trim()||Gt(m)||"category-slug",q=x.value.trim()||Qt(m)||"CAT-NEW",te=$.selectedOptions?.[0],ue=$.value?(te?.textContent||"").replace(/\s*\([^)]*\)\s*$/,"").trim():"";h&&h.style.setProperty("--cat-accent",d),Nt&&Nt.style.setProperty("--c",d),it&&(it.style.setProperty("--c",d),it.textContent=q),k&&(k.textContent=m||x.value.trim()||P.value.trim()?`${q} · /${_}`:"Auto-generated from name"),Ut&&(Ut.textContent=m||"Category Name"),Et&&(Et.textContent=ue?`${ue} · /${_}`:`/${_}`),Ot&&(Ot.textContent=ue||"Universal"),Rt&&(Rt.textContent=M.value.trim()||"Description preview will appear here as you type."),Ht&&(Ht.innerHTML=C(l)),rt&&qt&&(rt.src=We,rt.style.display=We?"block":"none",qt.style.display=We?"none":"flex"),zt&&(zt.style.display=V.checked?"inline-flex":"none"),st&&(st.className=`cat-preview-status ${A.checked?"is-on":"is-off"}`,st.textContent=A.checked?"● Active in App":"○ Hidden")},ve=(m=!1)=>{const _=p.value.trim(),q=_.length>=2,te=ee.value.trim(),ue=!te||/^https:\/\//i.test(te);(m||lt)&&(p.classList.toggle("is-invalid",!q),f&&(_?q?(f.textContent="Shown in app navigation & storefront cards",f.classList.remove("is-error")):(f.textContent="Enter at least 2 characters",f.classList.add("is-error")):(f.textContent="Category name is required",f.classList.add("is-error")))),ze&&(te&&!ue?(ee.classList.add("is-invalid"),ze.textContent="URL must start with https://",ze.classList.add("is-error")):(ee.classList.remove("is-invalid"),ze.textContent="Paste a direct https:// 1:1 square image link",ze.classList.remove("is-error")));const Qe=q&&ue;return v&&(v.disabled=!Qe),Qe},Ke=(m,_,q="")=>{We=m,At&&(At.src=m),Ce&&It&&(Ce.style.display=m?"none":"flex",It.style.display=m?"flex":"none"),_e&&_!==void 0&&(_e.textContent=_,_e.style.color=q),Q()},Ft=async m=>{if(!m)return;const _=await Ct(m);if(!_.valid||!_.dataUrl){Pe=null,_e&&(_e.textContent=`❌ ${_.error||"Invalid 1:1 image"}`,_e.style.color="#dc2626"),W.value="",S(_.error||"Category image must be 1:1 square (200–2048 px)",{ico:"alert"});return}Pe=_.dataUrl,Ve=!1,ee&&(ee.value=""),ie&&(ie.style.display="none"),Ke(_.dataUrl,`✅ ${_.width}×${_.height} px · ${((_.sizeBytes||0)/1024).toFixed(1)} KB`,"#15803d")};p.addEventListener("input",()=>{Dt||(x.value=Qt(p.value)),Tt||(P.value=Gt(p.value)),ve(!1),Q()}),p.addEventListener("blur",()=>{lt=!0,ve(!0)}),x.addEventListener("input",()=>{Dt=x.value.trim().length>0,Q()}),P.addEventListener("input",()=>{Tt=P.value.trim().length>0,Q()});const ct=t.querySelector("#cat-advanced-box");ct?.addEventListener("toggle",()=>{ct.open&&ct.scrollIntoView({block:"nearest",behavior:"smooth"})}),$.addEventListener("change",Q),A.addEventListener("change",Q),V.addEventListener("change",Q),M.addEventListener("input",()=>{const m=M.value.length;I&&(I.textContent=`${m}/160`,I.classList.toggle("is-near",m>=140)),Q()}),t.querySelectorAll("[data-media-tab]").forEach(m=>{m.addEventListener("click",()=>{const _=m.dataset.mediaTab==="url"?"url":"upload";t.querySelectorAll("[data-media-tab]").forEach(q=>{const te=q===m;q.classList.toggle("is-active",te),q.setAttribute("aria-selected",String(te))}),R&&(R.style.display=_==="upload"?"flex":"none"),Bt&&(Bt.style.display=_==="url"?"flex":"none")})}),R?.addEventListener("click",m=>{m.target.closest("#cat-btn-remove-img")||W?.click()}),R?.addEventListener("keydown",m=>{(m.key==="Enter"||m.key===" ")&&(m.preventDefault(),W?.click())}),R?.addEventListener("dragover",m=>{m.preventDefault(),R.classList.add("is-dragover")}),R?.addEventListener("dragleave",()=>{R.classList.remove("is-dragover")}),R?.addEventListener("drop",m=>{m.preventDefault(),R.classList.remove("is-dragover");const _=m.dataTransfer?.files?.[0];Ft(_)}),W?.addEventListener("change",()=>{Ft(W.files?.[0])}),t.querySelector("#cat-btn-change-img")?.addEventListener("click",m=>{m.stopPropagation(),W?.click()}),t.querySelector("#cat-btn-remove-img")?.addEventListener("click",m=>{m.stopPropagation(),Pe=null,Ve=!0,ot=!1,W&&(W.value=""),ee&&(ee.value=""),ie&&(ie.style.display="none"),Ke("","200×200 – 2048×2048 px · Max 2 MB",""),ve(!1)}),ee?.addEventListener("input",()=>{Pe=null,Ve=!1,ot=!0;const m=ee.value.trim();if(/^https:\/\//i.test(m))ie&&(ie.src=m,ie.style.display="block"),Ke(m);else{ie&&(ie.style.display="none");const _=!m&&n&&e?.bannerUrl||"";Ke(_)}ve(!1)}),t.querySelectorAll(".cat-icon-tile").forEach(m=>{m.addEventListener("click",()=>{l=m.dataset.icon||"grid",t.querySelectorAll(".cat-icon-tile").forEach(_=>{const q=_===m;_.classList.toggle("is-selected",q),_.setAttribute("aria-checked",String(q))}),Q()})});const Ge=t.querySelector("#cat-in-color"),jt=t.querySelector("#cat-color-preview"),Vt=m=>{d=m,Ge&&(Ge.value=m),jt&&(jt.textContent=m.toUpperCase()),t.querySelectorAll(".cat-swatch-btn").forEach(_=>{const q=(_.dataset.color||"").toLowerCase()===m.toLowerCase();_.classList.toggle("is-active",q),_.setAttribute("aria-checked",String(q))}),Q()};t.querySelectorAll(".cat-swatch-btn").forEach(m=>{m.addEventListener("click",()=>{Vt(m.dataset.color||"#009140")})}),Ge?.addEventListener("input",()=>{Vt(Ge.value)}),Q(),ve(!1);const da=et(t);v?.addEventListener("click",async()=>{if(lt=!0,!ve(!0)){p.focus();return}const m=$?.value||"",_=m?Number(m):null,q=p.value.trim(),te=x.value.trim(),ue=P.value.trim(),Qe=M.value.trim(),dt=ee.value.trim(),pa=A.checked,ua=V.checked,fe={brandId:_,name:q,code:te||(a?null:void 0),slug:ue||void 0,description:Qe||null,icon:l||"grid",accentColor:d||"#009140",isActive:pa,isFeatured:ua};Pe?fe.imageDataUrl=Pe:a&&Ve?fe.clearImage=!0:dt?fe.imageUrl=dt:a&&ot&&!dt&&(fe.imageUrl=null),a||(fe.sortOrder=Math.min(9999,Math.max(0,...tt.map(Le=>Le.order))+1));try{if(v.disabled=!0,a)await Ee(Number(e.id),fe),S("Category updated successfully!",{ico:"check"});else{const Le=await Ca(fe);G="all",de=!1,ge="",N!=="all"&&String(Le.brandId||"")!==String(N)&&(N="all",xe("brand","all")),S(`Category "${Le.name}" created!`,{ico:"check"})}da(),await j(!0)}catch(Le){S(Le?.message||"Failed to save category",{ico:"alert"})}finally{ve(!1)}})}function mt(e){const t=u("#modal");if(!t)return;je();const a=!!e,n=J(),r=e?.parentId||(H!=="all"?H:""),o=n.find(f=>f.id===r),d=o?.brandId?String(o.brandId):"",l=d?n.filter(f=>String(f.brandId||"")===d):n,s=e?.bannerUrl||"";t.innerHTML=`
    <div class="cat-dialog">
      <header class="cat-dialog__header">
        <div class="cat-dialog__header-left">
          <h3 class="cat-dialog__title">${a?"Edit Sub-Category & Implement":"Add New Sub-Category"}</h3>
          <p class="cat-dialog__sub">Define implement types, attachment specs, and power requirements</p>
        </div>
        <button type="button" class="btn btn--icon btn--ghost btn-close-modal" aria-label="Close modal">${C("close")}</button>
      </header>
      <div class="cat-dialog__body">
        <div class="cat-form-group">
          <label for="sub-in-brand-filter">Filter by Brand (Optional)</label>
          <select id="sub-in-brand-filter">
            <option value="">All Brands</option>
            ${E.map(f=>`<option value="${f.id}" ${String(f.id)===d?"selected":""}>${c(f.name)}${f.code?` (${c(f.code)})`:""}</option>`).join("")}
          </select>
        </div>
        <div class="cat-form-group">
          <label for="sub-in-parent">Parent Category *</label>
          <select id="sub-in-parent">
            ${(l.length?l:n).map(f=>`<option value="${f.id}" ${f.id===r?"selected":""}>${c(f.name)} (${f.code})</option>`).join("")}
          </select>
        </div>

        <div class="cat-form-group">
          <label for="sub-in-name">Sub-Category Name *</label>
          <input type="text" id="sub-in-name" value="${e?c(e.name):""}" placeholder="e.g. Heavy 4WD Field Tractors" required />
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="cat-form-group">
            <label for="sub-in-code">Sub Code</label>
            <input type="text" id="sub-in-code" value="${e?c(e.code):""}" placeholder="e.g. SUB-TRAC-01" />
          </div>
          <div class="cat-form-group">
            <label for="sub-in-hp">Recommended HP Range</label>
            <input type="text" id="sub-in-hp" value="${e?.minHPRange?c(e.minHPRange):""}" placeholder="e.g. 55-90 HP" />
          </div>
        </div>

        <div class="cat-form-group">
          <label for="sub-in-imp">Implement / Attachment Hitch Type</label>
          <input type="text" id="sub-in-imp" value="${e?c(e.implementType):""}" placeholder="e.g. Cat-2 Three Point Hitch" />
        </div>

        <div class="cat-form-group">
          <label for="sub-in-desc">Description</label>
          <textarea id="sub-in-desc" rows="2" placeholder="Summary for catalog filtering...">${e?c(e.description):""}</textarea>
        </div>

        <div class="cat-form-group">
          <label for="sub-in-file">Sub-Category Image (Optional 1:1 Square · 200×200–2048×2048 px · Max 2 MB)</label>
          <div style="display:flex; gap:12px; align-items:center;">
            ${s?`<img id="sub-img-preview" src="${c(s)}" alt="Sub-category preview" style="width:56px;height:56px;object-fit:cover;border-radius:10px;border:1px solid var(--border);flex-shrink:0;" onerror="this.style.display='none'" />`:'<img id="sub-img-preview" src="" alt="Preview" style="width:56px;height:56px;object-fit:cover;border-radius:10px;border:1px solid var(--border);flex-shrink:0;display:none;" />'}
            <div style="flex:1;min-width:0;">
              <input type="file" id="sub-in-file" accept="image/jpeg,image/png,image/webp" />
              <div id="sub-img-status" style="font-size:12px; margin-top:4px; color:var(--muted, #64748b);">${s?"Current 1:1 sub-category image active":"Optional 1:1 square image for mobile sub-category tile"}</div>
            </div>
            ${a&&s?'<button type="button" class="btn btn--ghost btn--xs" id="sub-btn-remove-img">Remove</button>':""}
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="cat-form-group">
            <label for="sub-in-status">Storefront Status</label>
            <select id="sub-in-status">
              <option value="true" ${e?.active!==!1?"selected":""}>🟢 Live on Storefront</option>
              <option value="false" ${e?.active===!1?"selected":""}>⚪ Draft / Hidden</option>
            </select>
          </div>
          <div class="cat-form-group">
            <label for="sub-in-order">Display Order</label>
            <input type="number" id="sub-in-order" value="${e?e.order:0}" min="0" max="999" />
          </div>
        </div>
      </div>
      <footer class="cat-dialog__footer">
        <button type="button" class="btn btn--ghost btn-close-modal">Cancel</button>
        <button type="button" class="btn btn--primary btn-save-sub">
          ${C("check")}<span>${a?"Save Changes":"Create Sub-Category"}</span>
        </button>
      </footer>
    </div>
  `,t.showModal(),B.fromTo(t,{opacity:0,y:16,scale:.97},{opacity:1,y:0,scale:1,duration:.35,ease:"back.out(1.4)",clearProps:"transform"});const i=et(t),g=t.querySelector("#sub-in-brand-filter"),w=t.querySelector("#sub-in-parent");g?.addEventListener("change",()=>{if(!w)return;const f=g.value,$=w.value,M=f?n.filter(I=>String(I.brandId||"")===f):n;w.innerHTML=M.length?M.map(I=>`<option value="${I.id}" ${$===I.id?"selected":""}>${c(I.name)} (${c(I.code)})</option>`).join(""):'<option value="">No categories under this brand</option>'});let y=null,b=!1;const h=t.querySelector("#sub-in-file"),v=t.querySelector("#sub-img-status"),p=t.querySelector("#sub-img-preview");h?.addEventListener("change",async()=>{const f=h.files?.[0];if(!f)return;const $=await Ct(f);if(!$.valid||!$.dataUrl){y=null,v&&(v.textContent=`❌ ${$.error||"Invalid 1:1 image"}`,v.style.color="#dc2626"),h.value="",S($.error||"Sub-category image must be 1:1 square",{ico:"alert"});return}y=$.dataUrl,b=!1,p&&(p.src=$.dataUrl,p.style.display="block"),v&&(v.textContent=`✅ Valid 1:1 image (${$.width}×${$.height} px · ${(($.sizeBytes||0)/1024).toFixed(1)} KB)`,v.style.color="#15803d")}),t.querySelector("#sub-btn-remove-img")?.addEventListener("click",()=>{y=null,b=!0,h&&(h.value=""),p&&(p.style.display="none"),v&&(v.textContent="Image will be cleared on save",v.style.color="#b45309")}),t.querySelector(".btn-save-sub")?.addEventListener("click",async()=>{const f=t.querySelector(".btn-save-sub"),$=t.querySelector("#sub-in-parent").value,M=t.querySelector("#sub-in-name").value.trim(),I=t.querySelector("#sub-in-code").value.trim(),x=t.querySelector("#sub-in-hp").value.trim(),P=t.querySelector("#sub-in-imp").value.trim(),k=t.querySelector("#sub-in-desc").value.trim(),A=t.querySelector("#sub-in-status").value==="true",V=t.querySelector("#sub-in-order").value.trim(),W=V===""?0:Number(V);if(!$){S("Please select a parent category first",{ico:"alert"});return}if(!M){S("Please enter sub-category name",{ico:"alert"});return}const R={categoryId:Number($),name:M,code:I||(a?null:void 0),minHPRange:x||null,implementType:P||null,description:k||null,isActive:A,sortOrder:Number.isFinite(W)&&W>=0?W:0};y?R.imageDataUrl=y:a&&b&&(R.clearImage=!0);try{if(f&&(f.disabled=!0),a)await _a(Number(e.id),R),S("Sub-category updated!",{ico:"check"});else{const Ce=await Pa(R);H=$,xe("parent",H),pe=!1,me="",T=1,S(`Sub-category "${Ce.name}" added!`,{ico:"check"})}i(),await j(!0)}catch(Ce){S(Ce?.message||"Failed to save sub-category",{ico:"alert"})}finally{f&&(f.disabled=!1)}})}function Zt(e){const t=u("#modal");if(!t)return;je();const a=!!e,n=e?.imageUrl||"",r=E.map(l=>({id:String(l.id),name:l.name}));if(!r.length){S("Create a catalog brand first",{ico:"alert"});return}t.innerHTML=`
    <div class="cat-dialog">
      <header class="cat-dialog__header">
        <div class="cat-dialog__header-left">
          <h3 class="cat-dialog__title">${a?"Edit Machinery Model":"Register Machinery Model"}</h3>
          <p class="cat-dialog__sub">Enter the specifications for this model</p>
        </div>
        <button type="button" class="btn btn--icon btn--ghost btn-close-modal" aria-label="Close modal">${C("close")}</button>
      </header>
      <div class="cat-dialog__body">
        <!-- Model Name -->
        <div class="cat-form-group">
          <label for="mod-in-name">Model Name *</label>
          <input type="text" id="mod-in-name" value="${e?c(e.name):""}" placeholder="e.g. Vels 60HP 4WD Super Agro" required />
        </div>

        <!-- Brand & Model Code -->
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="cat-form-group">
            <label for="mod-in-brand">Brand Line *</label>
            <select id="mod-in-brand">
              ${r.map(l=>`<option value="${c(l.id)}" ${e?.brandId===l.id?"selected":""}>${c(l.name)}</option>`).join("")}
            </select>
          </div>
          <div class="cat-form-group">
            <label for="mod-in-code">Model Code *</label>
            <input type="text" id="mod-in-code" value="${e?c(e.modelCode):""}" placeholder="e.g. VELS-60-4WD" />
          </div>
        </div>

        <!-- Specs: 2x2 Clean Grid -->
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="cat-form-group">
            <label for="mod-in-hp">Power Rating (HP)</label>
            <input type="number" id="mod-in-hp" value="${e?e.horsePower:""}" required min="10" max="250" />
          </div>
          <div class="cat-form-group">
            <label for="mod-in-drive">Chassis Drive Type</label>
            <select id="mod-in-drive">
              <option value="4WD" ${e?.driveType==="4WD"||!e?"selected":""}>4WD (All-Wheel Drive)</option>
              <option value="2WD" ${e?.driveType==="2WD"?"selected":""}>2WD (Rear Drive)</option>
            </select>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="cat-form-group">
            <label for="mod-in-pto">PTO Output Speed</label>
            <select id="mod-in-pto">
              <option value="540" ${e?.ptoRPM===540||!e?"selected":""}>540 RPM Standard</option>
              <option value="1000" ${e?.ptoRPM===1e3?"selected":""}>1000 RPM High Torque</option>
            </select>
          </div>
          <div class="cat-form-group">
            <label for="mod-in-hitch">Three-Point Hitch Category</label>
            <select id="mod-in-hitch">
              <option value="Cat-1" ${e?.hitchCategory==="Cat-1"?"selected":""}>Cat-1 Linkage (Compact)</option>
              <option value="Cat-2" ${e?.hitchCategory==="Cat-2"||!e?"selected":""}>Cat-2 Linkage (Standard Agro)</option>
              <option value="Cat-3" ${e?.hitchCategory==="Cat-3"?"selected":""}>Cat-3 Linkage (Heavy / Combine)</option>
            </select>
          </div>
        </div>

        <!-- Price -->
        <div class="cat-form-group">
          <label for="mod-in-price">Ex-Showroom Price (INR ₹)</label>
          <input type="number" id="mod-in-price" value="${e?e.price:""}" step="0.01" required min="0" />
        </div>

        <!-- Machinery Image URL (Optional) -->
        <div class="cat-form-group cat-img-picker">
          <label for="mod-in-image">Machinery Image URL (Optional)</label>
          <input type="text" id="mod-in-image" value="${c(n)}" placeholder="Optional https:// image URL" />
        </div>
      </div>
      <footer class="cat-dialog__footer">
        <button type="button" class="btn btn--ghost btn-close-modal">Cancel</button>
        <button type="button" class="btn btn--primary btn-save-mod">
          ${C("check")}<span>${a?"Save Changes":"Register Model"}</span>
        </button>
      </footer>
    </div>
  `,t.showModal(),B.fromTo(t,{opacity:0,y:16,scale:.97},{opacity:1,y:0,scale:1,duration:.35,ease:"back.out(1.4)",clearProps:"transform"});const o=et(t),d=t.querySelector(".btn-save-mod");d.addEventListener("click",async()=>{const l=t.querySelector("#mod-in-name").value.trim(),s=t.querySelector("#mod-in-brand").value,i=t.querySelector("#mod-in-code").value.trim(),g=Number(t.querySelector("#mod-in-hp").value),w=t.querySelector("#mod-in-drive").value,y=Number(t.querySelector("#mod-in-pto").value)||540,b=t.querySelector("#mod-in-hitch").value,h=Number(t.querySelector("#mod-in-price").value),v=t.querySelector("#mod-in-image").value.trim();if(!s||!l||!i){S("Brand, name and model code are required",{ico:"alert"});return}const p=t.querySelector("input:invalid");if(p)return void p.reportValidity();d.disabled=!0;try{await ut(e?"models/"+e.id:"models",e?"PUT":"POST",{brandId:s,name:l,modelCode:i,horsePower:g,driveType:w,ptoRPM:y,hitchCategory:b,price:h,imageUrl:v||null}),d.isConnected&&o(),X="all",be=!1,Se="",Z=1,sa(),S(a?"Model updated":"Model created",{ico:"check"})}catch(f){S(f.message||"Could not save model",{ico:"alert"})}finally{d.disabled=!1}})}function ja(e){const a=ce().find(d=>d.id===e);if(!a)return;const n=`
    <header class="d-head">
      ${ma("layers","ocean")}
      <div>
        <h2 class="d-head__title">${c(a.name)}</h2>
        <p class="d-head__sub">${c(a.parentName)} · <span class="mono">${c(a.code)}</span></p>
      </div>
    </header>

    <div class="d-body" style="padding: 16px 20px; display: flex; flex-direction: column; gap: 16px;">
      <!-- Spec info card -->
      <div class="card" style="padding: 14px 16px; background: var(--surface-2); border-radius: 12px;">
        <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
          <span style="font-size:12px; color:var(--muted); font-weight:700;">HITCH / IMPLEMENT</span>
          <b>${c(a.implementType)}</b>
        </div>
        <div style="display:flex; justify-content:space-between;">
          <span style="font-size:12px; color:var(--muted); font-weight:700;">HORSEPOWER RANGE</span>
          <b>${c(a.minHPRange||"All Categories")}</b>
        </div>
      </div>

      <p style="font-size: 13px; color: var(--muted); margin: 0;">${c(a.description)}</p>

      <h4 id="sub-drawer-prods-title" style="margin: 0; font-size: 14px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted);">
        Mapped Storefront SKUs (${a.productCount||0})
      </h4>

      <div id="sub-drawer-prods-list" style="display: flex; flex-direction: column; gap: 8px;">
        <div class="card" style="padding: 16px; text-align:center; color:var(--muted); font-size:13px;">Loading mapped products…</div>
      </div>

      <button type="button" class="btn btn--primary" id="btn-assign-prods" style="margin-top: 10px;">
        ${C("plus")}Manage Products in Catalog
      </button>
    </div>
  `;va(n),u("#btn-assign-prods")?.addEventListener("click",()=>{Yt(),_t(`/products/catalog?categoryId=${encodeURIComponent(a.parentId)}&subcategoryId=${encodeURIComponent(a.id)}`)});const r=document.querySelector("#sub-drawer-prods-list"),o=document.querySelector("#sub-drawer-prods-title");fa({subcategoryId:Number(a.id)}).then(d=>{if(r?.isConnected){if(o&&(o.textContent=`Mapped Storefront SKUs (${d.length})`),!d.length){r.innerHTML=`<div class="card" style="padding: 16px; text-align:center; color:var(--muted); font-size:13px;">No products mapped directly to "${c(a.name)}" yet.</div>`;return}r.innerHTML=d.map(l=>{const s=Fe(l.imageUrl);return`
            <div class="card" style="padding: 10px 14px; display: flex; align-items: center; justify-content: space-between; gap:10px; border-radius: 10px;">
              <div style="display: flex; align-items: center; gap: 10px; min-width:0;">
                <span class="thumb thumb--sm" style="width:40px;height:40px;border-radius:8px;overflow:hidden;flex-shrink:0;">
                  ${qe(s,l.name,"box","#64748b","width:100%;height:100%;object-fit:cover;")}
                </span>
                <div style="min-width:0;">
                  <b style="font-size: 13.5px; display: block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${c(l.name)}</b>
                  <small style="color: var(--muted); font-size: 11px;">${c(l.sku)} · ${ya(l.sellingPrice)} · ${l.stockQty} units</small>
                </div>
              </div>
              <a href="/products/item/${l.id}" class="btn btn--ghost btn--xs" data-drawer-prod>View SKU</a>
            </div>
          `}).join("")}}).catch(()=>{r&&(r.innerHTML='<div class="card" style="padding: 16px; text-align:center; color:var(--bad, #dc2626); font-size:13px;">Unable to load mapped products right now.</div>')})}const Va={title:"Machinery Categories & Brands — Vels Agro Admin",mount(e){bt=e,bt.innerHTML=`
      <div data-sub="list" hidden></div>
      <div data-sub="sub" hidden></div>
      <div data-sub="brands" hidden></div>
    `;const t=L("list");t&&(t.innerHTML=ta(),O(),aa());const a=L("sub");a&&(a.innerHTML=na(),ne(),ia());const n=L("brands");n&&(n.innerHTML=Lt(),Y(),Mt()),j(!0)},enter({params:e}={}){const t=Wt.includes(e?.[0]||"")?e[0]:"list";Ze=t;const a=new URLSearchParams(window.location.search||window.location.hash.split("?")[1]||""),n=a.get("parent");t==="sub"&&n?(me="",pe=!1,H=n,T=1):t==="sub"&&(H="all",T=1);const r=a.get("brand");t==="list"&&r?(ge="",G="all",de=!1,N=r,z=1):t==="list"&&(N="all",z=1),Wt.forEach(o=>{const d=L(o);d&&(d.hidden=o!==t)}),t==="list"?(O(),j(!0),Ha()):t==="sub"?(ne(),j(!0),Ea()):t==="brands"&&(Y(),j(!0),Da())},leave(){Yt()}},Za=Va;export{Za as CategoriesFeature,Va as default,Va as page};
