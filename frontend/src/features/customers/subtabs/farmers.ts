import { escapeHtml as esc, showToast } from '../../../main';
import { filters, listCustomers, type Filter, type MobileCustomer } from '../farmers-data';

const pageSize = 25;
const date = (c: MobileCustomer) => new Date(c.createdAt).toLocaleDateString('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric',
});
const locationOf = (c: MobileCustomer) => c.location ? [c.location.cityDistrict, c.location.state].filter(Boolean).join(', ') : '';
const verified = (c: MobileCustomer) =>
  [c.mobileVerified && 'Mobile', c.emailVerified && 'Email'].filter(Boolean).join(' & ') || 'Unverified';

function profile(c: MobileCustomer) {
  const dialog = document.createElement('dialog');
  dialog.className = 'promo-modal';
  const fields = {
    'Customer ID': c.id, Mobile: c.mobile, Email: c.email, Business: c.businessName,
    Location: locationOf(c), 'Verified contact': verified(c), Status: c.status,
    Orders: String(c.orders), Joined: date(c),
  };
  dialog.innerHTML = `
    <form method="dialog" class="promo-modal__header">
      <h3>${esc(c.fullName)}</h3><button class="promo-modal__close" aria-label="Close profile">×</button>
    </form>
    <dl class="promo-modal__body" style="display:grid;grid-template-columns:auto 1fr;gap:16px">
      ${Object.entries(fields).map(([label, value]) =>
        `<dt style="color:var(--muted)">${label}</dt><dd style="margin:0;overflow-wrap:anywhere">${esc(value || '—')}</dd>`
      ).join('')}
    </dl>`;
  document.body.append(dialog);
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  dialog.showModal();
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
    <div class="promo-container">
      <div class="promo-header">
        <div class="promo-header__title-group">
          <h2>Mobile app customers</h2>
          <p>Accounts registered through the mobile app. Contact verification covers mobile or email.</p>
        </div>
        <div class="promo-header__actions">
          <button class="btn btn--ghost" id="farmer-export-csv-btn" disabled>Export CSV</button>
          <button class="btn btn--primary" id="farmer-refresh">Refresh</button>
        </div>
      </div>
      <div class="promo-kpi-grid"></div>
      <div class="promo-toolbar">
        <div class="promo-filters" id="farmer-filter-pills"></div>
        <div class="promo-search-box">
          <input type="search" id="farmer-search-input" maxlength="150" aria-label="Search customers" placeholder="Name, phone, email or ID">
        </div>
      </div>
      <div class="promo-table-card">
        <div class="promo-table-wrapper" id="farmer-table-container" aria-live="polite"></div>
      </div>
      <div class="promo-toolbar" id="farmer-pages"></div>
    </div>`;
  const search = container.querySelector<HTMLInputElement>('#farmer-search-input')!;
  const table = container.querySelector<HTMLElement>('#farmer-table-container')!;
  const stats = container.querySelector<HTMLElement>('.promo-kpi-grid')!;
  const pills = container.querySelector<HTMLElement>('#farmer-filter-pills')!;
  const pages = container.querySelector<HTMLElement>('#farmer-pages')!;
  const download = container.querySelector<HTMLButtonElement>('#farmer-export-csv-btn')!;
  const keys = Object.keys(filters) as Filter[];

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
      stats.innerHTML = keys.map(key => `
        <div class="promo-kpi-card">
          <div class="promo-kpi-card__label">${filters[key]}</div>
          <div class="promo-kpi-card__value">${counts[key]}</div>
        </div>`).join('');
      pills.innerHTML = keys.map(key => `
        <button class="promo-filter-pill ${filter === key ? 'active' : ''}" aria-pressed="${filter === key}" data-filter="${key}">${filters[key]}</button>`).join('');
      download.disabled = !total;
      table.innerHTML = items.length ? `
        <table class="promo-table">
          <thead><tr><th>Customer</th><th>Contact</th><th>Location</th><th>Verified contact</th>
            <th>Orders</th><th>Status</th><th>Joined</th><th>Details</th></tr></thead>
          <tbody>${items.map(c => `
            <tr data-farmer-id="${c.id}">
              <td><b>${esc(c.fullName)}</b><br><small>#${c.id}</small></td>
              <td>${esc(c.mobile || '—')}<br><small>${esc(c.email || '—')}</small></td>
              <td>${esc(locationOf(c) || '—')}</td><td>${verified(c)}</td><td>${c.orders}</td>
              <td>${esc(c.status)}</td><td>${date(c)}</td>
              <td><button class="btn btn--ghost btn--sm farmer-btn-view-profile" data-id="${c.id}">Profile</button></td>
            </tr>`).join('')}</tbody>
        </table>` : `<p style="padding:32px;text-align:center">${counts.all ? 'No matching customers' : 'No mobile customers registered yet'}</p>`;
      table.onclick = e => {
        const id = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-id]')?.dataset.id;
        const c = items.find(item => item.id === id);
        if (c) profile(c);
      };
      if (total) pages.innerHTML = `<span>${total} customer${total === 1 ? '' : 's'} · Page ${page} of ${last}</span>
        <div><button class="btn btn--ghost btn--sm" data-step="-1" ${page === 1 ? 'disabled' : ''}>Previous</button>
        <button class="btn btn--ghost btn--sm" data-step="1" ${page === last ? 'disabled' : ''}>Next</button></div>`;
    } catch (err: any) {
      if (current !== revision) return;
      stats.replaceChildren();
      table.innerHTML = `<p role="alert" style="padding:24px">${esc(err.message || 'Unable to load customers')} · Use Refresh to retry.</p>`;
    }
  }

  pills.onclick = e => {
    const key = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-filter]')?.dataset.filter as Filter;
    if (key) { filter = key; page = 1; void load(); }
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
