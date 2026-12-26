import { escapeHtml as esc, showToast, openDrawer, renderIcon, renderPageHeader, renderPill } from '../../../main';
import { ApiError } from '../../../core/api/apiClient';
import { customerOrders, filters, listCustomers, type Filter, type MobileCustomer } from '../farmers-data';

import '../directory.css';

const metricIcons = { all: 'users', active: 'check', verified: 'mobile', ordered: 'orders' };
const tones = { all: 'sky', active: 'teal', verified: 'pine', ordered: 'ochre' };
const keys = Object.keys(filters) as Filter[];
const avatar = (c: MobileCustomer) => {
  const initials = c.fullName.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('');
  return `<span class="directory-avatar" aria-hidden="true">${esc(initials.toUpperCase() || '?')}</span>`;
};

const pageSize = 25;
const date = (c: MobileCustomer) => new Date(c.createdAt).toLocaleDateString('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric',
});
const locationOf = (c: MobileCustomer) => c.location ? [c.location.cityDistrict, c.location.state].filter(Boolean).join(', ') : '';
const verified = (c: MobileCustomer) =>
  [c.mobileVerified && 'Mobile', c.emailVerified && 'Email'].filter(Boolean).join(' & ') || 'Unverified';

function profile(c: MobileCustomer) {
  const contact = (label: string, value: string | null, checked: boolean) => `
    <div class="row od-cust">
      <span class="row__txt"><small>${label}</small><b>${esc(value || 'Not provided')}</b></span>
      ${value ? (checked ? renderPill('Verified', 'good', 'check') : renderPill('Unverified', 'warn')) : ''}
    </div>`;
  const facts = { Orders: String(c.orders), Joined: date(c), Business: c.businessName, Location: locationOf(c) };
  const { el, close } = openDrawer(`
    <header class="d-head customer-profile">
      ${avatar(c)}
      <div><h2>${esc(c.fullName)}</h2><small>Customer #${esc(c.id)} · Mobile app</small></div>
    </header>
    <div class="d-pills">
      ${renderPill(esc(c.status.charAt(0) + c.status.slice(1).toLowerCase()), c.status === 'ACTIVE' ? 'good' : 'warn')}
      <span data-order-badge></span>
    </div>
    <section class="d-sec customer-contact">
      <h3>Contact details</h3>
      ${contact('Mobile', c.mobile, c.mobileVerified)}
      ${contact('Email', c.email, c.emailVerified)}
    </section>
    <section class="d-sec">
      <h3>Account details</h3>
      <div class="d-facts customer-facts">
        ${Object.entries(facts).map(([label, value]) =>
          `<div><small>${label}</small><b ${label === 'Orders' ? 'data-order-count' : ''}>${esc(value || 'Not provided')}</b></div>`).join('')}
      </div>
    </section>
    <section class="d-sec">
      <h3>Order history</h3>
      <div class="customer-history" aria-live="polite"></div>
    </section>
    <footer class="d-actions">
      ${c.mobile ? `<a class="btn btn--primary" href="tel:${esc(c.mobile.replace(/[^+0-9]/g, ''))}">${renderIcon('mobile')}Call customer</a>` : ''}
      ${c.email ? `<a class="btn btn--ghost" href="mailto:${esc(encodeURIComponent(c.email).replace('%40', '@'))}">Send email</a>` : ''}
    </footer>`, { label: 'Customer profile', wide: true });
  const history = el.querySelector('.customer-history') as HTMLElement;
  const limit = 5;
  const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
  async function loadOrders(page: number) {
    history.textContent = 'Loading orders…';
    try {
      const { orders, total } = await customerOrders(c.id, page, limit);
      if (!history.isConnected) return;
      el.querySelector('[data-order-count]').textContent = String(total);
      el.querySelector('[data-order-badge]').innerHTML = renderPill(total === 1 ? '1 order' : total + ' orders', 'sky');
      const last = Math.max(1, Math.ceil(total / limit));
      if (page > last) return void loadOrders(last);
      if (!total) {
        history.textContent = 'No orders yet';
        return;
      }
      history.innerHTML = orders.map(order => {
        const tone = order.status === 'DELIVERED' ? 'good' : order.status === 'CANCELLED' ? 'rose' : 'sky';
        return `<article><a href="/orders/all/api-${encodeURIComponent(order.id)}">
          <header><b>${esc(order.orderNumber)}</b>${renderPill(esc(order.status.replaceAll('_', ' ')), tone)}</header>
          <small>${new Date(order.placedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small>
          ${order.items.map(item => `<div>${esc(item.productName)} × ${item.quantity}</div>`).join('')}
          <footer><small>${esc(order.paymentMethod)}</small><b>${money.format(Number(order.grandTotal))} ${renderIcon("chevR")}</b></footer>
        </a></article>`;
      }).join('') + (last > 1 ? `<nav aria-label="Order history pages">
        <button class="btn btn--ghost btn--sm" data-page="${page - 1}" ${page === 1 ? 'disabled' : ''}>Previous</button>
        <small>${page} / ${last}</small>
        <button class="btn btn--ghost btn--sm" data-page="${page + 1}" ${page === last ? 'disabled' : ''}>Next</button>
      </nav>` : '');
    } catch (error) {
      if (error instanceof ApiError && error.statusCode === 403) {
        history.textContent = 'Order history requires permission to view orders.';
        return;
      }
      history.innerHTML = `Could not load orders. <button class="btn btn--ghost btn--sm" data-page="${page}">Retry</button>`;
    }
  }
  history.onclick = event => {
    if ((event.target as Element).closest('a') && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) close();
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-page]');
    if (button) void loadOrders(Number(button.dataset.page));
  };
  void loadOrders(1);
}

async function exportCustomers(filter: Filter, search: string) {
  const rows = [['ID', 'Name', 'Mobile', 'Email', 'Business', 'Location', 'Verified contact', 'Status', 'Orders', 'Joined']];
  for (let page = 1; ; page++) {
    const { items, total } = await listCustomers(filter, search, page, 100);
    for (const c of items) rows.push([c.id, c.fullName, c.mobile ?? '', c.email ?? '', c.businessName ?? '',
      locationOf(c), verified(c), c.status, String(c.orders), date(c)]);
    if (!items.length || page * 100 >= total) break;
  }
  const csv = rows.map(row => row.map(value => {
    const text = /^\s*[=+@-]/.test(value) ? "'" + value : value;
    return '"' + text.replace(/"/g, '""') + '"';
  }).join(',')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  link.download = 'mobile-customers.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function renderFarmersSubtab(container: HTMLElement): void {
  let filter: Filter = 'all';
  let page = 1;
  let revision = 0;
  let timer: number;
  container.innerHTML = `
    <div class="directory">
      ${renderPageHeader({
        eyebrow: 'Mobile app accounts',
        title: 'Customers',
        actions: `<button class="btn btn--ghost" id="farmer-export-csv-btn" disabled>${renderIcon('download')}Export CSV</button>
          <button class="btn btn--primary magnetic" id="farmer-refresh">${renderIcon('refresh')}Refresh</button>`,
        stats: keys.map(key => ({ key, icon: metricIcons[key], label: filters[key], value: 0, ico: tones[key] })),
      })}
      <section class="card oa-card" aria-label="Customer directory">
        <div class="toolbar oa-toolbar">
          <div class="chips" id="farmer-filter-pills" role="group" aria-label="Filter customers">
            ${keys.map(key => `<button class="chip" data-filter="${key}" aria-pressed="${key === filter}">
              ${key === 'all' ? '' : `<i class="dot" style="--c:var(--${tones[key]})"></i>`}${filters[key]} <b>–</b>
            </button>`).join('')}
          </div>
          <span class="toolbar__spacer"></span>
          <label class="search oa-search">${renderIcon('search')}
            <input type="search" id="farmer-search-input" maxlength="150" aria-label="Search customers" placeholder="Name, mobile, email or ID">
          </label>
        </div>
        <div class="table-wrap" id="farmer-table-container" aria-live="polite"></div>
        <footer class="oa-foot" id="farmer-pages"></footer>
      </section>
    </div>`;
  const search = container.querySelector<HTMLInputElement>('#farmer-search-input')!;
  const customerId = new URLSearchParams(location.search).get('customer');
  let showLinkedProfile = !!customerId && /^\d+$/.test(customerId);
  if (showLinkedProfile) search.value = customerId!;
  const table = container.querySelector<HTMLElement>('#farmer-table-container')!;
  const pills = container.querySelector<HTMLElement>('#farmer-filter-pills')!;
  const pages = container.querySelector<HTMLElement>('#farmer-pages')!;
  const download = container.querySelector<HTMLButtonElement>('#farmer-export-csv-btn')!;


  function updateCounts(counts?: Record<Filter, number>) {
    for (const key of keys) {
      const value = counts?.[key].toLocaleString('en-IN') ?? '–';
      pills.querySelector(`[data-filter="${key}"] b`)!.textContent = value;
      const stat = container.querySelector(`[data-stat="${key}"] .stat__value b`)!;
      stat.removeAttribute('data-count');
      stat.textContent = value;
    }
  }

  async function load() {
    clearTimeout(timer);
    const current = ++revision;
    download.disabled = true;
    pages.replaceChildren();
    table.innerHTML = '<p style="padding:24px">Loading customers…</p>';
    try {
      const { items, total, counts } = await listCustomers(filter, search.value.trim(), page, pageSize);
      if (current !== revision || !container.contains(table)) return;
      const last = Math.max(1, Math.ceil(total / pageSize));
      if (page > last) { page = last; void load(); return; }
      updateCounts(counts);
      if (showLinkedProfile) {
        showLinkedProfile = false;
        const linked = items.find(item => item.id === customerId);
        if (linked) profile(linked);
      }
      download.disabled = !total;
      table.innerHTML = items.length ? `
        <table class="table table--stack directory-table" style="--areas:'t r' 's p'">
          <thead><tr><th>Customer</th><th>Contact</th><th>Location</th><th class="r">Orders</th><th>Joined</th><th>Status</th></tr></thead>
          <tbody>${items.map(c => `
            <tr class="is-link" data-farmer-id="${esc(c.id)}">
              <td class="a-t"><button class="cell-person farmer-btn-view-profile">${avatar(c)}
                <span><b>${esc(c.fullName)}</b><small class="oa-city">#${esc(c.id)}</small></span>
              </button></td>
              <td class="a-s oa-date">${esc(c.mobile || c.email || '—')}
                ${c.mobile && c.email ? `<small>${esc(c.email)}</small>` : ''}
                <small>${verified(c) === 'Unverified' ? 'Unverified' : verified(c) + ' verified'}</small></td>
              <td class="a-h">${esc(locationOf(c) || '—')}</td>
              <td class="a-p r"><b>${c.orders}</b><span class="oa-sub">Orders</span></td>
              <td class="a-h oa-date">${date(c)}</td>
              <td class="a-r">${renderPill(esc(c.status.charAt(0) + c.status.slice(1).toLowerCase()), c.status === 'ACTIVE' ? 'good' : 'warn')}</td>
            </tr>`).join('')}</tbody>
        </table>` : `<div class="directory-empty">${renderIcon('users')}
          <b>${counts.all ? 'No matching customers' : 'No mobile customers registered yet'}</b>
          ${counts.all ? '<button class="btn btn--ghost btn--sm" data-clear>Clear filters</button>' : ''}</div>`;
      table.onclick = e => {
        if ((e.target as HTMLElement).closest('[data-clear]')) {
          search.value = '';
          pills.querySelector<HTMLButtonElement>('[data-filter="all"]')!.click();
          return;
        }
        const id = (e.target as HTMLElement).closest<HTMLElement>('[data-farmer-id]')?.dataset.farmerId;
        const c = items.find(item => item.id === id);
        if (c) profile(c);
      };
      pages.innerHTML = `<span>${total} customer${total === 1 ? '' : 's'} · Page ${page} of ${last}</span>
        <div ${last === 1 ? 'hidden' : ''}><button class="btn btn--ghost btn--sm" data-step="-1" ${page === 1 ? 'disabled' : ''}>Previous</button>
        <button class="btn btn--ghost btn--sm" data-step="1" ${page === last ? 'disabled' : ''}>Next</button></div>`;
    } catch (err: any) {
      if (current !== revision) return;
      updateCounts();
      table.innerHTML = `<p role="alert" style="padding:24px">${esc(err.message || 'Unable to load customers')} · Use Refresh to retry.</p>`;
    }
  }

  pills.onclick = e => {
    const key = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-filter]')?.dataset.filter as Filter;
    if (!key) return;
    filter = key;
    pills.querySelectorAll('button').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.filter === key)));
    page = 1;
    void load();
  };
  pages.onclick = e => {
    const step = Number((e.target as HTMLElement).dataset.step);
    if (step) { page += step; void load(); }
  };
  search.oninput = () => {
    ++revision;
    page = 1;
    download.disabled = true;
    clearTimeout(timer);
    timer = window.setTimeout(load, 250);
  };
  container.querySelector('#farmer-refresh')!.addEventListener('click', load);
  download.onclick = async () => {
    download.disabled = true;
    const current = revision;
    try { await exportCustomers(filter, search.value.trim()); }
    catch { showToast('Could not export customers', { ico: 'alert' }); }
    finally { if (current === revision) download.disabled = false; }
  };
  void load();
}
