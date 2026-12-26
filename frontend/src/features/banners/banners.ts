import './banners.css';
import { showToast, escapeHtml, confirmDialog } from '../../main';
import {
  BannerItem,
  BannerLinkType,
  BannerPlacement,
  BANNER_MAX_FILE_BYTES,
  BANNER_REQUIRED_HEIGHT,
  BANNER_REQUIRED_WIDTH,
  buildBannerDeepLink,
  createBanner,
  deleteBanner,
  formatBytes,
  listBanners,
  resolveBannerImageUrl,
  toggleBannerActive,
  updateBanner,
  validateBannerImageFile,
  validateBannerImageUrl,
} from '../../core/api/bannerService';
import { listAdminCategories } from '../../core/api/categoryService';
import { listAdminCoupons } from '../../core/api/couponService';
import { listAdminProducts } from '../../core/api/productService';
import { getStoredDealerSchemes, getStoredDiscounts } from '../promotions/promotions-data';

let liveCategoryTargets: Array<{ value: string; label: string }> = [];
let liveCouponTargets: Array<{ value: string; label: string }> = [];
let liveProductTargets: Array<{ value: string; label: string }> = [];

function sortBanners(list: BannerItem[]): BannerItem[] {
  return [...list].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    const at = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const bt = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return bt - at;
  });
}

type StatusFilter = 'all' | 'active' | 'inactive';
type PlacementFilter = 'ALL' | BannerPlacement;

interface BannerManagerState {
  banners: BannerItem[];
  loading: boolean;
  error: string | null;
  statusFilter: StatusFilter;
  placementFilter: PlacementFilter;
  searchQuery: string;
}

const state: BannerManagerState = {
  banners: [],
  loading: false,
  error: null,
  statusFilter: 'all',
  placementFilter: 'ALL',
  searchQuery: '',
};

let activeRoot: HTMLElement | null = null;
let pageContainer: HTMLElement | null = null;

const PLACEMENT_LABELS: Record<BannerPlacement, string> = {
  HOME: 'Homepage Hero',
  PROMO: 'Offers & Promo',
  MOBILE_CAROUSEL: 'Mobile Carousel',
  CATEGORY_HEADER: 'Category Header',
};

const LINK_TYPE_OPTIONS: Array<{ value: BannerLinkType; label: string; placeholder: string }> = [
  { value: 'NONE', label: 'No Link (Display Only)', placeholder: '' },
  { value: 'DISCOUNT', label: 'Discount Campaign', placeholder: 'e.g. disc-01 or HARVEST-50' },
  { value: 'COUPON', label: 'Coupon Code', placeholder: 'e.g. KISAN5000 or PONGAL2026' },
  { value: 'OFFER', label: 'Special Offer / Scheme', placeholder: 'e.g. ds-01 or PONGAL-OFFER' },
  { value: 'CATEGORY', label: 'Category', placeholder: 'e.g. Tractors, Spares, or cat-id' },
  { value: 'PRODUCT', label: 'Product', placeholder: 'e.g. prod-01 or SKU-55HP' },
  { value: 'DEALER', label: 'Dealer Hub / Scheme', placeholder: 'e.g. VELS-DLR-TN-042' },
  { value: 'CUSTOM', label: 'Custom Deep Link / URL', placeholder: 'velsagro://... or https://...' },
];

interface TargetSuggestionItem {
  value: string;
  label: string;
}

function getTargetSuggestions(linkType: BannerLinkType): TargetSuggestionItem[] {
  if (linkType === 'COUPON') {
    return liveCouponTargets;
  }
  if (linkType === 'DISCOUNT') {
    return getStoredDiscounts().map((d) => ({
      value: d.id,
      label: `${d.id} · ${d.badgeText || d.title}`,
    }));
  }
  if (linkType === 'OFFER') {
    const schemes = getStoredDealerSchemes().map((s) => ({
      value: s.id,
      label: `${s.id} · ${s.title}`,
    }));
    const discounts = getStoredDiscounts().map((d) => ({
      value: d.id,
      label: `${d.badgeText || d.title} (${d.discountPct}% Off)`,
    }));
    return [...schemes, ...discounts];
  }
  if (linkType === 'CATEGORY') {
    return liveCategoryTargets.length
      ? liveCategoryTargets
      : [
          { value: 'planting-claws', label: 'Planting Claws (planting-claws)' },
          { value: 'planting-arms', label: 'Planting Arms (planting-arms)' },
          { value: 'shafts-joints', label: 'Shafts & Joints (shafts-joints)' },
          { value: 'push-mechanism', label: 'Push Mechanism (push-mechanism)' },
        ];
  }
  if (linkType === 'PRODUCT') {
    return liveProductTargets.length
      ? liveProductTargets
      : [
          { value: 'VA-CLW-001', label: 'VA-CLW-001 · Titanium RH Planting Claw' },
          { value: 'VA-ARM-001', label: 'VA-ARM-001 · High-Speed Rotary Arm Case' },
        ];
  }
  if (linkType === 'DEALER') {
    return [
      { value: 'VELS-DLR-PLATINUM', label: 'Platinum Dealer Hub' },
      { value: 'VELS-DLR-GOLD', label: 'Gold Tier Implements' },
      { value: 'VELS-DLR-SILVER', label: 'New Dealership Program' },
    ];
  }
  return [];
}

function getFilteredBanners(): BannerItem[] {
  const q = state.searchQuery.trim().toLowerCase();
  return state.banners.filter((b) => {
    if (state.statusFilter === 'active' && !b.isActive) return false;
    if (state.statusFilter === 'inactive' && b.isActive) return false;
    if (state.placementFilter !== 'ALL' && b.placement !== state.placementFilter) return false;
    if (!q) return true;
    return [b.title, b.subtitle, b.buttonText, b.deepLink, b.linkTargetId, b.linkType]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q));
  });
}

function renderBannerCard(b: BannerItem): string {
  const imgSrc = resolveBannerImageUrl(b.imageUrl);
  const statusChip = b.isActive
    ? '<span class="ban-chip ban-chip--live">Active</span>'
    : '<span class="ban-chip ban-chip--off">Deactive</span>';
  const badgeChip = b.badgeText
    ? `<span class="ban-chip">${escapeHtml(b.badgeText)}</span>`
    : '<span></span>';

  return `
    <article class="ban-card ${b.isActive ? '' : 'ban-card--inactive'}" data-banner-id="${b.id}">
      <div class="ban-card__media">
        ${
          imgSrc
            ? `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(b.title)}" loading="lazy" />`
            : `<div style="display:grid;place-items:center;height:100%;color:var(--muted);font-size:12px;">No Image</div>`
        }
        <div class="ban-card__badges">
          ${badgeChip}
          ${statusChip}
        </div>
        <span class="ban-card__dims">${b.imageWidth}×${b.imageHeight} · ${escapeHtml(formatBytes(b.imageSizeBytes))}</span>
      </div>

      <div class="ban-card__body">
        <div class="ban-card__top-row">
          <h3 class="ban-card__title">${escapeHtml(b.title)}</h3>
          <span class="ban-card__placement">${escapeHtml(PLACEMENT_LABELS[b.placement] || b.placement)}</span>
        </div>

        <p class="ban-card__subtitle">${escapeHtml(b.subtitle || 'No subtitle added')}</p>

        <div class="ban-card__cta-row">
          <span class="ban-cta-pill">
            <span>CTA: ${escapeHtml(b.buttonText || 'No button')}</span>
          </span>
          <span style="color:var(--muted);font-weight:600;">
            Link: ${escapeHtml(b.linkType)} · #${b.sortOrder}
          </span>
        </div>

        <div class="ban-deeplink-box">
          <code title="${escapeHtml(b.deepLink || 'None')}">${escapeHtml(b.deepLink || 'No deep link configured')}</code>
          ${
            b.deepLink
              ? `<button type="button" class="ban-copy-btn" data-copy-link="${escapeHtml(b.deepLink)}">Copy</button>`
              : ''
          }
        </div>
      </div>

      <div class="ban-card__footer">
        <label class="ban-switch-wrap">
          <span class="ban-switch">
            <input type="checkbox" class="ban-toggle-active" data-id="${b.id}" ${b.isActive ? 'checked' : ''} />
            <span class="ban-switch__slider"></span>
          </span>
          <span>${b.isActive ? 'Active' : 'Deactive'}</span>
        </label>

        <div class="ban-card__actions">
          <button type="button" class="btn btn--ghost btn--sm ban-btn-preview" data-id="${b.id}">Preview</button>
          <button type="button" class="btn btn--ghost btn--sm ban-btn-edit" data-id="${b.id}">Edit</button>
          <button type="button" class="btn btn--ghost btn--sm ban-btn-delete" data-id="${b.id}" style="color:#ef4444;">Delete</button>
        </div>
      </div>
    </article>
  `;
}

function renderShell(): void {
  if (!activeRoot) return;
  const filtered = getFilteredBanners();
  const totalCount = state.banners.length;
  const activeCount = state.banners.filter((b) => b.isActive).length;
  const inactiveCount = totalCount - activeCount;
  const deepLinkedCount = state.banners.filter((b) => b.linkType !== 'NONE' && Boolean(b.deepLink)).length;

  activeRoot.innerHTML = `
    <div class="ban-shell">
      <div class="ban-header">
        <div>
          <h2 class="ban-header__title">
            <span>Promotional Banners</span>
            <span class="ban-spec-chip">1200×400 px · Max 5 MB</span>
          </h2>
          <p class="ban-header__sub">
            Manage storefront &amp; mobile app banners with exact 1200×400 px image validation and deep links for discounts, coupons, offers &amp; products.
          </p>
        </div>
        <div class="ban-header__actions">
          <button type="button" class="btn btn--ghost" id="ban-refresh-btn" ${state.loading ? 'disabled' : ''}>
            ${state.loading ? 'Refreshing…' : 'Refresh'}
          </button>
          <button type="button" class="btn btn--primary" id="ban-add-btn">
            + Add Banner
          </button>
        </div>
      </div>

      <div class="ban-kpis">
        <div class="ban-kpi">
          <span class="ban-kpi__label">Total Banners</span>
          <strong class="ban-kpi__value">${totalCount}</strong>
          <span class="ban-kpi__meta">Saved in TiDB Cloud</span>
        </div>
        <div class="ban-kpi">
          <span class="ban-kpi__label">Active Live</span>
          <strong class="ban-kpi__value" style="color:#10b981;">${activeCount}</strong>
          <span class="ban-kpi__meta">Visible on storefront &amp; app</span>
        </div>
        <div class="ban-kpi">
          <span class="ban-kpi__label">Deactivated</span>
          <strong class="ban-kpi__value" style="color:#64748b;">${inactiveCount}</strong>
          <span class="ban-kpi__meta">Paused / hidden campaigns</span>
        </div>
        <div class="ban-kpi">
          <span class="ban-kpi__label">Deep-Linked CTAs</span>
          <strong class="ban-kpi__value" style="color:var(--primary);">${deepLinkedCount}</strong>
          <span class="ban-kpi__meta">Discounts, coupons, offers &amp; items</span>
        </div>
      </div>

      <div class="ban-toolbar">
        <div class="ban-toolbar__group">
          <button type="button" class="ban-pill ${state.statusFilter === 'all' ? 'is-active' : ''}" data-status="all">
            All (${totalCount})
          </button>
          <button type="button" class="ban-pill ${state.statusFilter === 'active' ? 'is-active' : ''}" data-status="active">
            Active (${activeCount})
          </button>
          <button type="button" class="ban-pill ${state.statusFilter === 'inactive' ? 'is-active' : ''}" data-status="inactive">
            Deactive (${inactiveCount})
          </button>
        </div>

        <div class="ban-toolbar__right">
          <select class="ban-select" id="ban-placement-filter" aria-label="Filter by placement">
            <option value="ALL" ${state.placementFilter === 'ALL' ? 'selected' : ''}>All Placements</option>
            <option value="HOME" ${state.placementFilter === 'HOME' ? 'selected' : ''}>Homepage Hero</option>
            <option value="PROMO" ${state.placementFilter === 'PROMO' ? 'selected' : ''}>Offers &amp; Promo</option>
            <option value="MOBILE_CAROUSEL" ${state.placementFilter === 'MOBILE_CAROUSEL' ? 'selected' : ''}>Mobile Carousel</option>
            <option value="CATEGORY_HEADER" ${state.placementFilter === 'CATEGORY_HEADER' ? 'selected' : ''}>Category Header</option>
          </select>

          <input
            type="search"
            id="ban-search-input"
            class="ban-search"
            placeholder="Search title, CTA or deep link…"
            value="${escapeHtml(state.searchQuery)}"
          />
        </div>
      </div>

      ${
        state.error
          ? `<div class="ban-alert">
              <span>${escapeHtml(state.error)}</span>
              <button type="button" class="btn btn--ghost btn--sm" id="ban-retry-btn">Retry</button>
            </div>`
          : ''
      }

      ${
        state.loading && totalCount === 0
          ? `<div class="ban-empty">
              <h3>Loading banners…</h3>
              <p>Fetching live banners from the API server.</p>
            </div>`
          : filtered.length === 0
            ? `<div class="ban-empty">
                <h3>${totalCount === 0 ? 'No banners created yet' : 'No banners match your filter'}</h3>
                <p>
                  ${
                    totalCount === 0
                      ? 'Create your first 1200×400 px promotional banner with a deep link for discounts, coupons, offers or products.'
                      : 'Try clearing the search query or switching the active/placement filter.'
                  }
                </p>
                ${
                  totalCount === 0
                    ? `<button type="button" class="btn btn--primary" id="ban-empty-add-btn">+ Create First Banner</button>`
                    : `<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
                         <button type="button" class="btn btn--primary" id="ban-empty-add-btn">+ Create Banner</button>
                         <button type="button" class="btn btn--ghost" id="ban-empty-clear-btn">Reset Filters</button>
                       </div>`
                }
              </div>`
            : `<div class="ban-grid">${filtered.map(renderBannerCard).join('')}</div>`
      }
    </div>
  `;

  bindShellEvents();
}

function bindShellEvents(): void {
  if (!activeRoot) return;

  activeRoot.querySelector('#ban-add-btn')?.addEventListener('click', () => openBannerModal());
  activeRoot.querySelector('#ban-empty-add-btn')?.addEventListener('click', () => openBannerModal());
  activeRoot.querySelector('#ban-empty-clear-btn')?.addEventListener('click', () => {
    state.statusFilter = 'all';
    state.placementFilter = 'ALL';
    state.searchQuery = '';
    renderShell();
  });
  activeRoot.querySelector('#ban-refresh-btn')?.addEventListener('click', () => void loadBanners());
  activeRoot.querySelector('#ban-retry-btn')?.addEventListener('click', () => void loadBanners());

  activeRoot.querySelectorAll<HTMLButtonElement>('[data-status]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.statusFilter = (btn.dataset.status as StatusFilter) || 'all';
      renderShell();
    });
  });

  const placementSelect = activeRoot.querySelector<HTMLSelectElement>('#ban-placement-filter');
  placementSelect?.addEventListener('change', () => {
    state.placementFilter = (placementSelect.value as PlacementFilter) || 'ALL';
    renderShell();
  });

  const searchInput = activeRoot.querySelector<HTMLInputElement>('#ban-search-input');
  searchInput?.addEventListener('input', () => {
    state.searchQuery = searchInput.value;
    renderShell();
    const nextInput = activeRoot?.querySelector<HTMLInputElement>('#ban-search-input');
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
    }
  });

  activeRoot.querySelectorAll<HTMLButtonElement>('[data-copy-link]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const link = btn.dataset.copyLink || '';
      try {
        await navigator.clipboard.writeText(link);
        showToast(`Copied deep link: ${link}`);
      } catch {
        showToast(link);
      }
    });
  });

  activeRoot.querySelectorAll<HTMLInputElement>('.ban-toggle-active').forEach((checkbox) => {
    checkbox.addEventListener('change', async () => {
      const id = Number(checkbox.dataset.id);
      const nextActive = checkbox.checked;
      checkbox.disabled = true;
      try {
        const updated = await toggleBannerActive(id, nextActive);
        state.banners = state.banners.map((item) => (item.id === id ? updated : item));
        showToast(`Banner "${updated.title}" is now ${updated.isActive ? 'Active' : 'Deactive'}.`);
        renderShell();
      } catch (err: any) {
        checkbox.checked = !nextActive;
        checkbox.disabled = false;
        showToast(err?.message || 'Failed to update banner status.', { ico: 'alert' });
      }
    });
  });

  activeRoot.querySelectorAll<HTMLButtonElement>('.ban-btn-edit').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      const banner = state.banners.find((item) => item.id === id);
      if (banner) openBannerModal(banner);
    });
  });

  activeRoot.querySelectorAll<HTMLButtonElement>('.ban-btn-preview').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      const banner = state.banners.find((item) => item.id === id);
      if (banner) openPreviewModal(banner);
    });
  });

  activeRoot.querySelectorAll<HTMLButtonElement>('.ban-btn-delete').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = Number(btn.dataset.id);
      const banner = state.banners.find((item) => item.id === id);
      if (!banner) return;

      const confirmed = await confirmDialog(
        `Delete "${banner.title}"?`,
        'This banner will be removed from the storefront and mobile app.',
        'Delete Banner'
      );
      if (!confirmed) return;

      try {
        await deleteBanner(id);
        state.banners = state.banners.filter((item) => item.id !== id);
        showToast(`Banner "${banner.title}" deleted.`);
        renderShell();
      } catch (err: any) {
        showToast(err?.message || 'Failed to delete banner.', { ico: 'alert' });
      }
    });
  });
}

async function loadBanners(): Promise<void> {
  state.loading = true;
  state.error = null;
  renderShell();

  try {
    const [banners, cats, prods, coupons] = await Promise.all([
      listBanners(),
      listAdminCategories().catch(() => []),
      listAdminProducts().catch(() => []),
      listAdminCoupons().catch(() => []),
    ]);
    state.banners = sortBanners(banners);
    if (cats.length) {
      liveCategoryTargets = cats.map((c: any) => {
        const slugOrId = (c.slug || String(c.id || '')).trim();
        return {
          value: slugOrId,
          label: `${c.name} (${slugOrId})`,
        };
      });
    }
    if (prods.length) {
      liveProductTargets = prods.slice(0, 20).map((p: any) => ({
        value: p.slug || String(p.id),
        label: `${p.sku} · ${p.name}`,
      }));
    }
    if (coupons.length) {
      liveCouponTargets = coupons
        .filter((c: any) => c.isActive !== false)
        .map((c: any) => ({
          value: c.code,
          label: `${c.code} · ${c.title || 'Coupon'}`,
        }));
    }
  } catch (err: any) {
    state.error = err?.message || 'Unable to load banners from server.';
  } finally {
    state.loading = false;
    renderShell();
  }
}

function openPreviewModal(b: BannerItem): void {
  const modal = document.createElement('dialog');
  modal.className = 'ban-modal';
  const imgSrc = resolveBannerImageUrl(b.imageUrl);

  modal.innerHTML = `
    <div class="ban-modal__head">
      <h3>Banner Preview (3:1 · ${b.imageWidth}×${b.imageHeight})</h3>
      <button type="button" class="ban-modal__close" data-close>&times;</button>
    </div>
    <div class="ban-modal__body">
      <div style="position:relative;width:100%;aspect-ratio:3/1;border-radius:12px;overflow:hidden;border:1px solid var(--border);background:#0f172a;">
        ${imgSrc ? `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(b.title)}" style="width:100%;height:100%;object-fit:cover;" />` : ''}
        <div style="position:absolute;inset:0;background:linear-gradient(90deg, rgba(15,23,42,0.82) 0%, rgba(15,23,42,0.25) 65%, transparent 100%);"></div>
        <div style="position:absolute;inset:16px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:6px;color:#fff;max-width:65%;">
          ${b.badgeText ? `<span style="background:#f59e0b;color:#111827;font-size:10px;font-weight:800;padding:2px 8px;border-radius:999px;">${escapeHtml(b.badgeText)}</span>` : ''}
          <h4 style="margin:0;font-size:18px;font-weight:800;line-height:1.2;">${escapeHtml(b.title)}</h4>
          ${b.subtitle ? `<p style="margin:0;font-size:12px;opacity:0.92;line-height:1.35;">${escapeHtml(b.subtitle)}</p>` : ''}
          ${b.buttonText ? `<span style="margin-top:4px;background:#10b981;color:#fff;font-size:11px;font-weight:700;padding:6px 12px;border-radius:8px;">${escapeHtml(b.buttonText)} &rarr;</span>` : ''}
        </div>
      </div>

      <div class="ban-deeplink-box">
        <span style="font-weight:700;color:var(--muted);">Deep Link (${escapeHtml(b.linkType)}):</span>
        <code>${escapeHtml(b.deepLink || 'None')}</code>
      </div>
    </div>
    <div class="ban-modal__foot">
      <button type="button" class="btn btn--primary" data-close>Close</button>
    </div>
  `;

  document.body.appendChild(modal);
  modal.showModal();
  modal.querySelectorAll('[data-close]').forEach((el) => {
    el.addEventListener('click', () => {
      modal.close();
      modal.remove();
    });
  });
}

function openBannerModal(existing?: BannerItem): void {
  const isEdit = Boolean(existing);
  const modal = document.createElement('dialog');
  modal.className = 'ban-modal';

  let sourceMode: 'upload' | 'url' = existing && !existing.hasUploadedImage && existing.imageUrl ? 'url' : 'upload';
  let imageValid = Boolean(existing?.imageUrl);
  let pendingDataUrl: string | undefined;
  let pendingExternalUrl: string | undefined =
    existing && !existing.hasUploadedImage && existing.imageUrl ? existing.imageUrl : undefined;
  let pendingWidth = existing?.imageWidth ?? BANNER_REQUIRED_WIDTH;
  let pendingHeight = existing?.imageHeight ?? BANNER_REQUIRED_HEIGHT;
  let pendingSizeBytes = existing?.imageSizeBytes ?? undefined;
  let previewSrc = existing?.imageUrl ? resolveBannerImageUrl(existing.imageUrl) : '';

  const initialPlacement: BannerPlacement =
    existing?.placement ?? 'HOME';
  const initialLinkType: BannerLinkType =
    existing?.linkType ?? (initialPlacement === 'PROMO' ? 'OFFER' : 'NONE');
  const initialTarget = existing?.linkTargetId ?? '';
  const initialDeepLink = existing?.deepLink ?? '';

  modal.innerHTML = `
    <div class="ban-modal__head">
      <h3>${isEdit ? `Edit Banner — ${escapeHtml(existing!.title)}` : 'Create Promotional Banner'}</h3>
      <button type="button" class="ban-modal__close" data-close>&times;</button>
    </div>

    <div class="ban-modal__body">
      <form id="ban-form">
        <div class="ban-form-grid">
          <div class="ban-field ban-field--full">
            <div class="ban-field__label-row">
              <label>Banner Image * (Exact 1200×400 px · Max 5 MB · JPG/PNG/WebP)</label>
              <div class="ban-source-tabs">
                <button type="button" class="ban-source-tab ${sourceMode === 'upload' ? 'is-active' : ''}" data-src-mode="upload">Upload File</button>
                <button type="button" class="ban-source-tab ${sourceMode === 'url' ? 'is-active' : ''}" data-src-mode="url">Image URL</button>
              </div>
            </div>

            <div id="ban-upload-panel" ${sourceMode === 'upload' ? '' : 'hidden'}>
              <input type="file" id="ban-file-input" accept="image/jpeg,image/png,image/webp" hidden />
              <div class="ban-dropzone" id="ban-dropzone">
                <div class="ban-dropzone__preview" id="ban-preview-box" ${previewSrc ? '' : 'hidden'}>
                  ${previewSrc ? `<img src="${escapeHtml(previewSrc)}" alt="Banner preview" />` : ''}
                </div>
                <div style="font-size:12.5px;color:var(--muted);">
                  <strong style="color:var(--text);">Click to upload</strong> or drag &amp; drop a promotional image (Max 5 MB · auto-cropped to 1200×400 px)
                </div>
              </div>
              <label style="display:inline-flex;align-items:center;gap:6px;margin-top:6px;font-size:11.5px;color:var(--muted);cursor:pointer;">
                <input type="checkbox" id="ban-autofit" checked />
                <span>Auto-crop &amp; fit uploaded images to exact 1200×400 px (3:1)</span>
              </label>
            </div>

            <div id="ban-url-panel" ${sourceMode === 'url' ? '' : 'hidden'}>
              <div style="display:flex;gap:8px;">
                <input type="url" id="ban-url-input" placeholder="https://example.com/banner-1200x400.jpg" value="${escapeHtml(pendingExternalUrl || '')}" />
                <button type="button" class="btn btn--ghost btn--sm" id="ban-url-verify-btn">Verify 1200×400</button>
              </div>
            </div>

            <div class="ban-validation-pill ${imageValid ? 'is-valid' : ''}" id="ban-img-status">
              ${
                imageValid
                  ? `Valid image (${pendingWidth}×${pendingHeight} px · ${formatBytes(pendingSizeBytes)})`
                  : `Required: Exact ${BANNER_REQUIRED_WIDTH}×${BANNER_REQUIRED_HEIGHT} px, max ${Math.round(BANNER_MAX_FILE_BYTES / (1024 * 1024))} MB.`
              }
            </div>
          </div>

          <div class="ban-field ban-field--full">
            <div class="ban-field__label-row">
              <label for="ban-title">Banner Title *</label>
              <span class="ban-counter" id="ban-title-count">0/120</span>
            </div>
            <input type="text" id="ban-title" maxlength="120" required placeholder="e.g. Harvest Festival Mega Exchange Offer" value="${existing ? escapeHtml(existing.title) : ''}" />
          </div>

          <div class="ban-field ban-field--full">
            <div class="ban-field__label-row">
              <label for="ban-subtitle">Subtitle</label>
              <span class="ban-counter" id="ban-sub-count">0/200</span>
            </div>
            <textarea id="ban-subtitle" rows="2" maxlength="200" placeholder="Short description or offer highlight shown on the banner">${existing?.subtitle ? escapeHtml(existing.subtitle) : ''}</textarea>
          </div>

          <div class="ban-field">
            <div class="ban-field__label-row">
              <label for="ban-button-text">Button Text</label>
              <span class="ban-counter" id="ban-cta-count">0/40</span>
            </div>
            <input type="text" id="ban-button-text" maxlength="40" placeholder="e.g. Claim Discount / Shop Now" value="${existing?.buttonText ? escapeHtml(existing.buttonText) : ''}" />
          </div>

          <div class="ban-field">
            <label for="ban-placement">Placement</label>
            <select id="ban-placement">
              <option value="HOME" ${initialPlacement === 'HOME' ? 'selected' : ''}>Homepage Hero</option>
              <option value="PROMO" ${initialPlacement === 'PROMO' ? 'selected' : ''}>Offers &amp; Promo</option>
              <option value="MOBILE_CAROUSEL" ${initialPlacement === 'MOBILE_CAROUSEL' ? 'selected' : ''}>Mobile Carousel</option>
              <option value="CATEGORY_HEADER" ${initialPlacement === 'CATEGORY_HEADER' ? 'selected' : ''}>Category Header</option>
            </select>
          </div>

          <div class="ban-deeplink-builder">
            <div class="ban-field">
              <label for="ban-link-type">Button Link Type (Deep Link)</label>
              <select id="ban-link-type">
                ${LINK_TYPE_OPTIONS.map(
                  (opt) => `<option value="${opt.value}" ${initialLinkType === opt.value ? 'selected' : ''}>${opt.label}</option>`
                ).join('')}
              </select>
            </div>

            <div class="ban-field" id="ban-target-wrap">
              <label for="ban-link-target" id="ban-target-label">Target ID / Code</label>
              <input type="text" id="ban-link-target" list="ban-target-suggestions" maxlength="100" value="${escapeHtml(initialTarget)}" />
              <datalist id="ban-target-suggestions"></datalist>
            </div>

            <div class="ban-field ban-field--full" id="ban-quick-picks-wrap" hidden>
              <label>Quick-Pick Offer / Promotion / Target</label>
              <div id="ban-quick-picks" style="display:flex;flex-wrap:wrap;gap:6px;"></div>
            </div>

            <div class="ban-field ban-field--full" id="ban-custom-url-wrap" ${initialLinkType === 'CUSTOM' ? '' : 'hidden'}>
              <label for="ban-custom-link">Custom Deep Link / URL *</label>
              <input type="text" id="ban-custom-link" maxlength="500" placeholder="velsagro://offers/pongal or https://..." value="${escapeHtml(initialLinkType === 'CUSTOM' ? initialDeepLink : '')}" />
            </div>

            <div class="ban-field ban-field--full">
              <label>Generated Deep Link Preview</label>
              <div class="ban-deeplink-box">
                <code id="ban-deeplink-preview">${escapeHtml(initialDeepLink || 'None')}</code>
                <button type="button" class="ban-copy-btn" id="ban-modal-copy-link">Copy</button>
              </div>
            </div>
          </div>

          <div class="ban-field">
            <label for="ban-badge">Ribbon Badge (Optional)</label>
            <input type="text" id="ban-badge" maxlength="60" placeholder="e.g. Pongal Special" value="${existing?.badgeText ? escapeHtml(existing.badgeText) : ''}" />
          </div>

          <div class="ban-field">
            <label for="ban-sort-order">Sort Order</label>
            <input type="number" id="ban-sort-order" min="0" max="9999" value="${existing?.sortOrder ?? 0}" />
          </div>

          <div class="ban-field ban-field--full" style="flex-direction:row;align-items:center;justify-content:space-between;padding:8px 12px;border:1px solid var(--border);border-radius:10px;background:var(--bg);">
            <div>
              <strong style="font-size:13px;">Banner Status</strong>
              <div style="font-size:11.5px;color:var(--muted);">Toggle Active to publish immediately or Deactive to save as paused</div>
            </div>
            <label class="ban-switch-wrap">
              <span class="ban-switch">
                <input type="checkbox" id="ban-is-active" ${existing ? (existing.isActive ? 'checked' : '') : 'checked'} />
                <span class="ban-switch__slider"></span>
              </span>
              <span id="ban-active-label">${existing ? (existing.isActive ? 'Active' : 'Deactive') : 'Active'}</span>
            </label>
          </div>
        </div>
      </form>
    </div>

    <div class="ban-modal__foot">
      <button type="button" class="btn btn--ghost" data-close>Cancel</button>
      <button type="submit" form="ban-form" class="btn btn--primary" id="ban-submit-btn" ${imageValid ? '' : 'disabled'}>
        ${isEdit ? 'Save Changes' : 'Save Banner'}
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

  const submitBtn = modal.querySelector<HTMLButtonElement>('#ban-submit-btn')!;
  const imgStatusEl = modal.querySelector<HTMLElement>('#ban-img-status')!;
  const previewBox = modal.querySelector<HTMLElement>('#ban-preview-box')!;
  const fileInput = modal.querySelector<HTMLInputElement>('#ban-file-input')!;
  const dropzone = modal.querySelector<HTMLElement>('#ban-dropzone')!;
  const urlInput = modal.querySelector<HTMLInputElement>('#ban-url-input')!;
  const urlVerifyBtn = modal.querySelector<HTMLButtonElement>('#ban-url-verify-btn')!;
  const uploadPanel = modal.querySelector<HTMLElement>('#ban-upload-panel')!;
  const urlPanel = modal.querySelector<HTMLElement>('#ban-url-panel')!;

  const setValidationUi = (valid: boolean, message: string, imgPreview?: string) => {
    imageValid = valid;
    submitBtn.disabled = !valid;
    imgStatusEl.className = `ban-validation-pill ${valid ? 'is-valid' : 'is-invalid'}`;
    imgStatusEl.textContent = message;
    if (imgPreview) {
      previewSrc = imgPreview;
      previewBox.hidden = false;
      previewBox.innerHTML = `<img src="${escapeHtml(imgPreview)}" alt="Banner preview" />`;
    }
  };

  modal.querySelectorAll<HTMLButtonElement>('[data-src-mode]').forEach((tab) => {
    tab.addEventListener('click', () => {
      sourceMode = (tab.dataset.srcMode as 'upload' | 'url') || 'upload';
      modal.querySelectorAll('[data-src-mode]').forEach((t) => t.classList.toggle('is-active', t === tab));
      uploadPanel.hidden = sourceMode !== 'upload';
      urlPanel.hidden = sourceMode !== 'url';
    });
  });

  let lastPickedFile: File | null = null;
  const autoFitCheckbox = modal.querySelector<HTMLInputElement>('#ban-autofit');

  const handleSelectedFile = async (file: File) => {
    lastPickedFile = file;
    const autoFit = Boolean(autoFitCheckbox?.checked ?? true);
    setValidationUi(false, 'Checking image size and 1200×400 px dimensions…');
    const result = await validateBannerImageFile(file, { autoFit });
    if (!result.valid || !result.dataUrl) {
      pendingDataUrl = undefined;
      fileInput.value = '';
      setValidationUi(false, result.error || 'Invalid banner image.');
      return;
    }
    pendingDataUrl = result.dataUrl;
    pendingExternalUrl = undefined;
    pendingWidth = result.width!;
    pendingHeight = result.height!;
    pendingSizeBytes = result.sizeBytes;
    const prefix = result.resizingNote ? `${result.resizingNote} · ` : '';
    setValidationUi(
      true,
      `${prefix}Valid ${result.mime?.replace('image/', '').toUpperCase()} · ${result.width}×${result.height} px · ${formatBytes(result.sizeBytes)}`,
      result.dataUrl
    );
  };

  autoFitCheckbox?.addEventListener('change', () => {
    if (lastPickedFile) {
      void handleSelectedFile(lastPickedFile);
    }
  });

  dropzone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (file) void handleSelectedFile(file);
  });
  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('is-dragover');
  });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-dragover'));
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('is-dragover');
    const file = e.dataTransfer?.files?.[0];
    if (file) void handleSelectedFile(file);
  });

  urlVerifyBtn.addEventListener('click', async () => {
    const url = urlInput.value.trim();
    setValidationUi(false, 'Loading external image to verify 1200×400 px…');
    const result = await validateBannerImageUrl(url);
    if (!result.valid) {
      pendingExternalUrl = undefined;
      setValidationUi(false, result.error || 'Invalid external image.');
      return;
    }
    pendingExternalUrl = url;
    pendingDataUrl = undefined;
    pendingWidth = result.width!;
    pendingHeight = result.height!;
    pendingSizeBytes = undefined;
    setValidationUi(true, `Verified external image (${result.width}×${result.height} px)`, url);
  });

  // Character counters
  const bindCounter = (inputId: string, countId: string, max: number) => {
    const input = modal.querySelector<HTMLInputElement | HTMLTextAreaElement>(inputId)!;
    const counter = modal.querySelector<HTMLElement>(countId)!;
    const sync = () => {
      counter.textContent = `${input.value.length}/${max}`;
    };
    input.addEventListener('input', sync);
    sync();
  };
  bindCounter('#ban-title', '#ban-title-count', 120);
  bindCounter('#ban-subtitle', '#ban-sub-count', 200);
  bindCounter('#ban-button-text', '#ban-cta-count', 40);

  // Active toggle label sync
  const activeCheckbox = modal.querySelector<HTMLInputElement>('#ban-is-active')!;
  const activeLabel = modal.querySelector<HTMLElement>('#ban-active-label')!;
  activeCheckbox.addEventListener('change', () => {
    activeLabel.textContent = activeCheckbox.checked ? 'Active' : 'Deactive';
  });

  // Deep Link Builder sync
  const linkTypeSelect = modal.querySelector<HTMLSelectElement>('#ban-link-type')!;
  const targetWrap = modal.querySelector<HTMLElement>('#ban-target-wrap')!;
  const targetInput = modal.querySelector<HTMLInputElement>('#ban-link-target')!;
  const targetDatalist = modal.querySelector<HTMLDataListElement>('#ban-target-suggestions')!;
  const quickPicksWrap = modal.querySelector<HTMLElement>('#ban-quick-picks-wrap')!;
  const quickPicksEl = modal.querySelector<HTMLElement>('#ban-quick-picks')!;

  const customWrap = modal.querySelector<HTMLElement>('#ban-custom-url-wrap')!;
  const customInput = modal.querySelector<HTMLInputElement>('#ban-custom-link')!;
  const deepLinkPreview = modal.querySelector<HTMLElement>('#ban-deeplink-preview')!;

  const syncDeepLinkUi = () => {
    const linkType = linkTypeSelect.value as BannerLinkType;
    const meta = LINK_TYPE_OPTIONS.find((o) => o.value === linkType);
    const isNone = linkType === 'NONE';
    const isCustom = linkType === 'CUSTOM';
    const suggestions = getTargetSuggestions(linkType);

    targetWrap.hidden = isNone || isCustom;
    customWrap.hidden = !isCustom;
    targetInput.placeholder = meta?.placeholder || '';
    targetDatalist.innerHTML = suggestions
      .map((item) => `<option value="${escapeHtml(item.value)}" label="${escapeHtml(item.label)}"></option>`)
      .join('');

    if (!isNone && !isCustom && suggestions.length > 0) {
      quickPicksWrap.hidden = false;
      quickPicksEl.innerHTML = suggestions
        .slice(0, 8)
        .map(
          (item) =>
            `<button type="button" class="ban-copy-btn ban-quick-pick" data-pick-val="${escapeHtml(item.value)}" title="${escapeHtml(item.label)}">${escapeHtml(item.label.length > 36 ? `${item.label.slice(0, 35)}…` : item.label)}</button>`
        )
        .join('');
    } else {
      quickPicksWrap.hidden = true;
      quickPicksEl.innerHTML = '';
    }

    const generated = buildBannerDeepLink(linkType, targetInput.value, customInput.value);
    deepLinkPreview.textContent = generated || 'None';
  };

  quickPicksEl.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.ban-quick-pick');
    if (!btn) return;
    targetInput.value = btn.dataset.pickVal || '';
    syncDeepLinkUi();
  });

  linkTypeSelect.addEventListener('change', syncDeepLinkUi);
  targetInput.addEventListener('input', syncDeepLinkUi);
  customInput.addEventListener('input', syncDeepLinkUi);
  syncDeepLinkUi();

  modal.querySelector('#ban-modal-copy-link')?.addEventListener('click', async () => {
    const text = deepLinkPreview.textContent || '';
    if (!text || text === 'None') return;
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copied deep link: ${text}`);
    } catch {
      showToast(text);
    }
  });

  // Form submit
  const form = modal.querySelector<HTMLFormElement>('#ban-form')!;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!imageValid) {
      showToast('Please provide a valid 1200×400 px banner image (max 5 MB).', { ico: 'alert' });
      return;
    }

    const title = (modal.querySelector('#ban-title') as HTMLInputElement).value.trim();
    const subtitle = (modal.querySelector('#ban-subtitle') as HTMLTextAreaElement).value.trim();
    const buttonText = (modal.querySelector('#ban-button-text') as HTMLInputElement).value.trim();
    const placement = ((modal.querySelector('#ban-placement') as HTMLSelectElement)?.value as BannerPlacement) || initialPlacement;
    const badgeText = (modal.querySelector('#ban-badge') as HTMLInputElement).value.trim();
    const sortOrder = Number((modal.querySelector('#ban-sort-order') as HTMLInputElement).value) || 0;
    const isActive = activeCheckbox.checked;
    const linkType = linkTypeSelect.value as BannerLinkType;
    const linkTargetId = linkType === 'NONE' || linkType === 'CUSTOM' ? null : targetInput.value.trim();
    const deepLink = linkType === 'CUSTOM' ? customInput.value.trim() : buildBannerDeepLink(linkType, linkTargetId);

    if (linkType !== 'NONE' && linkType !== 'CUSTOM' && !linkTargetId) {
      showToast(`Please enter a Target ID or code for ${linkType} deep link.`, { ico: 'alert' });
      targetInput.focus();
      return;
    }

    if (linkType === 'CUSTOM' && !deepLink) {
      showToast('Please enter a custom deep link URL.', { ico: 'alert' });
      customInput.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = isEdit ? 'Saving…' : 'Publishing…';

    try {
      const payload: any = {
        title,
        subtitle: subtitle || null,
        badgeText: badgeText || null,
        placement,
        buttonText: buttonText || null,
        linkType,
        linkTargetId,
        deepLink,
        sortOrder,
        isActive,
      };

      if (pendingDataUrl) {
        payload.imageDataUrl = pendingDataUrl;
      } else if (pendingExternalUrl) {
        payload.imageUrl = pendingExternalUrl;
        payload.imageWidth = pendingWidth;
        payload.imageHeight = pendingHeight;
        if (pendingSizeBytes !== undefined) payload.imageSizeBytes = pendingSizeBytes;
      }

      if (isEdit && existing) {
        const updated = await updateBanner(existing.id, payload);
        state.banners = sortBanners(state.banners.map((item) => (item.id === existing.id ? updated : item)));
        showToast(`Banner "${updated.title}" updated.`);
      } else {
        const created = await createBanner(payload);
        if (state.placementFilter !== 'ALL' && state.placementFilter !== placement) {
          state.placementFilter = 'ALL';
        }
        state.banners = sortBanners([created, ...state.banners]);
        showToast(`Banner "${created.title}" created.`);
      }

      closeModal();
      renderShell();
    } catch (err: any) {
      submitBtn.disabled = false;
      submitBtn.textContent = isEdit ? 'Save Changes' : 'Save Banner';
      showToast(err?.message || 'Failed to save banner.', { ico: 'alert' });
    }
  });
}

export function renderBannerManager(container: HTMLElement): void {
  activeRoot = container;
  void loadBanners();
}

export const page = {
  title: 'Banners',
  mount(container: HTMLElement) {
    pageContainer = container;
  },
  enter() {
    if (!pageContainer) return;
    renderBannerManager(pageContainer);
  },
  leave() {},
};
