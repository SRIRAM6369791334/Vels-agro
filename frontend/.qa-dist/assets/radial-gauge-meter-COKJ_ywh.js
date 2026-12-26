import{e as $}from"./dom-AugTbWhw.js";import{m,a as A}from"./motion-DrcPIXHc.js";import{g as _}from"./Flip-94-q9E2E.js";import{a as f}from"./math-oUHj7Rlf.js";function Y(s,t){s.classList.add("donut");const a=2*Math.PI*52;let c=t.parts;const y=()=>{const d=c.reduce((i,u)=>i+u.value,0)||1;let o=0;s.innerHTML=`<svg viewBox="0 0 140 140" role="img" aria-label="${$(t.label)}">
      <circle class="donut__track" cx="70" cy="70" r="52"/>
      ${c.map(i=>{const u=i.value/d*a,p=c.length>1?3:0,g=Math.max(0,u-p),h=`<circle class="donut__arc tone-stroke--${i.tone}" cx="70" cy="70" r="52" stroke-dasharray="${g} ${a}" stroke-dashoffset="${-o}" data-len="${g}"/>`;return o+=u,h}).join("")}
    </svg>
    <div class="donut__mid">
      <b>${$(t.center)}</b>
      <span>${$(t.sub)}</span>
    </div>`};y();const v=(d=0)=>{s.querySelectorAll(".donut__arc").forEach((o,i)=>{const u=Number(o.dataset.len);_.fromTo(o,{attr:{"stroke-dasharray":`0 ${a}`}},{attr:{"stroke-dasharray":`${u} ${a}`},duration:m(1),delay:m(d+i*.12),ease:"power3.inOut"})})};return{play:v,update(d,o){c=d,o&&(t.center=o),y(),v()}}}function j(s,t){s.classList.add("gauge");const a=-120,c=120,[y,v]=f(a),[d,o]=f(c),i=`M${y.toFixed(2)},${v.toFixed(2)} A78,78 0 1 1 ${d.toFixed(2)},${o.toFixed(2)}`,u=t.ticks??10,p=Array.from({length:u+1},(r,e)=>{const l=a+(c-a)*e/u,[x,P]=f(l,63),O=e%5===0?24:20,[S,T]=f(l,78-O);return`<line x1="${x.toFixed(1)}" y1="${P.toFixed(1)}" x2="${S.toFixed(1)}" y2="${T.toFixed(1)}"${e%5===0?' class="is-major"':""}/>`}).join("");s.innerHTML=`<svg viewBox="0 0 200 168" role="img" aria-label="${$(t.label)}">
    <path class="gauge__track" d="${i}" pathLength="100"/>
    <path class="gauge__arc" d="${i}" pathLength="100" stroke-dasharray="0 100"/>
    <g class="gauge__ticks">${p}</g>
    <g class="gauge__needle">
      <path d="M96.8,100 L100,44 L103.2,100 Z"/>
      <circle cx="100" cy="100" r="8"/>
      <circle class="gauge__hub" cx="100" cy="100" r="3"/>
    </g>
  </svg>
  <div class="gauge__mid">
    <b class="num">${$(t.format(0))}</b>
    <span>${$(t.sub)}</span>
  </div>`;const g=s.querySelector(".gauge__arc"),h=s.querySelector(".gauge__needle"),k=s.querySelector(".gauge__mid b"),M=s.querySelector(".gauge__mid span");let n=Math.max(0,Math.min(1,t.value));const F=r=>t.zones?r<t.zones.bad?"rose":r<t.zones.warn?"ochre":"sage":t.tone??"pine",b=r=>{const e=F(r);g.setAttribute("class",`gauge__arc tone-stroke--${e}`),s.dataset.tone=e};_.set(h,{rotation:a,svgOrigin:"100 100"}),b(n);const L=(r,e,l=0)=>{const x={p:r};_.to(x,{p:e,duration:m(1.1),delay:m(l),ease:"power3.inOut",onUpdate:()=>g.setAttribute("stroke-dasharray",`${(x.p*100).toFixed(2)} 100`)}),_.to(h,{rotation:a+(c-a)*e,svgOrigin:"100 100",duration:m(1.6),delay:m(l),ease:"elastic.out(1, 0.55)",overwrite:!0}),A(k,e,t.format,{duration:1.1,delay:m(l),from:r})};return{play(r=0){g.setAttribute("stroke-dasharray","0 100"),_.set(h,{rotation:a,svgOrigin:"100 100"}),L(0,n,r)},update(r,e){const l=n;n=Math.max(0,Math.min(1,r)),b(n),e!==void 0&&(M.textContent=e),L(l,n)},set(r,e){n=Math.max(0,Math.min(1,r)),b(n),e!==void 0&&(M.textContent=e),g.setAttribute("stroke-dasharray",`${(n*100).toFixed(2)} 100`),_.set(h,{rotation:a+(c-a)*n,svgOrigin:"100 100"}),A(k,n,t.format,{duration:0})}}}export{Y as a,j as r};
