import {
  escapeHtml,
  BATCH_STATUS_TONES,
  formatRelativeDay,
  store,
  ACTIVE_ORDER_STAGES,
  getAlertItems,
  showToast,
  confirmDialog,
  closeDrawer,
  getActiveOrdersForLocation,
  ONE_DAY_MS,
  renderEmptyState,
  getTotalStockUnits,
  queryOne,
  animatePageTransition,
  domQuery,
  getTotalRetailValue,
  findProductById,
  CATEGORY_TONES,
  formatProductFullName,
  renderAvatar,
  motionDuration,
  findBatchById,
  renderTag,
  startOfToday,
  formatNumber,
  openDrawer,
  formatDate,
  getAvailableLocations,
  bindModalDismiss,
  getAvailableSuppliers,
  getMaterialStock,
  formatRelativeTime,
  getExpiringBatches,
  openMoveStockModal,
  formatInt,
  releaseBatch,
  findLocationById,
  formatMoney,
  updateBatchStatus,
  openNewTransferModal,
  renderProgressBar,
  animateRows,
  openQuickCreateModal,
  getLowStockProducts,
  Flip,
  formatPercent,
  openNewOrderModal,
  findMemberById,
  renderFilterBar,
  openMakeBatchModal,
  daysUntilExpiry,
  animateCards,
  formatShortDate,
  formatFileSize,
  exportStockCsv,
  exportDataBackup,
  formatMoneyRound,
  findMaterialById,
  pluralize,
  adjustStock,
  generateDateSeries,
  animateMagneticElement,
  renderIconButton,
  isProductLowStock,
  animatePop,
  highlightSearchMatch,
  gsap,
  renderPill,
  domQueryAll,
  renderIcon,
  getOutOfStockProducts,
  bindMagnetic,
  createCustomElement,
  openStockAdjustModal,
  findCustomerById,
  isHoverCapable,
  renderPageHeader,
  ANIMATION_FLAGS,
  openNewBatchModal,
  renderSegmentedControl,
  renderProductThumb,
  getProductStock,
  renderOrderStatusBadge,
  initSegmentedControl,
  STOCK_MOVE_REASON_NAMES,
} from "../../main.ts";
import { createLineChart } from "../../shared/widgets/charts.ts";
import "../categories/categories.css";
import {
  listAdminProducts,
  getAdminProductById,
  createAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
  adjustProductStock,
  addProductImage,
  deleteProductImage,
  reorderProductImages,
  resolveCategoryImageUrl,
  validateCategoryImageFile,
  ApiProductItem,
} from "../../core/api/productService";
import {
  listAdminBrands,
  listAdminCategories,
  ApiBrandItem,
  ApiCategoryItem,
} from "../../core/api/categoryService";
import { navigateTo } from "../../core/router";

let liveProducts: ApiProductItem[] = [];
let liveCatalogBrands: ApiBrandItem[] = [];
let liveCatalogCategories: ApiCategoryItem[] = [];
let isSyncingProducts = false;
let liveSubFilter = 'all';
let liveBrandFilter = 'all';
let k;
let A = `catalog`;
const j = new Set();
const M = (e) => domQuery(`:scope > [data-sub="${e}"]`, k);
const N = (e) => domQuery(`[data-k="${e}"]`, k);
const P = (e) => !!k && !k.hidden && A === e;
const rt = {
  dc: `pine`,
  lab: `ocean`,
  shop: `ochre`,
};
const it = {
  dc: `warehouse`,
  lab: `flask`,
  shop: `store`,
};
const at = {
  production: [`flask`, `ocean`],
  sale: [`truck`, `pine`],
  transfer: [`swap`, `teal`],
  return: [`return`, `sky`],
  adjust: [`edit`, `ochre`],
  count: [`clipCheck`, `sage`],
  receipt: [`cart`, `ochre`],
};
const ot = (e) => {
  if (e.kind === `dc`) {
    return `DC`;
  }
  if (e.kind === `lab`) {
    return `Lab`;
  }
  return `Shop`;
};
const st = (e) => Math.max(0, Math.min(1, e));
const ct = (ref) => /^[A-Z]{1,4}-?\d/.test(ref);
const lt = (e, t) => {
  if (getOutOfStockProducts(e) || t < 14) {
    return `rose`;
  }
  if (t < 30) {
    return `ochre`;
  }
  if (isFinite(t)) {
    return `sage`;
  }
  return `slate`;
};
const ut = (e) => {
  if (isFinite(e)) {
    return st(e / 90);
  }
  return 1;
};
const dt = (e) => {
  if (isFinite(e)) {
    return `${formatInt(Math.max(0, e))} d`;
  }
  return `No sales`;
};
const F = (e) => {
  if (getOutOfStockProducts(e)) {
    return `out`;
  }
  if (isProductLowStock(e)) {
    return `low`;
  }
  return ``;
};
const ft = (e) => {
  if (getOutOfStockProducts(e)) {
    return renderPill(`Out at DC`, `rose`, `alert`);
  }
  if (isProductLowStock(e)) {
    return renderPill(`Running low`, `ochre`);
  }
  return ``;
};
const I = (e, t, n = ``) =>
  `<span class="meter__fill" ${n} data-v="${st(e)}" style="--c:var(--${t});transform:scaleX(${st(e)})"></span>`;
function pt(e, t, n) {
  if (e instanceof HTMLElement) {
    if (n) {
      e.style.setProperty(`--c`, `var(--${n})`);
    }
    e.dataset.v = String(st(t));
    gsap.to(e, {
      scaleX: st(t),
      duration: motionDuration(0.75),
      ease: `power3.inOut`,
      overwrite: true,
    });
  }
}
function mt(e, t = 0) {
  if (e.length) {
    gsap.fromTo(
      e,
      {
        scaleX: 0,
      },
      {
        scaleX: (e, t) => Number(t.dataset.v ?? 0),
        duration: motionDuration(1.1),
        ease: `power3.inOut`,
        stagger: motionDuration(0.018),
        delay: motionDuration(t),
        overwrite: true,
      }
    );
  }
}
function L(e, t) {
  if (!(!e || e.textContent === t)) {
    e.textContent = t;
    getAvailableSuppliers(e);
  }
}
function ht(e, t, n) {
  t.forEach((t) => {
    let r = queryOne(`[data-stat="${t.key}"]`, e);
    if (!r) {
      return;
    }
    let i = queryOne(`b[data-count]`, r);
    if (i && Number(i.dataset.count) !== t.value) {
      if (n) {
        renderFilterBar(i, t.value);
        getAvailableSuppliers(queryOne(`.stat__value`, r));
      } else {
        i.dataset.count = String(t.value);
      }
    }
    let a = queryOne(`.badge`, r);
    if (a && t.badge) {
      a.textContent = t.badge;
      a.className = `badge badge--${t.tone ?? `plain`}`;
    }
  });
}
function gt(e, from) {
  let n = findBatchById(e);
  if (n) {
    openQuickCreateModal({
      title: `Put ${n.lot} on hold`,
      sub: `Its units come off sale until QA releases the lot again.`,
      from,
      submit: `Hold lot`,
      fields: [
        {
          name: `note`,
          label: `Reason`,
          wide: true,
          required: true,
          value: `Customer complaint — checking the retained sample`,
          placeholder: `What QA is checking`,
        },
      ],
      onSubmit: (t) => {
        X = e;
        ln = e;
        updateBatchStatus(e, t.note);
      },
    });
  }
}
function _t(e) {
  if (e.status === `quarantine`) {
    return `<a class="btn btn--primary btn--xs" href="/products/batches/${e.id}">${renderIcon(`shield`)}QA &amp; release</a>`;
  }
  if (e.status === `hold`) {
    return `<button type="button" class="btn btn--soft btn--xs" data-rel="${e.id}">${renderIcon(`shield`)}Release</button>`;
  }
  if (e.status === `released` && e.left > 0 && daysUntilExpiry(e) > 0) {
    return `<button type="button" class="btn btn--ghost btn--xs" data-hold="${e.id}">${renderIcon(`pause`)}Hold</button>`;
  }
  return ``;
}
const R = (e) => {
  if (e.status === `released` && daysUntilExpiry(e) <= 0) {
    return `expired`;
  }
  return e.status;
};
const vt = (e) => {
  let t = daysUntilExpiry(e);
  if (t < 30) {
    return `rose`;
  }
  if (t < 90) {
    return `ochre`;
  }
  return `sage`;
};
const AGRO_CATEGORIES = ['Tractors', 'Harvesters', 'Tillers', 'Sprayers', 'Spares', 'Implements'];

const yt = [
  [`order`, `Priority`, `Storefront priority`],
  [`name`, `Name`, `Name, A to Z`],
  [`stock`, `Stock`, `Most stock first`],
  [`price_desc`, `Price ↓`, `Highest price`],
  [`price_asc`, `Price ↑`, `Lowest price`],
];
let z = `all`;
let B = `grid`;
let V = `order`;
let bt = ``;
let H = false;
let xt = 0;
let St = null;
let U = null;

function getFilteredLiveProducts(applyCat = true): ApiProductItem[] {
  const q = bt.trim().toLowerCase();
  const filtered = liveProducts.filter((p) => {
    if (liveBrandFilter !== 'all' && String(p.brandId || '') !== liveBrandFilter) return false;
    if (applyCat && z !== 'all' && String(p.categoryId) !== z) return false;
    if (applyCat && liveSubFilter !== 'all' && String(p.subcategoryId || '') !== liveSubFilter) return false;
    if (H && p.stockStatus === 'in_stock') return false;
    if (!q) return true;
    const hay = [
      p.name,
      p.sku,
      p.partNumber,
      p.modelCode,
      p.brandName,
      p.categoryName,
      p.subcategoryName,
      p.compatibleModels,
      p.hsnCode,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });

  filtered.sort((a, b) => {
    if (V === 'stock') return b.stockQty - a.stockQty;
    if (V === 'price_desc') return b.sellingPrice - a.sellingPrice;
    if (V === 'price_asc') return a.sellingPrice - b.sellingPrice;
    if (V === 'name') return a.name.localeCompare(b.name, 'en', { numeric: true });
    return (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.id - b.id;
  });
  return filtered;
}

function rescueProdToast(): void {
  const toastEl = document.querySelector<HTMLElement>('.toast');
  if (toastEl && toastEl.parentElement !== document.body) {
    document.body.appendChild(toastEl);
  }
}

let activeProductsSyncPromise: Promise<void> | null = null;

function getCategoriesForBrand(brandIdStr: string): ApiCategoryItem[] {
  if (!brandIdStr) return liveCatalogCategories;
  const strict = liveCatalogCategories.filter((c) => String(c.brandId || '') === brandIdStr);
  if (strict.length) return strict;
  return liveCatalogCategories.filter((c) => !c.brandId);
}

async function syncProductsCatalogFromApi(animate = false): Promise<void> {
  if (activeProductsSyncPromise) return activeProductsSyncPromise;
  isSyncingProducts = true;
  activeProductsSyncPromise = (async () => {
    try {
      const [prods, brands, cats] = await Promise.all([
        listAdminProducts(),
        listAdminBrands().catch(() => []),
        listAdminCategories().catch(() => []),
      ]);
      liveProducts = prods;
      liveCatalogBrands = brands;
      liveCatalogCategories = cats;
      isSyncingProducts = false;
      const lowCount = liveProducts.filter((p) => p.stockStatus !== 'in_stock').length;
      window.dispatchEvent(new CustomEvent('vels:live-products-count', { detail: { lowCount } }));
      if (k && j.has('catalog')) {
        Ot();
        if (animate) Pt();
      }
      if (P('item') && G) {
        const updated = liveProducts.find((item) => String(item.id) === String(G));
        if (updated) {
          renderLiveProductItemPage(updated);
        }
      }
    } catch (err: any) {
      isSyncingProducts = false;
      showToast(err?.message || 'Failed to sync products catalog from server', { ico: 'alert' });
      if (k && j.has('catalog')) {
        Ot();
      }
    } finally {
      isSyncingProducts = false;
      activeProductsSyncPromise = null;
    }
  })();
  return activeProductsSyncPromise;
}

function formatSpecsText(specs: ApiProductItem['specifications']): string {
  if (!specs) return '';
  if (Array.isArray(specs)) {
    return specs.map((s) => `${s.label}: ${s.value}`).join('\n');
  }
  return Object.entries(specs)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');
}

function parseSpecsText(raw: string): Array<{ label: string; value: string }> | null {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) return null;
  const items: Array<{ label: string; value: string }> = [];
  for (const line of lines) {
    const idx = line.indexOf(':');
    if (idx > 0) {
      const label = line.slice(0, idx).trim();
      const value = line.slice(idx + 1).trim();
      if (label && value) items.push({ label, value });
    } else {
      items.push({ label: 'Spec', value: line });
    }
  }
  return items.length ? items : null;
}

function Et() {
  const activeCount = liveProducts.filter((p) => p.isActive).length;
  const lowCount = liveProducts.filter((p) => p.stockStatus !== 'in_stock').length;
  const totalUnits = liveProducts.reduce((sum, p) => sum + (p.stockQty || 0), 0);
  const totalValue = liveProducts.reduce((sum, p) => sum + (p.sellingPrice || 0) * (p.stockQty || 0), 0);

  return [
    {
      key: `skus`,
      icon: `box`,
      label: `Direct Products`,
      value: activeCount,
      badge: `${liveCatalogCategories.length} ${liveCatalogCategories.length === 1 ? 'category' : 'categories'} · ${pluralize(liveCatalogBrands.length || 1, 'brand')}`,
      tone: `plain`,
      ico: `pine`,
    },
    {
      key: `units`,
      icon: `boxes`,
      label: `Units on hand`,
      value: totalUnits,
      ico: `teal`,
      badge: `Direct Stock · No Variants`,
      tone: `plain`,
    },
    {
      key: `retail`,
      icon: `tag`,
      label: `Catalog stock value`,
      value: totalValue,
      fmt: `money`,
      ico: `ochre`,
    },
    {
      key: `low`,
      icon: `alert`,
      label: `Low / out of stock`,
      value: lowCount,
      badge: lowCount ? `${lowCount} product(s) need restock` : `All products stocked`,
      tone: lowCount ? `bad` : `good`,
      ico: `rose`,
    },
  ];
}
// -------------------------------------------------------------
// ADD / EDIT DIRECT PRODUCT MODAL (Brand -> Category -> Subcategory -> Product)
// -------------------------------------------------------------
async function showAddEditAgroProductModal(prodToEdit?: ApiProductItem): Promise<void> {
  const modalEl = queryOne('#modal') as HTMLDialogElement;
  if (!modalEl) return;
  if (!liveCatalogCategories.length || !liveCatalogBrands.length) {
    await syncProductsCatalogFromApi(false);
  }
  rescueProdToast();
  const isEdit = !!prodToEdit;

  const defaultBrandId = prodToEdit?.brandId
    ? String(prodToEdit.brandId)
    : liveCatalogBrands[0]
      ? String(liveCatalogBrands[0].id)
      : '';
  let catsForSelect = getCategoriesForBrand(defaultBrandId);
  if (prodToEdit?.categoryId && !catsForSelect.some((c) => String(c.id) === String(prodToEdit.categoryId))) {
    const matched = liveCatalogCategories.find((c) => String(c.id) === String(prodToEdit.categoryId));
    catsForSelect = matched ? [matched, ...catsForSelect] : liveCatalogCategories;
  }
  const defaultCatId = prodToEdit?.categoryId
    ? String(prodToEdit.categoryId)
    : catsForSelect[0]
      ? String(catsForSelect[0].id)
      : '';
  const selectedCatObj = liveCatalogCategories.find((c) => String(c.id) === defaultCatId);
  const subsForSelect = selectedCatObj?.subcategories || [];
  const defaultSubId = prodToEdit?.subcategoryId ? String(prodToEdit.subcategoryId) : '';

  const previewUrl = prodToEdit?.imageUrl ? resolveCategoryImageUrl(prodToEdit.imageUrl) : '';
  let uploadedImageDataUrl: string | undefined;

  modalEl.innerHTML = `
    <div class="cat-dialog agro-prod-dialog">
      <header class="cat-dialog__header">
        <div class="cat-dialog__header-left">
          <h3 class="cat-dialog__title">${isEdit ? 'Edit Vels Product' : 'Add New Product'}</h3>
          <p class="cat-dialog__sub">Cascade Brand → Category → Sub-category → Product (No Variants, 1:1 DB Images)</p>
        </div>
        <button type="button" class="btn btn--icon btn--ghost btn-close-modal" aria-label="Close modal">${renderIcon('close')}</button>
      </header>
      <div class="cat-dialog__body">
        <!-- 1. Cascading Hierarchy: Brand -> Category -> Sub-category -->
        <div class="agro-grid-3">
          <div class="cat-form-group">
            <label for="prod-in-brand">1. Brand</label>
            <select id="prod-in-brand">
              ${
                liveCatalogBrands.length
                  ? liveCatalogBrands
                      .map(
                        (b) =>
                          `<option value="${b.id}" ${String(b.id) === defaultBrandId ? 'selected' : ''}>${escapeHtml(b.name)} (${b.tier})</option>`
                      )
                      .join('')
                  : '<option value="">Vels (Default)</option>'
              }
            </select>
          </div>
          <div class="cat-form-group">
            <label for="prod-in-cat">2. Category *</label>
            <select id="prod-in-cat" required>
              ${
                catsForSelect.length
                  ? catsForSelect
                      .map(
                        (c) =>
                          `<option value="${c.id}" ${String(c.id) === defaultCatId ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
                      )
                      .join('')
                  : prodToEdit?.categoryId
                    ? `<option value="${prodToEdit.categoryId}" selected>${escapeHtml(prodToEdit.categoryName || `Category #${prodToEdit.categoryId}`)}</option>`
                    : '<option value="">Create a category first</option>'
              }
            </select>
          </div>
          <div class="cat-form-group">
            <label for="prod-in-subcat">3. Sub-category</label>
            <select id="prod-in-subcat">
              <option value="">None / General</option>
              ${subsForSelect
                .map(
                  (s) =>
                    `<option value="${s.id}" ${String(s.id) === defaultSubId ? 'selected' : ''}>${escapeHtml(s.name)}</option>`
                )
                .join('')}
            </select>
          </div>
        </div>

        <!-- 2. Identity -->
        <div class="cat-form-group">
          <label for="prod-in-name">Product Name *</label>
          <input type="text" id="prod-in-name" value="${prodToEdit ? escapeHtml(prodToEdit.name) : ''}" placeholder="e.g. Vels Titanium RH Planting Claw Assembly" required />
        </div>

        <div class="agro-grid-3">
          <div class="cat-form-group">
            <label for="prod-in-sku">SKU *</label>
            <input type="text" id="prod-in-sku" value="${prodToEdit ? escapeHtml(prodToEdit.sku) : `VA-${Date.now().toString().slice(-6)}`}" placeholder="e.g. VA-CLW-001" required />
          </div>
          <div class="cat-form-group">
            <label for="prod-in-part">OEM Part Number</label>
            <input type="text" id="prod-in-part" value="${prodToEdit?.partNumber ? escapeHtml(prodToEdit.partNumber) : ''}" placeholder="e.g. 5T051-53110" />
          </div>
          <div class="cat-form-group">
            <label for="prod-in-model">Model Code</label>
            <input type="text" id="prod-in-model" value="${prodToEdit?.modelCode ? escapeHtml(prodToEdit.modelCode) : ''}" placeholder="e.g. SPV-6MD / NSPU-68C" />
          </div>
        </div>

        <!-- 3. Pricing, Tax & HSN -->
        <div class="agro-grid-pricing">
          <div class="cat-form-group">
            <label for="prod-in-mrp">MRP (₹) *</label>
            <input type="number" id="prod-in-mrp" value="${prodToEdit?.mrp ?? 1450}" min="1" step="0.01" required />
          </div>
          <div class="cat-form-group">
            <label for="prod-in-price">Selling Price (₹) *</label>
            <input type="number" id="prod-in-price" value="${prodToEdit?.sellingPrice ?? 1180}" min="1" step="0.01" required />
          </div>
          <div class="cat-form-group">
            <label for="prod-in-wholesale">Dealer Price (₹)</label>
            <input type="number" id="prod-in-wholesale" value="${prodToEdit?.wholesalePrice ?? ''}" min="0" step="0.01" />
          </div>
          <div class="cat-form-group">
            <label for="prod-in-gst">GST Slab (%)</label>
            <select id="prod-in-gst">
              <option value="12" ${prodToEdit?.gstRate === 12 ? 'selected' : ''}>12% GST</option>
              <option value="18" ${!prodToEdit || prodToEdit.gstRate === 18 ? 'selected' : ''}>18% GST</option>
              <option value="5" ${prodToEdit?.gstRate === 5 ? 'selected' : ''}>5% GST</option>
              <option value="28" ${prodToEdit?.gstRate === 28 ? 'selected' : ''}>28% GST</option>
              <option value="0" ${prodToEdit?.gstRate === 0 ? 'selected' : ''}>0% GST</option>
            </select>
          </div>
          <div class="cat-form-group">
            <label for="prod-in-hsn">HSN Code</label>
            <input type="text" id="prod-in-hsn" value="${prodToEdit?.hsnCode ? escapeHtml(prodToEdit.hsnCode) : '84329090'}" placeholder="84329090" />
          </div>
        </div>

        <!-- 4. Stock & Dimensions -->
        <div class="agro-grid-stock">
          <div class="cat-form-group">
            <label for="prod-in-stock">${isEdit ? 'Stock Qty (Use Adjust)' : 'Opening Stock *'}</label>
            <input type="number" id="prod-in-stock" value="${prodToEdit?.stockQty ?? 50}" min="0" ${isEdit ? 'disabled title="Use Stock Adjust action to track stock movement history"' : ''} />
          </div>
          <div class="cat-form-group">
            <label for="prod-in-threshold">Low Stock Alert</label>
            <input type="number" id="prod-in-threshold" value="${prodToEdit?.lowStockThreshold ?? 10}" min="0" />
          </div>
          <div class="cat-form-group">
            <label for="prod-in-weight">Weight (kg)</label>
            <input type="number" id="prod-in-weight" value="${prodToEdit?.weightKg ?? 0.5}" min="0.01" step="0.01" />
          </div>
          <div class="cat-form-group">
            <label for="prod-in-sort">Sort Order</label>
            <input type="number" id="prod-in-sort" value="${prodToEdit?.sortOrder ?? liveProducts.length + 1}" min="0" />
          </div>
        </div>

        <!-- 5. 1:1 Primary Product Photo Upload -->
        <div class="cat-form-group">
          <label for="prod-in-file">Primary Product Photo (1:1 Square · 200×200–2048×2048 · Max 2MB)</label>
          <input type="file" id="prod-in-file" accept="image/jpeg,image/png,image/webp" />
          <div id="prod-img-preview-wrap" style="margin-top:8px; display:flex; align-items:center; gap:12px;">
            ${
              previewUrl
                ? `<img src="${escapeHtml(previewUrl)}" alt="Product preview" style="width:64px; height:64px; border-radius:10px; object-fit:cover; border:1px solid var(--border);" /><span class="text-xs">Current primary 1:1 photo (${prodToEdit?.images?.length || 1} total in gallery)</span>`
                : `<span class="text-xs" style="color:var(--muted);">No photo selected yet — optional on create, stored as 1:1 binary in DB</span>`
            }
          </div>
        </div>

        <!-- 6. Compatibility, Specs & Description -->
        <div class="cat-form-group">
          <label for="prod-in-compat">Compatible Machinery Models (Comma separated)</label>
          <input type="text" id="prod-in-compat" value="${prodToEdit?.compatibleModels ? escapeHtml(prodToEdit.compatibleModels) : ''}" placeholder="e.g. Vels 6R, Kubota SPV-6MD, NSPU-68C" />
        </div>

        <div class="agro-grid-2">
          <div class="cat-form-group">
            <label for="prod-in-specs">Specifications (one Label: Value per line)</label>
            <textarea id="prod-in-specs" rows="3" placeholder="Material: Boron Alloy&#10;Fitment: 6-Row Transplanter">${escapeHtml(formatSpecsText(prodToEdit?.specifications ?? null))}</textarea>
          </div>
          <div class="cat-form-group">
            <label for="prod-in-blurb">Technical Description</label>
            <textarea id="prod-in-blurb" rows="3" placeholder="Engineering notes & application overview...">${prodToEdit?.description ? escapeHtml(prodToEdit.description) : ''}</textarea>
          </div>
        </div>

        <div class="agro-grid-2">
          <div class="cat-form-group">
            <label for="prod-in-active">Storefront Status</label>
            <select id="prod-in-active">
              <option value="true" ${!prodToEdit || prodToEdit.isActive ? 'selected' : ''}>Active (Sellable)</option>
              <option value="false" ${prodToEdit && !prodToEdit.isActive ? 'selected' : ''}>Inactive (Hidden)</option>
            </select>
          </div>
          <div class="cat-form-group">
            <label for="prod-in-featured">Featured on App Home</label>
            <select id="prod-in-featured">
              <option value="false" ${!prodToEdit?.isFeatured ? 'selected' : ''}>Standard Listing</option>
              <option value="true" ${prodToEdit?.isFeatured ? 'selected' : ''}>Featured Product</option>
            </select>
          </div>
        </div>
      </div>
      <footer class="cat-dialog__footer">
        <button type="button" class="btn btn--ghost btn-close-modal">Cancel</button>
        <button type="button" class="btn btn--primary" id="btn-save-prod-modal">${isEdit ? 'Save Changes' : 'Create Product'}</button>
      </footer>
    </div>
  `;

  if (!modalEl.open) modalEl.showModal();
  const dialogContent = queryOne('.cat-dialog', modalEl);
  if (dialogContent) animatePop(dialogContent);

  const closeModal = () => {
    rescueProdToast();
    gsap.to(modalEl, {
      opacity: 0,
      y: 10,
      scale: 0.98,
      duration: 0.2,
      ease: 'power2.in',
      onComplete: () => {
        if (modalEl.open) modalEl.close();
        modalEl.innerHTML = '';
        gsap.set(modalEl, { clearProps: 'all' });
      },
    });
  };

  domQueryAll('.btn-close-modal', modalEl).forEach((b) => b.addEventListener('click', closeModal));
  modalEl.onclick = (e) => {
    if (e.target === modalEl) closeModal();
  };

  // Live Cascade: Brand -> Category -> Subcategory
  const brandSel = queryOne<HTMLSelectElement>('#prod-in-brand', modalEl);
  const catSel = queryOne<HTMLSelectElement>('#prod-in-cat', modalEl);
  const subSel = queryOne<HTMLSelectElement>('#prod-in-subcat', modalEl);

  const refreshSubOptions = () => {
    if (!catSel || !subSel) return;
    const cat = liveCatalogCategories.find((c) => String(c.id) === catSel.value);
    const subs = cat?.subcategories || [];
    subSel.innerHTML = `<option value="">None / General</option>${subs
      .map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`)
      .join('')}`;
  };

  brandSel?.addEventListener('change', () => {
    if (!catSel) return;
    const finalCats = getCategoriesForBrand(brandSel.value);
    catSel.innerHTML = finalCats.length
      ? finalCats.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('')
      : '<option value="">No categories under this brand</option>';
    refreshSubOptions();
  });

  catSel?.addEventListener('change', refreshSubOptions);

  // 1:1 Image validation preview
  const fileInput = queryOne<HTMLInputElement>('#prod-in-file', modalEl);
  fileInput?.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const check = await validateCategoryImageFile(file);
    if (!check.valid || !check.dataUrl) {
      showToast(check.error || 'Product image must be 1:1 square', { ico: 'alert' });
      fileInput.value = '';
      return;
    }
    uploadedImageDataUrl = check.dataUrl;
    const previewWrap = queryOne('#prod-img-preview-wrap', modalEl);
    if (previewWrap) {
      previewWrap.innerHTML = `<img src="${check.dataUrl}" alt="Product preview" style="width:64px; height:64px; border-radius:10px; object-fit:cover; border:1px solid var(--border);" /><span class="text-xs" style="color:#15803d;">✅ ${check.width}×${check.height} (1:1 · ${((check.sizeBytes || 0) / 1024).toFixed(1)} KB)</span>`;
    }
  });

  // Save Product -> POST / PATCH /api/v1/admin/products
  modalEl.querySelector('#btn-save-prod-modal')?.addEventListener('click', async () => {
    const saveBtn = modalEl.querySelector<HTMLButtonElement>('#btn-save-prod-modal');
    const name = (modalEl.querySelector('#prod-in-name') as HTMLInputElement)?.value?.trim();
    const sku = (modalEl.querySelector('#prod-in-sku') as HTMLInputElement)?.value?.trim();
    const categoryId = Number(catSel?.value || 0);
    const brandId = brandSel?.value ? Number(brandSel.value) : null;
    const subcategoryId = subSel?.value ? Number(subSel.value) : null;
    const mrp = Number((modalEl.querySelector('#prod-in-mrp') as HTMLInputElement)?.value || 0);
    const sellingPrice = Number((modalEl.querySelector('#prod-in-price') as HTMLInputElement)?.value || 0);

    if (!categoryId) {
      showToast('Please select a parent Category', { ico: 'alert' });
      return;
    }
    if (!name || !sku) {
      showToast('Product Name and SKU are required', { ico: 'alert' });
      return;
    }
    if (mrp <= 0 || sellingPrice <= 0) {
      showToast('MRP and Selling Price must be greater than 0', { ico: 'alert' });
      return;
    }
    if (sellingPrice > mrp) {
      showToast('Selling price cannot exceed MRP', { ico: 'alert' });
      return;
    }

    const wholesaleRaw = (modalEl.querySelector('#prod-in-wholesale') as HTMLInputElement)?.value?.trim() ?? '';
    const partNumber = (modalEl.querySelector('#prod-in-part') as HTMLInputElement)?.value?.trim() || null;
    const modelCode = (modalEl.querySelector('#prod-in-model') as HTMLInputElement)?.value?.trim() || null;
    const hsnCode = (modalEl.querySelector('#prod-in-hsn') as HTMLInputElement)?.value?.trim() || null;
    const gstRaw = (modalEl.querySelector('#prod-in-gst') as HTMLSelectElement)?.value;
    const gstRate = gstRaw !== '' && Number.isFinite(Number(gstRaw)) ? Number(gstRaw) : 18;
    const stockRaw = (modalEl.querySelector('#prod-in-stock') as HTMLInputElement)?.value?.trim() ?? '';
    const stockQty = stockRaw !== '' && Number.isFinite(Number(stockRaw)) ? Math.max(0, Math.round(Number(stockRaw))) : 0;
    const lowRaw = (modalEl.querySelector('#prod-in-threshold') as HTMLInputElement)?.value?.trim() ?? '';
    const lowStockThreshold = lowRaw !== '' && Number.isFinite(Number(lowRaw)) ? Math.max(0, Math.round(Number(lowRaw))) : 5;
    const weightRaw = (modalEl.querySelector('#prod-in-weight') as HTMLInputElement)?.value?.trim() ?? '';
    const weightKg = weightRaw !== '' && Number(weightRaw) > 0 ? Number(weightRaw) : 1;
    const sortRaw = (modalEl.querySelector('#prod-in-sort') as HTMLInputElement)?.value?.trim() ?? '';
    const sortOrder = sortRaw !== '' && Number.isFinite(Number(sortRaw)) ? Math.max(0, Math.round(Number(sortRaw))) : 0;
    const compatibleModels = (modalEl.querySelector('#prod-in-compat') as HTMLInputElement)?.value?.trim() || null;
    const specsRaw = (modalEl.querySelector('#prod-in-specs') as HTMLTextAreaElement)?.value || '';
    const description = (modalEl.querySelector('#prod-in-blurb') as HTMLTextAreaElement)?.value?.trim() || null;
    const isActive = (modalEl.querySelector('#prod-in-active') as HTMLSelectElement)?.value === 'true';
    const isFeatured = (modalEl.querySelector('#prod-in-featured') as HTMLSelectElement)?.value === 'true';

    const commonPayload = {
      brandId,
      categoryId,
      subcategoryId,
      sku,
      partNumber,
      modelCode,
      name,
      description,
      specifications: parseSpecsText(specsRaw),
      compatibleModels,
      hsnCode,
      mrp,
      sellingPrice,
      wholesalePrice: wholesaleRaw !== '' && Number.isFinite(Number(wholesaleRaw)) ? Number(wholesaleRaw) : null,
      gstRate,
      lowStockThreshold,
      weightKg,
      sortOrder,
      isActive,
      isFeatured,
      ...(uploadedImageDataUrl ? { imageDataUrl: uploadedImageDataUrl } : {}),
    };

    try {
      if (saveBtn) saveBtn.disabled = true;
      if (isEdit && prodToEdit) {
        await updateAdminProduct(prodToEdit.id, commonPayload);
        showToast(`Updated "${name}"!`, { ico: 'check' });
      } else {
        await createAdminProduct({ ...commonPayload, stockQty });
        showToast(`Created "${name}"!`, { ico: 'check' });
      }
      closeModal();
      await syncProductsCatalogFromApi(true);
    } catch (err: any) {
      showToast(err?.message || 'Failed to save product', { ico: 'alert' });
    } finally {
      if (saveBtn) saveBtn.disabled = false;
    }
  });
}

function showLiveStockAdjustModal(prod: ApiProductItem): void {
  const modalEl = queryOne('#modal') as HTMLDialogElement;
  if (!modalEl) return;
  rescueProdToast();

  modalEl.innerHTML = `
    <div class="cat-dialog" style="max-width:460px;">
      <header class="cat-dialog__header">
        <div class="cat-dialog__header-left">
          <h3 class="cat-dialog__title">Adjust Product Stock</h3>
          <p class="cat-dialog__sub">${escapeHtml(prod.name)} · Current: <b>${prod.stockQty}</b> units</p>
        </div>
        <button type="button" class="btn btn--icon btn--ghost btn-close-modal" aria-label="Close modal">${renderIcon('close')}</button>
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
  `;

  if (!modalEl.open) modalEl.showModal();
  const closeModal = () => {
    rescueProdToast();
    if (modalEl.open) modalEl.close();
    modalEl.innerHTML = '';
  };
  domQueryAll('.btn-close-modal', modalEl).forEach((b) => b.addEventListener('click', closeModal));
  modalEl.onclick = (e) => {
    if (e.target === modalEl) closeModal();
  };

  queryOne('#btn-confirm-stk-adj', modalEl)?.addEventListener('click', async () => {
    const btn = queryOne<HTMLButtonElement>('#btn-confirm-stk-adj', modalEl);
    const delta = Number((queryOne('#stk-delta', modalEl) as HTMLInputElement)?.value || 0);
    const reason = (queryOne('#stk-reason', modalEl) as HTMLInputElement)?.value?.trim() || '';
    const reference = (queryOne('#stk-ref', modalEl) as HTMLInputElement)?.value?.trim() || null;

    if (!Number.isInteger(delta) || delta === 0) {
      showToast('Enter a non-zero whole number change', { ico: 'alert' });
      return;
    }
    if (reason.length < 3) {
      showToast('Reason must be at least 3 characters', { ico: 'alert' });
      return;
    }

    try {
      if (btn) btn.disabled = true;
      await adjustProductStock(prod.id, { delta, reason, reference });
      showToast(`Stock updated (${delta > 0 ? `+${delta}` : delta})`, { ico: 'check' });
      closeModal();
      await syncProductsCatalogFromApi(false);
    } catch (err: any) {
      showToast(err?.message || 'Failed to adjust stock', { ico: 'alert' });
    } finally {
      if (btn) btn.disabled = false;
    }
  });
}

function showProductGalleryModal(prod: ApiProductItem): void {
  const modalEl = queryOne('#modal') as HTMLDialogElement;
  if (!modalEl) return;

  const renderGalleryBody = (current: ApiProductItem) => {
    rescueProdToast();
    const imgs = current.images || [];
    modalEl.innerHTML = `
      <div class="cat-dialog" style="max-width:580px;">
        <header class="cat-dialog__header">
          <div class="cat-dialog__header-left">
            <h3 class="cat-dialog__title">Product 1:1 Gallery (${imgs.length}/8)</h3>
            <p class="cat-dialog__sub">${escapeHtml(current.name)} (${escapeHtml(current.sku)})</p>
          </div>
          <button type="button" class="btn btn--icon btn--ghost btn-close-modal" aria-label="Close modal">${renderIcon('close')}</button>
        </header>
        <div class="cat-dialog__body">
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(115px, 1fr)); gap:10px;">
            ${
              imgs.length
                ? imgs
                    .map(
                      (img) => `
                  <div style="border:1px solid ${img.isPrimary ? '#009140' : 'var(--border, #e2e8f0)'}; border-radius:10px; padding:6px; display:flex; flex-direction:column; gap:6px; background:var(--surface, #fff);">
                    <img src="${escapeHtml(resolveCategoryImageUrl(img.imageUrl))}" alt="Product photo" style="width:100%; aspect-ratio:1/1; object-fit:cover; border-radius:8px;" />
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:4px;">
                      ${
                        img.isPrimary
                          ? '<span class="tag" style="--c:#009140; font-size:10px;">Primary</span>'
                          : `<button type="button" class="btn btn--ghost btn--xs" data-gal-primary="${img.id}">Make #1</button>`
                      }
                      <button type="button" class="ibtn ibtn--sm" data-gal-del="${img.id}" title="Remove photo">${renderIcon('trash')}</button>
                    </div>
                  </div>
                `
                    )
                    .join('')
                : '<p style="color:var(--muted); font-size:13px; grid-column:1/-1;">No gallery images yet. Upload a 1:1 photo below.</p>'
            }
          </div>
          ${
            imgs.length < 8
              ? `<div class="cat-form-group" style="margin-top:12px;">
                   <label for="gal-add-file">Upload New 1:1 Photo (200×200–2048×2048, Max 2MB)</label>
                   <input type="file" id="gal-add-file" accept="image/jpeg,image/png,image/webp" />
                 </div>`
              : ''
          }
        </div>
        <footer class="cat-dialog__footer">
          <button type="button" class="btn btn--primary btn-close-modal">Done</button>
        </footer>
      </div>
    `;

    domQueryAll('.btn-close-modal', modalEl).forEach((b) =>
      b.addEventListener('click', () => {
        rescueProdToast();
        if (modalEl.open) modalEl.close();
        modalEl.innerHTML = '';
      })
    );
    modalEl.onclick = (e) => {
      if (e.target === modalEl) {
        rescueProdToast();
        if (modalEl.open) modalEl.close();
        modalEl.innerHTML = '';
      }
    };

    queryOne<HTMLInputElement>('#gal-add-file', modalEl)?.addEventListener('change', async (ev) => {
      const file = (ev.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const check = await validateCategoryImageFile(file);
      if (!check.valid || !check.dataUrl) {
        showToast(check.error || 'Invalid 1:1 image', { ico: 'alert' });
        return;
      }
      try {
        await addProductImage(current.id, { imageDataUrl: check.dataUrl, isPrimary: imgs.length === 0 });
        showToast('Photo uploaded to gallery!', { ico: 'check' });
        const refreshed = await getAdminProductById(current.id);
        renderGalleryBody(refreshed);
        void syncProductsCatalogFromApi(false);
      } catch (err: any) {
        showToast(err?.message || 'Failed to upload image', { ico: 'alert' });
      }
    });

    domQueryAll<HTMLButtonElement>('[data-gal-primary]', modalEl).forEach((btn) => {
      btn.addEventListener('click', async () => {
        const targetId = Number(btn.dataset.galPrimary);
        const reordered = [targetId, ...imgs.map((i) => i.id).filter((id) => id !== targetId)];
        try {
          await reorderProductImages(current.id, reordered);
          const refreshed = await getAdminProductById(current.id);
          renderGalleryBody(refreshed);
          void syncProductsCatalogFromApi(false);
        } catch (err: any) {
          showToast(err?.message || 'Failed to reorder images', { ico: 'alert' });
        }
      });
    });

    domQueryAll<HTMLButtonElement>('[data-gal-del]', modalEl).forEach((btn) => {
      btn.addEventListener('click', async () => {
        const imgId = Number(btn.dataset.galDel);
        try {
          await deleteProductImage(current.id, imgId);
          const refreshed = await getAdminProductById(current.id);
          renderGalleryBody(refreshed);
          void syncProductsCatalogFromApi(false);
        } catch (err: any) {
          showToast(err?.message || 'Failed to delete image', { ico: 'alert' });
        }
      });
    });
  };

  renderGalleryBody(prod);
  if (!modalEl.open) modalEl.showModal();
}

function renderProductMediaOrIcon(src: string | null | undefined, alt: string, imgStyle = ''): string {
  const cleanSrc = src ? resolveCategoryImageUrl(src) : '';
  const fallback = `<span class="prod-thumb-fallback" style="display:${cleanSrc ? 'none' : 'flex'};width:100%;height:100%;align-items:center;justify-content:center;background:#f8fafc;color:#64748b;">${renderIcon('box')}</span>`;
  if (!cleanSrc) return fallback;
  return `<img src="${escapeHtml(cleanSrc)}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async"${imgStyle ? ` style="${imgStyle}"` : ''} onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';" />${fallback}`;
}

function Dt(p: ApiProductItem) {
  const o = bt.trim();
  const imgSrc = resolveCategoryImageUrl(p.imageUrl);
  const stockTone = p.stockStatus === 'out_of_stock' ? 'rose' : p.stockStatus === 'low_stock' ? 'ochre' : 'pine';
  const stockLabel =
    p.stockStatus === 'out_of_stock' ? 'Out of stock' : p.stockStatus === 'low_stock' ? 'Low stock' : 'In stock';
  const compatList = (p.compatibleModels || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const stockRatio = Math.min(1, p.stockQty / Math.max(1, p.lowStockThreshold * 4));

  return `<article class="pcard pcard--agro" data-key="${p.id}" data-id="${p.id}">
    <a class="pcard__photo" href="/products/item/${p.id}" tabindex="-1" aria-hidden="true">
      <span class="thumb thumb--xl">
        ${renderProductMediaOrIcon(imgSrc, p.name)}
      </span>
      <span class="pcard-gst-badge">${p.gstRate ?? '—'}% GST</span>
      <span class="pcard__flag" data-f="flag">${p.isActive ? renderPill(stockLabel, stockTone) : renderPill('Inactive', 'faint')}</span>
    </a>
    <div class="pcard__name">
      <div class="pcard-brand-row">
        <span class="pcard-brand">${escapeHtml(p.brandName || 'Vels')}</span>
        <span class="mono pcard-sku">${highlightSearchMatch(p.sku, o)}</span>
      </div>
      <a href="/products/item/${p.id}" class="pcard-title-link"><b>${highlightSearchMatch(p.name, o)}</b></a>
      <div class="pcard-tags-row">
        <span class="tag pcard__cat" style="--c:var(--pine)">${escapeHtml(p.categoryName || 'Category')}</span>
        ${p.subcategoryName ? `<span class="tag pcard__size">${escapeHtml(p.subcategoryName)}</span>` : ''}
      </div>

      <div class="pcard-specs-row">
        ${p.partNumber ? `<span class="pcard-spec-chip">Part: <b>${escapeHtml(p.partNumber)}</b></span>` : ''}
        ${p.modelCode ? `<span class="pcard-spec-chip">${escapeHtml(p.modelCode)}</span>` : ''}
        ${p.images?.length ? `<span class="pcard-spec-chip">${p.images.length} photo${p.images.length > 1 ? 's' : ''}</span>` : ''}
      </div>

      ${
        compatList.length
          ? `<div class="pcard-compat">
              <span class="pcard-compat-label">Fits:</span>
              <span class="pcard-compat-tags">
                ${compatList.slice(0, 2).map((m) => `<span class="compat-pill">${escapeHtml(m)}</span>`).join('')}
                ${compatList.length > 2 ? `<span class="compat-more">+${compatList.length - 2}</span>` : ''}
              </span>
            </div>`
          : ''
      }

      <div class="pcard-price-row">
        <div class="pcard-price-main">
          <span class="pcard-price-curr">${formatMoney(p.sellingPrice)}</span>
          ${p.mrp > p.sellingPrice ? `<span class="pcard-price-mrp">${formatMoney(p.mrp)}</span>` : ''}
          ${p.discountPct > 0 ? `<span class="pcard-price-disc">${p.discountPct}% OFF</span>` : ''}
        </div>
        ${
          p.wholesalePrice != null
            ? `<div class="pcard-dealer-price"><small>Dealer:</small> <b>${formatMoney(p.wholesalePrice)}</b></div>`
            : ''
        }
      </div>
    </div>

    <div class="pcard__locs" role="list" aria-label="Product Inventory & HSN">
      <div class="pcard__loc" role="listitem">
        <span>Stock</span>
        <span class="meter"><span class="meter__fill" style="--c:var(--${stockTone});transform:scaleX(${stockRatio})"></span></span>
        <b class="num">${formatInt(p.stockQty)}</b>
      </div>
      <div class="pcard__loc" role="listitem">
        <span>Alert At</span>
        <span style="white-space:nowrap;">Min ${formatInt(p.lowStockThreshold)}</span>
        <span class="mono" style="white-space:nowrap;">${escapeHtml(p.hsnCode || '-')}</span>
      </div>
    </div>

    <div class="pcard__avail">
      <span><b class="num">${formatInt(p.stockQty)}</b> units ready</span>
      <span>${p.weightKg ?? '—'} kg</span>
    </div>

    <div class="pcard__acts">
      <span class="pcard__adj" role="group" aria-label="Quick stock adjust">
        ${renderIconButton(`minus`, `Decrease stock by 1`, `data-adj="-1"`, `ibtn--sm`)}
        <span class="pcard__dc"><b class="num">${formatInt(p.stockQty)}</b><small>stock</small></span>
        ${renderIconButton(`plus`, `Increase stock by 1`, `data-adj="1"`, `ibtn--sm`)}
      </span>
      <button type="button" class="ibtn ibtn--sm" data-gallery-id="${p.id}" title="Manage 1:1 product photos" aria-label="Manage gallery">${renderIcon('layers')}</button>
      <button type="button" class="ibtn ibtn--sm" data-stk-id="${p.id}" title="Adjust stock with reason" aria-label="Adjust stock">${renderIcon('swap')}</button>
      <button type="button" class="ibtn ibtn--sm btn-edit-prod" data-edit-id="${p.id}" title="Edit product" aria-label="Edit product">${renderIcon('edit')}</button>
      <button type="button" class="ibtn ibtn--sm btn-del-prod" data-del-id="${p.id}" title="Delete product" aria-label="Delete product">${renderIcon('trash')}</button>
    </div>
  </article>`;
}

function Ot() {
  const t = M(`catalog`);
  const catChips: Array<[string, string]> = [
    ['all', 'All'],
    ...liveCatalogCategories.map((c): [string, string] => [String(c.id), c.name]),
  ];
  const selectedCatObj = liveCatalogCategories.find((c) => String(c.id) === z);
  const subOpts = selectedCatObj?.subcategories || [];

  t.innerHTML = `${renderPageHeader({
    eyebrow: `Vels Direct Catalog: Brand → Category → Sub-category → Product (No Variants)`,
    title: `Machinery & Spares Catalog`,
    stats: Et(),
    actions: `<button type="button" class="btn btn--primary" id="btn-add-agro-prod">${renderIcon('plus')}<span>Add Product</span></button><button type="button" class="btn btn--ghost pc-export" data-do="export">${renderIcon(`download`)}<span>Export CSV</span></button>`,
  })}
  <div class="pc-bar">
    <div class="chips pc-cats" role="group" aria-label="Category">
      ${catChips
        .map(
          ([val, label]) =>
            `<button type="button" class="chip" data-cat="${escapeHtml(val)}" aria-pressed="${z === val}">${val === 'all' ? '' : '<i class="dot" style="--c:var(--pine)"></i>'}${escapeHtml(label)} <b data-cn="${escapeHtml(val)}">0</b></button>`
        )
        .join('')}
    </div>
    <div class="pc-tools">
      ${
        subOpts.length
          ? `<select id="prod-filter-sub" class="btn btn--ghost btn--sm" aria-label="Filter by sub-category">
               <option value="all">All Sub-categories</option>
               ${subOpts.map((s) => `<option value="${s.id}" ${liveSubFilter === String(s.id) ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}
             </select>`
          : ''
      }
      <button type="button" class="chip pc-low" data-low aria-pressed="${H}">${renderIcon(`alert`)}Low / Out <b data-k="low-n">0</b></button>
      <label class="search pc-search">${renderIcon(`search`)}<input type="search" placeholder="Name, SKU, part # or model…" aria-label="Search products" data-k="q" value="${escapeHtml(bt)}" /></label>
      <button type="button" class="btn btn--ghost btn--sm pc-sort" data-k="sort" aria-haspopup="menu" aria-expanded="false">${renderIcon(`filter`)}<span>Sort: ${yt.find((e) => e[0] === V)?.[1] || 'Priority'}</span>${renderIcon(`down`)}</button>
      ${renderSegmentedControl(
        `View`,
        [
          [`grid`, `Grid`],
          [`list`, `List`],
        ],
        B,
        `pc-view`
      )}
    </div>
  </div>
  <div class="pc-wrap" data-k="wrap" data-view="${B}">
    <div class="pc-lhead" aria-hidden="true"><span></span><span>Product</span><span>Inventory</span><span>Qty / Weight</span><span>Actions</span></div>
    <div class="pc-grid" data-k="grid"></div>
  </div>
  <p class="pc-foot" data-k="foot"></p>`;
  St = initSegmentedControl(domQuery(`.pc-view`, t), (e) => Nt(e));
  W(false);
  N(`q`)?.addEventListener(`input`, (e) => {
    bt = (e.target as HTMLInputElement).value;
    W(true);
  });
  queryOne<HTMLSelectElement>('#prod-filter-sub', t)?.addEventListener('change', (ev) => {
    liveSubFilter = (ev.target as HTMLSelectElement).value || 'all';
    W(true);
  });
  N(`sort`)?.addEventListener(`click`, (e) => {
    const e_currentTarget = e.currentTarget;
    openNewTransferModal(e_currentTarget);
    createCustomElement(
      e_currentTarget,
      yt.map(([key, shortLabel, label]) => ({
        label,
        checked: key === V,
        onSelect: () => {
          if (key !== V) {
            V = key;
            const span = domQuery(`span`, e_currentTarget);
            if (span) span.textContent = `Sort: ${shortLabel}`;
            W(true);
          }
        },
      })),
      { align: `end` }
    );
  });
  if (t.dataset.liveBound === '1') return;
  t.dataset.liveBound = '1';
  t.addEventListener(`click`, (e) => {
    const e_target = e.target as HTMLElement;

    if (e_target.closest('#btn-add-agro-prod')) {
      showAddEditAgroProductModal();
      return;
    }

    const galBtn = e_target.closest('[data-gallery-id]') as HTMLElement;
    if (galBtn) {
      e.stopPropagation();
      const prod = liveProducts.find((p) => String(p.id) === galBtn.dataset.galleryId);
      if (prod) showProductGalleryModal(prod);
      return;
    }

    const stkBtn = e_target.closest('[data-stk-id]') as HTMLElement;
    if (stkBtn) {
      e.stopPropagation();
      const prod = liveProducts.find((p) => String(p.id) === stkBtn.dataset.stkId);
      if (prod) showLiveStockAdjustModal(prod);
      return;
    }

    const editBtn = e_target.closest('.btn-edit-prod') as HTMLElement;
    if (editBtn) {
      e.stopPropagation();
      const prod = liveProducts.find((p) => String(p.id) === editBtn.dataset.editId);
      if (prod) showAddEditAgroProductModal(prod);
      return;
    }

    const delBtn = e_target.closest('.btn-del-prod') as HTMLElement;
    if (delBtn) {
      e.stopPropagation();
      const prod = liveProducts.find((p) => String(p.id) === delBtn.dataset.delId);
      if (!prod) return;
      void confirmDialog(
        `Delete product "${prod.name}" (${prod.sku})? Products with existing orders cannot be deleted.`,
        'Delete Product',
        'Delete',
        true
      ).then((ok) => {
        if (!ok) return;
        void deleteAdminProduct(prod.id)
          .then(() => {
            showToast(`Deleted "${prod.name}"`, { ico: 'trash' });
            return syncProductsCatalogFromApi(true);
          })
          .catch((err: any) => showToast(err?.message || 'Failed to delete product', { ico: 'alert' }));
      });
      return;
    }

    const adjBtn = e_target.closest(`[data-adj]`) as HTMLElement;
    if (adjBtn) {
      const card = adjBtn.closest(`.pcard`) as HTMLElement;
      const prod = liveProducts.find((p) => String(p.id) === card?.dataset.id);
      if (!prod) return;
      const delta = Number(adjBtn.dataset.adj || 0);
      if (delta < 0 && prod.stockQty <= 0) {
        showToast(`${prod.name} is already out of stock`, { ico: 'info' });
        return;
      }
      void adjustProductStock(prod.id, {
        delta,
        reason: delta > 0 ? 'Quick UI increment (+1)' : 'Quick UI decrement (-1)',
      })
        .then(() => syncProductsCatalogFromApi(false))
        .catch((err: any) => showToast(err?.message || 'Stock adjustment failed', { ico: 'alert' }));
      return;
    }

    const catChip = e_target.closest(`[data-cat]`) as HTMLElement;
    if (catChip) {
      const nextCat = catChip.dataset.cat || 'all';
      if (z !== nextCat) {
        z = nextCat;
        liveSubFilter = 'all';
        Ot();
      }
      return;
    }

    const lowChip = e_target.closest(`[data-low]`) as HTMLElement;
    if (lowChip) {
      H = !H;
      lowChip.setAttribute(`aria-pressed`, String(H));
      W(true);
      return;
    }

    const doBtn = e_target.closest(`[data-do]`) as HTMLElement;
    if (doBtn) {
      if (doBtn.dataset.do === `export`) {
        const rows = [
          'ID,SKU,Name,Brand,Category,Subcategory,MRP,SellingPrice,WholesalePrice,GST%,HSN,StockQty,Status',
          ...liveProducts.map((p) =>
            [
              p.id,
              `"${p.sku}"`,
              `"${(p.name || '').replace(/"/g, '""')}"`,
              `"${(p.brandName || 'Vels').replace(/"/g, '""')}"`,
              `"${(p.categoryName || '').replace(/"/g, '""')}"`,
              `"${(p.subcategoryName || '').replace(/"/g, '""')}"`,
              p.mrp,
              p.sellingPrice,
              p.wholesalePrice ?? '',
              p.gstRate,
              `"${p.hsnCode || ''}"`,
              p.stockQty,
              p.stockStatus,
            ].join(',')
          ),
        ];
        const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `vels_products_${Date.now()}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        showToast('Products CSV exported!', { ico: 'check' });
      } else if (doBtn.dataset.do === `clear`) {
        z = `all`;
        liveSubFilter = `all`;
        liveBrandFilter = `all`;
        bt = ``;
        H = false;
        Ot();
      }
      return;
    }

    const cardEl = e_target.closest(`.pcard`) as HTMLElement;
    if (cardEl && !e_target.closest(`a, button, input, label, select`)) {
      const nav = (window as any).navigateTo;
      if (typeof nav === 'function') nav(`/products/item/${cardEl.dataset.id}`);
      else navigateTo(`/products/item/${cardEl.dataset.id}`);
    }
  });
  let n = N(`grid`);
  let r = (e, t) => {
    if (!(!e || !isHoverCapable.matches || bindMagnetic() || !ANIMATION_FLAGS.v)) {
      gsap.to(
        e,
        t && B === `grid`
          ? {
              y: -5,
              duration: 0.45,
              ease: `power3.out`,
              overwrite: `auto`,
            }
          : {
              y: 0,
              duration: 0.5,
              ease: `power3.out`,
              overwrite: `auto`,
              clearProps: `transform`,
            }
      );
    }
  };
  n.addEventListener(`pointerover`, (e) => {
    let t = e.target.closest(`.pcard`);
    if (t !== U) {
      r(U, false);
      U = t;
      r(t, true);
    }
  });
  n.addEventListener(`pointerleave`, () => {
    r(U, false);
    U = null;
  });
}
function kt() {
  domQueryAll(`[data-cn]`, k).forEach((el) => {
    const val = el.dataset.cn || 'all';
    const base = getFilteredLiveProducts(false);
    el.textContent = String(
      val === 'all' ? base.length : base.filter((p) => String(p.categoryId) === val).length
    );
  });
  domQueryAll(`[data-cat]`, k).forEach((el) =>
    el.setAttribute(`aria-pressed`, String(el.dataset.cat === z))
  );
  L(queryOne(`[data-k="low-n"]`, k), String(liveProducts.filter((p) => p.stockStatus !== 'in_stock').length));
}
function W(e) {
  const t = N(`grid`);
  if (!t) return;
  const n = getFilteredLiveProducts(true);
  const i = n.length
    ? n.map(Dt).join(``)
    : `<div class="card pc-empty">${
        liveProducts.length
          ? renderEmptyState(
              `No products match`,
              `Try another category, clear the search or turn off Low / Out.`,
              `search`,
              `<button type="button" class="btn btn--ghost btn--sm" data-do="clear">${renderIcon(`refresh`)}Clear filters</button>`
            )
          : renderEmptyState(
              isSyncingProducts ? `Loading Vels catalog…` : `No products yet`,
              isSyncingProducts
                ? `Fetching products, brands & categories from server…`
                : `Click "Add Product" to create your first item under Brand → Category → Sub-category.`,
              `box`
            )
      }</div>`;
  U = null;
  if (e) {
    bindModalDismiss(t, () => {
      t.innerHTML = i;
    });
  } else {
    t.innerHTML = i;
  }
  if (!n.length && e) {
    animatePop(queryOne(`.pc-empty`, t), { from: 0.92 });
  }
  kt();
  const a = N(`foot`);
  if (a) {
    a.hidden = !n.length;
    const sortDesc = yt.find((opt) => opt[0] === V)?.[2]?.toLowerCase() || 'priority';
    a.textContent = `Showing ${n.length} of ${pluralize(liveProducts.length, `product`)} · ${sortDesc}`;
  }
}
function At() {
  W(true);
  ht(M(`catalog`), Et(), true);
}
function jt(e, t) {
  let n = Math.max(1, getProductStock(t));
  let i = renderProgressBar(t);
  store.locations.forEach((r) => {
    L(queryOne(`[data-f="loc-${r.id}"]`, e), formatInt(getProductStock(t, r.id)));
    pt(queryOne(`[data-m="${r.id}"]`, e), getProductStock(t, r.id) / n);
  });
  L(queryOne(`[data-f="avail"]`, e), formatInt(getMaterialStock(t)));
  L(queryOne(`[data-f="res"]`, e), formatInt(getActiveOrdersForLocation(t.id)));
  L(queryOne(`[data-f="adj-dc"]`, e), formatInt(getProductStock(t, `dc`)));
  L(queryOne(`[data-f="cover"]`, e), dt(i));
  pt(queryOne(`[data-m="cover"]`, e), ut(i), lt(t, i));
  domQueryAll(`[data-f="flag"]`, e).forEach((e) => {
    if (e.dataset.s !== F(t)) {
      e.dataset.s = F(t);
      e.innerHTML = ft(t);
      animatePop(e.firstElementChild, {
        from: 0.4,
      });
    }
  });
}
function Mt(e) {
  let t = e.closest(`.pcard`);
  let n = findProductById(t?.dataset.id ?? ``);
  if (!t || !n) {
    return;
  }
  openNewTransferModal(e);
  let r = Number(e.dataset.adj);
  let i = queryOne(`[data-f="adj-dc"]`, t);
  if (r < 0 && getProductStock(n, `dc`) <= 0) {
    showToast(`No ${formatProductFullName(n)} on the shelf at Coimbatore Main Hub`, {
      ico: `info`,
    });
    if (i && !bindMagnetic()) {
      gsap.fromTo(
        i,
        {
          x: -5,
        },
        {
          x: 0,
          duration: 0.5,
          ease: `elastic.out(1, 0.3)`,
          clearProps: `transform`,
        }
      );
    }
    return;
  }
  animateMagneticElement(i, r > 0 ? `+1` : `−1`);
  let lastElementChild = document.body.lastElementChild;
  if (r < 0 && lastElementChild?.classList.contains(`float-up`)) {
    lastElementChild.classList.add(`is-neg`);
  }
  adjustStock(n.id, `dc`, r, r > 0 ? `Found in stock` : `Damaged`);
}
function Nt(e) {
  if (e === B) {
    return;
  }
  B = e;
  let t = N(`wrap`);
  let n = domQueryAll(`.pcard`, t);
  let r = domQueryAll(`.pcard > *`, t);
  gsap.killTweensOf(n);
  gsap.killTweensOf(r);
  gsap.set([n, r], {
    clearProps: `all`,
  });
  U = null;
  let i = Flip.getState(n);
  t.dataset.view = e;
  if (!bindMagnetic()) {
    Flip.from(i, {
      duration: 0.35,
      ease: `power3.out`,
      absolute: false,
      onComplete: () =>
        gsap.set(n, {
          clearProps: `all`,
        }),
    });
    if (e === `list`) {
      gsap.fromTo(
        domQuery(`.pc-lhead`, t),
        {
          opacity: 0,
          y: -6,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.32,
          ease: `power3.out`,
          clearProps: `transform,opacity`,
        }
      );
    }
  }
}
function Pt() {
  let e = M(`catalog`);
  ht(e, Et(), false);
  St?.place(false);
  gsap
    .timeline()
    .add(animatePageTransition(e), 0)
    .add(
      animateRows(domQueryAll(`.pc-cats > .chip, .pc-tools > *`, e), {
        y: 10,
        stagger: 0.03,
      }),
      0.12
    )
    .add(
      animateCards(domQueryAll(`.pcard, .pc-empty, .pc-wrap[data-view="list"] .pc-lhead`, e), {
        y: 28,
        stagger: 0.045,
      }),
      0.18
    )
    .add(
      animateRows(domQueryAll(`.pc-foot`, e), {
        y: 6,
      }),
      0.6
    );
  mt(domQueryAll(`.pcard .meter__fill`, e), 0.5);
  const flagSpills = domQueryAll(`.pcard__photo .pcard__flag > .spill, .pcard__photo .pcard-gst-badge`, e);
  if (flagSpills.length) {
    animatePop(flagSpills, {
      from: 0.4,
      delay: 0.85,
      stagger: 0.08,
    });
  }
}
let G = ``;
let K = 30;
let Ft = 0;
let It = 0;
let Lt = null;
function Rt(e, t) {
  let values_1 = generateDateSeries(e.id, t);
  let values = values_1.map((e, t) => {
    let r = values_1.slice(Math.max(0, t - 6), t + 1);
    return Math.round((r.reduce((acc, item) => acc + item, 0) / r.length) * 10) / 10;
  });
  return {
    labels: values_1.map((e, n) => formatDate(startOfToday() - (t - 1 - n) * ONE_DAY_MS)),
    series: [
      {
        name: `Units sold`,
        values: values_1,
        tone: `pine`,
      },
      {
        name: `7-day average`,
        values,
        tone: `ochre`,
        dashed: true,
      },
    ],
  };
}
function zt(e, t) {
  let n = startOfToday() - (t - 1) * ONE_DAY_MS;
  let units = 0;
  let rev = 0;
  store.orders.forEach((t) => {
    if (!(t.createdAt < n || t.status === `cancelled`)) {
      t.lines.forEach((t) => {
        if (t.productId === e.id) {
          units += t.qty;
          rev += t.qty * t.price;
        }
      });
    }
  });
  return {
    units,
    rev,
  };
}
const Bt = (e, t) => {
  let n = getActiveOrdersForLocation(e.id, t.id);
  if (t.kind === `dc`) {
    return `Bin ${e.bin}${n ? ` · ${formatInt(n)} reserved` : ``}`;
  }
  if (t.kind === `lab`) {
    return `QA hold and retained samples`;
  }
  if (n) {
    return `${formatInt(n)} reserved`;
  }
  return t.city;
};
function Vt(per, unit) {
  if (unit === `kg`) {
    return `${formatNumber(per * 1000)} g`;
  }
  if (unit === `L`) {
    return `${formatNumber(per * 1000)} ml`;
  }
  if (unit === `rolls`) {
    return pluralize(Math.round(per * 1000), `label`);
  }
  return pluralize(per, `piece`);
}
const Ht = (e) =>
  store.batches.filter((t) => t.productId === e.id).sort((e, t) => t.madeAt - e.madeAt);
const Ut = (e) =>
  store.orders
    .filter(
      (t) => ACTIVE_ORDER_STAGES.includes(t.status) && t.lines.some((t) => t.productId === e.id)
    )
    .sort((e, t) => e.shipBy - t.shipBy);
const Wt = (e) =>
  e.bom.reduce((acc, item) => {
    let n = findMaterialById(item.materialId);
    if (n && item.per > 0) {
      return Math.min(acc, Math.floor(n.onHand / item.per));
    }
    return acc;
  }, Infinity);
function Gt(t) {
  let Bn_products = store.products;
  let i = Bn_products.indexOf(t);
  let n_length = Bn_products.length;
  let o = Bn_products[(i - 1 + n_length) % n_length];
  let s = Bn_products[(i + 1) % n_length];
  let c = (t.price - t.cost) / t.price;
  let ee = (t.wholesale - t.cost) / t.wholesale;
  let l = Math.max(1, getProductStock(t));
  return `${renderPageHeader({
    back: `/products/catalog`,
    title: escapeHtml(t.name),
    eyebrow: `${escapeHtml(t.category)} · ${escapeHtml(t.line)} line · ${escapeHtml(t.size)}`,
    actions: `<span class="pi-nav" role="group" aria-label="Browse products"><a class="ibtn ibtn--sm" href="/products/item/${o.id}" data-dir="-1" aria-label="Previous: ${escapeHtml(formatProductFullName(o))}" title="Previous: ${escapeHtml(formatProductFullName(o))}">${renderIcon(`chevL`)}</a><span class="pi-pos">${i + 1} of ${n_length}</span><a class="ibtn ibtn--sm" href="/products/item/${s.id}" data-dir="1" aria-label="Next: ${escapeHtml(formatProductFullName(s))}" title="Next: ${escapeHtml(formatProductFullName(s))}">${renderIcon(`chevR`)}</a></span>
      <button type="button" class="btn btn--primary" data-do="edit-prod">${renderIcon('edit')}<span>Edit Product</span></button><button type="button" class="btn btn--ghost" data-do="move">${renderIcon(`swap`)}<span>Move stock</span></button><button type="button" class="btn btn--ghost" data-do="order">${renderIcon(`orders`)}<span>New order</span></button>`,
  })}
  <div class="pi-grid">
    <aside class="card pi-hero" aria-label="Product facts">
      <div class="pi-photo">${renderProductThumb(t, `xl`)}<span class="pcard__flag" data-i="flag" data-s=""></span></div>
      <div class="pi-about">
        <div class="pi-tags">
          <span class="tag" style="--c:var(--${CATEGORY_TONES[t.category] || 'pine'})">${escapeHtml(t.category)}</span>
          <span class="tag">${escapeHtml(t.size || (t.hp ? `${t.hp} HP` : 'Standard'))}</span>
          <span class="tag" style="--c:var(--teal)">${t.gstPct || 12}% GST Slab</span>
          ${t.active ? renderPill(`On sale`, `sage`) : renderPill(`Archived`, `faint`)}
        </div>
        ${t.hp || t.hitch ? `
          <div class="pi-specs-card">
            <h3 style="margin:0 0 8px; font-size:13px; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; color:var(--primary);">Agricultural Specifications</h3>
            <div class="pi-specs-grid">
              ${t.hp ? `<div class="pi-spec-item"><dt>Horsepower</dt><dd>${t.hp} HP Rating</dd></div>` : ''}
              ${t.driveType ? `<div class="pi-spec-item"><dt>Drive Type</dt><dd>${t.driveType}</dd></div>` : ''}
              ${t.hitch ? `<div class="pi-spec-item"><dt>3-Point Hitch</dt><dd>${t.hitch}</dd></div>` : ''}
              ${t.ptoRPM ? `<div class="pi-spec-item"><dt>PTO Speed</dt><dd>${t.ptoRPM} RPM</dd></div>` : ''}
              ${t.hsnCode ? `<div class="pi-spec-item"><dt>HSN Code</dt><dd class="mono">${t.hsnCode}</dd></div>` : ''}
              ${t.brand ? `<div class="pi-spec-item"><dt>Brand / OEM</dt><dd>${escapeHtml(t.brand)}</dd></div>` : ''}
            </div>
            ${t.compatibleModels?.length ? `
              <div style="margin-top:12px; padding-top:10px; border-top:1px dashed var(--line);">
                <dt style="font-size:11px; font-weight:700; text-transform:uppercase; color:var(--muted); margin-bottom:6px;">Compatible Machinery Models</dt>
                <div style="display:flex; flex-wrap:wrap; gap:6px;">
                  ${t.compatibleModels.map((m: any) => `<span class="tag" style="font-size:11px; background:var(--surface-2); border:1px solid var(--line);">${escapeHtml(m)}</span>`).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        ` : ''}
        <p class="pi-blurb">${escapeHtml(t.blurb)}</p>
        <dl class="pi-ids">
          <div><dt>SKU</dt><dd class="mono">${escapeHtml(t.sku)}</dd></div>
          <div><dt>Barcode</dt><dd class="mono pi-code">${renderIcon(`barcode`)}${escapeHtml(t.barcode)}</dd></div>
          <div><dt>Bin</dt><dd>${escapeHtml(t.bin)} · Coimbatore Main Hub</dd></div>
          <div><dt>Shelf life</dt><dd>${t.shelfMonths} months</dd></div>
          <div><dt>Reorder</dt><dd>At ${formatInt(t.reorderAt)} · runs of ${formatInt(t.reorderQty)}</dd></div>
        </dl>
        <div class="d-facts pi-money">
          <div><small>Retail price</small><b>${formatMoney(t.price)}</b><span>${formatMoney(t.price - t.cost)} a unit</span></div>
          <div><small>Wholesale</small><b>${formatMoney(t.wholesale)}</b><span>${formatPercent(ee)} margin</span></div>
          <div><small>Unit cost</small><b>${formatMoney(t.cost)}</b><span>Materials and fill</span></div>
          <div><small>Retail margin</small><b>${formatPercent(c)}</b><span>Before shipping</span></div>
        </div>
      </div>
    </aside>
    <div class="pi-main">
      <section class="card pi-stock" aria-labelledby="pist-t">
        <header class="card__head"><div><h2 class="card__title" id="pist-t">Stock</h2><p class="card__sub">Finished units on the shelves, by location</p></div>
          <div class="card__tools"><button type="button" class="btn btn--ghost btn--sm" data-do="move">${renderIcon(`swap`)}Move stock</button></div></header>
        <dl class="pi-figs">
          <div class="pi-fig"><dt>On hand</dt><dd><b class="num" data-if="onhand">0</b><small>units</small></dd></div>
          <div class="pi-fig"><dt>Reserved</dt><dd><b class="num" data-if="res">0</b><small>on open orders</small></dd></div>
          <div class="pi-fig"><dt>Available</dt><dd><b class="num" data-if="avail">0</b><small>free to sell</small></dd></div>
          <div class="pi-fig" data-i="cover-fig"><dt>Cover</dt><dd><b class="num" data-if="cover">0</b><small>days at the 30-day pace</small></dd></div>
        </dl>
        <div class="pi-locs">${store.locations
          .map(
            (
              n
            ) => `<div class="pi-loc">${renderTag(it[n.kind], rt[n.kind])}<span class="pi-loc__txt"><b>${escapeHtml(n.name)}</b><small data-il="${n.id}">${escapeHtml(Bt(t, n))}</small></span>
          <span class="meter pi-loc__meter">${I(getProductStock(t, n.id) / l, rt[n.kind], `data-im="${n.id}"`)}</span><b class="num pi-loc__n" data-if="loc-${n.id}">0</b>
          <button type="button" class="btn btn--ghost btn--xs pi-loc__adj" data-adjust="${n.id}" aria-label="Adjust stock at ${escapeHtml(n.name)}">${renderIcon(`edit`)}Adjust</button></div>`
          )
          .join(``)}</div>
      </section>
      <section class="card pi-sales" aria-labelledby="pis-t">
        <header class="card__head"><div><h2 class="card__title" id="pis-t">Units sold</h2><p class="card__sub" data-i="sales-sub"></p></div>
          <div class="card__tools">${renderSegmentedControl(
            `Range`,
            [
              [`30`, `30 days`],
              [`90`, `90 days`],
            ],
            String(K),
            `pi-range`
          )}</div></header>
        <div class="pi-chart" data-i="chart"></div>
        <div class="legend pi-legend"><span><i class="tone--pine"></i>Units sold a day</span><span><i class="tone--ochre"></i>7-day average</span></div>
      </section>
      <div class="pi-pair">
        <section class="card" aria-labelledby="pib-t"><header class="card__head"><div><h2 class="card__title" id="pib-t">Batches</h2><p class="card__sub" data-i="batches-sub"></p></div>
          <div class="card__tools"><a class="btn btn--ghost btn--xs" href="/products/batches">${renderIcon(`layers`)}All lots</a></div></header><div class="rows" data-i="batches"></div></section>
        <section class="card" aria-labelledby="pio-t"><header class="card__head"><div><h2 class="card__title" id="pio-t">Open orders</h2><p class="card__sub" data-i="orders-sub"></p></div>
          <div class="card__tools"><button type="button" class="btn btn--ghost btn--xs" data-do="order">${renderIcon(`plus`)}New order</button></div></header><div class="rows" data-i="orders"></div></section>
      </div>
      <div class="pi-pair">
        <section class="card" aria-labelledby="pim-t"><header class="card__head"><div><h2 class="card__title" id="pim-t">Recent movements</h2><p class="card__sub">Every unit in or out, newest first</p></div></header><div class="rows" data-i="moves"></div></section>
        <section class="card" aria-labelledby="pibom-t"><header class="card__head"><div><h2 class="card__title" id="pibom-t">Bill of materials</h2><p class="card__sub" data-i="bom-sub"></p></div></header><div class="rows" data-i="bom"></div></section>
      </div>
    </div>
  </div>`;
}
function Kt(n) {
  let r = Ht(n);
  if (r.length) {
    return r
      .map((n) => {
        let r = R(n);
        let i = daysUntilExpiry(n);
        return `<div class="row pi-batch" data-key="${n.id}"><a class="row__txt" href="/products/batches/${n.id}"><b class="mono">${escapeHtml(n.lot)}</b><small>${
          i > 0 && i <= 90
            ? `Expires ${formatDate(n.expiresAt)} · <span class="pb-d pb-d--${vt(n)}">${i} d left</span>`
            : i <= 0
              ? `<span class="pb-d pb-d--rose">Past its date</span>`
              : `Made ${formatDate(n.madeAt)} · expires ${new Date(n.expiresAt).toLocaleDateString(
                  `en-US`,
                  {
                    month: `short`,
                    year: `numeric`,
                  }
                )}`
        }</small></a>
      <span class="row__end"><b class="num">${formatInt(n.left)}</b>of ${formatInt(n.qty)}</span>${renderPill(formatFileSize[r], BATCH_STATUS_TONES[r])}${_t(n)}</div>`;
      })
      .join(``);
  }
  return renderEmptyState(
    `No batches yet`,
    `Make one and it shows here while it waits on QA.`,
    `flask`
  );
}
function qt(t) {
  let r = Ut(t);
  if (r.length) {
    return r
      .map((r) => {
        let i = r.lines
          .filter((e) => e.productId === t.id)
          .reduce((acc, item) => acc + item.qty, 0);
        return `<a class="row" href="/orders/all/${r.id}" data-key="${r.id}">${renderAvatar(r.customerId, `md`)}<span class="row__txt"><b>${escapeHtml(findCustomerById(r.customerId)?.name ?? ``)}</b><small><span class="mono">${escapeHtml(r.number)}</span> · ${pluralize(i, `unit`)} · ship by ${formatRelativeDay(r.shipBy).toLowerCase()}</small></span>${renderOrderStatusBadge(r.status)}</a>`;
      })
      .join(``);
  }
  return renderEmptyState(
    `No open orders`,
    `Nothing is waiting on this product right now.`,
    `orders`
  );
}
function Jt(t) {
  let n = store.moves.filter((e) => e.itemId === t.id).slice(0, 7);
  if (n.length) {
    return n
      .map((t) => {
        let [n, r] = at[t.kind];
        return `<div class="row" data-key="${t.id}">${renderTag(n, r, `sm`)}<span class="row__txt"><b>${escapeHtml(STOCK_MOVE_REASON_NAMES[t.kind])}${t.kind === `transfer` ? (t.qty < 0 ? ` out` : ` in`) : ``}</b><small>${ct(t.ref) ? `<span class="mono">${escapeHtml(t.ref)}</span>` : escapeHtml(t.ref)} · ${escapeHtml(exportDataBackup(t.locId)?.name ?? ``)}</small></span>
      <span class="row__end"><b class="${t.qty >= 0 ? `pp-up` : `pp-down`}">${t.qty >= 0 ? `+` : `−`}${formatInt(Math.abs(t.qty))}</b>${formatRelativeTime(t.at)}</span></div>`;
      })
      .join(``);
  }
  return renderEmptyState(
    `No movements yet`,
    `Sales, released lots and adjustments land here.`,
    `layers`
  );
}
function Yt(t) {
  let n = Wt(t);
  if (t.bom.length) {
    return t.bom
      .map((t) => {
        let r = findMaterialById(t.materialId);
        if (!r) {
          return ``;
        }
        let i = t.per > 0 ? Math.floor(r.onHand / t.per) : Infinity;
        let a = i === n;
        return `<a class="row pi-bom${a ? ` is-limit` : ``}" href="/purchasing/materials/${r.id}" data-key="${r.id}">${renderTag(r.kind === `Ingredient` ? `drop` : `box`, r.kind === `Ingredient` ? `teal` : `ocean`, `sm`)}<span class="row__txt"><b>${escapeHtml(r.name)}</b><small><span class="mono">${escapeHtml(r.code)}</span> · ${Vt(t.per, r.unit)} a unit</small></span>
      <span class="row__end"><b class="num">${formatNumber(r.onHand)} ${escapeHtml(r.unit)}</b>${isFinite(i) ? `${a ? `limits at ` : `enough for `}${formatInt(i)}` : ``}</span></a>`;
      })
      .join(``);
  }
  return renderEmptyState(
    `No bill of materials`,
    `Add the ingredients and packaging one unit uses.`,
    `drop`
  );
}
function q(e, t = false) {
  let n = findProductById(G);
  if (!n) {
    return;
  }
  let i = M(`item`);
  let a = (t) => e === `all` || e.includes(t);
  let o = (e, n) => {
    let r = queryOne(`[data-i="${e}"]`, i);
    if (r) {
      if (t) {
        r.innerHTML = n;
      } else {
        bindModalDismiss(r, () => {
          r.innerHTML = n;
        });
      }
    }
  };
  if (a(`figs`)) {
    let e = queryOne(`[data-i="flag"]`, i);
    if (e && e.dataset.s !== F(n)) {
      e.dataset.s = F(n);
      e.innerHTML = ft(n);
      if (!t) {
        animatePop(e.firstElementChild, {
          from: 0.4,
        });
      }
    }
    let a = renderProgressBar(n);
    [
      [`onhand`, getProductStock(n)],
      [`res`, getActiveOrdersForLocation(n.id)],
      [`avail`, getMaterialStock(n)],
      [`cover`, isFinite(a) ? Math.max(0, a) : -1],
      ...store.locations.map((e) => [`loc-${e.id}`, getProductStock(n, e.id)]),
    ].forEach(([e, n]) => {
      let r = queryOne(`[data-if="${e}"]`, i);
      if (!r) {
        return;
      }
      if (n < 0) {
        r.textContent = `—`;
        r.dataset.v = `-1`;
        return;
      }
      let a = Number(r.dataset.v ?? NaN);
      r.dataset.v = String(n);
      if (t) {
        getAvailableLocations(r, n, formatInt, {
          from: 0,
          duration: 1.3,
          delay: 0.3,
        });
      } else if (a !== n) {
        getAvailableLocations(r, n, formatInt, {
          duration: 0.8,
        });
        getAvailableSuppliers(r);
      }
    });
    domQuery(`[data-i="cover-fig"]`, i).dataset.tone = lt(n, a);
    let o = Math.max(1, getProductStock(n));
    store.locations.forEach((e) => {
      if (!t) {
        pt(queryOne(`[data-im="${e.id}"]`, i), getProductStock(n, e.id) / o);
      }
      let r = queryOne(`[data-il="${e.id}"]`, i);
      if (r) {
        r.textContent = Bt(n, e);
      }
    });
  }
  if (a(`chart`)) {
    let e = zt(n, K);
    domQuery(`[data-i="sales-sub"]`, i).textContent =
      `${pluralize(e.units, `unit`)} in ${K} days · ${formatNumber(e.units / K)} a day · ${formatMoneyRound(e.rev)}`;
    if (!t && Lt) {
      let e = Rt(n, K);
      Lt.update(e.series, e.labels);
    }
  }
  if (a(`batches`)) {
    let e = Ht(n);
    domQuery(`[data-i="batches-sub"]`, i).textContent =
      `${pluralize(e.length, `lot`)} · ${pluralize(
        e.filter((e) => e.status === `released`).reduce((acc, item) => acc + item.left, 0),
        `unit`
      )} left in released lots`;
    o(`batches`, Kt(n));
  }
  if (a(`orders`)) {
    let e = Ut(n);
    domQuery(`[data-i="orders-sub"]`, i).textContent = e.length
      ? `${pluralize(e.length, `order`)} holding ${pluralize(getActiveOrdersForLocation(n.id), `unit`)}`
      : `None waiting`;
    o(`orders`, qt(n));
  }
  if (a(`moves`)) {
    o(`moves`, Jt(n));
  }
  if (a(`bom`)) {
    let e = Wt(n);
    domQuery(`[data-i="bom-sub"]`, i).textContent = isFinite(e)
      ? `Per unit · the lab can make ${formatInt(e)} more`
      : `Per unit`;
    o(`bom`, Yt(n));
  }
}
function renderLiveProductItemPage(p: ApiProductItem) {
  const t = M(`item`);
  if (!t) return;
  const idx = liveProducts.findIndex((item) => item.id === p.id);
  const total = liveProducts.length || 1;
  const prevProd = liveProducts[(idx - 1 + total) % total];
  const nextProd = liveProducts[(idx + 1) % total];
  const imgSrc = resolveCategoryImageUrl(p.imageUrl);
  const stockTone = p.stockStatus === 'out_of_stock' ? 'rose' : p.stockStatus === 'low_stock' ? 'ochre' : 'pine';
  const specs = Array.isArray(p.specifications)
    ? p.specifications
    : p.specifications
      ? Object.entries(p.specifications).map(([label, value]) => ({ label, value: String(value) }))
      : [];
  const compatList = (p.compatibleModels || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  t.innerHTML = `${renderPageHeader({
    back: `/products/catalog`,
    title: escapeHtml(p.name),
    eyebrow: `${escapeHtml(p.brandName || 'Vels')} → ${escapeHtml(p.categoryName || 'Category')}${p.subcategoryName ? ` → ${escapeHtml(p.subcategoryName)}` : ''}`,
    actions: `${
      prevProd && nextProd && total > 1
        ? `<span class="pi-nav" role="group" aria-label="Browse products">
             <a class="ibtn ibtn--sm" href="/products/item/${prevProd.id}" data-dir="-1" title="${escapeHtml(prevProd.name)}">${renderIcon(`chevL`)}</a>
             <span class="pi-pos">${idx + 1} of ${total}</span>
             <a class="ibtn ibtn--sm" href="/products/item/${nextProd.id}" data-dir="1" title="${escapeHtml(nextProd.name)}">${renderIcon(`chevR`)}</a>
           </span>`
        : ''
    }
      <button type="button" class="btn btn--ghost" data-do="gallery-prod">${renderIcon('layers')}<span>1:1 Gallery (${p.images?.length || 0})</span></button>
      <button type="button" class="btn btn--ghost" data-do="stk-prod">${renderIcon('swap')}<span>Adjust Stock</span></button>
      <button type="button" class="btn btn--primary" data-do="edit-prod">${renderIcon('edit')}<span>Edit Product</span></button>`,
  })}
  <div class="pi-grid">
    <aside class="card pi-hero" aria-label="Product facts">
      <div class="pi-photo">
        <span class="thumb thumb--xl">
          ${renderProductMediaOrIcon(imgSrc, p.name)}
        </span>
        <span class="pcard__flag" data-i="flag">
          ${renderPill(p.stockStatus === 'out_of_stock' ? 'Out of stock' : p.stockStatus === 'low_stock' ? 'Low stock' : 'In stock', stockTone)}
        </span>
      </div>
      <div class="pi-about">
        <div class="pi-tags">
          <span class="tag" style="--c:var(--pine)">${escapeHtml(p.brandName || 'Vels')}</span>
          <span class="tag">${escapeHtml(p.categoryName || 'Category')}</span>
          ${p.subcategoryName ? `<span class="tag">${escapeHtml(p.subcategoryName)}</span>` : ''}
          <span class="tag" style="--c:var(--teal)">${p.gstRate ?? '—'}% GST</span>
          ${p.isActive ? renderPill(`Active`, `sage`) : renderPill(`Inactive`, `faint`)}
        </div>
        ${p.description ? `<p class="pi-blurb">${escapeHtml(p.description)}</p>` : ''}
        <dl class="pi-ids">
          <div><dt>SKU</dt><dd class="mono">${escapeHtml(p.sku)}</dd></div>
          <div><dt>Part Number</dt><dd class="mono">${escapeHtml(p.partNumber || '-')}</dd></div>
          <div><dt>Model Code</dt><dd>${escapeHtml(p.modelCode || '-')}</dd></div>
          <div><dt>HSN Code</dt><dd class="mono">${escapeHtml(p.hsnCode || '-')}</dd></div>
          <div><dt>Weight / Dims</dt><dd>${p.weightKg ?? '—'} kg · ${p.lengthCm ?? '—'}×${p.widthCm ?? '—'}×${p.heightCm ?? '—'} cm</dd></div>
        </dl>
        <div class="d-facts pi-money">
          <div><small>MRP</small><b>${formatMoney(p.mrp)}</b><span>${p.discountPct}% discount</span></div>
          <div><small>Selling Price</small><b>${formatMoney(p.sellingPrice)}</b><span>GST ${p.gstRate ?? '—'}%</span></div>
          <div><small>Dealer Price</small><b>${p.wholesalePrice != null ? formatMoney(p.wholesalePrice) : '-'}</b><span>Wholesale tier</span></div>
          <div><small>Stock On Hand</small><b>${formatInt(p.stockQty)} units</b><span>Alert at ${p.lowStockThreshold}</span></div>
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
            <button type="button" class="btn btn--ghost btn--sm" data-do="stk-prod">${renderIcon('swap')}<span>Adjust Stock (${p.stockQty})</span></button>
          </div>
        </header>
        ${
          specs.length
            ? `<div class="pi-specs-grid" style="margin-bottom:14px;">
                 ${specs.map((s) => `<div class="pi-spec-item"><dt>${escapeHtml(s.label)}</dt><dd>${escapeHtml(s.value)}</dd></div>`).join('')}
               </div>`
            : '<p style="font-size:13px; color:var(--muted);">No technical specifications added yet.</p>'
        }
        ${
          compatList.length
            ? `<div style="margin-top:10px; padding-top:10px; border-top:1px dashed var(--line);">
                 <div style="font-size:11px; font-weight:700; text-transform:uppercase; color:var(--muted); margin-bottom:6px;">Compatible Machinery Models</div>
                 <div style="display:flex; flex-wrap:wrap; gap:6px;">
                   ${compatList.map((m) => `<span class="tag">${escapeHtml(m)}</span>`).join('')}
                 </div>
               </div>`
            : ''
        }
      </section>
      <section class="card" style="padding:18px;">
        <header class="card__head">
          <div>
            <h2 class="card__title">Product 1:1 Gallery (${p.images?.length || 0} / 8)</h2>
            <p class="card__sub">Persisted square images stored in database binary storage</p>
          </div>
          <div class="card__tools">
            <button type="button" class="btn btn--ghost btn--sm" data-do="gallery-prod">${renderIcon('layers')}<span>Manage Gallery</span></button>
          </div>
        </header>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(110px, 1fr)); gap:12px;">
          ${
            p.images?.length
              ? p.images
                  .map(
                    (img) => `
                  <div style="border:1px solid ${img.isPrimary ? '#009140' : 'var(--border, #e2e8f0)'}; border-radius:10px; padding:6px; text-align:center;">
                    <img src="${escapeHtml(resolveCategoryImageUrl(img.imageUrl))}" alt="${escapeHtml(p.name)}" style="width:100%; aspect-ratio:1/1; object-fit:cover; border-radius:8px;" />
                    <small style="display:block; margin-top:4px; color:var(--muted);">${img.isPrimary ? 'Primary' : `#${img.sortOrder + 1}`}</small>
                  </div>
                `
                  )
                  .join('')
              : '<p style="font-size:13px; color:var(--muted);">No gallery images uploaded yet.</p>'
          }
        </div>
      </section>
    </div>
  </div>`;
}

function Xt(e) {
  let t = M(`item`);
  const liveMatch = liveProducts.find((p) => String(p.id) === String(e));
  if (liveMatch) {
    G = String(liveMatch.id);
    Lt = null;
    renderLiveProductItemPage(liveMatch);
    return;
  }
  if (/^\d+$/.test(String(e))) {
    G = String(e);
    t.innerHTML = `${renderPageHeader({ back: `/products/catalog`, eyebrow: `Products`, title: `Loading product…` })}`;
    void getAdminProductById(Number(e))
      .then((fetched) => {
        if (!liveProducts.some((p) => p.id === fetched.id)) {
          liveProducts.push(fetched);
        }
        renderLiveProductItemPage(fetched);
      })
      .catch(() => {
        t.innerHTML = `${renderPageHeader({
          back: `/products/catalog`,
          eyebrow: `Products`,
          title: `Product not found`,
        })}<section class="card">${renderEmptyState(`That product isn’t in the catalog`, `It may have been removed. Pick another from the catalog.`, `box`, `<a class="btn btn--ghost btn--sm" href="/products/catalog">${renderIcon(`back`)}Back to the catalog</a>`)}</section>`;
      });
    return;
  }

  let n = findProductById(e);
  G = n ? e : ``;
  Lt = null;
  if (!n) {
    t.innerHTML = `${renderPageHeader({
      back: `/products/catalog`,
      eyebrow: `Products`,
      title: `Product not found`,
    })}<section class="card">${renderEmptyState(`That product isn’t in the catalog`, `It may have been removed. Pick another from the catalog.`, `box`, `<a class="btn btn--ghost btn--sm" href="/products/catalog">${renderIcon(`back`)}Back to the catalog</a>`)}</section>`;
    return;
  }
  t.innerHTML = Gt(n);
  let r = Rt(n, K);
  Lt = createLineChart(domQuery(`[data-i="chart"]`, t), {
    labels: r.labels,
    series: r.series,
    format: (e) => formatNumber(e),
    height: 230,
    label: `Units of ${formatProductFullName(n)} sold a day`,
  });
  initSegmentedControl(domQuery(`.pi-range`, t), (e) => {
    K = Number(e);
    q([`chart`]);
  });
  q(`all`, true);
  openMoveStockModal(t);
}
function Zt() {
  M(`item`).addEventListener(`click`, (e) => {
    let e_target = e.target;
    let n = e_target.closest(`[data-dir]`);
    if (n) {
      Ft = Number(n.dataset.dir);
      openNewTransferModal(n);
      return;
    }
    let r = e_target.closest(`[data-adjust]`);
    if (r) {
      openNewTransferModal(r);
      openStockAdjustModal(G, r);
      let e = queryOne(`#modal select[name="loc"]`);
      if (e) {
        e.value = r.dataset.adjust;
      }
      return;
    }
    let i = e_target.closest(`[data-rel]`);
    if (i) {
      openNewTransferModal(i);
      releaseBatch(i.dataset.rel);
      return;
    }
    let a = e_target.closest(`[data-hold]`);
    if (a) {
      openNewTransferModal(a);
      gt(a.dataset.hold, a);
      return;
    }
    let o = e_target.closest(`[data-do]`);
    if (!(!o || !G)) {
      const liveProd = liveProducts.find((p) => String(p.id) === String(G));
      if (o.dataset.do === `edit-prod`) {
        if (liveProd) showAddEditAgroProductModal(liveProd);
        return;
      }
      if (o.dataset.do === `stk-prod`) {
        if (liveProd) showLiveStockAdjustModal(liveProd);
        return;
      }
      if (o.dataset.do === `gallery-prod`) {
        if (liveProd) showProductGalleryModal(liveProd);
        return;
      }
      openNewTransferModal(o);
      if (o.dataset.do === `order`) {
        openNewOrderModal(
          {
            productId: G,
          },
          o
        );
      } else if (o.dataset.do === `move`) {
        openNewBatchModal(
          {
            from: `dc`,
            to: `shop`,
            productId: G,
          },
          o
        );
      } else if (o.dataset.do === `batch`) {
        openMakeBatchModal(G, o);
      }
    }
  });
}
function Qt(e) {
  let t = M(`item`);
  let n = gsap.timeline().add(animatePageTransition(t), 0);
  if (!e) {
    n.add(
      animateCards(domQueryAll(`.pi-hero, .pi-main .card, :scope > .card`, t), {
        stagger: 0.06,
      }),
      0.06
    );
  }
  n.add(
    animateRows(domQueryAll(`.pi-loc, .pi-fig, .pi-main .rows > *`, t).slice(0, 34), {
      y: 10,
      stagger: 0.022,
    }),
    e ? 0.08 : 0.32
  );
  mt(domQueryAll(`.pi-main .meter__fill`, t), e ? 0.15 : 0.45);
  Lt?.play(e ? 0.12 : 0.45);
  animatePop(domQueryAll(`[data-i="flag"] > .spill`, t), {
    from: 0.4,
    delay: 0.7,
  });
}
function $t(e, t) {
  let n = A;
  if (n === `catalog` && P(`catalog`)) {
    xt = window.scrollY;
  }
  wn(`item`);
  if (!j.has(`item`)) {
    j.add(`item`);
    Zt();
  }
  if (!t && n === `item` && e === G) {
    return;
  }
  let r = M(`item`);
  let i = Ft;
  Ft = 0;
  let a = ++It;
  if (!t && n === `item` && i && !bindMagnetic()) {
    gsap.to(r, {
      x: -32 * i,
      opacity: 0,
      duration: 0.18,
      ease: `power2.in`,
      overwrite: true,
      onComplete: () => {
        if (a === It) {
          Xt(e);
          window.scrollTo({
            top: 0,
          });
          gsap.fromTo(
            r,
            {
              x: 32 * i,
              opacity: 0,
            },
            {
              x: 0,
              opacity: 1,
              duration: 0.5,
              ease: `power3.out`,
              clearProps: `transform,opacity`,
            }
          );
          Qt(true);
        }
      },
    });
    return;
  }
  gsap.set(r, {
    clearProps: `transform,opacity`,
  });
  Xt(e);
  if (n !== `item` || !t) {
    window.scrollTo({
      top: 0,
    });
  }
  Qt(false);
}
const en = [
  [`all`, `All`],
  [`quarantine`, `In QA`],
  [`released`, `Released`],
  [`hold`, `On hold`],
  [`expired`, `Expired`],
];
let J = `all`;
let Y = ``;
let tn = null;
var X = ``;
function nn() {
  let e = store.batches.filter((e) => e.status === `quarantine`);
  let t = store.batches.filter((e) => e.status === `hold`);
  let n = getExpiringBatches();
  let i = n[0];
  return [
    {
      key: `qa`,
      icon: `flask`,
      label: `Waiting on QA`,
      value: e.length,
      badge: pluralize(
        e.reduce((acc, item) => acc + item.qty, 0),
        `unit`
      ),
      tone: `plain`,
      ico: `ocean`,
    },
    {
      key: `rel`,
      icon: `shield`,
      label: `Units in released lots`,
      value: store.batches
        .filter((e) => R(e) === `released`)
        .reduce((acc, item) => acc + item.left, 0),
      ico: `sage`,
    },
    {
      key: `exp`,
      icon: `calX`,
      label: `Expiring in ${store.settings.prefs.expiryWarnDays} days`,
      value: n.length,
      badge: i ? `next in ${pluralize(daysUntilExpiry(i), `day`)}` : `none soon`,
      tone: i && daysUntilExpiry(i) < 30 ? `bad` : i ? `warn` : `good`,
      ico: `ochre`,
    },
    {
      key: `hold`,
      icon: `pause`,
      label: `On hold`,
      value: t.length,
      badge: pluralize(
        t.reduce((acc, item) => acc + item.left, 0),
        `unit`
      ),
      tone: t.length ? `warn` : `plain`,
      ico: `rose`,
    },
  ];
}
function rn() {
  let e = Y.trim().toLowerCase();
  return store.batches
    .filter((t) => {
      let n = findProductById(t.productId);
      return (
        (J === `all` || R(t) === J) &&
        (!e ||
          `${t.lot} ${n ? `${formatProductFullName(n)} ${n.sku}` : ``}`.toLowerCase().includes(e))
      );
    })
    .sort((e, t) => t.madeAt - e.madeAt);
}
function an(n) {
  let r = findProductById(n.productId);
  if (!r) {
    r = {
      id: n.productId,
      name: (n as any).productName || 'Agricultural Machinery',
      size: 'Heavy Spec',
      photo: '',
      image: '',
      sku: n.lot || 'AGRO',
    } as any;
  }
  let i = R(n);
  let a = daysUntilExpiry(n);
  let o = Y.trim();
  let s = Math.max(1, (n.expiresAt - n.madeAt) / ONE_DAY_MS);
  let c = findMemberById(n.chemistId);
  return `<tr class="is-link" data-key="${n.id}" data-open="${n.id}">
    <td class="a-t"><span class="prod">${renderProductThumb(r, `sm`)}<span><b>${highlightSearchMatch(r.name, o)}</b><small>${escapeHtml(r.size)}</small></span></span></td>
    <td class="a-s"><a class="mono pb-lot" href="/products/batches/${n.id}">${highlightSearchMatch(n.lot, o)}</a><small class="pb-made-s">Made ${formatDate(n.madeAt)}</small></td>
    <td class="a-h pb-made">${formatDate(n.madeAt, true)}</td>
    <td class="a-m"><span class="pb-exp"><span><b>${formatDate(n.expiresAt, true)}</b><small class="pb-d pb-d--${i === `expired` ? `rose` : vt(n)}">${a <= 0 ? `Expired` : `${formatInt(a)} d left`}</small></span><span class="meter">${I(a / s, i === `expired` ? `rose` : vt(n))}</span></span></td>
    <td class="a-p r"><span class="pb-qty"><span><b class="num">${formatInt(n.left)}</b> of ${formatInt(n.qty)}</span><span class="meter">${I(n.left / Math.max(1, n.qty), `teal`)}</span></span></td>
    <td class="a-h"><span class="pb-chem">${renderAvatar(n.chemistId, `sm`)}<span>${escapeHtml(c?.name?.split(` `)[0] ?? `QC`)}</span></span></td>
    <td class="a-r">${renderPill(formatFileSize[i], BATCH_STATUS_TONES[i])}</td>
    <td class="a-x r">${_t(n)}</td>
  </tr>`;
}
function on() {
  let t = M(`batches`);
  t.innerHTML = `${renderPageHeader({
    eyebrow: `Production lots · QA release and expiry`,
    title: `Batches`,
    stats: nn(),
    actions: `<button type="button" class="btn btn--primary magnetic" data-do="make">${renderIcon(`flask`)}Make a batch</button>`,
  })}
  <section class="card pb-card" aria-label="Production lots">
    <div class="toolbar pb-bar">
      <div class="seg pb-seg" role="group" aria-label="Status"><span class="seg__pill" aria-hidden="true"></span>${en.map(([t, n]) => `<button type="button" class="seg__btn" data-value="${t}" aria-pressed="${t === J}">${escapeHtml(n)}<b class="pb-n" data-bn="${t}">0</b></button>`).join(``)}</div>
      <span class="toolbar__spacer"></span>
      <label class="search pb-search">${renderIcon(`search`)}<input type="search" placeholder="Lot or product…" aria-label="Search lots" data-k="bq" /></label>
    </div>
    <div class="table-wrap"><table class="table table--stack pb-table">
      <thead><tr><th scope="col">Product</th><th scope="col">Lot</th><th scope="col">Made</th><th scope="col">Expires</th><th scope="col" class="r">Left</th><th scope="col">Chemist</th><th scope="col">Status</th><th scope="col" class="r"><span class="sr">Action</span></th></tr></thead>
      <tbody data-k="btable"></tbody>
    </table></div>
    <div class="pb-more" data-k="bmore" hidden></div>
    <div data-k="bempty"></div>
  </section>`;
  openMoveStockModal(t);
  tn = initSegmentedControl(domQuery(`.pb-seg`, t), (e) => {
    J = e;
    Z = 12;
    Q(true);
  });
  N(`bq`).addEventListener(`input`, (e) => {
    Y = e.target.value;
    Z = 12;
    Q(true);
  });
  Q(false);
  t.addEventListener(`click`, (e) => {
    let e_target = e.target;
    let r = e_target.closest(`[data-rel]`);
    if (r) {
      openNewTransferModal(r);
      X = r.dataset.rel;
      releaseBatch(X);
      return;
    }
    let i = e_target.closest(`[data-hold]`);
    if (i) {
      openNewTransferModal(i);
      gt(i.dataset.hold, i);
      return;
    }
    let a = e_target.closest(`[data-do]`);
    if (a) {
      openNewTransferModal(a);
      if (a.dataset.do === `make`) {
        openMakeBatchModal(undefined, a);
      } else if (a.dataset.do === `bmore`) {
        Z += 12;
        Q(true);
      } else if (a.dataset.do === `bclear`) {
        J = `all`;
        Y = ``;
        domQuery(`[data-k="bq"]`, t).value = ``;
        tn?.select(`all`, {
          silent: true,
        });
        Q(true);
      }
      return;
    }
    if (e_target.closest(`a, button, input, label`)) {
      return;
    }
    let o = e_target.closest(`tr[data-open]`);
    if (o) {
      (window as any).navigateTo(`/products/batches/${o.dataset.open}`)
    }
  });
}
var Z = 12;
function Q(e) {
  let t = rn();
  let n = N(`btable`);
  let i = t.slice(0, Z);
  let a = i.map(an).join(``);
  let o = N(`bmore`);
  o.hidden = t.length <= Z;
  o.innerHTML = `<button type="button" class="btn btn--ghost btn--sm" data-do="bmore">Show more <span class="pb-more-n">${formatInt(Math.min(12, t.length - Z))} of ${formatInt(t.length - Z)}</span></button>`;
  if (e) {
    bindModalDismiss(n, () => {
      n.innerHTML = a;
    });
  } else {
    n.innerHTML = a;
  }
  n.closest(`.table-wrap`).hidden = !i.length;
  let s = N(`bempty`);
  s.innerHTML = i.length
    ? ``
    : store.batches.length
      ? renderEmptyState(
          J === `expired` && !Y.trim() ? `No expired lots` : `No lots match`,
          J === `expired` && !Y.trim()
            ? `Every lot on the shelves is in date. Lots past their date show here.`
            : `Try another status or clear the search.`,
          J === `expired` ? `calX` : `search`,
          `<button type="button" class="btn btn--ghost btn--sm" data-do="bclear">${renderIcon(`refresh`)}Show every lot</button>`
        )
      : renderEmptyState(
          `No batches yet`,
          `Make a batch and it waits here for QA.`,
          `flask`,
          `<button type="button" class="btn btn--primary btn--sm" data-do="make">${renderIcon(`flask`)}Make a batch</button>`
        );
  if (!i.length && e) {
    animatePop(s.firstElementChild, {
      from: 0.92,
    });
  }
  en.forEach(([e]) => {
    let t = queryOne(`[data-bn="${e}"]`, k);
    if (t) {
      t.textContent = String(
        e === `all` ? store.batches.length : store.batches.filter((t) => R(t) === e).length
      );
    }
  });
  tn?.place(false);
  X &&=
    (animatePop(queryOne(`tr[data-key="${X}"] .spill`, n), {
      from: 0.4,
    }),
    ``);
}
function sn() {
  let e = M(`batches`);
  ht(e, nn(), false);
  tn?.place(false);
  gsap
    .timeline()
    .add(animatePageTransition(e), 0)
    .add(animateCards(domQueryAll(`.pb-card`, e)), 0.1)
    .add(
      animateRows(domQueryAll(`.pb-bar > *`, e), {
        y: 8,
        stagger: 0.05,
      }),
      0.2
    )
    .add(
      animateRows(domQueryAll(`.pb-table thead tr, .pb-table tbody tr`, e).slice(0, 16), {
        y: 10,
        stagger: 0.03,
      }),
      0.28
    );
  mt(domQueryAll(`.pb-table .meter__fill`, e), 0.45);
}
let $ = ``;
let cn = ``;
var ln = ``;
const un = new Map();
const dn = (e) => {
  let t = un.get(e);
  if (!t) {
    un.set(e, (t = new Set()));
  }
  return t;
};
const fn = (_e) => [
  ['torque', 'Torque & fastener check', 'Critical chassis & gearbox bolts torqued to OEM spec'],
  ['fitment', 'PTO & linkage alignment', 'Spline runout and 3-point hitch clearance within tolerance'],
  ['finish', 'Surface & seal integrity', 'No weld porosity, oil seepage, or protective coating defects'],
  ['pack', 'Parts & kit count', 'All fasteners, pins, manuals & labels verified against BOM'],
];
function pn(e) {
  let t = R(e);
  if (t === `quarantine`) {
    return ``;
  }
  let [n, r, i] =
    t === `released`
      ? [`Released`, `QA passed`, `sage`]
      : t === `hold`
        ? [`On hold`, `Off sale`, `rose`]
        : [`Expired`, `Do not sell`, `slate`];
  return `<span class="pb-stamp__ink" style="--c:var(--${i})"><span class="pb-stamp__ring" aria-hidden="true"></span>${n}<small>${r}</small></span>`;
}
function mn(n) {
  let r = R(n);
  let i = findMemberById(n.chemistId);
  return `${renderPill(formatFileSize[r], BATCH_STATUS_TONES[r])}<span class="pb-chip">${renderAvatar(n.chemistId, `xs`)}Made by ${escapeHtml(i?.name ?? `the lab`)}</span><span class="pb-chip">${renderIcon(`warehouse`)}${escapeHtml(exportDataBackup(n.locId)?.name ?? ``)}</span>`;
}
function hn(e, t) {
  let n = daysUntilExpiry(e);
  return `<div><small>Made on</small><b>${formatDate(e.madeAt, true)}</b><span>${formatRelativeTime(e.madeAt)}</span></div>
    <div><small>Expires</small><b>${formatDate(e.expiresAt, true)}</b><span class="pb-d pb-d--${vt(e)}">${n <= 0 ? `Past its date` : `in ${pluralize(n, `day`)}`}</span></div>
    <div><small>Run size</small><b>${pluralize(e.qty, `unit`)}</b><span>${formatMoneyRound(e.qty * t.cost)} at cost</span></div>
    <div><small>Left</small><b>${pluralize(e.left, `unit`)}</b><span>${e.status === `quarantine` ? `Not on sale until released` : `${formatMoneyRound(e.left * t.price)} at retail`}</span></div>`;
}
function gn(t, n) {
  let r = R(t);
  let i = fn(n);
  if (r === `quarantine`) {
    let n = dn(t.id);
    let r = i.filter(([e]) => n.has(e)).length;
    return `<div class="pb-qahead"><h3>QA checklist</h3><b class="num" data-qan>${r} of ${i.length}</b></div>
      <span class="meter pb-qameter">${I(r / i.length, `good`, `data-qam`)}</span>
      <ul class="pb-qa">${i.map(([t, r, i]) => `<li><label class="pb-check"><input type="checkbox" class="check" data-qa="${t}"${n.has(t) ? ` checked` : ``} /><span><b>${escapeHtml(r)}</b><small>${escapeHtml(i)}</small></span></label></li>`).join(``)}</ul>
      ${t.note ? `<p class="note">${renderIcon(`info`)}<span>${escapeHtml(t.note)}</span></p>` : ``}`;
  }
  if (r === `released`) {
    return `<h3>QA</h3><p class="note">${renderIcon(`shield`)}<span>Passed ${i
      .map(([, e]) => e.toLowerCase())
      .join(`, `)
      .replace(/, ([^,]*)$/, ` and $1`)}. Signed off by <b>QC Inspector</b>.</span></p>`;
  }
  if (r === `hold`) {
    return `<h3>Why it’s on hold</h3><p class="note note--warn">${renderIcon(`alert`)}<span>${escapeHtml(t.note ?? `No reason recorded.`)}</span></p>`;
  }
  return `<h3>Past its date</h3><p class="note note--warn">${renderIcon(`calX`)}<span>Pull any units left and record them as damaged.</span></p>`;
}
function _n(t) {
  let n = store.moves.filter((e) => e.ref === t.lot);
  let i = Math.max(0, t.qty - t.left);
  let a = i / Math.max(1, t.qty);
  return `<h3>Where its units went</h3>
    <div class="pb-drawn"><span>${formatInt(i)} of ${pluralize(t.qty, `unit`)} shipped or drawn down</span><b class="num">${formatPercent(a)}</b></div>
    <span class="meter">${I(a, `pine`)}</span>
    <div class="rows">${
      n.length
        ? n
            .map((t) => {
              let [n, r] = at[t.kind];
              return `<div class="row">${renderTag(n, r, `sm`)}<span class="row__txt"><b>${escapeHtml(STOCK_MOVE_REASON_NAMES[t.kind])}</b><small>${escapeHtml(exportDataBackup(t.locId)?.name ?? ``)} · ${formatRelativeTime(t.at)}</small></span><span class="row__end"><b class="${t.qty >= 0 ? `pp-up` : `pp-down`}">${t.qty >= 0 ? `+` : `−`}${formatInt(Math.abs(t.qty))}</b></span></div>`;
            })
            .join(``)
        : `<p class="pb-none">${t.status === `quarantine` ? `Nothing yet — its units join stock at Coimbatore Main Hub when QA releases the lot.` : `Nothing logged under this lot in the last six weeks. Orders draw on the oldest lots first.`}</p>`
    }</div>`;
}
function vn(e, t) {
  let n = R(e);
  let r = `<a class="btn btn--ghost" href="/products/item/${t.id}">${renderIcon(`box`)}Open product</a>`;
  if (n === `quarantine`) {
    let n = fn(t);
    let i = n.filter(([t]) => dn(e.id).has(t)).length;
    let a = i === n.length;
    return `<button type="button" class="btn btn--primary" data-drel ${a ? `` : `disabled`}>${renderIcon(`shield`)}Release lot</button>${r}<span class="pb-hint" data-hint>${a ? `Every check passed` : `Tick ${n.length - i} more to release`}</span>`;
  }
  if (n === `hold`) {
    return `<button type="button" class="btn btn--primary" data-drel>${renderIcon(`shield`)}Release lot</button>${r}`;
  }
  if (n === `released` && e.left > 0) {
    return `<button type="button" class="btn btn--ghost" data-dhold>${renderIcon(`pause`)}Put on hold</button>${r}`;
  }
  return r;
}
function yn(t, n) {
  return `<header class="d-head pb-dhead">${renderProductThumb(n, `lg`)}<div class="pb-dtitle"><h2 class="mono">${escapeHtml(t.lot)}</h2><small>${escapeHtml(formatProductFullName(n))} · <span class="mono">${escapeHtml(n?.sku || '')}</span></small></div><span class="pb-stamp" data-ds="stamp">${pn(t)}</span></header>
    <div class="d-pills" data-ds="pills">${mn(t)}</div>
    <div class="d-facts" data-ds="facts">${hn(t, n)}</div>
    <section class="d-sec" data-ds="qa">${gn(t, n)}</section>
    <section class="d-sec" data-ds="went">${_n(t)}</section>
    <div class="d-actions" data-ds="acts">${vn(t, n)}</div>`;
}
function bn(e) {
  let t = findBatchById(e);
  let n = t ? findProductById(t.productId) : undefined;
  if (!t || !n) {
    showToast(`That lot isn’t on file any more`, {
      ico: `info`,
    });
    history.replaceState(null, ``, `/products/batches`);
    return;
  }
  $ = e;
  cn = t.status;
  let { el } = openDrawer(yn(t, n), {
    label: `Lot ${t.lot}`,
    onClose: () => {
      $ = ``;
      if (location.pathname.startsWith(`/products/batches/`)) {
        history.replaceState(null, ``, `/products/batches`);
      }
    },
  });
  mt(domQueryAll(`.meter__fill`, el), 0.3);
  el.addEventListener(`change`, (e) => {
    let t = e.target.closest(`[data-qa]`);
    if (!t) {
      return;
    }
    let n = dn($);
    if (t.checked) {
      n.add(t.dataset.qa);
    } else {
      n.delete(t.dataset.qa);
    }
    if (t.checked) {
      animatePop(t, {
        from: 0.5,
      });
    }
    xn(el);
  });
  el.addEventListener(`click`, (e) => {
    let e_target = e.target;
    let n = e_target.closest(`[data-drel]`);
    if (n && !n.disabled) {
      openNewTransferModal(n);
      ln = $;
      X = $;
      releaseBatch($);
      return;
    }
    let r = e_target.closest(`[data-dhold]`);
    if (r) {
      openNewTransferModal(r);
      gt($, r);
    }
  });
}
function xn(e) {
  let t = findBatchById($);
  let n = t ? findProductById(t.productId) : undefined;
  if (!t || !n) {
    return;
  }
  let r = fn(n);
  let length = r.filter(([e]) => dn(t.id).has(e)).length;
  let a = length === r.length;
  L(queryOne(`[data-qan]`, e), `${length} of ${r.length}`);
  pt(queryOne(`[data-qam]`, e), length / r.length);
  let o = queryOne(`[data-drel]`, e);
  if (o) {
    let e = o.disabled;
    o.disabled = !a;
    if (e && a && !bindMagnetic()) {
      gsap.fromTo(
        o,
        {
          scale: 0.9,
        },
        {
          scale: 1,
          duration: 0.6,
          ease: `back.out(3)`,
          clearProps: `transform`,
        }
      );
    }
  }
  let s = queryOne(`[data-hint]`, e);
  if (s) {
    s.textContent = a ? `Every check passed` : `Tick ${r.length - length} more to release`;
  }
}
function Sn() {
  let e = findBatchById($);
  let t = e ? findProductById(e.productId) : undefined;
  let n = queryOne(`#drawer .drawer__inner`);
  if (!e || !t || !n) {
    return;
  }
  let r = {
    stamp: pn(e),
    pills: mn(e),
    facts: hn(e, t),
    qa: gn(e, t),
    went: _n(e),
    acts: vn(e, t),
  };
  Object.entries(r).forEach(([e, t]) => {
    let r = queryOne(`[data-ds="${e}"]`, n);
    if (r) {
      r.innerHTML = t;
    }
  });
  let i = cn !== e.status;
  cn = e.status;
  if (i) {
    animateRows(domQueryAll(`[data-ds="qa"] > *, [data-ds="acts"] > *, [data-ds="facts"] > *`, n), {
      y: 8,
      stagger: 0.04,
    });
    animatePop(queryOne(`[data-ds="pills"] > .spill`, n), {
      from: 0.4,
    });
    mt(domQueryAll(`[data-ds="went"] .meter__fill`, n), 0.2);
  }
  if (ln === e.id) {
    ln = ``;
    Cn(n);
  }
}
function Cn(e) {
  let t = queryOne(`.pb-stamp__ink`, e);
  let n = queryOne(`.pb-stamp__ring`, e);
  let r = queryOne(`.pb-dhead`, e);
  if (!t || bindMagnetic()) {
    return;
  }
  let i = gsap.timeline();
  i.fromTo(
    t,
    {
      scale: 2.8,
      opacity: 0,
      rotation: -18,
    },
    {
      scale: 1,
      opacity: 1,
      rotation: 0,
      duration: 0.34,
      ease: `power4.in`,
      clearProps: `transform,opacity`,
    }
  );
  if (r) {
    i.fromTo(
      r,
      {
        y: 4,
      },
      {
        y: 0,
        duration: 0.6,
        ease: `elastic.out(1.1, 0.35)`,
        clearProps: `transform`,
      }
    );
  }
  if (n) {
    i.fromTo(
      n,
      {
        scale: 0.92,
        opacity: 0.6,
      },
      {
        scale: 1.5,
        opacity: 0,
        duration: 0.7,
        ease: `power2.out`,
      },
      `<`
    );
  }
}
function wn(e) {
  A = e;
  domQueryAll(`:scope > [data-sub]`, k).forEach((t) => {
    t.hidden = t.dataset.sub !== e;
  });
}
function Tn(e, t) {
  let n = A;
  wn(e);
  if (e === `catalog`) {
    let r = !j.has(`catalog`);
    if (r) {
      j.add(`catalog`);
      Ot();
    }
    if (!t) {
      return;
    }
    if (!r) {
      W(false);
    }
    Pt();
    if (n === `item` && xt) {
      let top = xt;
      requestAnimationFrame(() =>
        window.scrollTo({
          top,
        })
      );
    } else {
      if (n !== e) {
        window.scrollTo({
          top: 0,
        });
      }
    }
  } else {
    let r = !j.has(`batches`);
    if (r) {
      j.add(`batches`);
      on();
    }
    if (!t) {
      return;
    }
    if (!r) {
      Q(false);
    }
    sn();
    if (n !== e) {
      window.scrollTo({
        top: 0,
      });
    }
  }
}
export const page = {
  title: (e) => {
    if (e[0] === `item`) {
      const liveProd = liveProducts.find((p) => String(p.id) === String(e[1] ?? ''));
      if (liveProd) return liveProd.name;
      let t = findProductById(e[1] ?? ``);
      if (t) {
        return formatProductFullName(t);
      }
      return `Product`;
    }
    if (e[0] === `batches`) {
      let t = findBatchById(e[1] ?? ``);
      if (t) {
        return `Lot ${t.lot}`;
      }
      return `Batches`;
    }
    return `Catalog`;
  },
  mount(e) {
    k = e;
    k.innerHTML = `<div data-sub="catalog" hidden></div><div data-sub="item" hidden></div><div data-sub="batches" hidden></div>`;
    void syncProductsCatalogFromApi(false);
    findLocationById(`products`, () => {
      if (P(`catalog`)) {
        At();
      } else if (P(`item`)) {
        q([`figs`]);
      } else if (P(`batches`)) {
        ht(M(`batches`), nn(), true);
      }
    });
    findLocationById(`orders`, () => {
      if (P(`catalog`)) {
        At();
      } else if (P(`item`)) {
        q([`figs`, `orders`, `chart`]);
      }
    });
    findLocationById(`batches`, () => {
      if (P(`batches`)) {
        Q(true);
        ht(M(`batches`), nn(), true);
      } else if (P(`item`)) {
        q([`batches`]);
      }
      if ($) {
        Sn();
      }
    });
    findLocationById(`moves`, () => {
      if (P(`item`)) {
        q([`moves`]);
      }
    });
    findLocationById(`materials`, () => {
      if (P(`item`)) {
        q([`bom`]);
      }
    });
    document.addEventListener(`keydown`, (e) => {
      if (
        !P(`item`) ||
        e.defaultPrevented ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        (e.key !== `ArrowLeft` && e.key !== `ArrowRight`) ||
        e.target.closest(`input, textarea, select, [contenteditable="true"], .chart`) ||
        document.querySelector(`dialog[open]`)
      ) {
        return;
      }
      let t = queryOne(`.pi-nav [data-dir="${e.key === `ArrowLeft` ? -1 : 1}"]`, M(`item`));
      if (t) {
        Ft = e.key === `ArrowLeft` ? -1 : 1;
        openNewTransferModal(t);
        (window as any).navigateTo(t.getAttribute(`href`))
      }
    });
  },
  enter({ params, same }) {
    let n = params[0] === `item` ? `item` : params[0] === `batches` ? `batches` : `catalog`;
    if ($ && !(n === `batches` && params[1])) {
      closeDrawer();
    }
    if (n === `catalog`) {
      const qs = new URLSearchParams(window.location.search || '');
      const catParam = qs.get('categoryId');
      const subParam = qs.get('subcategoryId');
      if (catParam) z = catParam;
      if (subParam) liveSubFilter = subParam;
    }
    if (n === `item`) {
      if (params[1]) {
        $t(params[1], !same);
        return;
      }
      history.replaceState(null, ``, `/products/catalog`);
      Tn(`catalog`, !same || A !== `catalog` || !j.has(`catalog`));
      return;
    }
    Tn(n, !same || A !== n || !j.has(n));
    if (n === `catalog`) {
      void syncProductsCatalogFromApi(!same);
    }
    if (n === `batches` && params[1] && params[1] !== $) {
      bn(params[1]);
    }
  },
  leave() {
    if ($) {
      closeDrawer();
    }
    U = null;
  },
};
