import { request } from '../../core/api/apiClient';
import { escapeHtml as esc, renderIcon, renderPageHeader, renderPill, openDrawer, closeDrawer, showToast } from '../../main';
import './partners.css';

const tabs = {
  dealers: ['Dealers', 'Wholesale accounts and referral codes'],
  mechanics: ['Mechanics', 'Mechanic accounts and referral codes'],
  approvals: ['Approvals', 'Review dealer and mechanic registrations'],
  referrals: ['Referrals', 'Customers registered with a partner code'],
  commissions: ['Commissions', 'Delivered orders, return adjustments and manual payouts'],
};
type Tab = keyof typeof tabs;
type Role = 'DEALER' | 'MECHANIC';
type Partner = {
  id: string; partnerType: Role; user: { fullName: string; email: string; phone: string };
  area: string; address: string; pincode: string; gstin: string; referralCode: string;
  status: string; rejectionReason: string; createdAt: string; _count: { customers: number; orders: number };
};
type Referral = { id: string; fullName: string; referrer: Partner; createdAt: string; _count: { orders: number } };
type Account = {
  id: string; partnerType: Role; user: Partner['user']; earned: string; paid: string; balance: string;
  orders: {id: string; number: string; date: string; status: string; rate: string; eligible: string; earned: string}[];
  payouts: {reference: string; paidAt: string; amount: string}[];
};
type Rates = {partnerType: Role; rate: string}[];
type Row = { cells: string[]; filter: string; keywords: string; open: () => void };
const api = async <T>(path = '', data?: object, method = 'POST') =>
  (await request<T>('/admin/partners' + path, data ? { method, body: JSON.stringify(data) } : {})).data;
const money = (value: string | number) => Number(value).toLocaleString('en-IN', {style:'currency', currency:'INR'});
const date = (value: string) => new Date(value).toLocaleDateString('en-IN', {day:'numeric', month:'short', year:'numeric'});
const title = (s: string) => s[0] + s.slice(1).toLowerCase();
const pill = (s: string) => renderPill(title(s), s === 'ACTIVE' ? 'good' : s === 'PENDING' ? 'warn' : 'rose');
const pair = (a: string, b: string) => `<b>${esc(a)}</b><small>${esc(b || '—')}</small>`;
const button = (label: string, key: string, primary = false) =>
  `<button type="button" class="btn btn--${primary ? 'primary' : 'ghost'}" data-action="${key}">${label}</button>`;
const field = (name: string, label: string, value = '', attrs = '') =>
  `<label>${label}<input name="${name}" value="${esc(String(value ?? ''))}" ${attrs} ${name === 'gstin' ? '' : 'required'}></label>`;
let root: HTMLElement;
let tab: Tab;
let version = 0;
let query = '', filter = 'All', pageNumber = 1;

function drawer(heading: string, body: string, actions = '', submit?: (form: FormData) => Promise<unknown>) {
  const { el } = openDrawer(`<header class="d-head"><span class="tile" style="--c:var(--sky)">${renderIcon('users')}</span><h2>${esc(heading)}</h2></header>
    <form class="partner-form">${body}<p role="alert"></p><footer class="d-actions">${actions}</footer></form>`,
    { label: heading, wide: true });
  const form = el.querySelector('form') as HTMLFormElement;
  form.onsubmit = async event => {
    event.preventDefault();
    if (!submit || form.dataset.saving) return;
    form.dataset.saving = 'true';
    const data = new FormData(form);
    form.querySelectorAll('button').forEach(b => b.disabled = true);
    try {
      await submit(data);
      if (form.isConnected) closeDrawer();
      showToast('Saved', {ico:'check'});
      if (!root.hidden) void load();
    } catch (error) {
      form.querySelector('[role=alert]')!.textContent = (error as Error).message;
      form.querySelectorAll('button').forEach(b => b.disabled = false);
    } finally { delete form.dataset.saving; }
  };
  return form;
}
const save = (label: string) => `<button type="submit" class="btn btn--primary">${label}</button>`;
function edit(role: Role, partner?: Partner) {
  const p = partner;
  drawer((p ? 'Edit ' : 'Add ') + role.toLowerCase(), `<div class="partner-fields">
    ${field('fullName','Full name',p?.user.fullName,'maxlength="150" minlength="2"')}
    ${field('phone','Mobile',p?.user.phone,'type="tel" maxlength="16"')}
    ${field('email','Email',p?.user.email,'type="email" autocomplete="off"')}
    ${field('area','Area / city',p?.area)}
    ${field('address','Address',p?.address)}
    ${field('pincode','PIN code',p?.pincode,'inputmode="numeric" pattern="[0-9]{6}"')}
    ${field('gstin','GSTIN (optional)',p?.gstin,'maxlength="15"')}
    ${p ? '' : field('password','Password (12+ characters)','','type="password" minlength="12" maxlength="72" autocomplete="new-password"')}
  </div>`, save(p ? 'Save changes' : 'Submit for approval'), async data => {
    const values = Object.fromEntries(data);
    if (p) return api('/' + p.id, values, 'PATCH');
    await api('', {...values, partnerType:role});
    filter = 'All'; query = ''; pageNumber = 1;
  });
}

function profile(p: Partner) {
  const actions: Record<string,string[]> = { PENDING:['Approve','Reject'], ACTIVE:['Deactivate'], DEACTIVATED:['Reactivate'], REJECTED:['Resubmit'] };
  const facts = {Mobile:p.user.phone, Email:p.user.email, Address:[p.address,p.area,p.pincode].join(', '),
    GSTIN:p.gstin, 'Referral code':p.referralCode, Registered:date(p.createdAt), Referrals:p._count.customers, Orders:p._count.orders};
  const form = drawer(p.user.fullName, `<div class="d-pills">${pill(p.status)} ${title(p.partnerType)}</div>
    ${p.rejectionReason ? `<p>Rejection reason · ${esc(p.rejectionReason)}</p>` : ''}
    <div class="d-facts">${Object.entries(facts).map(([k,v])=>`<div><small>${k}</small><b>${esc(String(v ?? '—'))}</b></div>`).join('')}</div>`,
    button('Edit','edit') +
    (p.status === 'ACTIVE' && localStorage.getItem('Vels:user_type') === 'SUPER_ADMIN'
      ? button('Reset password','reset-password') : '') + actions[p.status].map(a=>button(a,a.toLowerCase(),a==='Approve')).join(''));
  form.onclick = event => {
    const action = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-action]')?.dataset.action;
    if (!action) return;
    if (action === 'reset-password') {
      const attrs = 'type="password" autocomplete="new-password" minlength="12" maxlength="72"';
      return drawer('Reset password for ' + p.user.fullName,
        `<p>${title(p.partnerType)} &middot; ${esc(p.user.email)} &middot; ${esc(p.referralCode)}</p>
        <p>This signs the partner out on all devices and invalidates unused reset links.</p>
        <div class="partner-fields">${field('password','New password (12 to 72 characters)', '', attrs)}
        ${field('confirmation','Confirm new password','',attrs)}</div>`,
        save('Reset password'), async data => {
          const password = String(data.get('password'));
          if (password !== data.get('confirmation')) throw new Error('Passwords do not match.');
          if (password.trim().length < 12 || new TextEncoder().encode(password).length > 72)
            throw new Error('Use at least 12 characters and no more than 72 bytes.');
          await api('/'+p.id+'/reset-password', {password, email:p.user.email, partnerType:p.partnerType});
        });
    }
    if (action === 'edit') return edit(p.partnerType, p);
    drawer(title(action) + ' ' + p.user.fullName + '?',
      action === 'reject' ? field('reason','Reason for rejection','','minlength="2" maxlength="255"') :
      `<p>${action === 'approve' ? 'This enables account access and assigns a referral code.' :
        action === 'deactivate' ? 'This signs the partner out and disables their referral code.' : 'Confirm the account status change.'}</p>`,
      save(title(action)), data => api('/'+p.id+'/'+action,Object.fromEntries(data)));
  };
}

function ratesForm(rates: Rates) {
  drawer('Commission rates', '<p>Applies to future orders only. GST and shipping are excluded.</p>' +
    rates.map(r=>field(r.partnerType,title(r.partnerType)+' (%)',r.rate,'type="number" min="0" max="100" step="0.01"')).join(''),
    save('Save rates'), data=>api('/rates',{ DEALER:Number(data.get('DEALER')), MECHANIC:Number(data.get('MECHANIC')) },'PATCH'));
}

function account(a: Account) {
  drawer(a.user.fullName, `<div class="d-facts"><div><small>Earned</small><b>${money(a.earned)}</b></div>
    <div><small>Balance</small><b>${money(a.balance)}</b></div></div>
    <h3>Commission by order</h3>
    ${a.orders.map(o=>`<a class="partner-line" href="/orders/all/api-${o.id}"><span>${pair(o.number+' · '+title(o.status),date(o.date)+' · '+money(o.eligible)+' × '+(o.rate ?? 0)+'%')}</span><b>${money(o.earned)}</b></a>`).join('')}
    <h3>Payment history</h3>
    ${a.payouts.map(p=>`<div class="partner-line"><span>${pair(p.reference,date(p.paidAt))}</span><b>${money(p.amount)}</b></div>`).join('') || 'No payments recorded'}
    ${Number(a.balance)>0 ? '<p>Record only a completed external payment. This does not send money.</p>'+field('reference','Payment reference','','minlength="3" maxlength="80"') : ''}`,
    Number(a.balance)>0 ? save('Record payment of '+money(a.balance)) : '',
    data=>api('/'+a.id+'/payouts',{amount:a.balance,reference:data.get('reference')}));
}

async function load() {
  const current = ++version;
  const [heading, eyebrow] = tabs[tab];
  root.innerHTML = '<p role="status">Loading '+heading.toLowerCase()+'…</p>';
  let rows: Row[], columns: string[], stats: Record<string,number>, extra = '', action: (()=>void) | undefined;
  try {
    if (tab === 'commissions') {
      const { accounts, rates } = await api<{accounts:Account[];rates:Rates}>('/commissions');
      if (current !== version) return;
      extra = button('Rates · '+rates.map(r=>title(r.partnerType)+' '+r.rate+'%').join(' / '),'new',true);
      action = ()=>ratesForm(rates);
      columns = ['Partner','Orders','Earned','Paid','Balance'];
      const sum = (key:'earned'|'paid'|'balance')=>accounts.reduce((n,a)=>n+Number(a[key]),0);
      stats = {'Partners':accounts.length,'Earned (₹)':sum('earned'),'Paid (₹)':sum('paid'),'Balance (₹)':sum('balance')};
      rows = accounts.map(a=>({ cells:[pair(a.user.fullName,title(a.partnerType)),String(a.orders.length),money(a.earned),money(a.paid),money(a.balance)],
        filter:Number(a.balance)>0?'Due':Number(a.balance)<0?'Credit':'Settled',keywords:a.user.fullName+' '+a.orders.map(o=>o.number).join(' '),open:()=>account(a) }));
    } else if (tab === 'referrals') {
      const customers = await api<Referral[]>('/referrals');
      if (current !== version) return;
      columns = ['Customer','Referred by','Referral code','Orders','Joined'];
      const dealers = customers.filter(c=>c.referrer.partnerType==='DEALER').length;
      stats = {Customers:customers.length,'Via dealers':dealers,'Via mechanics':customers.length-dealers,Orders:customers.reduce((n,c)=>n+c._count.orders,0)};
      rows = customers.map(c=>{
        const r = c.referrer;
        return {cells:[esc(c.fullName),pair(r.user.fullName,title(r.partnerType)),esc(r.referralCode || '—'),String(c._count.orders),date(c.createdAt)],
          filter:title(r.partnerType),keywords:[c.fullName,r.user.fullName,r.referralCode].join(' '),open:()=>drawer(c.fullName,
            `<p>Referred by ${esc(r.user.fullName)} · ${esc(r.referralCode || '—')}</p><p>Joined ${date(c.createdAt)} · ${c._count.orders} orders</p>`,
            `<a class="btn btn--primary" href="/customers?customer=${c.id}">View customer</a>`)};
      });
    } else {
      const partners = await api<Partner[]>();
      if (current !== version) return;
      const role = tab==='dealers'?'DEALER':'MECHANIC';
      const approvals = tab==='approvals';
      const list = partners.filter(p=>approvals ? ['PENDING','REJECTED'].includes(p.status) : p.partnerType===role);
      if (!approvals) {
        extra = button(renderIcon('plus')+'Add '+role.toLowerCase(),'new',true);
        action = ()=>edit(role);
      }
      const count = (status:string)=>list.filter(p=>p.status===status).length;
      stats = approvals ? {Pending:count('PENDING'),Rejected:count('REJECTED'),Dealers:list.filter(p=>p.partnerType==='DEALER').length,Mechanics:list.filter(p=>p.partnerType==='MECHANIC').length} :
        {[heading]:list.length,Active:count('ACTIVE'),Pending:count('PENDING'),Referrals:list.reduce((n,p)=>n+p._count.customers,0)};
      columns = ['Partner','Contact','Area',approvals?'Submitted':'Referral code','Status'];
      rows = list.map(p=>({cells:[pair(p.user.fullName,title(p.partnerType)),pair(p.user.phone || '—',p.user.email),esc(p.area),
        approvals?date(p.createdAt):esc(p.referralCode || '—'),pill(p.status)],filter:title(p.status),
        keywords:[p.user.fullName,p.user.phone,p.user.email,p.area,p.referralCode,p.partnerType].join(' '),open:()=>profile(p)}));
    }
  } catch (error) {
    if (current !== version) return;
    root.innerHTML = `<section class="card partner-message" role="alert">${esc((error as Error).message)} ${button('Retry','retry')}</section>`;
    root.querySelector('button')!.onclick = load;
    return;
  }
  const filters = ['All',...new Set(rows.map(r=>r.filter))];
  if (!filters.includes(filter)) filter='All';
  root.innerHTML = renderPageHeader({title:heading,eyebrow,actions:button(renderIcon('refresh')+'Refresh','refresh')+extra,
    stats:Object.entries(stats).map(([label,value],i)=>({label:label.replace(' (₹)',''),value,fmt:label.includes('₹')?'money2':'int',icon:['users','check','calendar','orders'][i],ico:['sky','teal','pine','ochre'][i]}))})+
    `<section class="card oa-card partner-list"><div class="toolbar">
      <div class="chips">${filters.map(f=>`<button class="chip" data-filter="${f}">${f} <b>${f==='All'?rows.length:rows.filter(r=>r.filter===f).length}</b></button>`).join('')}</div>
      <span class="toolbar__spacer"></span><label class="search">${renderIcon('search')}<input type="search" placeholder="Search ${heading.toLowerCase()}" aria-label="Search ${heading.toLowerCase()}" value="${esc(query)}"></label>
    </div><div class="partner-results" aria-live="polite"></div></section>`;
  root.querySelector('[data-action="refresh"]')!.addEventListener('click',load);
  if (action) root.querySelector('[data-action="new"]')!.addEventListener('click',action);
  const results = root.querySelector<HTMLElement>('.partner-results')!;
  const chips = root.querySelectorAll<HTMLButtonElement>('[data-filter]');
  function draw() {
    chips.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
    const matches = rows.filter(r=>(filter==='All'||r.filter===filter)&&r.keywords.toLowerCase().includes(query.trim().toLowerCase()));
    const last = Math.max(1,Math.ceil(matches.length/20));
    pageNumber = Math.min(last,pageNumber);
    const slice = matches.slice((pageNumber-1)*20,pageNumber*20);
    results.innerHTML = matches.length ? `<div class="table-wrap"><table class="table"><thead><tr>${columns.map(c=>'<th>'+c+'</th>').join('')}<th></th></tr></thead>
      <tbody>${slice.map((r,i)=>`<tr class="is-link" data-index="${i}">${r.cells.map((cell,j)=>`<td data-label="${columns[j]}">${cell}</td>`).join('')}
      <td><button class="btn btn--ghost btn--sm">${tab==='approvals'?'Review':'View'} ${renderIcon('chevR')}</button></td></tr>`).join('')}</tbody></table></div>
      <div class="oa-foot">${matches.length} results · Page ${pageNumber} of ${last}
      ${pageNumber>1?button('Previous','prev'):''}${pageNumber<last?button('Next','next'):''}</div>` :
      `<div class="partner-message">${renderIcon('users')}<h3>${rows.length?'No matching results':'No '+heading.toLowerCase()+' yet'}</h3>
      ${rows.length?button('Clear filters','clear'):({commissions:'Referred orders will appear here. Earnings start on delivery.',referrals:'Customers appear here when they register with a referral code.',approvals:'New partner applications will appear here.'} as Record<string,string>)[tab] || 'Use Add to register the first account.'}</div>`;
    results.onclick = event=>{
      const target = event.target as HTMLElement;
      const row = target.closest<HTMLElement>('[data-index]');
      if (row) return slice[Number(row.dataset.index)].open();
      const key = target.closest<HTMLElement>('[data-action]')?.dataset.action;
      if (!key) return;
      if (key==='clear') { search.value=query='';filter='All';pageNumber=1; }
      else pageNumber+=key==='next'?1:-1;
      draw();
    };
  }
  const search = root.querySelector<HTMLInputElement>('input')!;
  search.oninput = ()=>{query=search.value;pageNumber=1;draw();};
  chips.forEach(b=>b.onclick=()=>{filter=b.dataset.filter!;pageNumber=1;draw();});
  draw();
}
export const page = {
  title: (params: Tab[])=>tabs[params[0]]?.[0] || 'Partners',
  mount(container: HTMLElement) { root=container; },
  enter({params}:{params:Tab[]}) {
    tab=params[0] || 'dealers';
    query='';filter='All';pageNumber=1;
    void load();
  },
  leave() { version++; if (document.querySelector('#drawer[open] .partner-form')) closeDrawer(); },
};
