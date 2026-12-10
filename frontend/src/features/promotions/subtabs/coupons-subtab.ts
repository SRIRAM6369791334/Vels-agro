// Vels Agro Enterprise — Coupon Codes Management Subtab (Section 17)
// Live wired to /api/v1/admin/coupons (MySQL / Prisma)

import { showToast, escapeHtml, confirmDialog } from '../../../main';
import {
  ApiCouponAudience,
  ApiCouponItem,
  createAdminCoupon,
  deleteAdminCoupon,
  listAdminCoupons,
  updateAdminCoupon,
} from '../../../core/api/couponService';
import { CouponCode, saveStoredCoupons } from '../promotions-data';
import '../promotions.css';

let liveCoupons: ApiCouponItem[] = [];
let loadingCoupons = false;
let loadError: string | null = null;
let activeFilter: 'all' | 'active' | 'inactive' | 'customer' | 'referrals' = 'all';
let searchQuery = '';
let activeContainer: HTMLElement | null = null;
let activeSyncPromise: Promise<void> | null = null;

function mapApiToStoredCoupon(c: ApiCouponItem): CouponCode {
  return {
    id: String(c.id),
    code: c.code,
    title: c.title,
    description: c.description || '',
    discountType: c.discountType === 'FLAT' ? 'flat' : 'percentage',
    discountValue: c.discountValue,
    minOrderValue: c.minOrderAmount,
    maxDiscount: c.maxDiscountAmount ?? undefined,
    applicableTo: c.audience === 'CUSTOMER' ? 'farmers_only' : c.audience === 'PARTNER_REFERRALS' ? 'dealers_only' : 'all',
    categoryTarget: c.categoryName || undefined,
    startDate: new Date(c.startsAt).getTime(),
    endDate: new Date(c.endsAt).getTime(),
    usageLimit: c.usageLimitTotal ?? 9999,
    usedCount: c.usedCount,
    isActive: c.isActive,
  };
}

function formatDateInput(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function calculateKPIs() {
  const now = Date.now();
  const activeCount = liveCoupons.filter((c) => c.isActive && new Date(c.endsAt).getTime() > now).length;
  const totalRedeemed = liveCoupons.reduce((sum, c) => sum + c.usedCount, 0);
  const totalSavingsEstimated = liveCoupons.reduce(
    (sum, c) => sum + c.usedCount * (c.discountType === 'FLAT' ? c.discountValue : c.maxDiscountAmount || 1000),
    0
  );

  return {
    activeCount,
    totalRedeemed,
    totalSavingsEstimated: (totalSavingsEstimated / 100000).toFixed(2),
    totalCoupons: liveCoupons.length,
  };
}

async function syncCouponsFromApi(): Promise<void> {
  if (activeSyncPromise) return activeSyncPromise;
  loadingCoupons = true;
  loadError = null;
  activeSyncPromise = (async () => {
    try {
      const items = await listAdminCoupons();
      liveCoupons = items;
      saveStoredCoupons(items.map(mapApiToStoredCoupon));
    } catch (err: any) {
      loadError = err?.message || 'Unable to load live coupons from server.';
    } finally {
      loadingCoupons = false;
      activeSyncPromise = null;
      if (activeContainer) paintCouponsUi(activeContainer);
    }
  })();
  return activeSyncPromise;
}

export function renderCouponsSubtab(container: HTMLElement): void {
  activeContainer = container;
  paintCouponsUi(container);
  void syncCouponsFromApi();
}

function paintCouponsUi(container: HTMLElement): void {
  container.innerHTML = `
    <div class="promo-container">
      <!-- Sub-header -->
      <div class="promo-header">
        <div class="promo-header__title-group">
          <h2>
            <span>🎟️ Coupon Codes Management</span>
            <span class="tag" style="background:#ecfdf5; color:#047857; border:1px solid #a7f3d0; font-size:12px; font-weight:700;">Live API Synced</span>
          </h2>
          <p>Create checkout coupon codes, set minimum cart values, configure audience targeting, and track live redemptions.</p>
        </div>
        <div class="promo-header__actions">
          <button type="button" class="btn btn--ghost" id="promo-refresh-coupons-btn">Refresh</button>
          <button type="button" class="btn btn--primary" id="promo-new-coupon-btn">
            <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Create Coupon Code
          </button>
        </div>
      </div>

      ${
        loadError
          ? `<div style="margin-bottom:12px; padding:10px 14px; border-radius:10px; background:#fef2f2; color:#b91c1c; border:1px solid #fecaca; font-size:13px;">${escapeHtml(loadError)}</div>`
          : ''
      }

      <!-- KPI Stat Cards -->
      <div class="promo-kpi-grid">
        ${renderKPIsHtml()}
      </div>

      <!-- Toolbar -->
      <div class="promo-toolbar">
        <div class="promo-filters" id="promo-coupon-filter-pills">
          ${renderFilterPillsHtml()}
        </div>
        <div class="promo-search-box">
          <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" id="promo-coupon-search-input" placeholder="Search Coupon Code, Title..." value="${escapeHtml(searchQuery)}" />
        </div>
      </div>

      <!-- Coupons Table -->
      <div class="promo-table-card">
        <div class="promo-table-wrapper" id="promo-coupons-table-container">
          ${renderTableHtml()}
        </div>
      </div>
    </div>
  `;

  bindEvents(container);
}

function renderKPIsHtml(): string {
  const kpi = calculateKPIs();
  return `
    <div class="promo-kpi-card">
      <div class="promo-kpi-card__label">
        <span>Active Promotional Coupons</span>
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
      </div>
      <div class="promo-kpi-card__value" style="color: #059669;">${kpi.activeCount} Live</div>
      <div class="promo-kpi-card__meta">
        <span>${kpi.totalCoupons} configured in database</span>
      </div>
    </div>

    <div class="promo-kpi-card">
      <div class="promo-kpi-card__label">
        <span>Total Redemptions</span>
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
      </div>
      <div class="promo-kpi-card__value" style="color: #2563eb;">${kpi.totalRedeemed} Claims</div>
      <div class="promo-kpi-card__meta">
        <span class="ps-trend--up">Live checkout redemptions</span>
      </div>
    </div>

    <div class="promo-kpi-card">
      <div class="promo-kpi-card__label">
        <span>Estimated Customer Savings</span>
        <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
      </div>
      <div class="promo-kpi-card__value">₹${kpi.totalSavingsEstimated} Lakhs</div>
      <div class="promo-kpi-card__meta">
        <span>Across active & historical orders</span>
      </div>
    </div>
  `;
}

function renderFilterPillsHtml(): string {
  const now = Date.now();
  const counts = {
    all: liveCoupons.length,
    active: liveCoupons.filter((c) => c.isActive && new Date(c.endsAt).getTime() > now).length,
    inactive: liveCoupons.filter((c) => !c.isActive || new Date(c.endsAt).getTime() <= now).length,
    customer: liveCoupons.filter((c) => c.audience === 'CUSTOMER').length,
    referrals: liveCoupons.filter((c) => c.audience === 'PARTNER_REFERRALS').length,
  };

  return `
    <button type="button" class="promo-filter-pill ${activeFilter === 'all' ? 'active' : ''}" data-filter="all">
      All Vouchers <span class="count">${counts.all}</span>
    </button>
    <button type="button" class="promo-filter-pill ${activeFilter === 'active' ? 'active' : ''}" data-filter="active">
      ✓ Live & Active <span class="count">${counts.active}</span>
    </button>
    <button type="button" class="promo-filter-pill ${activeFilter === 'inactive' ? 'active' : ''}" data-filter="inactive">
      ⏸ Inactive / Expired <span class="count">${counts.inactive}</span>
    </button>
    <button type="button" class="promo-filter-pill ${activeFilter === 'customer' ? 'active' : ''}" data-filter="customer">
      👨‍🌾 Signed-In Customers <span class="count">${counts.customer}</span>
    </button>
    <button type="button" class="promo-filter-pill ${activeFilter === 'referrals' ? 'active' : ''}" data-filter="referrals">
      🤝 Partner Referrals <span class="count">${counts.referrals}</span>
    </button>
  `;
}

function renderTableHtml(): string {
  if (loadingCoupons && liveCoupons.length === 0) {
    return `<div style="padding: 40px 24px; text-align: center; color: var(--muted);">Loading live coupons…</div>`;
  }

  const now = Date.now();
  let filtered = [...liveCoupons];

  if (activeFilter === 'active') {
    filtered = filtered.filter((c) => c.isActive && new Date(c.endsAt).getTime() > now);
  } else if (activeFilter === 'inactive') {
    filtered = filtered.filter((c) => !c.isActive || new Date(c.endsAt).getTime() <= now);
  } else if (activeFilter === 'customer') {
    filtered = filtered.filter((c) => c.audience === 'CUSTOMER');
  } else if (activeFilter === 'referrals') {
    filtered = filtered.filter((c) => c.audience === 'PARTNER_REFERRALS');
  }

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim();
    filtered = filtered.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q)
    );
  }

  if (filtered.length === 0) {
    return `
      <div style="padding: 48px 24px; text-align: center; color: var(--muted);">
        <p style="font-size: 15px; font-weight: 600; margin: 0 0 6px 0;">No matching coupon codes</p>
        <p style="font-size: 13px; margin: 0;">Create your first checkout coupon or clear active filters.</p>
      </div>
    `;
  }

  return `
    <table class="promo-table">
      <thead>
        <tr>
          <th>Coupon Code</th>
          <th>Discount Value</th>
          <th>Audience / Target</th>
          <th>Min Order Value</th>
          <th>Redemption Usage</th>
          <th>Validity Period</th>
          <th>Active Status</th>
          <th style="text-align: right;">Action</th>
        </tr>
      </thead>
      <tbody>
        ${filtered
          .map((c) => {
            const isExpired = new Date(c.endsAt).getTime() < now;
            const limitLabel = c.usageLimitTotal ? String(c.usageLimitTotal) : '∞';
            const pctUsed = c.usageLimitTotal ? Math.min(100, Math.round((c.usedCount / c.usageLimitTotal) * 100)) : 0;
            return `
            <tr data-coupon-id="${c.id}">
              <td>
                <span class="promo-coupon-badge promo-btn-copy-code" data-code="${escapeHtml(c.code)}" title="Click to copy code">
                  ${escapeHtml(c.code)}
                  <svg class="ico" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                </span>
                <div style="font-size: 12px; font-weight: 600; margin-top: 4px;">${escapeHtml(c.title)}</div>
                ${c.description ? `<div style="font-size: 11px; color: var(--muted); max-width: 280px;">${escapeHtml(c.description)}</div>` : ''}
              </td>
              <td>
                <strong style="font-size: 15px; color: #059669; font-feature-settings: 'tnum';">
                  ${c.discountType === 'FLAT' ? `₹${c.discountValue.toLocaleString('en-IN')}` : `${c.discountValue}% Off`}
                </strong>
                ${c.maxDiscountAmount ? `<div style="font-size: 11px; color: var(--muted);">Cap: ₹${c.maxDiscountAmount.toLocaleString('en-IN')}</div>` : ''}
              </td>
              <td>
                ${renderApplicableBadge(c.audience, c.categoryName || c.productName)}
              </td>
              <td>
                <strong style="font-feature-settings: 'tnum';">₹${c.minOrderAmount.toLocaleString('en-IN')}</strong>
              </td>
              <td style="min-width: 130px;">
                <div style="font-size: 12px; font-weight: 600; display: flex; justify-content: space-between;">
                  <span>${c.usedCount} / ${limitLabel}</span>
                  ${c.usageLimitTotal ? `<span style="color: var(--muted);">${pctUsed}%</span>` : ''}
                </div>
                <div class="promo-progress">
                  <div class="promo-progress__bar" style="width: ${pctUsed}%; ${pctUsed > 80 ? 'background: #f59e0b;' : ''}"></div>
                </div>
              </td>
              <td>
                <div style="font-size: 12px; white-space: nowrap;">${formatTimestamp(c.startsAt)} &ndash; ${formatTimestamp(c.endsAt)}</div>
                ${
                  isExpired
                    ? `<span style="font-size: 10px; color: #dc2626; font-weight: 700;">● EXPIRED</span>`
                    : `<span style="font-size: 10px; color: #059669; font-weight: 700;">● ${c.status.toUpperCase()}</span>`
                }
              </td>
              <td>
                <label class="promo-switch">
                  <input type="checkbox" class="promo-toggle-active" data-id="${c.id}" ${c.isActive ? 'checked' : ''} />
                  <span class="promo-slider"></span>
                </label>
              </td>
              <td style="text-align: right; white-space: nowrap;">
                <button type="button" class="btn btn--ghost btn--sm promo-btn-edit-coupon" data-id="${c.id}">
                  Edit
                </button>
                <button type="button" class="btn btn--ghost btn--sm promo-btn-del-coupon" data-id="${c.id}" style="color:#dc2626;">
                  Delete
                </button>
              </td>
            </tr>
          `;
          })
          .join('')}
      </tbody>
    </table>
  `;
}

function renderApplicableBadge(audience: ApiCouponAudience, scope?: string | null): string {
  const scopeHtml = scope ? ` · ${escapeHtml(scope)}` : '';
  switch (audience) {
    case 'CUSTOMER':
      return `<span class="tag tag--farmer" style="background:#ecfdf5; color:#047857; border:1px solid #a7f3d0; font-size:10px; font-weight:700;">👨‍🌾 Customers${scopeHtml}</span>`;
    case 'PARTNER_REFERRALS':
      return `<span class="tag tag--dealer" style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; font-size:10px; font-weight:700;">🤝 Partner Referrals${scopeHtml}</span>`;
    default:
      return `<span class="tag" style="background:#f3f4f6; color:#374151; border:1px solid #e5e7eb; font-size:10px; font-weight:700;">Universal${scopeHtml}</span>`;
  }
}

function bindEvents(container: HTMLElement): void {
  container.querySelectorAll<HTMLButtonElement>('#promo-coupon-filter-pills .promo-filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = (btn.dataset.filter as any) || 'all';
      paintCouponsUi(container);
    });
  });

  const searchInput = container.querySelector<HTMLInputElement>('#promo-coupon-search-input');
  searchInput?.addEventListener('input', (e) => {
    searchQuery = (e.target as HTMLInputElement).value;
    const tableWrapper = container.querySelector('#promo-coupons-table-container');
    if (tableWrapper) {
      tableWrapper.innerHTML = renderTableHtml();
      bindTableActions(container);
    }
  });

  container.querySelector('#promo-refresh-coupons-btn')?.addEventListener('click', () => {
    void syncCouponsFromApi();
  });

  container.querySelector('#promo-new-coupon-btn')?.addEventListener('click', () => {
    openCouponModal();
  });

  bindTableActions(container);
}

function bindTableActions(container: HTMLElement): void {
  container.querySelectorAll<HTMLElement>('.promo-btn-copy-code').forEach((el) => {
    el.addEventListener('click', () => {
      const code = el.dataset.code;
      if (code) {
        void navigator.clipboard?.writeText(code).catch(() => {});
        showToast(`Coupon code ${code} copied to clipboard!`);
      }
    });
  });

  container.querySelectorAll<HTMLInputElement>('.promo-toggle-active').forEach((checkbox) => {
    checkbox.addEventListener('change', async () => {
      const id = Number(checkbox.dataset.id);
      const nextActive = checkbox.checked;
      checkbox.disabled = true;
      try {
        const updated = await updateAdminCoupon(id, { isActive: nextActive });
        liveCoupons = liveCoupons.map((item) => (item.id === id ? updated : item));
        saveStoredCoupons(liveCoupons.map(mapApiToStoredCoupon));
        showToast(`Coupon ${updated.code} is now ${updated.isActive ? 'Active' : 'Disabled'}.`);
        if (activeContainer) paintCouponsUi(activeContainer);
      } catch (err: any) {
        checkbox.checked = !nextActive;
        showToast(err?.message || 'Failed to update coupon status', { ico: 'alert' });
      } finally {
        checkbox.disabled = false;
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('.promo-btn-edit-coupon').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      const c = liveCoupons.find((item) => item.id === id);
      if (c) openCouponModal(c);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('.promo-btn-del-coupon').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = Number(btn.dataset.id);
      const c = liveCoupons.find((item) => item.id === id);
      if (!c) return;
      const ok = await confirmDialog(
        `Delete coupon "${c.code}"? Active redemptions remain recorded for past orders.`,
        'Delete Coupon',
        'Delete',
        true
      );
      if (!ok) return;
      try {
        await deleteAdminCoupon(id);
        showToast(`Coupon ${c.code} deleted.`, { ico: 'trash' });
        await syncCouponsFromApi();
      } catch (err: any) {
        showToast(err?.message || 'Failed to delete coupon', { ico: 'alert' });
      }
    });
  });
}

function openCouponModal(existing?: ApiCouponItem): void {
  const isEdit = !!existing;
  const modal = document.createElement('dialog');
  modal.className = 'promo-modal';
  const defaultStart = formatDateInput(existing?.startsAt);
  const defaultEnd = existing?.endsAt
    ? formatDateInput(existing.endsAt)
    : formatDateInput(new Date(Date.now() + 60 * 86400000).toISOString());

  modal.innerHTML = `
    <div class="promo-modal__header">
      <h3>
        <svg class="ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
        ${isEdit ? `Edit Coupon — ${escapeHtml(existing.code)}` : 'Create Checkout Coupon Code'}
      </h3>
      <button type="button" class="promo-modal__close" data-close>&times;</button>
    </div>
    <div class="promo-modal__body">
      <form id="promo-coupon-form">
        <div class="promo-form-grid">
          <div class="promo-field">
            <label for="cf-code">Coupon Code * (e.g. KISAN500)</label>
            <input type="text" id="cf-code" value="${existing ? escapeHtml(existing.code) : ''}" placeholder="VELS250" required style="font-family: var(--mono); text-transform: uppercase;" />
          </div>
          <div class="promo-field">
            <label for="cf-type">Discount Type *</label>
            <select id="cf-type">
              <option value="FLAT" ${!existing || existing.discountType === 'FLAT' ? 'selected' : ''}>Flat Cash Discount (₹)</option>
              <option value="PERCENT" ${existing?.discountType === 'PERCENT' ? 'selected' : ''}>Percentage Discount (%)</option>
            </select>
          </div>
          <div class="promo-field">
            <label for="cf-val">Discount Value *</label>
            <input type="number" id="cf-val" value="${existing ? existing.discountValue : ''}" min="1" step="0.01" placeholder="250" required />
          </div>
          <div class="promo-field">
            <label for="cf-max">Max Discount Cap (₹, optional)</label>
            <input type="number" id="cf-max" value="${existing?.maxDiscountAmount ?? ''}" min="1" step="0.01" placeholder="e.g. 1000" />
          </div>
          <div class="promo-field">
            <label for="cf-min">Min Order Value (₹) *</label>
            <input type="number" id="cf-min" value="${existing ? existing.minOrderAmount : '1000'}" min="0" step="0.01" required />
          </div>
          <div class="promo-field">
            <label for="cf-target">Audience *</label>
            <select id="cf-target">
              <option value="ALL" ${!existing || existing.audience === 'ALL' ? 'selected' : ''}>Universal (All Customers)</option>
              <option value="CUSTOMER" ${existing?.audience === 'CUSTOMER' ? 'selected' : ''}>Signed-In Customers Only</option>
              <option value="PARTNER_REFERRALS" ${existing?.audience === 'PARTNER_REFERRALS' ? 'selected' : ''}>Partner Referrals Only</option>
            </select>
          </div>
          <div class="promo-field">
            <label for="cf-limit">Total Usage Limit (blank = unlimited)</label>
            <input type="number" id="cf-limit" value="${existing?.usageLimitTotal ?? 100}" min="1" />
          </div>
          <div class="promo-field">
            <label for="cf-per-user">Per-Customer Limit *</label>
            <input type="number" id="cf-per-user" value="${existing?.usageLimitPerCustomer ?? 1}" min="1" max="1000" required />
          </div>
          <div class="promo-field">
            <label for="cf-start">Starts On *</label>
            <input type="date" id="cf-start" value="${defaultStart}" required />
          </div>
          <div class="promo-field">
            <label for="cf-end">Expires On *</label>
            <input type="date" id="cf-end" value="${defaultEnd}" required />
          </div>
          <div class="promo-field full">
            <label for="cf-title">Campaign Title *</label>
            <input type="text" id="cf-title" value="${existing ? escapeHtml(existing.title) : ''}" placeholder="Harvest Festival Spare Parts Offer" required />
          </div>
          <div class="promo-field full">
            <label for="cf-desc">Terms & Description</label>
            <textarea id="cf-desc" rows="2" placeholder="Applicable on eligible spares and implements checkout">${existing?.description ? escapeHtml(existing.description) : ''}</textarea>
          </div>
        </div>
      </form>
    </div>
    <div class="promo-modal__footer">
      <button type="button" class="btn btn--ghost" data-close>Cancel</button>
      <button type="submit" form="promo-coupon-form" class="btn btn--primary" id="cf-save-btn">
        ${isEdit ? 'Save Changes' : 'Publish Coupon Code'}
      </button>
    </div>
  `;

  document.body.appendChild(modal);
  modal.showModal();

  const closeModal = () => {
    modal.close();
    modal.remove();
  };
  modal.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', closeModal));

  const form = modal.querySelector<HTMLFormElement>('#promo-coupon-form');
  const saveBtn = modal.querySelector<HTMLButtonElement>('#cf-save-btn');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const code = (modal.querySelector('#cf-code') as HTMLInputElement).value.toUpperCase().trim();
    const discountType = (modal.querySelector('#cf-type') as HTMLSelectElement).value as 'FLAT' | 'PERCENT';
    const discountValue = parseFloat((modal.querySelector('#cf-val') as HTMLInputElement).value);
    const maxRaw = (modal.querySelector('#cf-max') as HTMLInputElement).value.trim();
    const minOrderAmount = parseFloat((modal.querySelector('#cf-min') as HTMLInputElement).value) || 0;
    const audience = (modal.querySelector('#cf-target') as HTMLSelectElement).value as ApiCouponAudience;
    const limitRaw = (modal.querySelector('#cf-limit') as HTMLInputElement).value.trim();
    const usageLimitPerCustomer = parseInt((modal.querySelector('#cf-per-user') as HTMLInputElement).value, 10) || 1;
    const startVal = (modal.querySelector('#cf-start') as HTMLInputElement).value;
    const endVal = (modal.querySelector('#cf-end') as HTMLInputElement).value;
    const title = (modal.querySelector('#cf-title') as HTMLInputElement).value.trim();
    const description = (modal.querySelector('#cf-desc') as HTMLTextAreaElement).value.trim();

    if (discountType === 'PERCENT' && discountValue > 100) {
      showToast('Percentage discount cannot exceed 100%', { ico: 'alert' });
      return;
    }

    const startsAt = new Date(`${startVal}T00:00:00.000Z`).toISOString();
    const endsAt = new Date(`${endVal}T23:59:59.000Z`).toISOString();
    if (new Date(endsAt) <= new Date(startsAt)) {
      showToast('Expiry date must be after start date', { ico: 'alert' });
      return;
    }

    const payload = {
      code,
      title,
      description: description || null,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscountAmount: maxRaw ? Number(maxRaw) : null,
      audience,
      usageLimitTotal: limitRaw ? parseInt(limitRaw, 10) : null,
      usageLimitPerCustomer,
      startsAt,
      endsAt,
    };

    try {
      if (saveBtn) saveBtn.disabled = true;
      if (isEdit && existing) {
        await updateAdminCoupon(existing.id, payload);
        showToast(`Coupon ${code} updated cleanly.`);
      } else {
        await createAdminCoupon({ ...payload, isActive: true });
        showToast(`Coupon ${code} created and live in database!`);
      }
      closeModal();
      await syncCouponsFromApi();
    } catch (err: any) {
      showToast(err?.message || 'Failed to save coupon', { ico: 'alert' });
    } finally {
      if (saveBtn) saveBtn.disabled = false;
    }
  });
}
