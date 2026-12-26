/*! Vels Agro — Enterprise Category & Brand Management Feature Module
 * 100% Cloned from Products Catalog UI, DOM Architecture and GSAP Animations
 * Capabilities:
 * - Subtab 1: Main Machinery Categories (Grid / List views, Storefront Priority Flip Re-order, Quick Adjuster)
 * - Subtab 2: Sub-categories & Implements (Parent Filters, Equipment Specs, View Products Drawer)
 * - Subtab 3: Live Brand & Machinery Model Compatibility (Interactive Matrix & Card Grid Views)
 */

import '../products/products.css';
import './categories.css';
import {
  escapeHtml,
  store,
  showToast,
  confirmDialog,
  closeDrawer,
  openDrawer,
  queryOne,
  animatePageTransition,
  domQuery,
  formatInt,
  animateCards,
  animateWobble,
  animatePop,
  bindModalDismiss,
  gsap,
  renderPill,
  renderTag,
  domQueryAll,
  initLiftAnimations,
  renderIcon,
  renderIconButton,
  renderPageHeader,
  renderSegmentedControl,
  initSegmentedControl,
  highlightSearchMatch,
  createCustomElement,
  openNewTransferModal,
  formatMoney,
  formatMoneyK,
  Flip,
  renderProductThumb,
} from '../../main.ts';
import {
  MainCategory,
  SubCategory,
  MachineryModel,
  CompatibilityRule,
} from './category-data';
import { request } from '../../core/api/apiClient';
import { listAdminProducts, ApiProductItem } from '../../core/api/productService';

function setCatalogFilterParam(key: 'parent' | 'brand', value: string): void {
  const url = new URL(location.href);
  if (value === 'all') url.searchParams.delete(key);
  else url.searchParams.set(key, value);
  history.replaceState(history.state, '', url);
}

function spaNavigate(url: string): void {
  const nav = (window as any).navigateTo;
  if (typeof nav === 'function') {
    nav(url);
  } else {
    window.history.pushState(null, '', url);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
}

function rescueToastBeforeModalRender(): void {
  const toastEl = document.querySelector<HTMLElement>('.toast');
  if (toastEl && toastEl.parentElement !== document.body) {
    document.body.appendChild(toastEl);
  }
}

function safeCloseCatModal(modalEl: HTMLDialogElement): void {
  rescueToastBeforeModalRender();
  gsap.to(modalEl, {
    opacity: 0,
    y: 10,
    scale: 0.97,
    duration: 0.18,
    ease: 'power2.in',
    onComplete: () => {
      if (modalEl.open) modalEl.close();
      modalEl.innerHTML = '';
      gsap.set(modalEl, { clearProps: 'all' });
    },
  });
}

function wireCatModalDismiss(modalEl: HTMLDialogElement): () => void {
  const closeModal = () => safeCloseCatModal(modalEl);
  modalEl.querySelectorAll('.btn-close-modal').forEach((btn) => {
    btn.addEventListener('click', closeModal);
  });
  modalEl.onclick = (e) => {
    if (e.target === modalEl) closeModal();
  };
  return closeModal;
}

function formatDistinctChipLabel(name: string, allNames: string[]): string {
  const trimmed = name.trim();
  const firstWord = trimmed.split(/\s+/)[0] || trimmed;
  const duplicates = allNames.filter((n) => (n.trim().split(/\s+/)[0] || '') === firstWord).length;
  if (duplicates <= 1) return firstWord;
  return trimmed.length > 18 ? `${trimmed.slice(0, 17)}…` : trimmed;
}

function renderImageOrIconHtml(
  src: string | null | undefined,
  alt: string,
  iconName = 'grid',
  accentColor = '#64748b',
  imgStyle = ''
): string {
  const safeIcon = renderIcon(iconName || 'grid');
  const fallbackSpan = `<span class="cat-thumb-fallback" style="display:${src ? 'none' : 'flex'};width:100%;height:100%;align-items:center;justify-content:center;background:#f8fafc;color:${escapeHtml(accentColor || '#64748b')};">${safeIcon}</span>`;
  if (!src) return fallbackSpan;
  return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async"${imgStyle ? ` style="${imgStyle}"` : ''} onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';" />${fallbackSpan}`;
}

import {
  listAdminBrands,
  createAdminBrand,
  updateAdminBrand,
  deleteAdminBrand,
  listAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
  createAdminSubcategory,
  updateAdminSubcategory,
  deleteAdminSubcategory,
  validateCategoryImageFile,
  resolveCategoryImageUrl,
  ApiBrandItem,
  ApiCategoryItem,
  ApiSubcategoryItem,
  BrandTier,
  CreateBrandInput,
  UpdateBrandInput,
} from '../../core/api/categoryService';

// Live API State (synced from /api/v1/admin/brands, categories & subcategories)
let liveBrands: ApiBrandItem[] = [];
let liveCategories: MainCategory[] = [];
let liveSubCategories: SubCategory[] = [];
let activeCategoriesSyncPromise: Promise<void> | null = null;
let catBrandFilter = 'all';

function mapApiSubcategory(item: ApiSubcategoryItem, fallbackParentName = ''): SubCategory {
  return {
    id: String(item.id),
    parentId: String(item.categoryId),
    parentName: item.parentName || fallbackParentName || 'Category',
    name: item.name,
    slug: item.slug,
    code: item.code || `SUB-${item.id}`,
    description: item.description || '',
    implementType: item.implementType || 'Standard',
    productCount: item.productCount || 0,
    order: item.sortOrder ?? 0,
    active: item.isActive,
    minHPRange: item.minHPRange || '',
    bannerUrl: resolveCategoryImageUrl(item.imageUrl) || undefined,
  };
}

function mapApiCategory(item: ApiCategoryItem): MainCategory {
  return {
    id: String(item.id),
    brandId: item.brandId ? String(item.brandId) : null,
    brandName: item.brandName || null,
    name: item.name,
    slug: item.slug,
    code: item.code || `CAT-${item.id}`,
    description: item.description || '',
    icon: item.icon || 'grid',
    accentColor: item.accentColor || '#009140',
    order: item.sortOrder ?? 0,
    subCategoryCount: item.subCategoryCount ?? item.subcategories?.length ?? 0,
    productCount: item.productCount || 0,
    featured: item.isFeatured,
    active: item.isActive,
    bannerUrl: resolveCategoryImageUrl(item.imageUrl) || undefined,
  };
}

async function syncCategoriesFromApi(animate = false): Promise<void> {
  if (activeCategoriesSyncPromise) {
    return activeCategoriesSyncPromise;
  }
  activeCategoriesSyncPromise = (async () => {
    try {
      const [apiBrands, apiCats, matrix] = await Promise.all([
        listAdminBrands(), listAdminCategories(),
        request<Matrix>('/admin/compatibility').then(res => res.data).catch((err) => {
          showToast(err.message || 'Could not load compatibility data', { ico: 'alert' });
          return null;
        }),
      ]);
      liveMatrix = matrix;
      liveBrands = apiBrands;
      liveCategories = apiCats.map(mapApiCategory);
      const flatSubs: SubCategory[] = [];
      for (const c of apiCats) {
        for (const s of c.subcategories || []) {
          flatSubs.push(mapApiSubcategory(s, c.name));
        }
      }
      liveSubCategories = flatSubs;

      const listView = subEl('list');
      if (listView) {
        listView.innerHTML = renderMainCategoriesSubtabHTML();
        updateMainCategoriesGrid(animate && currentSubtab === 'list');
        bindMainCategoriesEvents();
      }
      const subView = subEl('sub');
      if (subView) {
        subView.innerHTML = renderSubCategoriesSubtabHTML();
        updateSubCategoriesTable(animate && currentSubtab === 'sub');
        bindSubCategoriesEvents();
      }
      const brandsView = subEl('brands');
      if (brandsView) {
        brandsView.innerHTML = renderBrandCompatibilitySubtabHTML();
        updateCompatibilityMatrix(animate && currentSubtab === 'brands');
        bindBrandMatrixEvents();
      }
    } catch (err: any) {
      showToast(err?.message || 'Failed to load brands & categories from server', { ico: 'alert' });
    } finally {
      activeCategoriesSyncPromise = null;
    }
  })();
  return activeCategoriesSyncPromise;
}

// State accessors used across existing render helpers
function getStoredCategories(): MainCategory[] {
  return [...liveCategories];
}

function getStoredSubCategories(): SubCategory[] {
  return [...liveSubCategories];
}

type Matrix = { models: MachineryModel[]; rules: CompatibilityRule[] };
let liveMatrix: Matrix | null | undefined;
const getCompatibilityRules = () => liveMatrix?.rules ?? [];
const getCompatibilityModels = () => liveMatrix?.models ?? [];

async function changeMatrix(path: string, method: 'POST' | 'PUT' | 'DELETE', data?: object) {
  await request('/admin/compatibility/' + path, { method, body: data && JSON.stringify(data) });
  // Always read back the committed state, including cascaded rule deletions.
  try {
    liveMatrix = (await request<Matrix>('/admin/compatibility')).data;
    if (!liveMatrix.models.some(m => m.brandId === brandFilter)) brandFilter = 'all';
  } catch {
    liveMatrix = null;
    showToast('Saved. Reload to see updated compatibility data.', { ico: 'alert' });
  }
  if (path.startsWith('rules/') || method === 'DELETE') refreshBrandView();
}

const SUBTABS = ['list', 'sub', 'brands'];
let containerEl: HTMLElement | null = null;
let currentSubtab = 'list';

// Subtab 1: Categories State
let catViewMode: 'grid' | 'list' = 'grid';
let catFilter = 'all'; // 'all' | 'featured' | category id
let catFeaturedOnly = false;
let searchCategoryQuery = '';
let catSort: 'order' | 'name' | 'skus' | 'subs' = 'order';
let catCurrentPage = 1;
let catPageSize = 8;

// Subtab 2: Sub-categories State
let subViewMode: 'grid' | 'list' = 'grid';
let subParentFilter = 'all'; // 'all' | parentId
let searchSubQuery = '';
let subSort: 'parent' | 'name' | 'products' = 'parent';
let subActiveOnly = false;
let subCurrentPage = 1;
let subPageSize = 8;

// Subtab 3: Brands State
let brandViewMode: 'grid' | 'list' | 'matrix' = 'grid';
let brandFilter = 'all'; // 'all' | brandId
let searchBrandQuery = '';
let brandFlaggedOnly = false;
let brandSort: 'hp' | 'name' | 'brand' | 'price' = 'hp';
let brandCurrentPage = 1;
let brandPageSize = 8;
let liveBrandCurrentPage = 1;
const LIVE_BRAND_PAGE_SIZE = 4;

const subEl = (key: string) => domQuery(`[data-sub="${key}"]`, containerEl);

// -------------------------------------------------------------
// 1. SUBTAB: MAIN CATEGORIES (Products Catalog Layout Clone)
function downloadCatalogCsv(name: string, rows: unknown[][]): void {
  const csv = rows.map((row) => row.map((value) => {
    const text = String(value ?? '');
    const safe = typeof value === 'string' && /^\s*[=+@-]/.test(text) ? "'" + text : text;
    return '"' + safe.replace(/"/g, '""') + '"';
  }).join(',')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  link.download = `vels_${name}_${Date.now()}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function renderMainCategoriesSubtabHTML(): string {
  const cats = getStoredCategories().sort((a, b) => a.order - b.order);
  const subs = getStoredSubCategories();
  const totalProducts = cats.reduce((sum, c) => sum + (c.productCount || 0), 0);
  const sortLabels: Record<string, string> = {
    order: 'Storefront Priority',
    name: 'Name (A-Z)',
    skus: 'Most SKUs',
    subs: 'Sub-categories',
  };

  return `
    ${renderPageHeader({
      eyebrow: 'Catalog taxonomy across prime movers, harvesters, tillers, sprayers & spares',
      title: 'Machinery Categories',
      actions: `
        <button type="button" class="btn btn--ghost pc-export" id="btn-export-cats">
          ${renderIcon('download')}<span>Export CSV</span>
        </button>
        <button type="button" class="btn btn--primary magnetic" id="btn-add-main-cat">
          ${renderIcon('plus')}<span>Add Category</span>
        </button>
      `,
      stats: [
        {
          key: 'cats',
          icon: 'grid',
          label: 'Main categories',
          value: cats.length,
          suffix: 'categories',
          ico: 'pine',
        },
        {
          key: 'subs',
          icon: 'layers',
          label: 'Active sub-categories',
          value: subs.filter((s) => s.active).length,
          suffix: 'types',
          ico: 'ocean',
        },
        {
          key: 'prods',
          icon: 'box',
          label: 'Machinery & spares mapped',
          value: totalProducts,
          suffix: 'SKUs',
          ico: 'teal',
        },
        {
          key: 'status',
          icon: 'check',
          label: 'Active categories',
          value: cats.filter((c) => c.active).length,
          suffix: 'active',
          ico: 'sage',
        },
      ],
    })}

    <!-- Products Catalog Clone Toolbar (.pc-bar) -->
    <div class="pc-bar">
      <!-- Category Filter Chips -->
      <div class="chips pc-cats" role="group" aria-label="Category Filters" id="cat-chips">
        <button type="button" class="chip" data-cat="all" aria-pressed="${catFilter === 'all'}">
          All <b data-count-cat="all">${cats.length}</b>
        </button>
        ${cats
          .map((c) => {
            const chipLabel = formatDistinctChipLabel(c.name, cats.map((x) => x.name));
            return `
          <button type="button" class="chip" data-cat="${c.id}" aria-pressed="${catFilter === c.id}" title="${escapeHtml(c.name)}">
            <i class="dot" style="--c:${c.accentColor || '#009140'}"></i>
            ${escapeHtml(chipLabel)} <b>${c.subCategoryCount || 0}</b>
          </button>
        `;
          })
          .join('')}
      </div>

      <!-- Action & View Tools -->
      <div class="pc-tools">
        ${
          liveBrands.length
            ? `<select id="cat-brand-filter-select" class="btn btn--ghost btn--sm" aria-label="Filter categories by brand">
                 <option value="all" ${catBrandFilter === 'all' ? 'selected' : ''}>All Brands</option>
                 ${liveBrands
                   .map(
                     (b) =>
                       `<option value="${b.id}" ${String(b.id) === String(catBrandFilter) ? 'selected' : ''}>Brand: ${escapeHtml(b.name)}</option>`
                   )
                   .join('')}
               </select>`
            : ''
        }
        <button type="button" class="chip pc-low" id="cat-btn-featured" aria-pressed="${catFeaturedOnly}">
          ${renderIcon('star')}Featured only <b id="cat-featured-count">${cats.filter((c) => c.featured).length}</b>
        </button>
        <label class="search pc-search">
          ${renderIcon('search')}
          <input
            type="search"
            placeholder="Name, code or slug…"
            aria-label="Search categories"
            id="cat-search-input"
            value="${escapeHtml(searchCategoryQuery)}"
          />
        </label>
        <button type="button" class="btn btn--ghost btn--sm pc-sort" id="btn-cat-sort" aria-haspopup="menu" aria-expanded="false">
          ${renderIcon('filter')}
          <span>Sort: ${sortLabels[catSort]}</span>
          ${renderIcon('down')}
        </button>
        ${renderSegmentedControl(
          'View',
          [
            ['grid', 'Grid'],
            ['list', 'List'],
          ],
          catViewMode,
          'cat-view-seg'
        )}
      </div>
    </div>

    <!-- Products Catalog Cards / List Wrapper (.pc-wrap) -->
    <div class="pc-wrap" id="cat-pc-wrap" data-k="wrap" data-view="${catViewMode}">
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
  `;
}

function renderCategoryPcardHTML(cat: MainCategory, isFirst: boolean, isLast: boolean, query: string): string {
  const bannerSrc = cat.bannerUrl || null;
  const highlightedName = query ? highlightSearchMatch(cat.name, query) : escapeHtml(cat.name);
  const highlightedCode = query ? highlightSearchMatch(cat.code, query) : escapeHtml(cat.code);

  return `
    <article class="pcard" data-key="${cat.id}" data-id="${cat.id}">
      <!-- Photo with spill badge -->
      <div class="pcard__photo">
        <span class="thumb thumb--xl">
          ${renderImageOrIconHtml(bannerSrc, cat.name, cat.icon || 'grid', cat.accentColor || '#009140')}
        </span>
        <span class="pcard__flag">
          <span class="spill" style="--c:${cat.accentColor || '#009140'}">${escapeHtml(cat.code)}</span>
        </span>
      </div>

      <!-- Category Name & Tags -->
      <div class="pcard__name">
        <a href="/categories/sub?parent=${cat.id}" class="cat-open-subs-link" data-id="${cat.id}">
          <b>${highlightedName}</b>
        </a>
        <small>${cat.brandName ? `<b>${escapeHtml(cat.brandName)}</b> · ` : ''}/${escapeHtml(cat.slug)} · <span class="mono">${highlightedCode}</span></small>
        <span class="tag pcard__cat" style="--c:${cat.accentColor || '#009140'}">#${cat.order} Storefront</span>
        <span class="pcard__nflag"></span>
      </div>

      <!-- Catalog Composition Meters (.pcard__locs) -->
      <div class="pcard__locs" role="list" aria-label="Catalog Composition">
        <div class="pcard__loc" role="listitem">
          <span>Types</span>
          <span class="meter">
            <i style="width:${cat.subCategoryCount > 0 ? Math.max(12, Math.min(100, (cat.subCategoryCount / 6) * 100)) : 0}%; background:${cat.accentColor || '#009140'}"></i>
          </span>
          <b class="num">${cat.subCategoryCount || 0}</b>
        </div>
        <div class="pcard__loc" role="listitem">
          <span>SKUs</span>
          <span class="meter">
            <i style="width:${cat.productCount > 0 ? Math.max(12, Math.min(100, (cat.productCount / 70) * 100)) : 0}%; background:${cat.accentColor || '#009140'}"></i>
          </span>
          <b class="num">${cat.productCount || 0}</b>
        </div>
        <div class="pcard__loc" role="listitem">
          <span>Active</span>
          <span class="meter"><i style="width:${cat.active ? '100%' : '0%'}; background:var(--pine)"></i></span>
          <b class="num">${cat.active ? 'Yes' : 'No'}</b>
        </div>
      </div>

      <!-- Availability metrics -->
      <div class="pcard__avail">
        <span><b class="num">${cat.subCategoryCount || 0}</b> Sub-categories</span>
        <span><b class="num">${cat.productCount || 0}</b> Machinery SKUs</span>
      </div>

      <!-- Priority Cover Bar -->
      <div class="pcard__cover" title="Storefront display rank">
        <span>Priority</span>
        <span class="meter">
          <i style="width:${Math.max(10, (6 - cat.order) * 20)}%; background:var(--pine, #009140)"></i>
        </span>
        <b class="num">Rank #${cat.order}</b>
      </div>

      <!-- Action Controls (.pcard__acts) -->
      <div class="pcard__acts">
        <span class="pcard__adj" role="group" aria-label="Quick storefront priority fix">
          <button type="button" class="ibtn ibtn--sm btn-reorder-up" data-id="${cat.id}" ${isFirst ? 'disabled style="opacity:0.3; cursor:not-allowed"' : ''} title="Move Up">▲</button>
          <span class="pcard__dc">
            <b class="num">#${cat.order}</b>
            <small>Priority</small>
          </span>
          <button type="button" class="ibtn ibtn--sm btn-reorder-down" data-id="${cat.id}" ${isLast ? 'disabled style="opacity:0.3; cursor:not-allowed"' : ''} title="Move Down">▼</button>
        </span>
        ${renderIconButton('layers', `View sub-categories of ${cat.name}`, `data-act="view-subs" data-id="${cat.id}"`, 'ibtn--sm')}
        ${renderIconButton('edit', `Edit ${cat.name}`, `data-act="edit" data-id="${cat.id}"`, 'ibtn--sm')}
        ${renderIconButton('trash', `Delete ${cat.name}`, `data-act="delete" data-id="${cat.id}"`, 'ibtn--sm')}
      </div>
    </article>
  `;
}

function getPaginationTokens(current: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const tokens: Array<number | 'ellipsis'> = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(totalPages - 1, current + 1);
  if (left > 2) tokens.push('ellipsis');
  for (let p = left; p <= right; p += 1) tokens.push(p);
  if (right < totalPages - 1) tokens.push('ellipsis');
  tokens.push(totalPages);
  return tokens;
}

function clampPage(currentPage: number, totalFiltered: number, pageSize: number): { page: number; totalPages: number } {
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  return {
    page: Math.max(1, Math.min(totalPages, currentPage)),
    totalPages,
  };
}

function renderPaginationWidget(opts: {
  view: HTMLElement | null;
  footSelector: string;
  controlsSelector: string;
  sizeSelectId: string;
  ariaLabel: string;
  summaryHtml: string;
  currentPage: number;
  pageSize: number;
  totalFiltered: number;
  showSizeSelect?: boolean;
  pageSizes?: number[];
}): void {
  const foot = queryOne(opts.footSelector, opts.view);
  const controls = queryOne(opts.controlsSelector, opts.view);
  const { page, totalPages } = clampPage(opts.currentPage, opts.totalFiltered, opts.pageSize);

  if (foot) {
    foot.innerHTML = opts.summaryHtml;
  }

  if (!controls) return;
  if (opts.totalFiltered === 0) {
    controls.innerHTML = '';
    return;
  }

  const tokens = getPaginationTokens(page, totalPages);
  const sizes = opts.pageSizes ?? [4, 8, 12, 24];
  const sizeHtml =
    opts.showSizeSelect === false
      ? ''
      : `
    <label class="cat-pgn-size" title="Items per page">
      <span>Per page</span>
      <select id="${opts.sizeSelectId}" aria-label="Items per page">
        ${sizes
          .map((sz) => `<option value="${sz}" ${opts.pageSize === sz ? 'selected' : ''}>${sz}</option>`)
          .join('')}
      </select>
    </label>`;

  controls.innerHTML = `
    ${sizeHtml}
    <nav class="cat-pgn-track" role="navigation" aria-label="${escapeHtml(opts.ariaLabel)}">
      <button type="button" class="cat-pgn-btn cat-pgn-nav" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''} aria-label="Previous page">
        ${renderIcon('chevL')}<span>Prev</span>
      </button>
      <div class="cat-pgn-pages">
        ${tokens
          .map((tok) =>
            tok === 'ellipsis'
              ? `<span class="cat-pgn-ellipsis" aria-hidden="true">&hellip;</span>`
              : `<button type="button" class="cat-pgn-btn cat-pgn-num ${tok === page ? 'is-active' : ''}" data-page="${tok}" aria-label="Page ${tok}" ${tok === page ? 'aria-current="page"' : ''}>${tok}</button>`
          )
          .join('')}
      </div>
      <button type="button" class="cat-pgn-btn cat-pgn-nav" data-page="${page + 1}" ${page >= totalPages ? 'disabled' : ''} aria-label="Next page">
        <span>Next</span>${renderIcon('chevR')}
      </button>
    </nav>
  `;
}

function animatePagedTransition(opts: {
  view: HTMLElement | null;
  containerSelector: string;
  itemSelector: string;
  wrapSelector?: string;
  nextPage: number;
  currentPage: number;
  totalFiltered: number;
  pageSize: number;
  setPage: (p: number) => void;
  rerender: () => void;
}): void {
  const container = queryOne(opts.containerSelector, opts.view);
  const wrap = opts.wrapSelector ? queryOne(opts.wrapSelector, opts.view) : container;
  if (!container) return;

  const { page: clamped } = clampPage(opts.nextPage, Math.max(1, opts.totalFiltered), opts.pageSize);
  if (clamped === opts.currentPage) return;

  const dir = clamped > opts.currentPage ? 1 : -1;
  const oldItems = domQueryAll(opts.itemSelector, container);
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const swapAndAnimateIn = () => {
    opts.setPage(clamped);
    opts.rerender();

    if (!reducedMotion) {
      const nextItems = domQueryAll(opts.itemSelector, container);
      gsap.killTweensOf(nextItems);
      gsap.fromTo(
        nextItems,
        { opacity: 0, x: 22 * dir, y: 8, scale: 0.985 },
        {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.34,
          stagger: 0.04,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
      const activePill = queryOne('.cat-pgn-num.is-active', opts.view);
      if (activePill) animatePop(activePill);
    }

    const rect = wrap?.getBoundingClientRect();
    if (rect && rect.top < 72) {
      wrap?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  if (oldItems.length && !reducedMotion) {
    gsap.killTweensOf(oldItems);
    gsap.to(oldItems, {
      opacity: 0,
      x: -14 * dir,
      duration: 0.14,
      ease: 'power2.in',
      onComplete: swapAndAnimateIn,
    });
  } else {
    swapAndAnimateIn();
  }
}

function bindPaginationControls(opts: {
  view: HTMLElement | null;
  controlsSelector: string;
  sizeSelectId?: string;
  getPageSize?: () => number;
  setPageSize?: (sz: number) => void;
  onPageChange: (nextPage: number) => void;
  onSizeChange?: () => void;
}): void {
  const controls = queryOne(opts.controlsSelector, opts.view);
  if (!controls) return;
  controls.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-page]');
    if (!btn || btn.disabled) return;
    const targetPage = Number(btn.dataset.page);
    if (Number.isFinite(targetPage)) {
      opts.onPageChange(targetPage);
    }
  });
  if (opts.sizeSelectId && opts.getPageSize && opts.setPageSize && opts.onSizeChange) {
    controls.addEventListener('change', (e) => {
      const sel = (e.target as HTMLElement).closest<HTMLSelectElement>(`#${opts.sizeSelectId}`);
      if (!sel) return;
      const nextSize = Number(sel.value);
      if (Number.isFinite(nextSize) && nextSize > 0 && nextSize !== opts.getPageSize!()) {
        opts.setPageSize!(nextSize);
        opts.onSizeChange!();
      }
    });
  }
}

function getFilteredCategories(): MainCategory[] {
  const cats = getStoredCategories();
  const filtered = cats.filter((c) => {
    if (catBrandFilter !== 'all' && String(c.brandId || '') !== String(catBrandFilter)) return false;
    if (catFilter !== 'all' && c.id !== catFilter) return false;
    if (catFeaturedOnly && !c.featured) return false;
    if (searchCategoryQuery) {
      const q = searchCategoryQuery.toLowerCase();
      if (!c.name.toLowerCase().includes(q) && !c.code.toLowerCase().includes(q) && !c.slug.toLowerCase().includes(q)) {
        return false;
      }
    }
    return true;
  });
  if (catSort === 'order') {
    filtered.sort((a, b) => a.order - b.order);
  } else if (catSort === 'name') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else if (catSort === 'skus') {
    filtered.sort((a, b) => (b.productCount || 0) - (a.productCount || 0));
  } else if (catSort === 'subs') {
    filtered.sort((a, b) => (b.subCategoryCount || 0) - (a.subCategoryCount || 0));
  }
  return filtered;
}

function renderCategoriesPagination(totalFiltered: number, totalCatalog: number, totalSKUs: number): void {
  const { page } = clampPage(catCurrentPage, totalFiltered, catPageSize);
  catCurrentPage = page;
  const startIdx = totalFiltered === 0 ? 0 : (page - 1) * catPageSize + 1;
  const endIdx = Math.min(totalFiltered, page * catPageSize);
  const summaryHtml =
    totalFiltered === 0
      ? `Showing 0 of ${totalCatalog} machinery categories`
      : `Showing <b>${startIdx}&ndash;${endIdx}</b> of <b>${totalFiltered}</b>${totalFiltered !== totalCatalog ? ` (from ${totalCatalog} total)` : ''} machinery categories &middot; <b>${totalSKUs}</b> SKUs mapped`;

  renderPaginationWidget({
    view: subEl('list'),
    footSelector: '#cat-foot',
    controlsSelector: '#cat-pgn-controls',
    sizeSelectId: 'cat-pgn-size-select',
    ariaLabel: 'Category pages',
    summaryHtml,
    currentPage: page,
    pageSize: catPageSize,
    totalFiltered,
  });
}

function transitionCategoriesPage(nextPage: number): void {
  animatePagedTransition({
    view: subEl('list'),
    containerSelector: '#cat-grid-container',
    itemSelector: '.pcard',
    wrapSelector: '#cat-pc-wrap',
    nextPage,
    currentPage: catCurrentPage,
    totalFiltered: getFilteredCategories().length,
    pageSize: catPageSize,
    setPage: (p) => { catCurrentPage = p; },
    rerender: () => updateMainCategoriesGrid(false),
  });
}

function updateMainCategoriesGrid(animate = false): void {
  const wrap = queryOne('#cat-pc-wrap', subEl('list'));
  const grid = queryOne('#cat-grid-container', subEl('list'));
  if (!wrap || !grid) return;

  const cats = getStoredCategories();

  const filtered = getFilteredCategories();

  const brandSelect = queryOne<HTMLSelectElement>('#cat-brand-filter-select', subEl('list'));
  if (brandSelect) {
    brandSelect.value = catBrandFilter;
  }


  const totalPages = Math.max(1, Math.ceil(filtered.length / catPageSize));
  if (catCurrentPage > totalPages) catCurrentPage = totalPages;
  if (catCurrentPage < 1) catCurrentPage = 1;

  const pageStart = (catCurrentPage - 1) * catPageSize;
  const pageItems = filtered.slice(pageStart, pageStart + catPageSize);

  // Render cards
  if (filtered.length === 0) {
    const activeBrandObj =
      catBrandFilter !== 'all' && !cats.some((c) => c.brandId === catBrandFilter) ? liveBrands.find((b) => String(b.id) === String(catBrandFilter)) : null;
    grid.innerHTML = `
      <div class="card pc-empty" style="grid-column: 1/-1; padding: 40px 20px; text-align: center;">
        <div style="font-size: 32px; margin-bottom: 8px;">🚜</div>
        <p class="empty__title" style="font-weight:700; font-size:16px;">${
          activeBrandObj ? `No categories under "${escapeHtml(activeBrandObj.name)}" yet` : 'No categories match'
        }</p>
        <p class="empty__text" style="color:var(--muted); font-size:13px; margin-bottom:14px;">${
          activeBrandObj
            ? 'Create the first machinery category for this brand or switch back to view all brands.'
            : 'Try another filter or clear your search query.'
        }</p>
        <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
          ${
            activeBrandObj
              ? `<button type="button" class="btn btn--primary btn--sm" id="btn-empty-add-cat-for-brand">${renderIcon('plus')}<span>Add Category</span></button>`
              : ''
          }
          <button type="button" class="btn btn--ghost btn--sm" id="btn-clear-cat-filters">Clear filters</button>
        </div>
      </div>
    `;
    queryOne('#btn-empty-add-cat-for-brand', grid)?.addEventListener('click', () => {
      showAddEditCategoryDialog();
    });
    queryOne('#btn-clear-cat-filters', grid)?.addEventListener('click', () => {
      catFilter = 'all';
      catBrandFilter = 'all';
      setCatalogFilterParam('brand', 'all');
      catFeaturedOnly = false;
      searchCategoryQuery = '';
      catCurrentPage = 1;
      const input = queryOne('#cat-search-input', subEl('list')) as HTMLInputElement;
      if (input) input.value = '';
      updateMainCategoriesGrid(true);
    });
  } else {
    grid.innerHTML = pageItems
      .map((cat, idx) => {
        const globalIdx = pageStart + idx;
        const canReorder = catSort === 'order';
        return renderCategoryPcardHTML(cat, !canReorder || globalIdx === 0, !canReorder || globalIdx === filtered.length - 1, searchCategoryQuery);
      })
      .join('');
  }

  // Update foot & pagination pills
  const totalSKUs = filtered.reduce((s, c) => s + (c.productCount || 0), 0);
  renderCategoriesPagination(filtered.length, cats.length, totalSKUs);

  // Update chips counts and state
  queryOne('#cat-featured-count', subEl('list'))?.replaceChildren(
    document.createTextNode(String(cats.filter((c) => c.featured).length))
  );
  queryOne('#cat-btn-featured', subEl('list'))?.setAttribute('aria-pressed', String(catFeaturedOnly));
  domQueryAll('#cat-chips button', subEl('list')).forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.cat === catFilter));
  });

  initLiftAnimations(grid);

  if (animate) {
    const cards = domQueryAll('.pcard', grid);
    animateCards(cards, { y: 24, stagger: 0.05 });
  }
}

function bindMainCategoriesEvents(): void {
  const view = subEl('list');
  if (!view) return;

  // Segmented control (Grid vs List toggle)
  const segEl = queryOne('.cat-view-seg', view);
  if (segEl) {
    initSegmentedControl(segEl, (newMode) => {
      if (newMode === catViewMode) return;
      const wrap = queryOne('#cat-pc-wrap', view);
      if (!wrap) return;

      const cards = domQueryAll('.pcard', wrap);
      gsap.killTweensOf(cards);
      gsap.set(cards, { clearProps: 'all' });
      const state = Flip.getState(cards);

      catViewMode = newMode as 'grid' | 'list';
      wrap.dataset.view = catViewMode;

      Flip.from(state, {
        duration: 0.32,
        ease: 'power3.out',
        absolute: false,
        onComplete: () => {
          gsap.set(cards, { clearProps: 'all' });
        },
      });
    });
  }

  // Search input
  const searchInput = queryOne('#cat-search-input', view) as HTMLInputElement;
  searchInput?.addEventListener('input', (e) => {
    searchCategoryQuery = (e.target as HTMLInputElement).value;
    catCurrentPage = 1;
    updateMainCategoriesGrid(true);
  });

  // Featured only toggle chip
  const featBtn = queryOne('#cat-btn-featured', view);
  featBtn?.addEventListener('click', () => {
    catFeaturedOnly = !catFeaturedOnly;
    catCurrentPage = 1;
    featBtn.setAttribute('aria-pressed', String(catFeaturedOnly));
    updateMainCategoriesGrid(true);
  });

  // Brand filter dropdown
  const brandFilterSel = queryOne<HTMLSelectElement>('#cat-brand-filter-select', view);
  brandFilterSel?.addEventListener('change', () => {
    catBrandFilter = brandFilterSel.value || 'all';
    catFilter = 'all';
    setCatalogFilterParam('brand', catBrandFilter);
    catCurrentPage = 1;
    updateMainCategoriesGrid(true);
  });

  // Category filter chips click
  const chipsWrap = queryOne('#cat-chips', view);
  chipsWrap?.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest('[data-cat]') as HTMLElement;
    if (!btn) return;
    const cat = btn.dataset.cat || 'all';
    if (cat === 'all' && catBrandFilter !== 'all') {
      catBrandFilter = 'all';
      setCatalogFilterParam('brand', 'all');
      catFilter = 'all';
      catCurrentPage = 1;
      updateMainCategoriesGrid(true);
      return;
    }
    if (catFilter !== cat) {
      catFilter = cat;
      catCurrentPage = 1;
      updateMainCategoriesGrid(true);
    }
  });

  // Pagination click & page size delegation
  bindPaginationControls({
    view,
    controlsSelector: '#cat-pgn-controls',
    sizeSelectId: 'cat-pgn-size-select',
    getPageSize: () => catPageSize,
    setPageSize: (sz) => { catPageSize = sz; },
    onPageChange: transitionCategoriesPage,
    onSizeChange: () => {
      catCurrentPage = 1;
      updateMainCategoriesGrid(true);
    },
  });

  // Sort dropdown menu using createCustomElement
  const sortBtn = queryOne('#btn-cat-sort', view);
  sortBtn?.addEventListener('click', (e) => {
    const target = e.currentTarget as HTMLElement;
    openNewTransferModal(target);
    createCustomElement(
      target,
      [
        { key: 'order', label: 'Storefront Priority' },
        { key: 'name', label: 'Name (A-Z)' },
        { key: 'skus', label: 'Most SKUs' },
        { key: 'subs', label: 'Sub-categories' },
      ].map((opt) => ({
        label: opt.label,
        checked: opt.key === catSort,
        onSelect: () => {
          if (catSort !== opt.key) {
            catSort = opt.key as any;
            catCurrentPage = 1;
            const span = queryOne('span', target);
            if (span) span.textContent = `Sort: ${opt.label}`;
            updateMainCategoriesGrid(true);
          }
        },
      })),
      { align: 'end' }
    );
  });

  // Add Category modal
  queryOne('#btn-add-main-cat', view)?.addEventListener('click', () => {
    showAddEditCategoryDialog();
  });

  // Export CSV
  queryOne('#btn-export-cats', view)?.addEventListener('click', () => {
    const cats = getStoredCategories().sort((a, b) => a.order - b.order);
    downloadCatalogCsv('categories', [
      ['ID', 'Name', 'Code', 'Slug', 'Order', 'SubCategories', 'SKUs', 'Featured'],
      ...cats.map((c) => [c.id, c.name, c.code, c.slug, c.order, c.subCategoryCount, c.productCount, c.featured]),
    ]);
    showToast('Categories CSV exported!', { ico: 'check' });
  });

  // Card click actions (Edit, Delete, Up, Down, View Subs)
  const grid = queryOne('#cat-grid-container', view);
  grid?.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;

    // Move Up
    const upBtn = target.closest('.btn-reorder-up') as HTMLElement;
    if (upBtn) {
      e.stopPropagation();
      const id = upBtn.dataset.id;
      const cats = getFilteredCategories();
      const idx = cats.findIndex((c) => c.id === id);
      if (idx > 0) {
        const wrap = queryOne('#cat-pc-wrap', view);
        const cards = domQueryAll('.pcard', wrap);
        const state = Flip.getState(cards);

        const curr = cats[idx];
        const prev = cats[idx - 1];
        const newCurrOrder = prev.order === curr.order ? Math.max(0, curr.order - 1) : prev.order;
        const newPrevOrder = prev.order === curr.order ? curr.order + 1 : curr.order;
        curr.order = newCurrOrder;
        prev.order = newPrevOrder;
        updateMainCategoriesGrid(false);
        Flip.from(state, {
          duration: 0.32,
          ease: 'power3.out',
          onComplete: () => gsap.set(domQueryAll('.pcard', wrap), { clearProps: 'all' }),
        });

        void Promise.all([
          updateAdminCategory(Number(curr.id), { sortOrder: newCurrOrder }),
          updateAdminCategory(Number(prev.id), { sortOrder: newPrevOrder }),
        ])
          .then(() => showToast(`Moved "${curr.name}" up to #${newCurrOrder}`, { ico: 'check' }))
          .catch((err: any) => {
            showToast(err?.message || 'Failed to save category order', { ico: 'alert' });
            void syncCategoriesFromApi(false);
          });
      }
      return;
    }

    // Move Down
    const downBtn = target.closest('.btn-reorder-down') as HTMLElement;
    if (downBtn) {
      e.stopPropagation();
      const id = downBtn.dataset.id;
      const cats = getFilteredCategories();
      const idx = cats.findIndex((c) => c.id === id);
      if (idx !== -1 && idx < cats.length - 1) {
        const wrap = queryOne('#cat-pc-wrap', view);
        const cards = domQueryAll('.pcard', wrap);
        const state = Flip.getState(cards);

        const curr = cats[idx];
        const next = cats[idx + 1];
        const newCurrOrder = next.order === curr.order ? curr.order + 1 : next.order;
        const newNextOrder = next.order === curr.order ? Math.max(0, curr.order - 1) : curr.order;
        curr.order = newCurrOrder;
        next.order = newNextOrder;
        updateMainCategoriesGrid(false);
        Flip.from(state, {
          duration: 0.32,
          ease: 'power3.out',
          onComplete: () => gsap.set(domQueryAll('.pcard', wrap), { clearProps: 'all' }),
        });

        void Promise.all([
          updateAdminCategory(Number(curr.id), { sortOrder: newCurrOrder }),
          updateAdminCategory(Number(next.id), { sortOrder: newNextOrder }),
        ])
          .then(() => showToast(`Moved "${curr.name}" down to #${newCurrOrder}`, { ico: 'check' }))
          .catch((err: any) => {
            showToast(err?.message || 'Failed to save category order', { ico: 'alert' });
            void syncCategoriesFromApi(false);
          });
      }
      return;
    }

    // Edit
    const editBtn = target.closest('[data-act="edit"]') as HTMLElement;
    if (editBtn) {
      e.stopPropagation();
      const id = editBtn.dataset.id;
      const cat = getStoredCategories().find((c) => c.id === id);
      if (cat) showAddEditCategoryDialog(cat);
      return;
    }

    // Delete
    const delBtn = target.closest('[data-act="delete"]') as HTMLElement;
    if (delBtn) {
      e.stopPropagation();
      const id = delBtn.dataset.id;
      const cats = getStoredCategories();
      const cat = cats.find((c) => c.id === id);
      if (!cat) return;
      void confirmDialog(
        `Delete category "${cat.name}"? Linked sub-categories or products may block deletion until reassigned.`,
        'Delete Category',
        'Delete',
        true
      ).then((ok) => {
        if (!ok) return;
        void deleteAdminCategory(Number(cat.id))
          .then(() => {
            showToast(`Deleted category "${cat.name}"`, { ico: 'trash' });
            return syncCategoriesFromApi(true);
          })
          .catch((err: any) => showToast(err?.message || 'Failed to delete category', { ico: 'alert' }));
      });
      return;
    }

    // View Subs
    const viewSubsBtn = target.closest('[data-act="view-subs"]') as HTMLElement;
    if (viewSubsBtn) {
      e.stopPropagation();
      const id = viewSubsBtn.dataset.id || 'all';
      subParentFilter = id;
      spaNavigate(`/categories/sub?parent=${encodeURIComponent(id)}`);
    }
  });
}

function animateCategoriesEntrance(): void {
  const view = subEl('list');
  if (!view) return;
  animatePageTransition(view);
  const cards = domQueryAll('.pcard', view);
  animateCards(cards, {
    y: 32,
    delay: 0.05,
    stagger: 0.06,
  });
  animateWobble(cards, {
    delay: 0.1,
    stagger: 0.04,
  });
  animatePop(queryOne('#cat-chips', view), { delay: 0.12 });
}

// -------------------------------------------------------------
// 2. SUBTAB: SUB-CATEGORIES & IMPLEMENTS (Catalog Clone)
// -------------------------------------------------------------
function renderSubCategoriesSubtabHTML(): string {
  const cats = getStoredCategories();
  const subs = getStoredSubCategories();
  const totalProducts = subs.reduce((s, sub) => s + (sub.productCount || 0), 0);
  const parsedHpNums = subs
    .flatMap((s) => (s.minHPRange || '').match(/\d+/g) || [])
    .map(Number)
    .filter((n) => Number.isFinite(n) && n > 0 && n <= 300);
  const maxHp = parsedHpNums.length ? Math.max(...parsedHpNums) : 0;

  return `
    ${renderPageHeader({
      eyebrow: 'Classify equipment lines, implements and power machinery attachments',
      title: 'Sub-Categories & Implements',
      actions: `
        <button type="button" class="btn btn--ghost pc-export" id="btn-export-subs">
          ${renderIcon('download')}<span>Export CSV</span>
        </button>
        <button type="button" class="btn btn--primary magnetic" id="btn-add-sub-cat">
          ${renderIcon('plus')}<span>Add Sub-Category</span>
        </button>
      `,
      stats: [
        {
          key: 'subs',
          icon: 'layers',
          label: 'Total Sub-categories',
          value: subs.length,
          suffix: 'types',
          ico: 'pine',
        },
        {
          key: 'active',
          icon: 'check',
          label: 'Storefront Active',
          value: subs.filter((s) => s.active).length,
          suffix: 'active',
          ico: 'ocean',
        },
        {
          key: 'prods',
          icon: 'box',
          label: 'Machinery SKUs',
          value: totalProducts,
          suffix: 'SKUs',
          ico: 'teal',
        },
        {
          key: 'hp',
          icon: 'truck',
          label: 'Max Power Rating',
          value: maxHp,
          suffix: 'HP rating',
          ico: 'sage',
        },
      ],
    })}

    <!-- Products Catalog Clone Toolbar (.pc-bar) -->
    <div class="pc-bar">
      <!-- Parent Category Filter Chips -->
      <div class="chips pc-cats" role="group" aria-label="Parent Category Filter" id="sub-parent-chips">
        <button type="button" class="chip" data-parent="all" aria-pressed="${subParentFilter === 'all'}">
          All <b data-subcount="all">${subs.length}</b>
        </button>
        ${cats
          .map((c) => {
            const chipLabel = formatDistinctChipLabel(c.name, cats.map((x) => x.name));
            return `
          <button type="button" class="chip" data-parent="${c.id}" aria-pressed="${subParentFilter === c.id}" title="${escapeHtml(c.name)}">
            <i class="dot" style="--c:${c.accentColor || '#009140'}"></i>
            ${escapeHtml(chipLabel)} <b>${subs.filter((s) => s.parentId === c.id).length}</b>
          </button>
        `;
          })
          .join('')}
      </div>

      <!-- Tools -->
      <div class="pc-tools">
        <button type="button" class="chip pc-low" id="sub-btn-active" aria-pressed="${subActiveOnly}">
          ${renderIcon('check')}Active only <b id="sub-active-count">${subs.filter((s) => s.active).length}</b>
        </button>
        <label class="search pc-search" style="min-width:225px;">
          ${renderIcon('search')}
          <input
            type="search"
            placeholder="Sub-category or code…"
            aria-label="Search sub-categories"
            id="sub-search-input"
            value="${escapeHtml(searchSubQuery)}"
          />
        </label>
        <button type="button" class="btn btn--ghost btn--sm pc-sort" id="btn-sub-sort" aria-haspopup="menu" aria-expanded="false">
          ${renderIcon('filter')}
          <span>Sort: Parent Line</span>
          ${renderIcon('down')}
        </button>
        ${renderSegmentedControl(
          'View',
          [
            ['grid', 'Grid'],
            ['list', 'List'],
          ],
          subViewMode,
          'sub-view-seg'
        )}
      </div>
    </div>

    <!-- Products Catalog Cards / List Wrapper (.pc-wrap) -->
    <div class="pc-wrap" id="sub-pc-wrap" data-k="wrap" data-view="${subViewMode}">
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
  `;
}

function renderSubCategoryPcardHTML(sub: SubCategory, cats: MainCategory[], query: string): string {
  const parent = cats.find((c) => c.id === sub.parentId);
  const bannerSrc = sub.bannerUrl || parent?.bannerUrl || null;
  const highlightedName = query ? highlightSearchMatch(sub.name, query) : escapeHtml(sub.name);
  const highlightedCode = query ? highlightSearchMatch(sub.code, query) : escapeHtml(sub.code);

  return `
    <article class="pcard" data-key="${sub.id}" data-id="${sub.id}">
      <!-- Photo thumbnail with implement badge -->
      <div class="pcard__photo">
        <span class="thumb thumb--xl">
          ${renderImageOrIconHtml(bannerSrc, sub.name, parent?.icon || 'grid', parent?.accentColor || '#009140')}
        </span>
        <span class="pcard__flag">
          <span class="spill" style="--c:${parent?.accentColor || '#009140'}">${escapeHtml(sub.code)}</span>
        </span>
      </div>

      <!-- Sub-Category Name, Parent Line, Tags -->
      <div class="pcard__name">
        <button type="button" class="btn-inspect-sub" data-id="${sub.id}" style="background:none;border:0;padding:0;text-align:left;cursor:pointer;color:inherit;font:inherit;">
          <b>${highlightedName}</b>
        </button>
        <small>${escapeHtml(sub.parentName)} · <span class="mono">${highlightedCode}</span></small>
        <span class="tag pcard__cat" style="--c:${parent?.accentColor || '#009140'}">${escapeHtml(sub.minHPRange || 'All HP')}</span>
        <span class="pcard__nflag"></span>
      </div>

      <!-- Equipment Specs (.pcard__locs) -->
      <div class="pcard__locs" role="list" aria-label="Equipment Specs">
        <div class="pcard__loc" role="listitem">
          <span>Hitch</span>
          <span class="meter"><i style="width:75%; background:${parent?.accentColor || '#009140'}"></i></span>
          <b class="num" style="font-size:11px;">${escapeHtml(sub.implementType.split(' ')[0])}</b>
        </div>
        <div class="pcard__loc" role="listitem">
          <span>Power</span>
          <span class="meter"><i style="width:85%; background:var(--pine, #009140)"></i></span>
          <b class="num" style="font-size:11px;">${escapeHtml(sub.minHPRange || 'N/A')}</b>
        </div>
        <div class="pcard__loc" role="listitem">
          <span>Active</span>
          <span class="meter"><i style="width:${sub.active ? '100%' : '20%'}; background:${sub.active ? 'var(--pine, #009140)' : 'var(--bad, #e11d48)'}"></i></span>
          <b class="num">${sub.active ? 'Yes' : 'No'}</b>
        </div>
      </div>

      <!-- Availability metrics -->
      <div class="pcard__avail">
        <span><b class="num">${sub.productCount || 0}</b> Machinery SKUs</span>
        <span><b>${sub.active ? '🟢 Live Storefront' : '⚪ Inactive'}</b></span>
      </div>

      <!-- Power Rating Cover Bar -->
      <div class="pcard__cover" title="Implement compatibility range">
        <span>Specs</span>
        <span class="meter">
          <i style="width:80%; background:${parent?.accentColor || '#009140'}"></i>
        </span>
        <b class="num" style="white-space:normal;overflow-wrap:anywhere">${escapeHtml(sub.implementType)}</b>
      </div>

      <!-- Action Controls (.pcard__acts) -->
      <div class="pcard__acts">
        <button type="button" class="btn btn--ghost btn--xs btn-view-drawer" data-id="${sub.id}">
          ${renderIcon('box')}<span>View Products (${sub.productCount})</span>
        </button>
        <span style="margin-left:auto; display:flex; gap:6px;">
          ${renderIconButton('edit', `Edit ${sub.name}`, `data-act="edit-sub" data-id="${sub.id}"`, 'ibtn--sm')}
          ${renderIconButton('trash', `Delete ${sub.name}`, `data-act="del-sub" data-id="${sub.id}"`, 'ibtn--sm')}
        </span>
      </div>
    </article>
  `;
}

function getFilteredSubCategories(): SubCategory[] {
  const subs = getStoredSubCategories();
  const filtered = subs.filter((s) => {
    if (subParentFilter !== 'all' && s.parentId !== subParentFilter) return false;
    if (subActiveOnly && !s.active) return false;
    if (searchSubQuery) {
      const q = searchSubQuery.toLowerCase();
      if (
        !s.name.toLowerCase().includes(q) &&
        !s.code.toLowerCase().includes(q) &&
        !s.implementType.toLowerCase().includes(q) &&
        !s.parentName.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  if (subSort === 'parent') {
    filtered.sort((a, b) => a.parentName.localeCompare(b.parentName));
  } else if (subSort === 'name') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else if (subSort === 'products') {
    filtered.sort((a, b) => (b.productCount || 0) - (a.productCount || 0));
  }
  return filtered;
}

function transitionSubCategoriesPage(nextPage: number): void {
  animatePagedTransition({
    view: subEl('sub'),
    containerSelector: '#sub-grid-container',
    itemSelector: '.pcard',
    wrapSelector: '#sub-pc-wrap',
    nextPage,
    currentPage: subCurrentPage,
    totalFiltered: getFilteredSubCategories().length,
    pageSize: subPageSize,
    setPage: (p) => { subCurrentPage = p; },
    rerender: () => updateSubCategoriesTable(false),
  });
}

function updateSubCategoriesTable(animate = false): void {
  const view = subEl('sub');
  const wrap = queryOne('#sub-pc-wrap', view);
  const grid = queryOne('#sub-grid-container', view);
  if (!wrap || !grid) return;

  const cats = getStoredCategories();
  const subs = getStoredSubCategories();
  const filtered = getFilteredSubCategories();

  const { page } = clampPage(subCurrentPage, filtered.length, subPageSize);
  subCurrentPage = page;
  const pageStart = (page - 1) * subPageSize;
  const pageItems = filtered.slice(pageStart, pageStart + subPageSize);

  // Render cards
  if (filtered.length === 0) {
    const parentCatObj =
      subParentFilter !== 'all' && !subs.some((s) => s.parentId === subParentFilter) ? cats.find((c) => String(c.id) === String(subParentFilter)) : null;
    grid.innerHTML = `
      <div class="card pc-empty" style="grid-column: 1/-1; padding: 40px 20px; text-align: center;">
        <div style="font-size: 32px; margin-bottom: 8px;">⚙️</div>
        <p class="empty__title" style="font-weight:700; font-size:16px;">${
          parentCatObj ? `No sub-categories under "${escapeHtml(parentCatObj.name)}" yet` : 'No sub-categories match'
        }</p>
        <p class="empty__text" style="color:var(--muted); font-size:13px; margin-bottom:14px;">${
          parentCatObj
            ? 'Add the first sub-category / implement type under this category, or view all sub-categories.'
            : 'Try another parent category filter or clear your search.'
        }</p>
        <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
          ${
            parentCatObj
              ? `<button type="button" class="btn btn--primary btn--sm" id="btn-empty-add-sub-for-cat">${renderIcon('plus')}<span>Add Sub-Category</span></button>`
              : ''
          }
          <button type="button" class="btn btn--ghost btn--sm" id="btn-clear-sub-filters">Clear filters</button>
        </div>
      </div>
    `;
    queryOne('#btn-empty-add-sub-for-cat', grid)?.addEventListener('click', () => {
      showAddEditSubCategoryDialog();
    });
    queryOne('#btn-clear-sub-filters', grid)?.addEventListener('click', () => {
      subParentFilter = 'all';
      setCatalogFilterParam('parent', subParentFilter);
      subActiveOnly = false;
      searchSubQuery = '';
      subCurrentPage = 1;
      const input = queryOne('#sub-search-input', subEl('sub')) as HTMLInputElement;
      if (input) input.value = '';
      updateSubCategoriesTable(true);
    });
  } else {
    grid.innerHTML = pageItems.map((sub) => renderSubCategoryPcardHTML(sub, cats, searchSubQuery)).join('');
  }

  // Update foot & pagination pills
  const startIdx = filtered.length === 0 ? 0 : pageStart + 1;
  const endIdx = Math.min(filtered.length, pageStart + pageItems.length);
  const summaryHtml =
    filtered.length === 0
      ? `Showing 0 of ${subs.length} sub-categories &amp; implement types`
      : `Showing <b>${startIdx}&ndash;${endIdx}</b> of <b>${filtered.length}</b>${filtered.length !== subs.length ? ` (from ${subs.length} total)` : ''} sub-categories &amp; implement types`;

  renderPaginationWidget({
    view,
    footSelector: '#sub-foot',
    controlsSelector: '#sub-pgn-controls',
    sizeSelectId: 'sub-pgn-size-select',
    ariaLabel: 'Sub-category pages',
    summaryHtml,
    currentPage: page,
    pageSize: subPageSize,
    totalFiltered: filtered.length,
  });

  // Update chips state
  domQueryAll('#sub-parent-chips button', subEl('sub')).forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.parent === subParentFilter));
  });
  queryOne('#sub-btn-active', subEl('sub'))?.setAttribute('aria-pressed', String(subActiveOnly));

  initLiftAnimations(grid);

  if (animate) {
    const cards = domQueryAll('.pcard', grid);
    animateCards(cards, { y: 24, stagger: 0.04 });
  }
}

function bindSubCategoriesEvents(): void {
  const view = subEl('sub');
  if (!view) return;

  // Segmented control
  const segEl = queryOne('.sub-view-seg', view);
  if (segEl) {
    initSegmentedControl(segEl, (newMode) => {
      if (newMode === subViewMode) return;
      const wrap = queryOne('#sub-pc-wrap', view);
      if (!wrap) return;

      const cards = domQueryAll('.pcard', wrap);
      gsap.killTweensOf(cards);
      gsap.set(cards, { clearProps: 'all' });
      const state = Flip.getState(cards);

      subViewMode = newMode as 'grid' | 'list';
      wrap.dataset.view = subViewMode;

      Flip.from(state, {
        duration: 0.32,
        ease: 'power3.out',
        absolute: false,
        onComplete: () => {
          gsap.set(cards, { clearProps: 'all' });
        },
      });
    });
  }

  // Search input
  const searchInput = queryOne('#sub-search-input', view) as HTMLInputElement;
  searchInput?.addEventListener('input', (e) => {
    searchSubQuery = (e.target as HTMLInputElement).value;
    subCurrentPage = 1;
    updateSubCategoriesTable(true);
  });

  // Active only toggle
  const activeBtn = queryOne('#sub-btn-active', view);
  activeBtn?.addEventListener('click', () => {
    subActiveOnly = !subActiveOnly;
    subCurrentPage = 1;
    activeBtn.setAttribute('aria-pressed', String(subActiveOnly));
    updateSubCategoriesTable(true);
  });

  // Parent chips click
  const chipsWrap = queryOne('#sub-parent-chips', view);
  chipsWrap?.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest('[data-parent]') as HTMLElement;
    if (!btn) return;
    const parent = btn.dataset.parent || 'all';
    if (subParentFilter !== parent) {
      subParentFilter = parent;
      setCatalogFilterParam('parent', subParentFilter);
      subCurrentPage = 1;
      updateSubCategoriesTable(true);
    }
  });

  // Sub-categories pagination events
  bindPaginationControls({
    view,
    controlsSelector: '#sub-pgn-controls',
    sizeSelectId: 'sub-pgn-size-select',
    getPageSize: () => subPageSize,
    setPageSize: (sz) => { subPageSize = sz; },
    onPageChange: transitionSubCategoriesPage,
    onSizeChange: () => {
      subCurrentPage = 1;
      updateSubCategoriesTable(true);
    },
  });

  // Sort dropdown menu
  const sortBtn = queryOne('#btn-sub-sort', view);
  sortBtn?.addEventListener('click', (e) => {
    const target = e.currentTarget as HTMLElement;
    openNewTransferModal(target);
    createCustomElement(
      target,
      [
        { key: 'parent', label: 'Parent Line' },
        { key: 'name', label: 'Sub-Category Name' },
        { key: 'products', label: 'Most Products' },
      ].map((opt) => ({
        label: opt.label,
        checked: opt.key === subSort,
        onSelect: () => {
          if (subSort !== opt.key) {
            subSort = opt.key as any;
            subCurrentPage = 1;
            const span = queryOne('span', target);
            if (span) span.textContent = `Sort: ${opt.label}`;
            updateSubCategoriesTable(true);
          }
        },
      })),
      { align: 'end' }
    );
  });

  // Add Sub-Category modal
  queryOne('#btn-add-sub-cat', view)?.addEventListener('click', () => {
    showAddEditSubCategoryDialog();
  });

  // Export CSV
  queryOne('#btn-export-subs', view)?.addEventListener('click', () => {
    const subs = getStoredSubCategories();
    downloadCatalogCsv('subcategories', [
      ['ID', 'ParentName', 'Name', 'Code', 'ImplementType', 'ProductsCount', 'HPRange', 'Active'],
      ...subs.map((s) => [s.id, s.parentName, s.name, s.code, s.implementType, s.productCount, s.minHPRange, s.active]),
    ]);
    showToast('Sub-categories CSV exported!', { ico: 'check' });
  });

  // Grid click actions (View Drawer, Edit, Delete)
  const grid = queryOne('#sub-grid-container', view);
  grid?.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;

    // View Products Drawer
    const viewDrawerBtn = target.closest('.btn-view-drawer, .btn-inspect-sub') as HTMLElement;
    if (viewDrawerBtn) {
      e.stopPropagation();
      const id = viewDrawerBtn.dataset.id;
      if (id) showSubCategoryProductsDrawer(id);
      return;
    }

    // Edit Sub
    const editBtn = target.closest('[data-act="edit-sub"]') as HTMLElement;
    if (editBtn) {
      e.stopPropagation();
      const id = editBtn.dataset.id;
      const sub = getStoredSubCategories().find((s) => s.id === id);
      if (sub) showAddEditSubCategoryDialog(sub);
      return;
    }

    // Delete Sub
    const delBtn = target.closest('[data-act="del-sub"]') as HTMLElement;
    if (delBtn) {
      e.stopPropagation();
      const id = delBtn.dataset.id;
      const subs = getStoredSubCategories();
      const sub = subs.find((s) => s.id === id);
      if (!sub) return;
      void confirmDialog(
        `Delete sub-category "${sub.name}"? Linked products must be reassigned first.`,
        'Delete Sub-Category',
        'Delete',
        true
      ).then((ok) => {
        if (!ok) return;
        void deleteAdminSubcategory(Number(sub.id))
          .then(() => {
            showToast(`Deleted "${sub.name}"`, { ico: 'trash' });
            return syncCategoriesFromApi(true);
          })
          .catch((err: any) => showToast(err?.message || 'Failed to delete sub-category', { ico: 'alert' }));
      });
      return;
    }
  });
}

function animateSubCategoriesEntrance(): void {
  const view = subEl('sub');
  if (!view) return;
  animatePageTransition(view);
  const cards = domQueryAll('.pcard', view);
  animateCards(cards, {
    y: 28,
    delay: 0.05,
    stagger: 0.05,
  });
  animateWobble(cards, {
    delay: 0.1,
    stagger: 0.03,
  });
}

// -------------------------------------------------------------
// 3. SUBTAB: BRAND & MODEL COMPATIBILITY (Matrix & Cards Clone)
function refreshBrandView(): void {
  const view = subEl('brands');
  if (!view) return;
  const scroll = view.querySelector('#brand-matrix-view')?.scrollLeft ?? 0;
  view.innerHTML = renderBrandCompatibilitySubtabHTML();
  const table = view.querySelector('#brand-matrix-view');
  updateCompatibilityMatrix();
  if (table) table.scrollLeft = scroll;
  bindBrandMatrixEvents();
}

function countFlaggedModels(models: MachineryModel[], rules: CompatibilityRule[]): number {
  const flagged = new Set(rules.filter((r) => r.status === 'not_recommended').map((r) => r.modelId));
  return models.filter((m) => flagged.has(m.id)).length;
}

function renderBrandCompatibilitySubtabHTML(): string {
  const models = getCompatibilityModels();
  const brands = Array.from(new Map(models.map((m) => [m.brandId, m.brandName])),
    ([id, name]) => ({ id, name }));
  const rules = getCompatibilityRules();
  const flagged = countFlaggedModels(models, rules);
  const firstBrand = liveBrands[0] || null;
  const firstBrandCats = firstBrand ? liveCategories.filter((c) => c.brandId === String(firstBrand.id)) : [];
  const firstCat = firstBrandCats[0] || null;
  const firstCatSubs = firstCat ? liveSubCategories.filter((s) => s.parentId === firstCat.id) : [];

  const brandSortLabels: Record<string, string> = {
    hp: 'Horsepower (High to Low)',
    name: 'Model Name (A-Z)',
    brand: 'Brand Line',
    price: 'Price (High to Low)',
  };

  return `
    ${renderPageHeader({
      eyebrow: 'Catalog hierarchy: Brands → Categories → Sub-categories → Products & compatibility matrix',
      title: 'Brands & Compatibility',
      actions: `
        <button type="button" class="btn btn--primary magnetic" id="btn-add-brand">
          ${renderIcon('plus')}<span>Add Brand</span>
        </button>
        <button type="button" class="btn btn--ghost pc-export" id="btn-export-matrix" ${liveMatrix ? '' : 'disabled'}>
          ${renderIcon('download')}<span>Export Matrix</span>
        </button>
        <button type="button" class="btn btn--ghost" id="btn-add-model" ${liveMatrix ? '' : 'disabled'}>
          ${renderIcon('plus')}<span>Add Model</span>
        </button>
      `,
      stats: [
        {
          key: 'liveBrands',
          icon: 'grid',
          label: 'Catalog Brands',
          value: liveBrands.length,
          suffix: 'total',
          ico: 'pine',
        },
        {
          key: 'models',
          icon: 'truck',
          label: 'Machinery Models',
          value: models.length,
          suffix: 'tractors/combines',
          ico: 'ocean',
        },
        {
          key: 'implements',
          icon: 'box',
          label: 'Subcategories',
          value: liveSubCategories.length,
          suffix: 'columns',
          ico: 'teal',
        },
        {
          key: 'flagged',
          icon: 'alert',
          label: 'Ballast Required',
          value: flagged,
          suffix: 'safety flagged',
          ico: 'rose',
        },
      ],
    })}

    <!-- Brand -> Category -> Subcategory -> Product Hierarchy Cascade Explorer -->
    <div class="card" style="padding:16px 18px; margin-bottom:16px; border:1px solid var(--border, #e2e8f0);">
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-bottom:12px;">
        <div>
          <b style="font-size:14px;">Product Catalog Hierarchy: Brand → Category → Sub-category → Product</b>
          <div style="font-size:12px; color:var(--muted, #64748b);">Select a Brand to cascade its Categories and Sub-categories for product creation</div>
        </div>
        <span class="tag" id="cascade-summary-badge" style="--c:#009140">
          ${firstBrand ? `${escapeHtml(firstBrand.name)}${firstCat ? ` → ${escapeHtml(firstCat.name)}` : ''}${firstCatSubs[0] ? ` → ${escapeHtml(firstCatSubs[0].name)}` : ''}` : 'Add a Brand to begin'}
        </span>
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:12px;">
        <div class="cat-form-group" style="margin:0;">
          <label for="cascade-brand">1. Brand</label>
          <select id="cascade-brand">
            ${liveBrands.length ? liveBrands.map((b) => `<option value="${b.id}">${escapeHtml(b.name)} (${b.tier})</option>`).join('') : '<option value="">No brands yet</option>'}
          </select>
        </div>
        <div class="cat-form-group" style="margin:0;">
          <label for="cascade-cat">2. Category</label>
          <select id="cascade-cat">
            ${firstBrandCats.length ? firstBrandCats.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('') : '<option value="">No categories linked</option>'}
          </select>
        </div>
        <div class="cat-form-group" style="margin:0;">
          <label for="cascade-sub">3. Sub-category</label>
          <select id="cascade-sub">
            ${firstCatSubs.length ? firstCatSubs.map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('') : '<option value="">No sub-categories</option>'}
          </select>
        </div>
      </div>
    </div>

    <!-- Live Brands Directory Cards (Synced with MySQL / TiDB) -->
    <div style="display:flex; flex-wrap:wrap; align-items:center; gap:10px; margin-bottom:12px;">
      <label class="search pc-search" style="min-width:220px; max-width:320px; flex:1 1 220px;">
        ${renderIcon('search')}
        <input
          type="search"
          placeholder="Search brand, code, origin…"
          aria-label="Search brands"
          id="live-brand-search-input"
          value="${escapeHtml(liveBrandSearch)}"
        />
      </label>
      <select id="live-brand-tier-filter" aria-label="Filter brands by tier" style="height:36px; padding:0 10px; border-radius:10px; border:1px solid var(--border, #e2e8f0); background:var(--surface, #fff); font-size:12.5px;">
        <option value="all" ${liveBrandTierFilter === 'all' ? 'selected' : ''}>All Tiers</option>
        <option value="OEM" ${liveBrandTierFilter === 'OEM' ? 'selected' : ''}>OEM</option>
        <option value="PARTNER" ${liveBrandTierFilter === 'PARTNER' ? 'selected' : ''}>PARTNER</option>
        <option value="COMPATIBLE" ${liveBrandTierFilter === 'COMPATIBLE' ? 'selected' : ''}>COMPATIBLE</option>
      </select>
      <select id="live-brand-status-filter" aria-label="Filter brands by status" style="height:36px; padding:0 10px; border-radius:10px; border:1px solid var(--border, #e2e8f0); background:var(--surface, #fff); font-size:12.5px;">
        <option value="all" ${liveBrandStatusFilter === 'all' ? 'selected' : ''}>All Status</option>
        <option value="active" ${liveBrandStatusFilter === 'active' ? 'selected' : ''}>Active</option>
        <option value="inactive" ${liveBrandStatusFilter === 'inactive' ? 'selected' : ''}>Inactive</option>
      </select>
    </div>
    <div id="live-brands-grid" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(310px, 1fr)); gap:14px; align-items:stretch; margin-bottom:20px;"></div>
    <div class="cat-pgn-bar" id="live-brands-pgn-bar" aria-label="Live brands pagination" style="margin-top:-6px; margin-bottom:20px;" hidden>
      <p class="pc-foot" id="live-brands-foot"></p>
      <div class="cat-pgn-controls" id="live-brands-pgn-controls"></div>
    </div>

    <h2 class="card__title">Compatibility matrix</h2>
    <p class="card__sub">${liveMatrix === undefined ? 'Loading matrix…' : !liveMatrix ? 'Matrix unavailable. Reload to retry.' :
      !liveSubCategories.length ? 'Add a subcategory to create a matrix column.' :
      'Choose a rating for each model and subcategory. Changes save immediately. Choose Unrated to remove a rating.'}</p>
    <div class="pc-bar">
      <!-- Brand Filter Chips -->
      <div class="chips pc-cats" role="group" aria-label="Brand Filter" id="brand-chips">
        <button type="button" class="chip" data-brand="all" aria-pressed="${brandFilter === 'all'}">
          All Brands <b data-brandcount="all">${models.length}</b>
        </button>
        ${brands
          .map(
            (b) => `
          <button type="button" class="chip" data-brand="${escapeHtml(b.id)}" aria-pressed="${brandFilter === b.id}">
            ${escapeHtml(b.name)} <b>${models.filter((m) => m.brandId === b.id).length}</b>
          </button>
        `
          )
          .join('')}
      </div>

      <!-- Tools -->
      <div class="pc-tools">
        <button type="button" class="chip pc-low" id="brand-btn-flagged" aria-pressed="${brandFlaggedOnly}">
          ${renderIcon('alert')}Needs Ballast <b id="brand-flagged-count">${flagged}</b>
        </button>
        <label class="search pc-search" style="min-width:225px;">
          ${renderIcon('search')}
          <input
            type="search"
            placeholder="Search model, HP, PTO…"
            aria-label="Search models"
            id="brand-search-input"
            value="${escapeHtml(searchBrandQuery)}"
          />
        </label>
        <button type="button" class="btn btn--ghost btn--sm pc-sort" id="btn-brand-sort" aria-haspopup="menu" aria-expanded="false">
          ${renderIcon('filter')}
          <span>Sort: ${brandSortLabels[brandSort] || 'Horsepower'}</span>
          ${renderIcon('down')}
        </button>
        ${renderSegmentedControl(
          'View',
          [
            ['grid', 'Grid'],
            ['list', 'List'],
            ['matrix', 'Matrix'],
          ],
          brandViewMode,
          'brand-view-seg'
        )}
      </div>
    </div>

    <!-- Cards Grid & List View Wrapper (.pc-wrap) -->
    <div class="pc-wrap" id="brand-pc-wrap" data-k="wrap" data-view="${brandViewMode === 'list' ? 'list' : 'grid'}" ${brandViewMode === 'matrix' ? 'hidden' : ''}>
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
    <div id="brand-matrix-view" class="cat-matrix-wrap card" ${brandViewMode !== 'matrix' ? 'hidden' : ''}>
      <table class="cat-matrix" id="brand-matrix-table">
        <thead>
          <tr>
            <th>Machinery Model / Specs</th>
            ${liveSubCategories.map((imp) => `<th>${escapeHtml(imp.name)}<br><small>${escapeHtml(imp.parentName)} · ${escapeHtml(imp.code)}</small></th>`).join('')}
          </tr>
        </thead>
        <tbody id="brand-matrix-tbody"></tbody>
      </table>
    </div>
    <div class="cat-pgn-bar" id="brand-pgn-bar" aria-label="Brand models pagination">
      <p class="pc-foot" id="brand-foot"></p>
      <div class="cat-pgn-controls" id="brand-pgn-controls"></div>
    </div>
  `;
}

function renderBrandModelPcardHTML(
  mod: MachineryModel,
  rules: CompatibilityRule[],
  query: string
): string {
  const compImplements = liveSubCategories.filter((imp) => {
    const rule = rules.find((r) => r.modelId === mod.id && r.implementId === imp.id);
    const status = rule?.status || 'unrated';
    return status === 'compatible';
  });

  const ballastImplements = liveSubCategories.filter((imp) => {
    const rule = rules.find((r) => r.modelId === mod.id && r.implementId === imp.id);
    return rule?.status === 'not_recommended';
  });

  const bannerSrc = mod.imageUrl || null;
  const highlightedName = query ? highlightSearchMatch(mod.name, query) : escapeHtml(mod.name);
  const highlightedCode = query ? highlightSearchMatch(mod.modelCode, query) : escapeHtml(mod.modelCode);

  return `
    <article class="pcard" data-key="${mod.id}" data-id="${mod.id}">
      <!-- Photo thumbnail with HP & Drive flag spill -->
      <div class="pcard__photo">
        <span class="thumb thumb--xl">
          ${renderImageOrIconHtml(bannerSrc, mod.name, 'truck', '#009140')}
        </span>
        <span class="pcard__flag">
          <span class="spill" style="--c:var(--pine, #009140)">${mod.horsePower} HP · ${mod.driveType}</span>
        </span>
      </div>

      <!-- Machinery Model Name, Brand Origin, Hitch Tag -->
      <div class="pcard__name">
        <button type="button" class="btn-open-matrix" data-id="${mod.id}" style="background:none;border:0;padding:0;text-align:left;cursor:pointer;color:inherit;font:inherit;">
          <b>${highlightedName}</b>
        </button>
        <small>${escapeHtml(mod.brandName)} · <span class="mono">${highlightedCode}</span></small>
        <span class="tag pcard__cat" style="--c:var(--pine, #009140)">${mod.driveType} · ${mod.hitchCategory}</span>
        <span class="pcard__nflag"></span>
      </div>

      <!-- Equipment Specs (.pcard__locs) -->
      <div class="pcard__locs" role="list" aria-label="Machinery Specs">
        <div class="pcard__loc" role="listitem">
          <span>Power</span>
          <span class="meter"><i style="width:${Math.min(100, (mod.horsePower / 120) * 100)}%; background:var(--pine, #009140)"></i></span>
          <b class="num">${mod.horsePower} HP</b>
        </div>
        <div class="pcard__loc" role="listitem">
          <span>PTO</span>
          <span class="meter"><i style="width:${mod.ptoRPM >= 1000 ? '90%' : '60%'}; background:var(--ocean, #0284c7)"></i></span>
          <b class="num">${mod.ptoRPM} RPM</b>
        </div>
        <div class="pcard__loc" role="listitem">
          <span>Price</span>
          <span class="meter"><i style="width:${Math.min(100, (mod.price / 2000000) * 100)}%; background:var(--sage, #10b981)"></i></span>
          <b class="num">${formatMoneyK(mod.price)}</b>
        </div>
      </div>

      <!-- Attachments & Fit Status (.pcard__avail) -->
      <div class="pcard__avail">
        <span><b class="num">${compImplements.length}</b> / ${liveSubCategories.length} Compatible</span>
        <span>${
          ballastImplements.length > 0
            ? `<b style="color:var(--amber, #f59e0b);">⚠️ ${ballastImplements.length} Needs Ballast</b>`
            : `<b>${liveSubCategories.filter(s => !rules.some(r => r.modelId === mod.id && r.implementId === s.id)).length} unrated</b>`
        }</span>
      </div>

      <!-- Hitch Cover Bar (.pcard__cover) -->
      <div class="pcard__cover" title="Hitch and Chassis Spec">
        <span>Linkage</span>
        <span class="meter"><i style="width:85%; background:var(--pine, #009140)"></i></span>
        <b class="num">${mod.hitchCategory} Linkage</b>
      </div>

      <!-- Action Controls (.pcard__acts) -->
      <div class="pcard__acts">
        <button type="button" class="btn btn--ghost btn--xs btn-open-matrix" data-id="${mod.id}" title="Inspect compatibility matrix for this model">
          ${renderIcon('check')}<span>Matrix (${compImplements.length})</span>
        </button>
        <span style="margin-left:auto; display:flex; gap:6px;">
          ${renderIconButton('edit', `Edit ${mod.name}`, `data-act="edit-model" data-id="${mod.id}"`, 'ibtn--sm')}
          ${renderIconButton('trash', `Delete ${mod.name}`, `data-act="del-model" data-id="${mod.id}"`, 'ibtn--sm')}
        </span>
      </div>
    </article>
  `;
}

let liveBrandSearch = '';
let liveBrandTierFilter: 'all' | BrandTier = 'all';
let liveBrandStatusFilter: 'all' | 'active' | 'inactive' = 'all';

function getFilteredLiveBrands(): ApiBrandItem[] {
  const q = liveBrandSearch.trim().toLowerCase();
  return liveBrands.filter((b) => {
    if (liveBrandTierFilter !== 'all' && b.tier !== liveBrandTierFilter) return false;
    if (liveBrandStatusFilter === 'active' && !b.isActive) return false;
    if (liveBrandStatusFilter === 'inactive' && b.isActive) return false;
    if (!q) return true;
    return [b.name, b.code, b.slug, b.origin, b.description]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q));
  });
}

function renderLiveBrandsDirectory(): void {
  const view = subEl('brands');
  const grid = queryOne('#live-brands-grid', view);
  const bar = queryOne('#live-brands-pgn-bar', view);
  if (!grid) return;

  const filteredBrands = getFilteredLiveBrands();

  if (liveBrands.length === 0) {
    grid.innerHTML = `<div class="card" style="grid-column:1/-1; padding:28px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:6px;">
      <b>No catalog brands loaded yet</b>
      <p style="font-size:13px; color:var(--muted, #64748b); margin:0 0 8px;">Create your Vels brand with its 1:1 logo to organize Categories → Sub-categories → Products.</p>
      <button type="button" class="btn btn--primary btn--sm" id="btn-empty-add-brand">${renderIcon('plus')}<span>Add Brand</span></button>
    </div>`;
    if (bar) bar.hidden = true;
    return;
  }

  if (filteredBrands.length === 0) {
    grid.innerHTML = `<div class="card" style="grid-column:1/-1; padding:24px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:6px;">
      <b>No brands match your filter</b>
      <p style="font-size:12.5px; color:var(--muted, #64748b); margin:0;">Try clearing the brand search, tier, or status filter.</p>
    </div>`;
    if (bar) bar.hidden = true;
    return;
  }

  const { page } = clampPage(liveBrandCurrentPage, filteredBrands.length, LIVE_BRAND_PAGE_SIZE);
  liveBrandCurrentPage = page;
  const start = (page - 1) * LIVE_BRAND_PAGE_SIZE;
  const pageBrands = filteredBrands.slice(start, start + LIVE_BRAND_PAGE_SIZE);

  grid.innerHTML = pageBrands
    .map((b) => {
      const logoSrc = resolveCategoryImageUrl(b.imageUrl);
      const tierColor = b.tier === 'OEM' ? '#009140' : b.tier === 'PARTNER' ? '#0284c7' : '#d97706';
      return `
        <article class="card" style="padding:14px 16px; height:100%; display:flex; flex-direction:column; gap:10px; border:1px solid var(--border, #e2e8f0); opacity:${b.isActive ? '1' : '0.72'};" data-brand-card="${b.id}">
          <div style="display:flex; align-items:center; gap:12px;">
            <span style="width:52px; height:52px; border-radius:12px; overflow:hidden; border:1px solid var(--border, #e2e8f0); flex-shrink:0; display:flex; align-items:center; justify-content:center; background:#f8fafc;">
              ${renderImageOrIconHtml(logoSrc, b.name, 'award', tierColor, 'width:100%;height:100%;object-fit:cover;')}
            </span>
            <div style="min-width:0; flex:1;">
              <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                <b style="font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px;">${escapeHtml(b.name)}</b>
                <span class="tag" style="--c:${tierColor}; font-size:10px;">${b.tier}</span>
                ${b.isActive ? '' : `<span class="tag" style="--c:#64748b; font-size:10px;">Inactive</span>`}
              </div>
              <small style="color:var(--muted, #64748b); display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(b.code || b.slug)} · ${escapeHtml(b.origin || 'India')}</small>
            </div>
          </div>
          <div style="font-size:12px; color:var(--muted, #64748b); line-height:1.45; min-height:35px; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden;">${escapeHtml(b.description || '')}</div>
          <div style="margin-top:auto; display:flex; align-items:center; gap:8px; padding-top:10px; border-top:1px solid var(--border, #f1f5f9); font-size:12px; flex-wrap:nowrap; white-space:nowrap;">
            <span style="white-space:nowrap;"><b>${b.categoryCount}</b> ${b.categoryCount === 1 ? 'Category' : 'Categories'}</span>
            <span style="margin-left:auto; display:flex; gap:4px; align-items:center; flex-shrink:0;">
              <button type="button" class="btn btn--ghost btn--xs" data-act="toggle-brand-active" data-id="${b.id}" title="${b.isActive ? 'Deactivate brand' : 'Activate brand'}" style="color:${b.isActive ? '#15803d' : '#64748b'};">${b.isActive ? 'Active' : 'Inactive'}</button>
              <button type="button" class="btn btn--ghost btn--xs" data-act="view-brand-cats" data-id="${b.id}">Cats →</button>
              ${renderIconButton('edit', `Edit ${b.name}`, `data-act="edit-brand" data-id="${b.id}"`, 'ibtn--sm')}
              ${renderIconButton('trash', `Delete ${b.name}`, `data-act="del-brand" data-id="${b.id}"`, 'ibtn--sm')}
            </span>
          </div>
        </article>
      `;
    })
    .join('');

  if (bar) {
    bar.hidden = filteredBrands.length <= LIVE_BRAND_PAGE_SIZE;
    if (!bar.hidden) {
      const startIdx = start + 1;
      const endIdx = Math.min(filteredBrands.length, start + pageBrands.length);
      renderPaginationWidget({
        view,
        footSelector: '#live-brands-foot',
        controlsSelector: '#live-brands-pgn-controls',
        sizeSelectId: 'live-brands-size-select',
        ariaLabel: 'Live brands pages',
        summaryHtml: `Showing <b>${startIdx}&ndash;${endIdx}</b> of <b>${filteredBrands.length}</b> brands`,
        currentPage: page,
        pageSize: LIVE_BRAND_PAGE_SIZE,
        totalFiltered: filteredBrands.length,
        showSizeSelect: false,
      });
    }
  }
}

function getFilteredBrandModels(rules: CompatibilityRule[]): MachineryModel[] {
  const allModels = getCompatibilityModels();
  const implementsList = liveSubCategories;

  const filtered = allModels.filter((m) => {
    if (brandFilter !== 'all' && m.brandId !== brandFilter) return false;
    if (brandFlaggedOnly) {
      const hasBallast = implementsList.some((imp) => {
        const r = rules.find((x) => x.modelId === m.id && x.implementId === imp.id);
        return r?.status === 'not_recommended';
      });
      if (!hasBallast) return false;
    }
    if (searchBrandQuery) {
      const q = searchBrandQuery.toLowerCase();
      if (
        !m.name.toLowerCase().includes(q) &&
        !m.modelCode.toLowerCase().includes(q) &&
        !m.brandName.toLowerCase().includes(q) &&
        !String(m.horsePower).includes(q) &&
        !m.driveType.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (brandSort === 'hp') return b.horsePower - a.horsePower;
    if (brandSort === 'name') return a.name.localeCompare(b.name);
    if (brandSort === 'brand') return a.brandName.localeCompare(b.brandName);
    if (brandSort === 'price') return b.price - a.price;
    return 0;
  });

  return filtered;
}

function transitionBrandModelsPage(nextPage: number): void {
  const isMatrix = brandViewMode === 'matrix';
  const rules = getCompatibilityRules();
  animatePagedTransition({
    view: subEl('brands'),
    containerSelector: isMatrix ? '#brand-matrix-tbody' : '#brand-cards-container',
    itemSelector: isMatrix ? 'tr' : '.pcard',
    wrapSelector: isMatrix ? '#brand-matrix-view' : '#brand-pc-wrap',
    nextPage,
    currentPage: brandCurrentPage,
    totalFiltered: getFilteredBrandModels(rules).length,
    pageSize: brandPageSize,
    setPage: (p) => { brandCurrentPage = p; },
    rerender: () => updateCompatibilityMatrix(false),
  });
}

function updateCompatibilityMatrix(animate = false): void {
  renderLiveBrandsDirectory();

  const view = subEl('brands');
  const wrap = queryOne('#brand-pc-wrap', view);
  const cardsContainer = queryOne('#brand-cards-container', view);
  const matrixTbody = queryOne('#brand-matrix-tbody', view);
  if (!wrap || !cardsContainer || !matrixTbody) return;

  const allModels = getCompatibilityModels();
  const implementsList = liveSubCategories;
  const rules = getCompatibilityRules();
  const filtered = getFilteredBrandModels(rules);

  const { page } = clampPage(brandCurrentPage, filtered.length, brandPageSize);
  brandCurrentPage = page;
  const pageStart = (page - 1) * brandPageSize;
  const pageItems = filtered.slice(pageStart, pageStart + brandPageSize);

  // 1. Populate Cards Container (.pc-grid)
  if (filtered.length === 0) {
    cardsContainer.innerHTML = `
      <div class="card pc-empty" style="grid-column: 1/-1; padding: 44px 20px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; text-align: center;">
        <div style="font-size: 32px; line-height: 1; margin-bottom: 4px;">🚜</div>
        <p class="empty__title" style="margin: 0;">${liveMatrix === undefined ? 'Loading matrix…' : !liveMatrix ? 'Matrix unavailable' : allModels.length ? 'No machinery models match' : 'No machinery models yet'}</p>
        <p class="empty__text" style="margin: 0; max-width: 420px;">${allModels.length ? 'Try another filter.' : liveMatrix ? 'Use Add Model to register a model under a catalog brand.' : ''}</p>
        ${allModels.length ? '<button type="button" class="btn btn--ghost btn--sm" id="btn-clear-brand-filters" style="margin-top: 6px;">Clear filters</button>' : ''}
      </div>
    `;
    queryOne('#btn-clear-brand-filters', cardsContainer)?.addEventListener('click', () => {
      brandFilter = 'all';
      brandFlaggedOnly = false;
      searchBrandQuery = '';
      brandCurrentPage = 1;
      const input = queryOne('#brand-search-input', subEl('brands')) as HTMLInputElement;
      if (input) input.value = '';
      updateCompatibilityMatrix(true);
    });
  } else {
    cardsContainer.innerHTML = pageItems
      .map((mod) => renderBrandModelPcardHTML(mod, rules, searchBrandQuery))
      .join('');
  }

  // 2. Populate Matrix Table Body
  matrixTbody.innerHTML = pageItems
    .map((mod) => {
      const cellsHtml = implementsList
        .map((imp) => {
          const rule = rules.find((r) => r.modelId === mod.id && r.implementId === imp.id);
          const status = rule?.status || '';
          return `
            <td>
              <select class="matrix-pill matrix-pill--${status || 'unrated'}" data-rule data-model="${mod.id}" data-imp="${imp.id}"
                aria-label="${escapeHtml(mod.name)} / ${escapeHtml(imp.name)}">
                <option value="">Unrated</option>
                <option value="compatible" ${status === 'compatible' ? 'selected' : ''}>Compatible</option>
                <option value="not_recommended" ${status === 'not_recommended' ? 'selected' : ''}>Needs ballast</option>
                <option value="incompatible" ${status === 'incompatible' ? 'selected' : ''}>Incompatible</option>
              </select>
            </td>
          `;
        })
        .join('');

      return `
        <tr data-model-row="${mod.id}">
          <td>
            <div style="display:flex; align-items:center; gap:10px;">
              <span class="thumb thumb--sm" style="width:36px; height:36px; border-radius:6px; overflow:hidden; flex-shrink:0;">
                ${renderImageOrIconHtml(mod.imageUrl || null, mod.name, 'truck', '#009140', 'width:100%;height:100%;object-fit:cover;')}
              </span>
              <div style="display:flex; flex-direction:column; gap:2px">
                <b>${escapeHtml(mod.name)}</b>
                <small class="wh-dim" style="color:var(--muted); font-size:11px;">
                  ${mod.horsePower} HP · ${mod.driveType} · ${mod.ptoRPM} RPM PTO · ${mod.hitchCategory}
                </small>
              </div>
            </div>
          </td>
          ${cellsHtml}
        </tr>
      `;
    })
    .join('');

  if (!pageItems.length) {
    const message = !liveMatrix ? 'No data available' : allModels.length ? 'No matching models' : 'Add a model to start rating compatibility.';
    matrixTbody.innerHTML = `<tr><td colspan="${implementsList.length + 1}">${message}</td></tr>`;
  }

  // 3. Update Footer & Pagination Bar
  const startIdx = filtered.length === 0 ? 0 : pageStart + 1;
  const endIdx = Math.min(filtered.length, pageStart + pageItems.length);
  const summaryHtml =
    filtered.length === 0
      ? `Showing compatibility for 0 of ${allModels.length} machinery models &middot; ${implementsList.length} subcategories`
      : `Showing <b>${startIdx}&ndash;${endIdx}</b> of <b>${filtered.length}</b>${filtered.length !== allModels.length ? ` (from ${allModels.length} total)` : ''} machinery models &middot; <b>${implementsList.length}</b> subcategories`;

  renderPaginationWidget({
    view,
    footSelector: '#brand-foot',
    controlsSelector: '#brand-pgn-controls',
    sizeSelectId: 'brand-pgn-size-select',
    ariaLabel: 'Brand models pages',
    summaryHtml,
    currentPage: page,
    pageSize: brandPageSize,
    totalFiltered: filtered.length,
  });

  // 4. Update Header / Toolbar UI elements
  const flaggedCount = countFlaggedModels(allModels, rules);
  queryOne('#brand-flagged-count', subEl('brands'))?.replaceChildren(
    document.createTextNode(String(flaggedCount))
  );
  queryOne('#brand-btn-flagged', subEl('brands'))?.setAttribute('aria-pressed', String(brandFlaggedOnly));
  domQueryAll('#brand-chips button', subEl('brands')).forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.brand === brandFilter));
  });

  initLiftAnimations(cardsContainer);

  if (animate && (brandViewMode === 'grid' || brandViewMode === 'list')) {
    const cards = domQueryAll('.pcard', cardsContainer);
    animateCards(cards, { y: 24, stagger: 0.04 });
  }
}

function bindBrandMatrixEvents(): void {
  const view = subEl('brands');
  if (!view) return;

  const brandSortLabels: Record<string, string> = {
    hp: 'Horsepower (High to Low)',
    name: 'Model Name (A-Z)',
    brand: 'Brand Line',
    price: 'Price (High to Low)',
  };

  // Segmented control (Grid vs List vs Matrix)
  const segEl = queryOne('.brand-view-seg', view);
  if (segEl) {
    initSegmentedControl(segEl, (newMode) => {
      const targetMode = newMode as 'grid' | 'list' | 'matrix';
      const matrixView = queryOne('#brand-matrix-view', view);
      const wrap = queryOne('#brand-pc-wrap', view);
      const cardsContainer = queryOne('#brand-cards-container', view);

      if (targetMode === 'matrix') {
        brandViewMode = 'matrix';
        if (wrap) wrap.hidden = true;
        if (matrixView) {
          matrixView.hidden = false;
        }
      } else {
        if (matrixView) matrixView.hidden = true;
        if (wrap) wrap.hidden = false;

        if (cardsContainer && (brandViewMode === 'grid' || brandViewMode === 'list')) {
          const cards = domQueryAll('.pcard', cardsContainer);
          gsap.killTweensOf(cards);
          gsap.set(cards, { clearProps: 'all' });
          const state = Flip.getState(cards);
          brandViewMode = targetMode;
          if (wrap) wrap.dataset.view = targetMode;
          Flip.from(state, {
            duration: 0.32,
            ease: 'power3.out',
            absolute: false,
            onComplete: () => gsap.set(cards, { clearProps: 'all' }),
          });
        } else {
          brandViewMode = targetMode;
          if (wrap) wrap.dataset.view = targetMode;
          const cards = domQueryAll('.pcard', cardsContainer!);
          animateCards(cards, { y: 24, stagger: 0.04 });
        }
      }
    });
  }

  // Sort dropdown menu using createCustomElement
  const sortBtn = queryOne('#btn-brand-sort', view);
  sortBtn?.addEventListener('click', (e) => {
    const target = e.currentTarget as HTMLElement;
    openNewTransferModal(target);
    createCustomElement(
      target,
      [
        { key: 'hp', label: 'Horsepower (High to Low)' },
        { key: 'name', label: 'Model Name (A-Z)' },
        { key: 'brand', label: 'Brand Line' },
        { key: 'price', label: 'Price (High to Low)' },
      ].map((opt) => ({
        label: opt.label,
        checked: opt.key === brandSort,
        onSelect: () => {
          if (brandSort !== opt.key) {
            brandSort = opt.key as any;
            brandCurrentPage = 1;
            const span = queryOne('span', target);
            if (span) span.textContent = `Sort: ${brandSortLabels[brandSort]}`;
            updateCompatibilityMatrix(true);
          }
        },
      })),
      { align: 'end' }
    );
  });

  // Needs Ballast filter toggle
  const flaggedBtn = queryOne('#brand-btn-flagged', view);
  flaggedBtn?.addEventListener('click', () => {
    brandFlaggedOnly = !brandFlaggedOnly;
    brandCurrentPage = 1;
    flaggedBtn.setAttribute('aria-pressed', String(brandFlaggedOnly));
    updateCompatibilityMatrix(true);
  });

  // Brand filter chips
  const chipsWrap = queryOne('#brand-chips', view);
  chipsWrap?.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest('[data-brand]') as HTMLElement;
    if (!btn) return;
    const brand = btn.dataset.brand || 'all';
    if (brandFilter !== brand) {
      brandFilter = brand;
      brandCurrentPage = 1;
      updateCompatibilityMatrix(true);
    }
  });

  // Live brands search & filters
  const liveBrandSearchInput = queryOne('#live-brand-search-input', view) as HTMLInputElement | null;
  liveBrandSearchInput?.addEventListener('input', (e) => {
    liveBrandSearch = (e.target as HTMLInputElement).value;
    liveBrandCurrentPage = 1;
    renderLiveBrandsDirectory();
  });
  queryOne<HTMLSelectElement>('#live-brand-tier-filter', view)?.addEventListener('change', (e) => {
    liveBrandTierFilter = ((e.target as HTMLSelectElement).value as 'all' | BrandTier) || 'all';
    liveBrandCurrentPage = 1;
    renderLiveBrandsDirectory();
  });
  queryOne<HTMLSelectElement>('#live-brand-status-filter', view)?.addEventListener('change', (e) => {
    liveBrandStatusFilter = ((e.target as HTMLSelectElement).value as 'all' | 'active' | 'inactive') || 'all';
    liveBrandCurrentPage = 1;
    renderLiveBrandsDirectory();
  });

  // Search input
  const searchInput = queryOne('#brand-search-input', view) as HTMLInputElement;
  searchInput?.addEventListener('input', (e) => {
    searchBrandQuery = (e.target as HTMLInputElement).value;
    brandCurrentPage = 1;
    updateCompatibilityMatrix(false);
  });

  // Pagination controls (live brands directory + compatibility models)
  bindPaginationControls({
    view,
    controlsSelector: '#live-brands-pgn-controls',
    onPageChange: (nextPage) => {
      animatePagedTransition({
        view,
        containerSelector: '#live-brands-grid',
        itemSelector: '[data-brand-card]',
        nextPage,
        currentPage: liveBrandCurrentPage,
        totalFiltered: getFilteredLiveBrands().length,
        pageSize: LIVE_BRAND_PAGE_SIZE,
        setPage: (p) => { liveBrandCurrentPage = p; },
        rerender: () => renderLiveBrandsDirectory(),
      });
    },
  });

  bindPaginationControls({
    view,
    controlsSelector: '#brand-pgn-controls',
    sizeSelectId: 'brand-pgn-size-select',
    getPageSize: () => brandPageSize,
    setPageSize: (sz) => { brandPageSize = sz; },
    onPageChange: transitionBrandModelsPage,
    onSizeChange: () => {
      brandCurrentPage = 1;
      updateCompatibilityMatrix(true);
    },
  });

  // Delegated click & cascade handlers on view (persist across async brand re-renders)
  const exportCompatibilityMatrixCsv = () => {
    const models = getCompatibilityModels();
    const implementsList = liveSubCategories;
    const rules = getCompatibilityRules();

    downloadCatalogCsv('machinery_compatibility', [
      ['Model', 'Brand', 'HP', 'Drive', 'PTO', 'Linkage', 'Price', ...implementsList.map((i) => i.parentName + ' / ' + i.name + ' (' + i.code + ')')],
      ...models.map((mod) => [
        mod.name, mod.brandName, mod.horsePower, mod.driveType, mod.ptoRPM, mod.hitchCategory, mod.price,
        ...implementsList.map((imp) => {
          const rule = rules.find((r) => r.modelId === mod.id && r.implementId === imp.id);
          return rule?.status || 'unrated';
        }),
      ]),
    ]);
    showToast('Machinery matrix CSV exported!', { ico: 'check' });
  };

  const updateCascadeBadge = () => {
    const cascadeBrandSel = queryOne<HTMLSelectElement>('#cascade-brand', view);
    const cascadeCatSel = queryOne<HTMLSelectElement>('#cascade-cat', view);
    const cascadeSubSel = queryOne<HTMLSelectElement>('#cascade-sub', view);
    const cascadeBadge = queryOne<HTMLElement>('#cascade-summary-badge', view);
    if (!cascadeBadge) return;
    const bText = cascadeBrandSel?.selectedOptions[0]?.textContent?.trim() || 'Any Brand';
    const cText = cascadeCatSel?.selectedOptions[0]?.textContent?.trim() || 'Any Category';
    const sText = cascadeSubSel?.selectedOptions[0]?.textContent?.trim() || 'Any Sub-category';
    cascadeBadge.textContent = `${bText} → ${cText} → ${sText}`;
  };

  const repopulateCascadeSubs = () => {
    const cascadeCatSel = queryOne<HTMLSelectElement>('#cascade-cat', view);
    const cascadeSubSel = queryOne<HTMLSelectElement>('#cascade-sub', view);
    if (!cascadeSubSel) return;
    const selectedCatId = cascadeCatSel?.value || '';
    const allSubs = getStoredSubCategories().filter((s) => String(s.parentId) === selectedCatId);
    cascadeSubSel.innerHTML = allSubs.length
      ? allSubs.map((s) => `<option value="${s.id}">${escapeHtml(s.name)} (${escapeHtml(s.code)})</option>`).join('')
      : '<option value="">No sub-categories yet</option>';
    updateCascadeBadge();
  };

  const repopulateCascadeCats = () => {
    const cascadeBrandSel = queryOne<HTMLSelectElement>('#cascade-brand', view);
    const cascadeCatSel = queryOne<HTMLSelectElement>('#cascade-cat', view);
    if (!cascadeCatSel) return;
    const selectedBrandId = cascadeBrandSel?.value || '';
    const allCats = getStoredCategories().filter((c) => String(c.brandId || '') === selectedBrandId);
    cascadeCatSel.innerHTML = allCats.length
      ? allCats.map((c) => `<option value="${c.id}">${escapeHtml(c.name)} (${escapeHtml(c.code)})</option>`).join('')
      : '<option value="">No categories linked</option>';
    repopulateCascadeSubs();
  };

  if (view.dataset.clickBound !== '1') {
    view.dataset.clickBound = '1';
    view.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;

      if (target.closest('#btn-add-brand') || target.closest('#btn-empty-add-brand')) {
        showAddEditBrandDialog();
        return;
      }

      if (target.closest('#btn-add-model')) {
        showAddEditModelDialog();
        return;
      }


      if (target.closest('#btn-export-matrix')) {
        exportCompatibilityMatrixCsv();
        return;
      }

      const toggleBrandBtn = target.closest('[data-act="toggle-brand-active"]') as HTMLButtonElement | null;
      if (toggleBrandBtn) {
        const id = Number(toggleBrandBtn.dataset.id);
        const brandTarget = liveBrands.find((b) => Number(b.id) === id);
        if (!brandTarget) return;
        const nextActive = !brandTarget.isActive;
        toggleBrandBtn.disabled = true;
        void updateAdminBrand(id, { isActive: nextActive })
          .then(async () => {
            showToast(`Brand "${brandTarget.name}" is now ${nextActive ? 'Active' : 'Inactive'}.`, { ico: 'check' });
            await syncCategoriesFromApi(true);
          })
          .catch((err: any) => {
            showToast(err?.message || 'Failed to update brand status', { ico: 'alert' });
            toggleBrandBtn.disabled = false;
          });
        return;
      }

      const viewBrandCatsBtn = target.closest('[data-act="view-brand-cats"]') as HTMLElement | null;
      if (viewBrandCatsBtn) {
        const id = viewBrandCatsBtn.dataset.id || 'all';
        catBrandFilter = id;
        spaNavigate(`/categories/list?brand=${encodeURIComponent(id)}`);
        return;
      }

      const editBrandBtn = target.closest('[data-act="edit-brand"]') as HTMLElement | null;
      if (editBrandBtn) {
        const id = Number(editBrandBtn.dataset.id);
        const brandTarget = liveBrands.find((b) => Number(b.id) === id);
        if (brandTarget) showAddEditBrandDialog(brandTarget);
        return;
      }

      const delBrandBtn = target.closest('[data-act="del-brand"]') as HTMLElement | null;
      if (delBrandBtn) {
        const id = Number(delBrandBtn.dataset.id);
        const brandTarget = liveBrands.find((b) => Number(b.id) === id);
        if (!brandTarget) return;
        void confirmDialog(
          `Delete brand "${brandTarget.name}"? Linked categories will block deletion until reassigned.`,
          'Delete Brand',
          'Delete',
          true
        ).then(async (confirmed) => {
          if (!confirmed) return;
          try {
            await deleteAdminBrand(id);
            showToast(`Deleted brand "${brandTarget.name}"`, { ico: 'check' });
            await syncCategoriesFromApi(true);
          } catch (err: any) {
            showToast(err?.message || 'Unable to delete brand (unlink categories first)', { ico: 'alert' });
          }
        });
        return;
      }

      const openMatrixBtn = target.closest('.btn-open-matrix') as HTMLElement;
      if (openMatrixBtn) {
        const modelId = openMatrixBtn.dataset.id;
        if (modelId) {
          queryOne<HTMLButtonElement>('.brand-view-seg [data-value="matrix"]', view)?.click();
          const matrixView = queryOne('#brand-matrix-view', view);
          const targetRow = queryOne(`tr[data-model-row="${modelId}"]`, matrixView);
          if (targetRow) {
            targetRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
            animatePop(targetRow);
          }
        }
        return;
      }

      const editBtn = target.closest('[data-act="edit-model"]') as HTMLElement;
      if (editBtn) {
        const modelId = editBtn.dataset.id;
        const models = getCompatibilityModels();
        const mod = models.find((m) => m.id === modelId);
        if (mod) showAddEditModelDialog(mod);
        return;
      }

      const delBtn = target.closest('[data-act="del-model"]') as HTMLElement;
      if (delBtn) {
        const modelId = delBtn.dataset.id;
        const models = getCompatibilityModels();
        const mod = models.find((m) => m.id === modelId);
        if (!mod) return;
        void confirmDialog(`Delete model "${mod.name}"?`, 'This also removes its compatibility ratings.', 'Delete', true).then(async (ok) => {
          if (!ok) return;
          try {
            await changeMatrix('models/' + mod.id, 'DELETE');
            showToast('Model deleted', { ico: 'trash' });
          } catch (err: any) {
            showToast(err.message || 'Could not delete model', { ico: 'alert' });
          }
        });
        return;
      }

    });

    view.addEventListener('change', async (e) => {
      const target = e.target as HTMLElement;
      if (target instanceof HTMLSelectElement && target.matches('[data-rule]')) {
        const { model, imp } = target.dataset;
        const status = target.value;
        const controls = view.querySelectorAll<HTMLSelectElement>('[data-rule]');
        controls.forEach(el => el.disabled = true);
        try {
          await changeMatrix(`rules/${model}/${imp}`, status ? 'PUT' : 'DELETE', status ? { status } : undefined);
          showToast(status ? 'Rating saved' : 'Rating removed', { ico: 'check' });
        } catch (err: any) {
          target.value = getCompatibilityRules().find(r => r.modelId === model && r.implementId === imp)?.status ?? '';
          showToast(err.message || 'Could not save rating', { ico: 'alert' });
        } finally {
          controls.forEach(el => el.disabled = false);
        }
        return;
      }
      if (target.id === 'cascade-brand') repopulateCascadeCats();
      else if (target.id === 'cascade-cat') repopulateCascadeSubs();
      else if (target.id === 'cascade-sub') updateCascadeBadge();
    });
  }

  updateCascadeBadge();
}

function animateBrandMatrixEntrance(): void {
  const view = subEl('brands');
  if (!view) return;
  animatePageTransition(view);
  const rows = domQueryAll('.cat-matrix tbody tr', view);
  if (rows.length) {
    gsap.fromTo(
      rows,
      { opacity: 0 },
      { opacity: 1, duration: 0.25, stagger: 0.03, clearProps: 'opacity' }
    );
  }
}

// -------------------------------------------------------------
// 4. DIALOGS & ACTIONS: ADD/EDIT CATEGORY, SUB-CATEGORY & DRAWER
// -------------------------------------------------------------
function showAddEditBrandDialog(brandToEdit?: ApiBrandItem): void {
  const modalEl = queryOne('#modal') as HTMLDialogElement;
  if (!modalEl) return;
  rescueToastBeforeModalRender();
  const isEdit = !!brandToEdit;
  let uploadedImageDataUrl: string | undefined;
  let removeImage = false;
  const existingPreviewUrl = brandToEdit?.imageUrl ? resolveCategoryImageUrl(brandToEdit.imageUrl) : '';

  modalEl.innerHTML = `
    <div class="cat-dialog">
      <header class="cat-dialog__header">
        <div class="cat-dialog__header-left">
          <h3 class="cat-dialog__title">${isEdit ? 'Edit Machinery Brand' : 'Add New Machinery Brand'}</h3>
          <p class="cat-dialog__sub">Configure OEM/partner brand metadata and 1:1 square storefront logo</p>
        </div>
        <button type="button" class="btn btn--icon btn--ghost btn-close-modal" aria-label="Close modal">${renderIcon('close')}</button>
      </header>
      <div class="cat-dialog__body">
        <div class="cat-form-group">
          <label for="brand-in-name">Brand Name *</label>
          <input type="text" id="brand-in-name" value="${brandToEdit ? escapeHtml(brandToEdit.name) : ''}" placeholder="e.g. Kubota Precision Agro" required />
        </div>
        <div class="cat-form-row">
          <div class="cat-form-group">
            <label for="brand-in-code">Brand Code</label>
            <input type="text" id="brand-in-code" value="${brandToEdit ? escapeHtml(brandToEdit.code || '') : ''}" placeholder="e.g. BRD-KUB" />
          </div>
          <div class="cat-form-group">
            <label for="brand-in-slug">URL Slug</label>
            <input type="text" id="brand-in-slug" value="${brandToEdit ? escapeHtml(brandToEdit.slug || '') : ''}" placeholder="auto-generated-if-empty" />
          </div>
        </div>
        <div class="cat-form-row">
          <div class="cat-form-group">
            <label for="brand-in-origin">Origin Country / HQ</label>
            <input type="text" id="brand-in-origin" value="${brandToEdit ? escapeHtml(brandToEdit.origin || '') : ''}" placeholder="e.g. Japan / India" />
          </div>
          <div class="cat-form-group">
            <label for="brand-in-tier">Support Tier</label>
            <select id="brand-in-tier">
              <option value="OEM" ${!brandToEdit || brandToEdit.tier === 'OEM' ? 'selected' : ''}>OEM</option>
              <option value="PARTNER" ${brandToEdit?.tier === 'PARTNER' ? 'selected' : ''}>PARTNER</option>
              <option value="COMPATIBLE" ${brandToEdit?.tier === 'COMPATIBLE' ? 'selected' : ''}>COMPATIBLE</option>
            </select>
          </div>
        </div>
        <div class="cat-form-group">
          <label for="brand-in-image">Brand Logo (1:1 Square, 200x200 to 2048x2048, max 2MB)</label>
          <input type="file" id="brand-in-image" accept="image/jpeg,image/png,image/webp" />
          <div id="brand-img-preview-wrap" style="margin-top:8px;display:flex;align-items:center;gap:12px;">
            ${existingPreviewUrl ? `<img id="brand-img-preview" src="${escapeHtml(existingPreviewUrl)}" alt="Brand logo preview" style="width:64px;height:64px;object-fit:cover;border-radius:10px;border:1px solid var(--border);" />` : '<span class="text-muted" id="brand-img-empty">No logo selected</span>'}
            ${existingPreviewUrl ? '<button type="button" class="btn btn--ghost btn--sm" id="brand-btn-remove-img">Remove Logo</button>' : ''}
          </div>
        </div>
        <div class="cat-form-group">
          <label for="brand-in-desc">Description</label>
          <textarea id="brand-in-desc" rows="2" placeholder="Primary brand overview for spare parts catalog...">${brandToEdit ? escapeHtml(brandToEdit.description || '') : ''}</textarea>
        </div>
        <div class="cat-form-row">
          <div class="cat-form-group">
            <label for="brand-in-active">Status</label>
            <select id="brand-in-active">
              <option value="true" ${!brandToEdit || brandToEdit.isActive ? 'selected' : ''}>Active</option>
              <option value="false" ${brandToEdit && !brandToEdit.isActive ? 'selected' : ''}>Inactive</option>
            </select>
          </div>
          <div class="cat-form-group">
            <label for="brand-in-sort">Sort Order</label>
            <input type="number" id="brand-in-sort" value="${brandToEdit?.sortOrder ?? 0}" min="0" />
          </div>
        </div>
      </div>
      <footer class="cat-dialog__footer">
        <button type="button" class="btn btn--ghost btn-close-modal">Cancel</button>
        <button type="button" class="btn btn--primary btn-save-brand">${isEdit ? 'Update Brand' : 'Create Brand'}</button>
      </footer>
    </div>
  `;

  modalEl.showModal();

  const fileInput = modalEl.querySelector<HTMLInputElement>('#brand-in-image');
  fileInput?.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const check = await validateCategoryImageFile(file);
    if (!check.valid || !check.dataUrl) {
      showToast(check.error || 'Logo must be a valid 1:1 square image', { ico: 'alert' });
      fileInput.value = '';
      return;
    }
    uploadedImageDataUrl = check.dataUrl;
    removeImage = false;
    const previewWrap = modalEl.querySelector('#brand-img-preview-wrap');
    if (previewWrap) {
      previewWrap.innerHTML = `<img id="brand-img-preview" src="${check.dataUrl}" alt="Brand logo preview" style="width:64px;height:64px;object-fit:cover;border-radius:10px;border:1px solid var(--border);" /><span class="text-xs">${check.width}×${check.height} (1:1 · ${((check.sizeBytes || 0) / 1024).toFixed(1)} KB)</span>`;
    }
  });

  modalEl.querySelector('#brand-btn-remove-img')?.addEventListener('click', () => {
    uploadedImageDataUrl = undefined;
    removeImage = true;
    const previewWrap = modalEl.querySelector('#brand-img-preview-wrap');
    if (previewWrap) {
      previewWrap.innerHTML = '<span class="text-muted">Logo will be removed on save</span>';
    }
  });

  const closeModal = wireCatModalDismiss(modalEl);

  modalEl.querySelector('.btn-save-brand')?.addEventListener('click', async () => {
    const saveBtn = modalEl.querySelector('.btn-save-brand') as HTMLButtonElement;
    const name = (modalEl.querySelector('#brand-in-name') as HTMLInputElement).value.trim();
    const code = (modalEl.querySelector('#brand-in-code') as HTMLInputElement).value.trim();
    const slug = (modalEl.querySelector('#brand-in-slug') as HTMLInputElement).value.trim();
    const origin = (modalEl.querySelector('#brand-in-origin') as HTMLInputElement).value.trim();
    const tier = (modalEl.querySelector('#brand-in-tier') as HTMLSelectElement).value as BrandTier;
    const description = (modalEl.querySelector('#brand-in-desc') as HTMLTextAreaElement).value.trim();
    const isActive = (modalEl.querySelector('#brand-in-active') as HTMLSelectElement).value === 'true';
    const rawSort = (modalEl.querySelector('#brand-in-sort') as HTMLInputElement).value.trim();
    const sortOrder = rawSort === '' ? 0 : Number(rawSort);

    if (!name) {
      showToast('Please enter brand name', { ico: 'alert' });
      return;
    }

    const payload: Record<string, any> = {
      name,
      code: code || (isEdit ? null : undefined),
      slug: slug || undefined,
      origin: origin || (isEdit ? null : undefined),
      tier,
      description: description || (isEdit ? null : undefined),
      isActive,
      sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
      ...(uploadedImageDataUrl ? { imageDataUrl: uploadedImageDataUrl } : {}),
      ...(isEdit && removeImage && !uploadedImageDataUrl ? { clearImage: true } : {}),
    };

    try {
      saveBtn.disabled = true;
      if (isEdit && brandToEdit) {
        await updateAdminBrand(Number(brandToEdit.id), payload);
        showToast(`Updated brand "${name}"`, { ico: 'check' });
      } else {
        await createAdminBrand(payload as CreateBrandInput);
        showToast(`Created brand "${name}"`, { ico: 'check' });
      }
      closeModal();
      await syncCategoriesFromApi(true);
    } catch (err: any) {
      showToast(err?.message || 'Failed to save brand', { ico: 'alert' });
    } finally {
      saveBtn.disabled = false;
    }
  });
}

function slugifyCategoryName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

function generateCategoryCode(name: string): string {
  const words = name
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9\s]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return '';
  let token = words[0];
  if (token.length < 3 && words.length > 1) {
    token = `${token}${words[1]}`;
  }
  return `CAT-${token.slice(0, 6)}`;
}

const CATEGORY_ICON_OPTIONS: Array<{ id: string; label: string }> = [
  { id: 'tractor', label: 'Tractor' },
  { id: 'truck', label: 'Haulage' },
  { id: 'harvester', label: 'Harvester' },
  { id: 'layers', label: 'Tillers' },
  { id: 'sprayer', label: 'Sprayer' },
  { id: 'gear', label: 'Spares' },
  { id: 'box', label: 'Implement' },
  { id: 'grid', label: 'General' },
];

const CATEGORY_ACCENT_PALETTE = ['#009140', '#0284c7', '#d97706', '#dc2626', '#475569'];

function showAddEditCategoryDialog(catToEdit?: MainCategory): void {
  const modalEl = queryOne('#modal') as HTMLDialogElement;
  if (!modalEl) return;
  rescueToastBeforeModalRender();
  const isEdit = !!catToEdit;
  const hasRealExistingImg = Boolean(catToEdit?.bannerUrl && !catToEdit.bannerUrl.includes('/brand/'));
  const existingExternalUrl =
    catToEdit?.bannerUrl && /^https?:\/\//i.test(catToEdit.bannerUrl) && !catToEdit.bannerUrl.includes('/api/v1/categories/')
      ? catToEdit.bannerUrl
      : '';
  const activeBanner = hasRealExistingImg ? catToEdit?.bannerUrl || '' : '';
  let activeColor = catToEdit?.accentColor || '#009140';
  let activeIcon = catToEdit?.icon || 'tractor';
  if (activeIcon === 'drop') activeIcon = 'sprayer';
  const currentBrandId = catToEdit?.brandId
    ? String(catToEdit.brandId)
    : !isEdit && catBrandFilter !== 'all'
      ? catBrandFilter
      : '';
  const initialMediaTab: 'upload' | 'url' = existingExternalUrl ? 'url' : 'upload';
  const initialDesc = catToEdit?.description || '';
  const initialCode = catToEdit?.code || '';
  const initialSlug = catToEdit?.slug || '';
  const previewOrder = catToEdit?.order || getStoredCategories().length + 1;

  modalEl.innerHTML = `
    <div class="cat-dialog cat-dialog--studio" style="--cat-accent:${escapeHtml(activeColor)};">
      <header class="cat-dialog__header">
        <div class="cat-dialog__header-left">
          <h3 class="cat-dialog__title">${isEdit ? 'Edit Machinery Category' : 'Add New Machinery Category'}</h3>
          <p class="cat-dialog__sub">Configure category basics, media, visibility and storefront theme</p>
        </div>
        <button type="button" class="btn btn--icon btn--ghost btn-close-modal" aria-label="Close modal">${renderIcon('close')}</button>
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
                  value="${catToEdit ? escapeHtml(catToEdit.name) : ''}"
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
                  ${liveBrands.map((b) => `<option value="${b.id}" ${String(b.id) === currentBrandId ? 'selected' : ''}>${escapeHtml(b.name)}${b.code ? ` (${escapeHtml(b.code)})` : ''}</option>`).join('')}
                </select>
                <div class="cat-field-msg">Optional OEM or partner brand link</div>
              </div>
            </div>

            <div class="cat-form-group">
              <div class="cat-field-label-row">
                <label for="cat-in-desc">Description</label>
                <span class="cat-char-count" id="cat-desc-count">${initialDesc.length}/160</span>
              </div>
              <textarea
                id="cat-in-desc"
                rows="3"
                maxlength="160"
                placeholder="Short summary of machinery & spare parts in this category..."
              >${escapeHtml(initialDesc)}</textarea>
            </div>
          </section>

          <!-- Section 2: Media & Icon -->
          <section class="cat-section">
            <div class="cat-section__head">
              <h4 class="cat-section__title">Media &amp; Icon</h4>
              <div class="cat-media-tabs" role="tablist" aria-label="Category image source">
                <button type="button" class="cat-media-tab ${initialMediaTab === 'upload' ? 'is-active' : ''}" data-media-tab="upload" role="tab" aria-selected="${initialMediaTab === 'upload'}">Upload</button>
                <button type="button" class="cat-media-tab ${initialMediaTab === 'url' ? 'is-active' : ''}" data-media-tab="url" role="tab" aria-selected="${initialMediaTab === 'url'}">URL</button>
              </div>
            </div>

            <div class="cat-form-row cat-media-row">
              <!-- Drag & Drop / URL Image Panel -->
              <div class="cat-form-group">
                <label>Category Image (1:1)</label>
                <input type="file" id="cat-in-file" accept="image/jpeg,image/png,image/webp" hidden />

                <div class="cat-dropzone" id="cat-dropzone" tabindex="0" role="button" aria-label="Upload 1:1 category image" style="display:${initialMediaTab === 'upload' ? 'flex' : 'none'};">
                  <div class="cat-dropzone__empty" id="cat-dz-empty" style="display:${activeBanner ? 'none' : 'flex'}; flex-direction:column; align-items:center; gap:5px;">
                    <span class="cat-dropzone__icon">${renderIcon('upload')}</span>
                    <span class="cat-dropzone__title">Drop 1:1 image or click to upload</span>
                    <span class="cat-dropzone__hint">200×200 – 2048×2048 px · Max 2 MB</span>
                  </div>
                  <div class="cat-dropzone__preview" id="cat-dz-preview" style="display:${activeBanner ? 'flex' : 'none'};">
                    <img id="cat-img-preview" src="${escapeHtml(activeBanner)}" alt="Category 1:1 preview" />
                    <div class="cat-dropzone__meta">
                      <div class="cat-img-status" id="cat-img-status">${isEdit && hasRealExistingImg ? 'Current 1:1 image active' : '200×200 – 2048×2048 px · Max 2 MB'}</div>
                      <div class="cat-dropzone__actions">
                        <button type="button" class="btn btn--ghost btn--xs" id="cat-btn-change-img">Change</button>
                        <button type="button" class="btn btn--ghost btn--xs" id="cat-btn-remove-img">Remove</button>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="cat-url-panel" id="cat-url-panel" style="display:${initialMediaTab === 'url' ? 'flex' : 'none'};">
                  <input type="url" id="cat-in-banner" value="${escapeHtml(existingExternalUrl)}" placeholder="https://example.com/category-square.jpg" />
                  <div class="cat-url-preview-mini">
                    <img id="cat-url-preview-img" src="${escapeHtml(existingExternalUrl)}" alt="External URL preview" style="display:${existingExternalUrl ? 'block' : 'none'};" />
                    <div class="cat-field-msg" id="cat-url-msg">Paste a direct https:// 1:1 square image link</div>
                  </div>
                </div>
              </div>

              <!-- Visual Icon Grid -->
              <div class="cat-form-group">
                <label>Fallback Icon</label>
                <div class="cat-icon-grid" id="cat-icon-grid" role="radiogroup" aria-label="Category icon">
                  ${CATEGORY_ICON_OPTIONS.map(
                    (opt) => `
                    <button
                      type="button"
                      class="cat-icon-tile ${activeIcon === opt.id ? 'is-selected' : ''}"
                      data-icon="${opt.id}"
                      role="radio"
                      aria-checked="${activeIcon === opt.id}"
                      title="${opt.label}"
                    >
                      ${renderIcon(opt.id)}
                      <span>${opt.label}</span>
                    </button>
                  `
                  ).join('')}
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
                  <input type="checkbox" id="cat-in-active" role="switch" ${catToEdit?.active !== false ? 'checked' : ''} />
                  <span class="cat-switch__track"></span>
                </span>
              </label>

              <label class="cat-toggle-card" for="cat-in-featured">
                <div class="cat-toggle-card__text">
                  <span class="cat-toggle-card__title">Feature on Home</span>
                  <span class="cat-toggle-card__sub">Highlight in home screen spotlight</span>
                </div>
                <span class="cat-switch">
                  <input type="checkbox" id="cat-in-featured" role="switch" ${catToEdit?.featured !== false ? 'checked' : ''} />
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
                ${CATEGORY_ACCENT_PALETTE.map(
                  (col) => `
                  <button
                    type="button"
                    class="cat-swatch-btn ${activeColor.toLowerCase() === col ? 'is-active' : ''}"
                    data-color="${col}"
                    style="background:${col}; --swatch-col:${col};"
                    title="${col}"
                    aria-label="Accent ${col}"
                    aria-checked="${activeColor.toLowerCase() === col}"
                  >
                    ${renderIcon('check')}
                  </button>
                `
                ).join('')}
              </div>

              <label class="cat-custom-color" for="cat-in-color" title="Choose custom hex accent color">
                <input type="color" id="cat-in-color" value="${escapeHtml(activeColor)}" />
                <span class="cat-custom-color__hex" id="cat-color-preview">${escapeHtml(activeColor.toUpperCase())}</span>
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
              <span class="cat-advanced__auto-pill" id="cat-adv-summary">${initialCode || initialSlug ? `${escapeHtml(initialCode || 'AUTO')} · /${escapeHtml(initialSlug || 'auto-slug')}` : 'Auto-generated from name'}</span>
            </summary>
            <div class="cat-advanced__body">
              <div class="cat-form-row">
                <div class="cat-form-group">
                  <label for="cat-in-code">Category Code</label>
                  <input type="text" id="cat-in-code" value="${escapeHtml(initialCode)}" placeholder="Auto e.g. CAT-LASER" />
                </div>
                <div class="cat-form-group">
                  <label for="cat-in-slug">URL Slug</label>
                  <input type="text" id="cat-in-slug" value="${escapeHtml(initialSlug)}" placeholder="Auto e.g. laser-land-levelers" />
                </div>
              </div>
            </div>
          </details>
        </div>

        <!-- Right Pane: Live Storefront Preview -->
        <aside class="cat-studio-preview" aria-label="Live category card preview">
          <div class="cat-preview-head">
            <span class="cat-preview-label">Live Preview</span>
            <span class="tag" id="cat-prev-order" style="--c:${escapeHtml(activeColor)};">#${previewOrder} Storefront</span>
          </div>

          <div class="cat-preview-card">
            <div class="cat-preview-card__photo" id="cat-prev-photo">
              <img id="cat-prev-img" src="${escapeHtml(activeBanner)}" alt="Live category preview" style="display:${activeBanner ? 'block' : 'none'};" />
              <div class="cat-preview-card__icon-fallback" id="cat-prev-icon-wrap" style="display:${activeBanner ? 'none' : 'flex'};">
                <span id="cat-prev-icon">${renderIcon(activeIcon)}</span>
              </div>
              <span class="cat-preview-card__flag">
                <span class="spill" id="cat-prev-code" style="--c:${escapeHtml(activeColor)};">${escapeHtml(initialCode || 'CAT-NEW')}</span>
              </span>
              <div class="cat-preview-card__badges">
                <span class="cat-preview-chip cat-preview-chip--featured" id="cat-prev-featured" style="display:${catToEdit?.featured !== false ? 'inline-flex' : 'none'};">★ Featured</span>
              </div>
            </div>

            <div class="cat-preview-card__body">
              <div class="cat-preview-card__title" id="cat-prev-title">${catToEdit ? escapeHtml(catToEdit.name) : 'Category Name'}</div>
              <div class="cat-preview-card__meta" id="cat-prev-meta">/${escapeHtml(initialSlug || 'category-slug')}</div>
              <div class="cat-preview-card__desc" id="cat-prev-desc">${initialDesc ? escapeHtml(initialDesc) : 'Description preview will appear here as you type.'}</div>
            </div>

            <div class="cat-preview-card__foot">
              <span class="cat-preview-status ${catToEdit?.active !== false ? 'is-on' : 'is-off'}" id="cat-prev-status">${catToEdit?.active !== false ? '● Active in App' : '○ Hidden'}</span>
              <span class="cat-section__sub" id="cat-prev-brand-pill">Universal</span>
            </div>
          </div>
        </aside>
      </div>

      <footer class="cat-dialog__footer">
        <button type="button" class="btn btn--ghost btn-close-modal">Cancel</button>
        <button type="button" class="btn btn--primary btn-save-cat" ${!catToEdit?.name?.trim() ? 'disabled' : ''}>
          ${renderIcon('check')}<span>${isEdit ? 'Save Changes' : 'Create Category'}</span>
        </button>
      </footer>
    </div>
  `;

  modalEl.showModal();
  gsap.fromTo(
    modalEl,
    { opacity: 0, y: 16, scale: 0.97 },
    { opacity: 1, y: 0, scale: 1, duration: 0.32, ease: 'back.out(1.4)', clearProps: 'transform' }
  );

  // Elements & state
  const dialogRoot = modalEl.querySelector('.cat-dialog--studio') as HTMLElement;
  const saveBtn = modalEl.querySelector('.btn-save-cat') as HTMLButtonElement;
  const nameInput = modalEl.querySelector('#cat-in-name') as HTMLInputElement;
  const nameMsg = modalEl.querySelector('#cat-name-msg') as HTMLElement;
  const brandSelect = modalEl.querySelector('#cat-in-brand') as HTMLSelectElement;
  const descInput = modalEl.querySelector('#cat-in-desc') as HTMLTextAreaElement;
  const descCount = modalEl.querySelector('#cat-desc-count') as HTMLElement;
  const codeInput = modalEl.querySelector('#cat-in-code') as HTMLInputElement;
  const slugInput = modalEl.querySelector('#cat-in-slug') as HTMLInputElement;
  const advSummary = modalEl.querySelector('#cat-adv-summary') as HTMLElement;
  const activeToggle = modalEl.querySelector('#cat-in-active') as HTMLInputElement;
  const featuredToggle = modalEl.querySelector('#cat-in-featured') as HTMLInputElement;

  const fileInput = modalEl.querySelector('#cat-in-file') as HTMLInputElement;
  const dropzone = modalEl.querySelector('#cat-dropzone') as HTMLElement;
  const dzEmpty = modalEl.querySelector('#cat-dz-empty') as HTMLElement;
  const dzPreview = modalEl.querySelector('#cat-dz-preview') as HTMLElement;
  const previewImg = modalEl.querySelector('#cat-img-preview') as HTMLImageElement;
  const statusEl = modalEl.querySelector('#cat-img-status') as HTMLElement;
  const bannerInput = modalEl.querySelector('#cat-in-banner') as HTMLInputElement;
  const urlPanel = modalEl.querySelector('#cat-url-panel') as HTMLElement;
  const urlPreviewImg = modalEl.querySelector('#cat-url-preview-img') as HTMLImageElement;
  const urlMsg = modalEl.querySelector('#cat-url-msg') as HTMLElement;

  const prevOrderEl = modalEl.querySelector('#cat-prev-order') as HTMLElement;
  const prevImg = modalEl.querySelector('#cat-prev-img') as HTMLImageElement;
  const prevIconWrap = modalEl.querySelector('#cat-prev-icon-wrap') as HTMLElement;
  const prevIconEl = modalEl.querySelector('#cat-prev-icon') as HTMLElement;
  const prevCodeEl = modalEl.querySelector('#cat-prev-code') as HTMLElement;
  const prevFeaturedEl = modalEl.querySelector('#cat-prev-featured') as HTMLElement;
  const prevTitleEl = modalEl.querySelector('#cat-prev-title') as HTMLElement;
  const prevMetaEl = modalEl.querySelector('#cat-prev-meta') as HTMLElement;
  const prevDescEl = modalEl.querySelector('#cat-prev-desc') as HTMLElement;
  const prevStatusEl = modalEl.querySelector('#cat-prev-status') as HTMLElement;
  const prevBrandPillEl = modalEl.querySelector('#cat-prev-brand-pill') as HTMLElement;

  let uploadedImageDataUrl: string | null = null;
  let imageUrlChanged = false;
  let removeImage = false;
  let currentPreviewSrc = activeBanner;
  let codeManuallyEdited = isEdit && Boolean(initialCode);
  let slugManuallyEdited = isEdit && Boolean(initialSlug);
  let nameTouched = false;

  const updatePreviewCard = (): void => {
    const rawName = nameInput.value.trim();
    const resolvedSlug = slugInput.value.trim() || slugifyCategoryName(rawName) || 'category-slug';
    const resolvedCode = codeInput.value.trim() || generateCategoryCode(rawName) || 'CAT-NEW';
    const selectedOpt = brandSelect.selectedOptions?.[0];
    const brandLabel = brandSelect.value ? (selectedOpt?.textContent || '').replace(/\s*\([^)]*\)\s*$/, '').trim() : '';

    if (dialogRoot) dialogRoot.style.setProperty('--cat-accent', activeColor);
    if (prevOrderEl) prevOrderEl.style.setProperty('--c', activeColor);
    if (prevCodeEl) {
      prevCodeEl.style.setProperty('--c', activeColor);
      prevCodeEl.textContent = resolvedCode;
    }
    if (advSummary) {
      advSummary.textContent = rawName || codeInput.value.trim() || slugInput.value.trim()
        ? `${resolvedCode} · /${resolvedSlug}`
        : 'Auto-generated from name';
    }
    if (prevTitleEl) prevTitleEl.textContent = rawName || 'Category Name';
    if (prevMetaEl) prevMetaEl.textContent = brandLabel ? `${brandLabel} · /${resolvedSlug}` : `/${resolvedSlug}`;
    if (prevBrandPillEl) prevBrandPillEl.textContent = brandLabel || 'Universal';
    if (prevDescEl) {
      prevDescEl.textContent = descInput.value.trim() || 'Description preview will appear here as you type.';
    }
    if (prevIconEl) prevIconEl.innerHTML = renderIcon(activeIcon);
    if (prevImg && prevIconWrap) {
      prevImg.src = currentPreviewSrc;
      prevImg.style.display = currentPreviewSrc ? 'block' : 'none';
      prevIconWrap.style.display = currentPreviewSrc ? 'none' : 'flex';
    }
    if (prevFeaturedEl) {
      prevFeaturedEl.style.display = featuredToggle.checked ? 'inline-flex' : 'none';
    }
    if (prevStatusEl) {
      prevStatusEl.className = `cat-preview-status ${activeToggle.checked ? 'is-on' : 'is-off'}`;
      prevStatusEl.textContent = activeToggle.checked ? '● Active in App' : '○ Hidden';
    }
  };

  const validateFormState = (showErrors = false): boolean => {
    const trimmedName = nameInput.value.trim();
    const nameValid = trimmedName.length >= 2;
    const rawUrl = bannerInput.value.trim();
    const urlValid = !rawUrl || /^https:\/\//i.test(rawUrl);

    if (showErrors || nameTouched) {
      nameInput.classList.toggle('is-invalid', !nameValid);
      if (nameMsg) {
        if (!trimmedName) {
          nameMsg.textContent = 'Category name is required';
          nameMsg.classList.add('is-error');
        } else if (!nameValid) {
          nameMsg.textContent = 'Enter at least 2 characters';
          nameMsg.classList.add('is-error');
        } else {
          nameMsg.textContent = 'Shown in app navigation & storefront cards';
          nameMsg.classList.remove('is-error');
        }
      }
    }

    if (urlMsg) {
      if (rawUrl && !urlValid) {
        bannerInput.classList.add('is-invalid');
        urlMsg.textContent = 'URL must start with https://';
        urlMsg.classList.add('is-error');
      } else {
        bannerInput.classList.remove('is-invalid');
        urlMsg.textContent = 'Paste a direct https:// 1:1 square image link';
        urlMsg.classList.remove('is-error');
      }
    }

    const canSave = nameValid && urlValid;
    if (saveBtn) saveBtn.disabled = !canSave;
    return canSave;
  };

  const setDropzonePreview = (src: string, statusText?: string, statusColor = ''): void => {
    currentPreviewSrc = src;
    if (previewImg) {
      previewImg.src = src;
    }
    if (dzEmpty && dzPreview) {
      dzEmpty.style.display = src ? 'none' : 'flex';
      dzPreview.style.display = src ? 'flex' : 'none';
    }
    if (statusEl && statusText !== undefined) {
      statusEl.textContent = statusText;
      statusEl.style.color = statusColor;
    }
    updatePreviewCard();
  };

  const handleSelectedFile = async (file: File | undefined): Promise<void> => {
    if (!file) return;
    const check = await validateCategoryImageFile(file);
    if (!check.valid || !check.dataUrl) {
      uploadedImageDataUrl = null;
      if (statusEl) {
        statusEl.textContent = `❌ ${check.error || 'Invalid 1:1 image'}`;
        statusEl.style.color = '#dc2626';
      }
      fileInput.value = '';
      showToast(check.error || 'Category image must be 1:1 square (200–2048 px)', { ico: 'alert' });
      return;
    }
    uploadedImageDataUrl = check.dataUrl;
    removeImage = false;
    if (bannerInput) bannerInput.value = '';
    if (urlPreviewImg) urlPreviewImg.style.display = 'none';
    setDropzonePreview(
      check.dataUrl,
      `✅ ${check.width}×${check.height} px · ${((check.sizeBytes || 0) / 1024).toFixed(1)} KB`,
      '#15803d'
    );
  };

  // Name -> Auto Code + Slug + Validation
  nameInput.addEventListener('input', () => {
    if (!codeManuallyEdited) {
      codeInput.value = generateCategoryCode(nameInput.value);
    }
    if (!slugManuallyEdited) {
      slugInput.value = slugifyCategoryName(nameInput.value);
    }
    validateFormState(false);
    updatePreviewCard();
  });

  nameInput.addEventListener('blur', () => {
    nameTouched = true;
    validateFormState(true);
  });

  codeInput.addEventListener('input', () => {
    codeManuallyEdited = codeInput.value.trim().length > 0;
    updatePreviewCard();
  });

  slugInput.addEventListener('input', () => {
    slugManuallyEdited = slugInput.value.trim().length > 0;
    updatePreviewCard();
  });

  const advBox = modalEl.querySelector('#cat-advanced-box') as HTMLDetailsElement | null;
  advBox?.addEventListener('toggle', () => {
    if (advBox.open) {
      advBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  });

  brandSelect.addEventListener('change', updatePreviewCard);
  activeToggle.addEventListener('change', updatePreviewCard);
  featuredToggle.addEventListener('change', updatePreviewCard);

  descInput.addEventListener('input', () => {
    const len = descInput.value.length;
    if (descCount) {
      descCount.textContent = `${len}/160`;
      descCount.classList.toggle('is-near', len >= 140);
    }
    updatePreviewCard();
  });

  // Media Upload | URL tabs
  modalEl.querySelectorAll<HTMLButtonElement>('[data-media-tab]').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      const target = tabBtn.dataset.mediaTab === 'url' ? 'url' : 'upload';
      modalEl.querySelectorAll<HTMLButtonElement>('[data-media-tab]').forEach((b) => {
        const isOn = b === tabBtn;
        b.classList.toggle('is-active', isOn);
        b.setAttribute('aria-selected', String(isOn));
      });
      if (dropzone) dropzone.style.display = target === 'upload' ? 'flex' : 'none';
      if (urlPanel) urlPanel.style.display = target === 'url' ? 'flex' : 'none';
    });
  });

  // Drag & drop + click on dropzone
  dropzone?.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('#cat-btn-remove-img')) return;
    fileInput?.click();
  });
  dropzone?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInput?.click();
    }
  });
  dropzone?.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('is-dragover');
  });
  dropzone?.addEventListener('dragleave', () => {
    dropzone.classList.remove('is-dragover');
  });
  dropzone?.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('is-dragover');
    const dropped = e.dataTransfer?.files?.[0];
    void handleSelectedFile(dropped);
  });

  fileInput?.addEventListener('change', () => {
    void handleSelectedFile(fileInput.files?.[0]);
  });

  modalEl.querySelector('#cat-btn-change-img')?.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput?.click();
  });

  modalEl.querySelector('#cat-btn-remove-img')?.addEventListener('click', (e) => {
    e.stopPropagation();
    uploadedImageDataUrl = null;
    removeImage = true;
    imageUrlChanged = false;
    if (fileInput) fileInput.value = '';
    if (bannerInput) bannerInput.value = '';
    if (urlPreviewImg) urlPreviewImg.style.display = 'none';
    setDropzonePreview('', '200×200 – 2048×2048 px · Max 2 MB', '');
    validateFormState(false);
  });

  bannerInput?.addEventListener('input', () => {
    uploadedImageDataUrl = null;
    removeImage = false;
    imageUrlChanged = true;
    const val = bannerInput.value.trim();
    if (/^https:\/\//i.test(val)) {
      if (urlPreviewImg) {
        urlPreviewImg.src = val;
        urlPreviewImg.style.display = 'block';
      }
      setDropzonePreview(val);
    } else {
      if (urlPreviewImg) urlPreviewImg.style.display = 'none';
      const fallback = !val && hasRealExistingImg ? catToEdit?.bannerUrl || '' : '';
      setDropzonePreview(fallback);
    }
    validateFormState(false);
  });

  // Visual Icon Grid
  modalEl.querySelectorAll<HTMLButtonElement>('.cat-icon-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      activeIcon = tile.dataset.icon || 'grid';
      modalEl.querySelectorAll<HTMLButtonElement>('.cat-icon-tile').forEach((t) => {
        const selected = t === tile;
        t.classList.toggle('is-selected', selected);
        t.setAttribute('aria-checked', String(selected));
      });
      updatePreviewCard();
    });
  });

  // Color swatches + custom color picker
  const colorInput = modalEl.querySelector('#cat-in-color') as HTMLInputElement;
  const colorPreview = modalEl.querySelector('#cat-color-preview') as HTMLElement;
  const syncAccentColor = (hex: string): void => {
    activeColor = hex;
    if (colorInput) colorInput.value = hex;
    if (colorPreview) colorPreview.textContent = hex.toUpperCase();
    modalEl.querySelectorAll<HTMLButtonElement>('.cat-swatch-btn').forEach((btn) => {
      const match = (btn.dataset.color || '').toLowerCase() === hex.toLowerCase();
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-checked', String(match));
    });
    updatePreviewCard();
  };

  modalEl.querySelectorAll<HTMLButtonElement>('.cat-swatch-btn').forEach((chip) => {
    chip.addEventListener('click', () => {
      syncAccentColor(chip.dataset.color || '#009140');
    });
  });

  colorInput?.addEventListener('input', () => {
    syncAccentColor(colorInput.value);
  });

  updatePreviewCard();
  validateFormState(false);

  // Close handlers
  const closeModal = wireCatModalDismiss(modalEl);

  saveBtn?.addEventListener('click', async () => {
    nameTouched = true;
    if (!validateFormState(true)) {
      nameInput.focus();
      return;
    }

    const rawBrandId = brandSelect?.value || '';
    const brandId = rawBrandId ? Number(rawBrandId) : null;
    const name = nameInput.value.trim();
    const code = codeInput.value.trim();
    const slug = slugInput.value.trim();
    const desc = descInput.value.trim();
    const banner = bannerInput.value.trim();
    const isActive = activeToggle.checked;
    const isFeatured = featuredToggle.checked;

    const payload: Record<string, any> = {
      brandId,
      name,
      code: code || (isEdit ? null : undefined),
      slug: slug || undefined,
      description: desc || null,
      icon: activeIcon || 'grid',
      accentColor: activeColor || '#009140',
      isActive,
      isFeatured,
    };

    if (uploadedImageDataUrl) {
      payload.imageDataUrl = uploadedImageDataUrl;
    } else if (isEdit && removeImage) {
      payload.clearImage = true;
    } else if (banner) {
      payload.imageUrl = banner;
    } else if (isEdit && imageUrlChanged && !banner) {
      payload.imageUrl = null;
    }

    if (!isEdit) {
      payload.sortOrder = Math.min(9999, Math.max(0, ...liveCategories.map((c) => c.order)) + 1);
    }

    try {
      saveBtn.disabled = true;
      if (isEdit) {
        await updateAdminCategory(Number(catToEdit.id), payload);
        showToast('Category updated successfully!', { ico: 'check' });
      } else {
        const created = await createAdminCategory(payload as any);
        catFilter = 'all';
        catFeaturedOnly = false;
        searchCategoryQuery = '';
        if (catBrandFilter !== 'all' && String(created.brandId || '') !== String(catBrandFilter)) {
          catBrandFilter = 'all';
          setCatalogFilterParam('brand', 'all');
        }
        showToast(`Category "${created.name}" created!`, { ico: 'check' });
      }
      closeModal();
      await syncCategoriesFromApi(true);
    } catch (err: any) {
      showToast(err?.message || 'Failed to save category', { ico: 'alert' });
    } finally {
      validateFormState(false);
    }
  });
}

function showAddEditSubCategoryDialog(subToEdit?: SubCategory): void {
  const modalEl = queryOne('#modal') as HTMLDialogElement;
  if (!modalEl) return;
  rescueToastBeforeModalRender();
  const isEdit = !!subToEdit;
  const cats = getStoredCategories();
  const defaultParentId = subToEdit?.parentId || (subParentFilter !== 'all' ? subParentFilter : '');
  const initialParent = cats.find((c) => c.id === defaultParentId);
  const initialBrandFilter = initialParent?.brandId ? String(initialParent.brandId) : '';
  const visibleCats = initialBrandFilter
    ? cats.filter((c) => String(c.brandId || '') === initialBrandFilter)
    : cats;
  const existingSubImg = subToEdit?.bannerUrl || '';

  modalEl.innerHTML = `
    <div class="cat-dialog">
      <header class="cat-dialog__header">
        <div class="cat-dialog__header-left">
          <h3 class="cat-dialog__title">${isEdit ? 'Edit Sub-Category & Implement' : 'Add New Sub-Category'}</h3>
          <p class="cat-dialog__sub">Define implement types, attachment specs, and power requirements</p>
        </div>
        <button type="button" class="btn btn--icon btn--ghost btn-close-modal" aria-label="Close modal">${renderIcon('close')}</button>
      </header>
      <div class="cat-dialog__body">
        <div class="cat-form-group">
          <label for="sub-in-brand-filter">Filter by Brand (Optional)</label>
          <select id="sub-in-brand-filter">
            <option value="">All Brands</option>
            ${liveBrands.map((b) => `<option value="${b.id}" ${String(b.id) === initialBrandFilter ? 'selected' : ''}>${escapeHtml(b.name)}${b.code ? ` (${escapeHtml(b.code)})` : ''}</option>`).join('')}
          </select>
        </div>
        <div class="cat-form-group">
          <label for="sub-in-parent">Parent Category *</label>
          <select id="sub-in-parent">
            ${(visibleCats.length ? visibleCats : cats).map((c) => `<option value="${c.id}" ${c.id === defaultParentId ? 'selected' : ''}>${escapeHtml(c.name)} (${c.code})</option>`).join('')}
          </select>
        </div>

        <div class="cat-form-group">
          <label for="sub-in-name">Sub-Category Name *</label>
          <input type="text" id="sub-in-name" value="${subToEdit ? escapeHtml(subToEdit.name) : ''}" placeholder="e.g. Heavy 4WD Field Tractors" required />
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="cat-form-group">
            <label for="sub-in-code">Sub Code</label>
            <input type="text" id="sub-in-code" value="${subToEdit ? escapeHtml(subToEdit.code) : ''}" placeholder="e.g. SUB-TRAC-01" />
          </div>
          <div class="cat-form-group">
            <label for="sub-in-hp">Recommended HP Range</label>
            <input type="text" id="sub-in-hp" value="${subToEdit?.minHPRange ? escapeHtml(subToEdit.minHPRange) : ''}" placeholder="e.g. 55-90 HP" />
          </div>
        </div>

        <div class="cat-form-group">
          <label for="sub-in-imp">Implement / Attachment Hitch Type</label>
          <input type="text" id="sub-in-imp" value="${subToEdit ? escapeHtml(subToEdit.implementType) : ''}" placeholder="e.g. Cat-2 Three Point Hitch" />
        </div>

        <div class="cat-form-group">
          <label for="sub-in-desc">Description</label>
          <textarea id="sub-in-desc" rows="2" placeholder="Summary for catalog filtering...">${subToEdit ? escapeHtml(subToEdit.description) : ''}</textarea>
        </div>

        <div class="cat-form-group">
          <label for="sub-in-file">Sub-Category Image (Optional 1:1 Square · 200×200–2048×2048 px · Max 2 MB)</label>
          <div style="display:flex; gap:12px; align-items:center;">
            ${
              existingSubImg
                ? `<img id="sub-img-preview" src="${escapeHtml(existingSubImg)}" alt="Sub-category preview" style="width:56px;height:56px;object-fit:cover;border-radius:10px;border:1px solid var(--border);flex-shrink:0;" onerror="this.style.display='none'" />`
                : `<img id="sub-img-preview" src="" alt="Preview" style="width:56px;height:56px;object-fit:cover;border-radius:10px;border:1px solid var(--border);flex-shrink:0;display:none;" />`
            }
            <div style="flex:1;min-width:0;">
              <input type="file" id="sub-in-file" accept="image/jpeg,image/png,image/webp" />
              <div id="sub-img-status" style="font-size:12px; margin-top:4px; color:var(--muted, #64748b);">${existingSubImg ? 'Current 1:1 sub-category image active' : 'Optional 1:1 square image for mobile sub-category tile'}</div>
            </div>
            ${isEdit && existingSubImg ? '<button type="button" class="btn btn--ghost btn--xs" id="sub-btn-remove-img">Remove</button>' : ''}
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="cat-form-group">
            <label for="sub-in-status">Storefront Status</label>
            <select id="sub-in-status">
              <option value="true" ${subToEdit?.active !== false ? 'selected' : ''}>🟢 Live on Storefront</option>
              <option value="false" ${subToEdit?.active === false ? 'selected' : ''}>⚪ Draft / Hidden</option>
            </select>
          </div>
          <div class="cat-form-group">
            <label for="sub-in-order">Display Order</label>
            <input type="number" id="sub-in-order" value="${subToEdit ? subToEdit.order : 0}" min="0" max="999" />
          </div>
        </div>
      </div>
      <footer class="cat-dialog__footer">
        <button type="button" class="btn btn--ghost btn-close-modal">Cancel</button>
        <button type="button" class="btn btn--primary btn-save-sub">
          ${renderIcon('check')}<span>${isEdit ? 'Save Changes' : 'Create Sub-Category'}</span>
        </button>
      </footer>
    </div>
  `;

  modalEl.showModal();
  gsap.fromTo(
    modalEl,
    { opacity: 0, y: 16, scale: 0.97 },
    { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(1.4)', clearProps: 'transform' }
  );

  const closeModal = wireCatModalDismiss(modalEl);

  const subBrandFilterEl = modalEl.querySelector('#sub-in-brand-filter') as HTMLSelectElement | null;
  const subParentSelEl = modalEl.querySelector('#sub-in-parent') as HTMLSelectElement | null;
  subBrandFilterEl?.addEventListener('change', () => {
    if (!subParentSelEl) return;
    const bId = subBrandFilterEl.value;
    const prevSelected = subParentSelEl.value;
    const filtered = bId ? cats.filter((c) => String(c.brandId || '') === bId) : cats;
    subParentSelEl.innerHTML = filtered.length
      ? filtered
          .map(
            (c) =>
              `<option value="${c.id}" ${prevSelected === c.id ? 'selected' : ''}>${escapeHtml(c.name)} (${escapeHtml(c.code)})</option>`
          )
          .join('')
      : '<option value="">No categories under this brand</option>';
  });

  let subImageDataUrl: string | null = null;
  let removeSubImage = false;
  const subFileInput = modalEl.querySelector('#sub-in-file') as HTMLInputElement;
  const subImgStatus = modalEl.querySelector('#sub-img-status') as HTMLElement;
  const subImgPreview = modalEl.querySelector('#sub-img-preview') as HTMLImageElement | null;

  subFileInput?.addEventListener('change', async () => {
    const file = subFileInput.files?.[0];
    if (!file) return;
    const check = await validateCategoryImageFile(file);
    if (!check.valid || !check.dataUrl) {
      subImageDataUrl = null;
      if (subImgStatus) {
        subImgStatus.textContent = `❌ ${check.error || 'Invalid 1:1 image'}`;
        subImgStatus.style.color = '#dc2626';
      }
      subFileInput.value = '';
      showToast(check.error || 'Sub-category image must be 1:1 square', { ico: 'alert' });
      return;
    }
    subImageDataUrl = check.dataUrl;
    removeSubImage = false;
    if (subImgPreview) {
      subImgPreview.src = check.dataUrl;
      subImgPreview.style.display = 'block';
    }
    if (subImgStatus) {
      subImgStatus.textContent = `✅ Valid 1:1 image (${check.width}×${check.height} px · ${((check.sizeBytes || 0) / 1024).toFixed(1)} KB)`;
      subImgStatus.style.color = '#15803d';
    }
  });

  modalEl.querySelector('#sub-btn-remove-img')?.addEventListener('click', () => {
    subImageDataUrl = null;
    removeSubImage = true;
    if (subFileInput) subFileInput.value = '';
    if (subImgPreview) subImgPreview.style.display = 'none';
    if (subImgStatus) {
      subImgStatus.textContent = 'Image will be cleared on save';
      subImgStatus.style.color = '#b45309';
    }
  });

  modalEl.querySelector('.btn-save-sub')?.addEventListener('click', async () => {
    const saveBtn = modalEl.querySelector('.btn-save-sub') as HTMLButtonElement;
    const parentId = (modalEl.querySelector('#sub-in-parent') as HTMLSelectElement).value;
    const name = (modalEl.querySelector('#sub-in-name') as HTMLInputElement).value.trim();
    const code = (modalEl.querySelector('#sub-in-code') as HTMLInputElement).value.trim();
    const hp = (modalEl.querySelector('#sub-in-hp') as HTMLInputElement).value.trim();
    const imp = (modalEl.querySelector('#sub-in-imp') as HTMLInputElement).value.trim();
    const desc = (modalEl.querySelector('#sub-in-desc') as HTMLTextAreaElement).value.trim();
    const active = (modalEl.querySelector('#sub-in-status') as HTMLSelectElement).value === 'true';
    const rawOrder = (modalEl.querySelector('#sub-in-order') as HTMLInputElement).value.trim();
    const order = rawOrder === '' ? 0 : Number(rawOrder);

    if (!parentId) {
      showToast('Please select a parent category first', { ico: 'alert' });
      return;
    }
    if (!name) {
      showToast('Please enter sub-category name', { ico: 'alert' });
      return;
    }

    const payload: Record<string, any> = {
      categoryId: Number(parentId),
      name,
      code: code || (isEdit ? null : undefined),
      minHPRange: hp || null,
      implementType: imp || null,
      description: desc || null,
      isActive: active,
      sortOrder: Number.isFinite(order) && order >= 0 ? order : 0,
    };
    if (subImageDataUrl) {
      payload.imageDataUrl = subImageDataUrl;
    } else if (isEdit && removeSubImage) {
      payload.clearImage = true;
    }

    try {
      if (saveBtn) saveBtn.disabled = true;
      if (isEdit) {
        await updateAdminSubcategory(Number(subToEdit.id), payload);
        showToast('Sub-category updated!', { ico: 'check' });
      } else {
        const created = await createAdminSubcategory(payload as any);
        subParentFilter = parentId;
        setCatalogFilterParam('parent', subParentFilter);
        subActiveOnly = false;
        searchSubQuery = '';
        subCurrentPage = 1;
        showToast(`Sub-category "${created.name}" added!`, { ico: 'check' });
      }
      closeModal();
      await syncCategoriesFromApi(true);
    } catch (err: any) {
      showToast(err?.message || 'Failed to save sub-category', { ico: 'alert' });
    } finally {
      if (saveBtn) saveBtn.disabled = false;
    }
  });
}

function showAddEditModelDialog(modelToEdit?: MachineryModel): void {
  const modalEl = queryOne('#modal') as HTMLDialogElement;
  if (!modalEl) return;
  rescueToastBeforeModalRender();
  const isEdit = !!modelToEdit;
  const activeImage = modelToEdit?.imageUrl || '';
  const mergedBrandChoices = liveBrands.map(b => ({ id: String(b.id), name: b.name }));
  if (!mergedBrandChoices.length) {
    showToast('Create a catalog brand first', { ico: 'alert' });
    return;
  }

  modalEl.innerHTML = `
    <div class="cat-dialog">
      <header class="cat-dialog__header">
        <div class="cat-dialog__header-left">
          <h3 class="cat-dialog__title">${isEdit ? 'Edit Machinery Model' : 'Register Machinery Model'}</h3>
          <p class="cat-dialog__sub">Enter the specifications for this model</p>
        </div>
        <button type="button" class="btn btn--icon btn--ghost btn-close-modal" aria-label="Close modal">${renderIcon('close')}</button>
      </header>
      <div class="cat-dialog__body">
        <!-- Model Name -->
        <div class="cat-form-group">
          <label for="mod-in-name">Model Name *</label>
          <input type="text" id="mod-in-name" value="${modelToEdit ? escapeHtml(modelToEdit.name) : ''}" placeholder="e.g. Vels 60HP 4WD Super Agro" required />
        </div>

        <!-- Brand & Model Code -->
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="cat-form-group">
            <label for="mod-in-brand">Brand Line *</label>
            <select id="mod-in-brand">
              ${mergedBrandChoices.map((b) => `<option value="${escapeHtml(b.id)}" ${modelToEdit?.brandId === b.id ? 'selected' : ''}>${escapeHtml(b.name)}</option>`).join('')}
            </select>
          </div>
          <div class="cat-form-group">
            <label for="mod-in-code">Model Code *</label>
            <input type="text" id="mod-in-code" value="${modelToEdit ? escapeHtml(modelToEdit.modelCode) : ''}" placeholder="e.g. VELS-60-4WD" />
          </div>
        </div>

        <!-- Specs: 2x2 Clean Grid -->
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="cat-form-group">
            <label for="mod-in-hp">Power Rating (HP)</label>
            <input type="number" id="mod-in-hp" value="${modelToEdit ? modelToEdit.horsePower : ''}" required min="10" max="250" />
          </div>
          <div class="cat-form-group">
            <label for="mod-in-drive">Chassis Drive Type</label>
            <select id="mod-in-drive">
              <option value="4WD" ${modelToEdit?.driveType === '4WD' || !modelToEdit ? 'selected' : ''}>4WD (All-Wheel Drive)</option>
              <option value="2WD" ${modelToEdit?.driveType === '2WD' ? 'selected' : ''}>2WD (Rear Drive)</option>
            </select>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="cat-form-group">
            <label for="mod-in-pto">PTO Output Speed</label>
            <select id="mod-in-pto">
              <option value="540" ${modelToEdit?.ptoRPM === 540 || !modelToEdit ? 'selected' : ''}>540 RPM Standard</option>
              <option value="1000" ${modelToEdit?.ptoRPM === 1000 ? 'selected' : ''}>1000 RPM High Torque</option>
            </select>
          </div>
          <div class="cat-form-group">
            <label for="mod-in-hitch">Three-Point Hitch Category</label>
            <select id="mod-in-hitch">
              <option value="Cat-1" ${modelToEdit?.hitchCategory === 'Cat-1' ? 'selected' : ''}>Cat-1 Linkage (Compact)</option>
              <option value="Cat-2" ${modelToEdit?.hitchCategory === 'Cat-2' || !modelToEdit ? 'selected' : ''}>Cat-2 Linkage (Standard Agro)</option>
              <option value="Cat-3" ${modelToEdit?.hitchCategory === 'Cat-3' ? 'selected' : ''}>Cat-3 Linkage (Heavy / Combine)</option>
            </select>
          </div>
        </div>

        <!-- Price -->
        <div class="cat-form-group">
          <label for="mod-in-price">Ex-Showroom Price (INR ₹)</label>
          <input type="number" id="mod-in-price" value="${modelToEdit ? modelToEdit.price : ''}" step="0.01" required min="0" />
        </div>

        <!-- Machinery Image URL (Optional) -->
        <div class="cat-form-group cat-img-picker">
          <label for="mod-in-image">Machinery Image URL (Optional)</label>
          <input type="text" id="mod-in-image" value="${escapeHtml(activeImage)}" placeholder="Optional https:// image URL" />
        </div>
      </div>
      <footer class="cat-dialog__footer">
        <button type="button" class="btn btn--ghost btn-close-modal">Cancel</button>
        <button type="button" class="btn btn--primary btn-save-mod">
          ${renderIcon('check')}<span>${isEdit ? 'Save Changes' : 'Register Model'}</span>
        </button>
      </footer>
    </div>
  `;

  modalEl.showModal();
  gsap.fromTo(
    modalEl,
    { opacity: 0, y: 16, scale: 0.97 },
    { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(1.4)', clearProps: 'transform' }
  );

  const closeModal = wireCatModalDismiss(modalEl);

  const save = modalEl.querySelector<HTMLButtonElement>('.btn-save-mod')!;
  save.addEventListener('click', async () => {
    const name = (modalEl.querySelector('#mod-in-name') as HTMLInputElement).value.trim();
    const brandId = (modalEl.querySelector('#mod-in-brand') as HTMLSelectElement).value;
    const modelCode = (modalEl.querySelector('#mod-in-code') as HTMLInputElement).value.trim();
    const hp = Number((modalEl.querySelector('#mod-in-hp') as HTMLInputElement).value);
    const drive = (modalEl.querySelector('#mod-in-drive') as HTMLSelectElement).value as '2WD' | '4WD';
    const pto = Number((modalEl.querySelector('#mod-in-pto') as HTMLSelectElement).value) || 540;
    const hitch = (modalEl.querySelector('#mod-in-hitch') as HTMLSelectElement).value as any;
    const price = Number((modalEl.querySelector('#mod-in-price') as HTMLInputElement).value);
    const imageUrl = (modalEl.querySelector('#mod-in-image') as HTMLInputElement).value.trim();

    if (!brandId || !name || !modelCode) {
      showToast('Brand, name and model code are required', { ico: 'alert' });
      return;
    }
    const invalid = modalEl.querySelector<HTMLInputElement>('input:invalid');
    if (invalid) return void invalid.reportValidity();
    save.disabled = true;
    try {
      await changeMatrix(modelToEdit ? 'models/' + modelToEdit.id : 'models', modelToEdit ? 'PUT' : 'POST', {
        brandId, name, modelCode, horsePower: hp, driveType: drive, ptoRPM: pto, hitchCategory: hitch, price, imageUrl: imageUrl || null,
      });
      if (save.isConnected) closeModal();
      brandFilter = 'all';
      brandFlaggedOnly = false;
      searchBrandQuery = '';
      brandCurrentPage = 1;
      refreshBrandView();
      showToast(isEdit ? 'Model updated' : 'Model created', { ico: 'check' });
    } catch (err: any) {
      showToast(err.message || 'Could not save model', { ico: 'alert' });
    } finally {
      save.disabled = false;
    }
  });
}

function showSubCategoryProductsDrawer(subId: string): void {
  const subs = getStoredSubCategories();
  const sub = subs.find((s) => s.id === subId);
  if (!sub) return;

  const html = `
    <header class="d-head">
      ${renderTag('layers', 'ocean')}
      <div>
        <h2 class="d-head__title">${escapeHtml(sub.name)}</h2>
        <p class="d-head__sub">${escapeHtml(sub.parentName)} · <span class="mono">${escapeHtml(sub.code)}</span></p>
      </div>
    </header>

    <div class="d-body" style="padding: 16px 20px; display: flex; flex-direction: column; gap: 16px;">
      <!-- Spec info card -->
      <div class="card" style="padding: 14px 16px; background: var(--surface-2); border-radius: 12px;">
        <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
          <span style="font-size:12px; color:var(--muted); font-weight:700;">HITCH / IMPLEMENT</span>
          <b>${escapeHtml(sub.implementType)}</b>
        </div>
        <div style="display:flex; justify-content:space-between;">
          <span style="font-size:12px; color:var(--muted); font-weight:700;">HORSEPOWER RANGE</span>
          <b>${escapeHtml(sub.minHPRange || 'All Categories')}</b>
        </div>
      </div>

      <p style="font-size: 13px; color: var(--muted); margin: 0;">${escapeHtml(sub.description)}</p>

      <h4 id="sub-drawer-prods-title" style="margin: 0; font-size: 14px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted);">
        Mapped Storefront SKUs (${sub.productCount || 0})
      </h4>

      <div id="sub-drawer-prods-list" style="display: flex; flex-direction: column; gap: 8px;">
        <div class="card" style="padding: 16px; text-align:center; color:var(--muted); font-size:13px;">Loading mapped products…</div>
      </div>

      <button type="button" class="btn btn--primary" id="btn-assign-prods" style="margin-top: 10px;">
        ${renderIcon('plus')}Manage Products in Catalog
      </button>
    </div>
  `;

  openDrawer(html);
  queryOne('#btn-assign-prods')?.addEventListener('click', () => {
    closeDrawer();
    spaNavigate(`/products/catalog?categoryId=${encodeURIComponent(sub.parentId)}&subcategoryId=${encodeURIComponent(sub.id)}`);
  });

  const listEl = document.querySelector('#sub-drawer-prods-list');
  const titleEl = document.querySelector('#sub-drawer-prods-title');
  void listAdminProducts({ subcategoryId: Number(sub.id) })
    .then((items: ApiProductItem[]) => {
      if (!listEl?.isConnected) return;
      if (titleEl) {
        titleEl.textContent = `Mapped Storefront SKUs (${items.length})`;
      }

      if (!items.length) {
        listEl.innerHTML = `<div class="card" style="padding: 16px; text-align:center; color:var(--muted); font-size:13px;">No products mapped directly to "${escapeHtml(sub.name)}" yet.</div>`;
        return;
      }
      listEl.innerHTML = items
        .map((p) => {
          const thumbSrc = resolveCategoryImageUrl(p.imageUrl);
          return `
            <div class="card" style="padding: 10px 14px; display: flex; align-items: center; justify-content: space-between; gap:10px; border-radius: 10px;">
              <div style="display: flex; align-items: center; gap: 10px; min-width:0;">
                <span class="thumb thumb--sm" style="width:40px;height:40px;border-radius:8px;overflow:hidden;flex-shrink:0;">
                  ${renderImageOrIconHtml(thumbSrc, p.name, 'box', '#64748b', 'width:100%;height:100%;object-fit:cover;')}
                </span>
                <div style="min-width:0;">
                  <b style="font-size: 13.5px; display: block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(p.name)}</b>
                  <small style="color: var(--muted); font-size: 11px;">${escapeHtml(p.sku)} · ${formatMoney(p.sellingPrice)} · ${p.stockQty} units</small>
                </div>
              </div>
              <a href="/products/item/${p.id}" class="btn btn--ghost btn--xs" data-drawer-prod>View SKU</a>
            </div>
          `;
        })
        .join('');
    })
    .catch(() => {

      if (listEl) {
        listEl.innerHTML = `<div class="card" style="padding: 16px; text-align:center; color:var(--bad, #dc2626); font-size:13px;">Unable to load mapped products right now.</div>`;
      }
    });
}

// -------------------------------------------------------------
// 5. LIFECYCLE & ROUTER EXPORT
// -------------------------------------------------------------
export const page = {
  title: 'Machinery Categories & Brands — Vels Agro Admin',

  mount(el: HTMLElement) {
    containerEl = el;
    containerEl.innerHTML = `
      <div data-sub="list" hidden></div>
      <div data-sub="sub" hidden></div>
      <div data-sub="brands" hidden></div>
    `;

    // Mount subtab 1: list
    const listView = subEl('list');
    if (listView) {
      listView.innerHTML = renderMainCategoriesSubtabHTML();
      updateMainCategoriesGrid();
      bindMainCategoriesEvents();
    }

    // Mount subtab 2: sub
    const subView = subEl('sub');
    if (subView) {
      subView.innerHTML = renderSubCategoriesSubtabHTML();
      updateSubCategoriesTable();
      bindSubCategoriesEvents();
    }

    // Mount subtab 3: brands
    const brandsView = subEl('brands');
    if (brandsView) {
      brandsView.innerHTML = renderBrandCompatibilitySubtabHTML();
      updateCompatibilityMatrix();
      bindBrandMatrixEvents();
    }

    void syncCategoriesFromApi(true);
  },

  enter({ params }: { params?: string[]; same?: boolean } = {}) {
    const sub = SUBTABS.includes(params?.[0] || '') ? params![0] : 'list';
    currentSubtab = sub;

    // Support query params from HTML5 search or hash e.g. ?parent=1 or ?brand=1
    const qs = new URLSearchParams(window.location.search || (window.location.hash.split('?')[1] || ''));
    const parentParam = qs.get('parent');
    if (sub === 'sub' && parentParam) {
      searchSubQuery = '';
      subActiveOnly = false;
      subParentFilter = parentParam;
      subCurrentPage = 1;
    } else if (sub === 'sub') {
      subParentFilter = 'all';
      subCurrentPage = 1;
    }
    const brandParam = qs.get('brand');
    if (sub === 'list' && brandParam) {
      searchCategoryQuery = '';
      catFilter = 'all';
      catFeaturedOnly = false;
      catBrandFilter = brandParam;
      catCurrentPage = 1;
    } else if (sub === 'list') {
      catBrandFilter = 'all';
      catCurrentPage = 1;
    }

    SUBTABS.forEach((s) => {
      const v = subEl(s);
      if (v) v.hidden = s !== sub;
    });

    if (sub === 'list') {
      updateMainCategoriesGrid();
      void syncCategoriesFromApi(true);
      animateCategoriesEntrance();
    } else if (sub === 'sub') {
      updateSubCategoriesTable();
      void syncCategoriesFromApi(true);
      animateSubCategoriesEntrance();
    } else if (sub === 'brands') {
      updateCompatibilityMatrix();
      void syncCategoriesFromApi(true);
      animateBrandMatrixEntrance();
    }
  },

  leave() {
    closeDrawer();
  },
};

export const CategoriesFeature = page;
export default page;
