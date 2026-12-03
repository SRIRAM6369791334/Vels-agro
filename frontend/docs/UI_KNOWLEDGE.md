# PHASE 1 – AUDIT

## Tech stack

- This application is **VANILLA TypeScript**, not React. There is no React, Vue, Angular, Svelte, jQuery, Tailwind, Bootstrap, Redux, Zustand, MobX, Pinia, React Router, or component library runtime dependency.
- UI is hand-written TypeScript DOM construction plus hand-written CSS in `src/main.css` and feature CSS files.
- Animations use GSAP and GSAP Flip.
- Alert dialogs use SweetAlert2 in the login flow.
- Forms are native HTML `<form>` elements, native `<input>/<select>/<textarea>`, native `<dialog>` elements, and locally generated prompt/confirm dialogs. There is no form-validation library.
- HTTP is native `fetch` wrapped in `src/core/api/apiClient.ts`. There is no Axios.

### Exact dependency versions from `package.json`

| Kind | Package | Exact declared version |
| --- | --- | --- |
| dependency | `gsap` | `^3.12.5` |
| dependency | `sweetalert2` | `^11.26.25` |
| devDependency | `@playwright/test` | `^1.49.0` |
| devDependency | `@types/node` | `^26.6.5` |
| devDependency | `prettier` | `^3.4.0` |
| devDependency | `typescript` | `^7.0.2` |
| devDependency | `vite` | `^6.0.0` |

- Package name is `Vels-skincare-inventory`, version `1.0.0`, `"type": "module"`.
- Scripts:
  - `dev` → `vite`
  - `build` → `vite build`
  - `preview` → `vite preview`
  - `typecheck` → `tsc --noEmit`
  - `test` → `playwright test`

### Bundler and build

- Bundler: Vite 6, configured in `vite.config.js`.
- Dev server:
  - port `5173`
  - host `localhost`
  - `open: false`
  - proxy: when `VITE_BACKEND_URL` is present, `/api` is proxied to `VITE_BACKEND_URL` with `changeOrigin: true`.
- Build:
  - `target: 'esnext'`
  - `preserveEntrySignatures: 'allow-extension'`
  - Rollup inputs:
    - `main: './index.html'`
    - `charts-test-bundle: './src/shared/widgets/charts.ts'`
  - `charts-test-bundle` output is forced to `assets/charts-test-bundle.js`.
  - All other entry chunks use `assets/[name]-[hash].js`.
- `tsconfig.json`:
  - `target: ESNext`
  - `module: ESNext`
  - `moduleResolution: bundler`
  - `strict: false`
  - `noImplicitAny: false`
  - `noImplicitThis: false`
  - `strictNullChecks: false`
  - `allowJs: true`
  - `checkJs: false`
  - `skipLibCheck: true`
  - `esModuleInterop: true`
  - `allowSyntheticDefaultImports: true`
  - `forceConsistentCasingInFileNames: true`
  - `isolatedModules: true`
  - `noEmit: true`
  - path alias `@/*` → `./src/*`
  - `include`: `src/types/**/*`, `src/core/**/*`, `src/data/**/*`, `src/ui/**/*`, `src/utils/**/*`
  - `exclude`: `node_modules`, `dist`
  - `src/main.ts` and `src/features/**` are not in `include`, so `npm run typecheck` does not typecheck the main app bundle or feature modules.

### Router type

- Custom client-side History API router. No router dependency.
- Two router implementations exist:
  - `src/core/router.ts`: exports `ROUTES_CONFIG`, `parseRoute`, `navigateTo`, `executeRouteTransition`, `initRouter`, `registerRouteLoaders`, `ROUTE_LOADERS`, `renderSubtabs`, `syncSidebarNavigation`, `syncDocumentTitle`.
  - `src/main.ts`: defines its own local `Vu`, `Gu`, `sd`, `nd`, `Qu`, `navigateTo`, `Wu` implementations. The running app uses the local ones.
- `src/main.ts` registers `window.navigateTo = navigateTo` from its local implementation.
- `src/core/router.ts` also assigns `window.navigateTo`, but it is not initialized by `src/main.ts`.
- URL changes are driven by:
  - `history.pushState` in `navigateTo`
  - `history.replaceState` for canonicalization and redirects
  - `popstate` listener
  - `hashchange` listener
  - delegated `document.click` interception for internal anchors
- Hash URLs of the form `#/path` are accepted and rewritten to pathname URLs.

### State management

- Custom in-memory mutable store object named `X` in `src/main.ts`.
- Persistence key: `Vels:data:v2`.
- Persistence is debounced by 250 ms through `Z(...sliceKeys)` in `main.ts`.
- `src/core/store.ts` duplicates this pattern with `STORAGE_KEY = 'Vels:data:v2'`, `initStore`, `getStore`, `setStore`, `store` Proxy, `subscribeToStore`, `notifyStoreSubscribers`, and query helpers.
- `main.ts` imports only `initStore` from `src/core/store.ts` and calls `initStore(X)`; the app’s live mutations use the local `X` object and local `Z()` subscriber/persistence function.
- No reducer, immutable state library, signals library, or external store is used.

### UI library and animation

- Component library: none.
- UI primitives exist in `src/ui/`:
  - `toast.ts`
  - `modal.ts`
  - `drawer.ts`
  - `popover.ts`
  - `finder.ts`
  - `badge.ts`
  - `prompt-dialog.ts`
  - `index.ts`
- The running `main.ts` defines its own UI helpers with minified local names and then exports semantic aliases. Feature modules import helpers from `src/main.ts`, not from `src/ui/index.ts`.
- GSAP is imported as `gsap`; Flip is imported from `gsap/Flip` and registered in `main.ts`.
- SweetAlert2 is used only in `src/features/login/login.ts`.
- CSS uses custom properties for theme and accent colors.

### Forms

- Native `<form>` with `submit` handling.
- Native `<dialog>` for finder, modal, and drawer.
- Locally generated confirm dialog and prompt dialog helpers.
- `src/ui/prompt-dialog.ts` defines typed `PromptField` types: `text`, `number`, `select`, `textarea`, `date`, `email`, `tel`.
- Feature settings forms use `src/features/settings/components/form-controls.ts` with `FormFieldOptions`.
- No React Hook Form, Formik, Yup, Zod, or HTML constraint-validation framework.

### HTTP library and API base URL behaviour

- HTTP library: native `fetch`.
- `src/core/api/apiClient.ts` reads:
  - `const API_BASE_URL: string = import.meta.env.VITE_API_URL;`
- There is no hardcoded fallback string for `VITE_API_URL`.
- If `VITE_API_URL` is missing, the client logs exactly:
  - `FATAL: VITE_API_URL is missing in environment variables (.env).`
- Request URL construction:
  - endpoint starting with `http` is used unchanged.
  - otherwise URL is `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`.
- With the committed `.env`, `VITE_API_URL=/api/v1`, so `/auth/login` becomes `/api/v1/auth/login`.
- Headers:
  - `Content-Type: application/json` is added unless `options.body instanceof FormData`.
  - `Authorization: Bearer <Vels:token>` is added when `Vels:token` exists and no `Authorization` header is already set.
- Response expectation: `ApiResponse<T> { success, statusCode, message?, data, errors? }`.
- Errors are thrown as `ApiError { name: 'ApiError', message, statusCode, errors?, data? }`.
- Non-JSON response bodies are parsed as JSON when possible; otherwise they become `{ message: text }`.
- Network failures become `ApiError` with `statusCode: 0` and message `err?.message || 'Unable to connect to Vels Agro API server. Please check your network.'`
- On error where `statusCode === 401`, and URL does not include `/auth/login` and does not include `/auth/admin/login`:
  - `Vels:token` is removed.
  - `Vels:active_user` is removed.
  - `Vels:signedout` is set to `'1'`.
  - If current pathname does not start with `/login`, `window.location.pathname = '/login'`.
- The 401 exclusion list does not include `/auth/dashboard/login`, `/auth/logout`, `/auth/me`, or `/auth/sessions`.

### Environment variables

| Variable | `.env` value | `.env.example` value | Used by | Behaviour |
| --- | --- | --- | --- | --- |
| `VITE_BACKEND_URL` | `http://localhost:5000` | `http://localhost:5000` | `vite.config.js` | Dev-server proxy target for `/api`. No effect on `apiClient.ts` direct URL construction. |
| `VITE_API_URL` | `/api/v1` | `/api/v1` | `src/core/api/apiClient.ts` | Required base path prefix for every `request()` call. No fallback. |

- In development, a request to `/api/v1/auth/login` is proxied by Vite to `http://localhost:5000/api/v1/auth/login` when `VITE_BACKEND_URL` is set.
- In production, the backend or reverse proxy must serve `/api/v1/...` because the client sends `/api/v1/...` directly.

### Auth guard exact behaviour

- Token key: `localStorage.getItem('Vels:token')`.
- Authenticated only when `Boolean(token && token.length > 20)`.
- Unauthenticated request for any path not starting with `/login` is rewritten to `/login`.
- Authenticated request for `/login` or `/login/` is rewritten to `/dashboard/overview`.
- Missing path, `/`, and empty path default to `/dashboard/overview`.
- Unknown section and unknown sub are resolved by `Gu`/`parseRoute`; unknown section becomes `dashboard/overview`.

## Folder structure tree (`src/` only)

```text
frontend/
├── .env
├── .env.example
├── AI_DEV_GUIDELINES.md
├── API_CONTRACTS.md
├── ARCHITECTURE.md
├── DATABASE_SCHEMA.md
├── DEPLOYMENT_DEVOPS.md
├── LESSONS_LEARNED.md
├── PROJECT_STATE.md
├── README.md
├── SECURITY_AUDIT.md
├── TESTING_STRATEGY.md
├── UI_KNOWLEDGE_LIBRARY.md
├── frontend backup.zip
├── index.html
├── package.json
├── package-lock.json
├── playwright.config.js
├── tsconfig.json
├── update_products_feature.cjs
├── test_add_prod_modal.cjs
├── test_all_modals.cjs
├── test_categories_flow.cjs
├── test_dealers_flow.cjs
├── test_products_flow.cjs
├── verify_add_category_modal.png
├── verify_add_model_modal.png
├── verify_add_subcategory_modal.png
├── dist/
├── docs/
├── node_modules/
├── public/
│   ├── apple-touch-icon.png
│   ├── favicon.ico
│   ├── favicon.svg
│   ├── brand/
│   │   ├── agro_bg.jpg
│   │   ├── cat_harvester.jpg
│   │   ├── cat_spares.jpg
│   │   ├── cat_sprayer.jpg
│   │   ├── cat_tiller.jpg
│   │   ├── cat_tractor.jpg
│   │   ├── tractor_bg.jpg
│   │   ├── vels_logo.png
│   │   ├── vels_logo.svg
│   │   └── vels_logo_512.png
│   ├── Vels/photos/Vels/
│   │   ├── balm.jpg
│   │   ├── duo.jpg
│   │   ├── fluid.jpg
│   │   ├── gel.jpg
│   │   ├── oil.jpg
│   │   └── serum.jpg
│   └── photos/Vels/
│       ├── balm.jpg
│       ├── duo.jpg
│       ├── fluid.jpg
│       ├── gel.jpg
│       ├── oil.jpg
│       └── serum.jpg
├── test-results/
├── tests/
│   ├── adversarial_final_stress.spec.js
│   ├── adversarial_overlays.spec.js
│   ├── challenger_m2_deep_empiric.spec.js
│   ├── challenger_m2_stress.spec.js
│   ├── state-nav-stress.spec.js
│   ├── test_auth_guard_and_session.cjs
│   ├── test_live_login_flow.cjs
│   ├── unit_charts_math_stress.js
│   ├── vessa.spec.js
│   ├── verification-empirical-stress.spec.js
│   ├── verification-adversarial-stress.spec.js
│   └── verify_login_ui_fixed.png
└── src/
    ├── main.css
    ├── main.ts
    ├── core/
    │   ├── constants.ts
    │   ├── motion.ts
    │   ├── router.ts
    │   ├── store.ts
    │   └── api/
    │       ├── apiClient.ts
    │       ├── authService.ts
    │       └── teamService.ts
    ├── data/
    │   └── constants.ts
    ├── types/
    │   ├── analytics.ts
    │   ├── batch.ts
    │   ├── common.ts
    │   ├── customer.ts
    │   ├── help.ts
    │   ├── index.ts
    │   ├── order.ts
    │   ├── product.ts
    │   ├── purchasing.ts
    │   ├── settings.ts
    │   ├── store.ts
    │   ├── user.ts
    │   └── warehouse.ts
    ├── ui/
    │   ├── badge.ts
    │   ├── drawer.ts
    │   ├── finder.ts
    │   ├── index.ts
    │   ├── modal.ts
    │   ├── popover.ts
    │   ├── prompt-dialog.ts
    │   └── toast.ts
    ├── utils/
    │   ├── csv.ts
    │   ├── dom.ts
    │   ├── formatters.ts
    │   ├── icons.ts
    │   └── index.ts
    ├── shared/
    │   └── widgets/
    │       ├── charts.ts
    │       └── charts/
    │           ├── column-bar-chart.ts
    │           ├── donut-ring-meter.ts
    │           ├── fan-meter.ts
    │           ├── grouped-bar-chart.ts
    │           ├── index.ts
    │           ├── line-chart.ts
    │           ├── math.ts
    │           ├── radial-gauge-meter.ts
    │           ├── sparkline.ts
    │           └── types.ts
    └── features/
        ├── analytics/
        │   ├── analytics.css
        │   ├── analytics.ts
        │   ├── services/
        │   │   ├── stats-cache.ts
        │   │   └── stock-calculator.ts
        │   └── subtabs/
        │       ├── overview.ts
        │       ├── sales.ts
        │       └── stock.ts
        ├── categories/
        │   ├── categories.css
        │   ├── categories.ts
        │   └── category-data.ts
        ├── customers/
        │   ├── customers.css
        │   ├── customers.ts
        │   ├── farmers-data.ts
        │   ├── components/
        │   │   ├── customer-drawer.ts
        │   │   └── stockist-card.ts
        │   ├── services/
        │   │   └── customer-metrics.ts
        │   └── subtabs/
        │       ├── farmers.ts
        │       ├── shoppers.ts
        │       └── stockists.ts
        ├── dashboard/
        │   ├── dashboard.css
        │   ├── dashboard.ts
        │   ├── components/
        │   │   └── card-expand.ts
        │   ├── services/
        │   │   └── dashboard-metrics.ts
        │   └── subtabs/
        │       ├── activity.ts
        │       ├── alerts.ts
        │       └── overview.ts
        ├── dealers/
        │   ├── dealer-data.ts
        │   ├── dealers.css
        │   └── dealers.ts
        ├── help/
        │   ├── help.css
        │   ├── help.ts
        │   ├── data/
        │   │   └── faq-data.ts
        │   └── subtabs/
        │       ├── center.ts
        │       └── tickets.ts
        ├── login/
        │   ├── login.css
        │   └── login.ts
        ├── orders/
        │   ├── agro-orders-data.ts
        │   ├── invoice-modal.ts
        │   ├── invoice.css
        │   ├── order-actions-modal.ts
        │   ├── orders.css
        │   ├── orders.ts
        │   ├── payments-data.ts
        │   ├── payments-shipments.css
        │   ├── shipments-data.ts
        │   └── subtabs/
        │       ├── payments-subtab.ts
        │       └── shipments-subtab.ts
        ├── products/
        │   ├── agro-batches-data.ts
        │   ├── agro-products-data.ts
        │   ├── products.css
        │   └── products.ts
        ├── promotions/
        │   ├── promotions-data.ts
        │   ├── promotions.css
        │   ├── promotions.ts
        │   └── subtabs/
        │       ├── banners-subtab.ts
        │       ├── coupons-subtab.ts
        │       ├── dealers-scheme-subtab.ts
        │       └── discounts-subtab.ts
        ├── purchasing/
        │   ├── purchasing.css
        │   └── purchasing.ts
        ├── reviews/
        │   ├── reviews-data.ts
        │   ├── reviews.css
        │   ├── reviews.ts
        │   └── subtabs/
        │       ├── all-reviews-subtab.ts
        │       ├── feedback-subtab.ts
        │       └── product-ratings-subtab.ts
        ├── settings/
        │   ├── settings.css
        │   ├── settings.ts
        │   ├── components/
        │   │   └── form-controls.ts
        │   └── subtabs/
        │       ├── account.ts
        │       ├── billing.ts
        │       ├── company.ts
        │       ├── notifications.ts
        │       └── team.ts
        └── warehouses/
            ├── warehouses.css
            └── warehouses.ts
```

## Full route map

### Route definitions

`ROUTES_CONFIG` in `src/core/router.ts` and local `Vu` in `src/main.ts` contain the same parent/sub structure. The running SPA uses `Vu` through local `Gu()` and `sd()`.

| Parent route | Parent label | Icon | Sub route | Sub label | Canonical parsed path |
| --- | --- | --- | --- | --- | --- |
| `dashboard` | Dashboard | `grid` | `overview` | Overview | `/dashboard/overview` |
| `dashboard` | Dashboard | `grid` | `activity` | Activity | `/dashboard/activity` |
| `dashboard` | Dashboard | `grid` | `alerts` | Alerts | `/dashboard/alerts` |
| `categories` | Categories | `grid` | `list` | Main Categories | `/categories/list` |
| `categories` | Categories | `grid` | `sub` | Sub-categories | `/categories/sub` |
| `categories` | Categories | `grid` | `brands` | Brand Compatibility | `/categories/brands` |
| `products` | Products | `box` | `catalog` | Catalog | `/products/catalog` |
| `products` | Products | `box` | `batches` | Batches | `/products/batches` |
| `orders` | Orders | `orders` | `all` | All orders | `/orders/all` |
| `orders` | Orders | `orders` | `board` | Board | `/orders/board` |
| `orders` | Orders | `orders` | `returns` | Returns | `/orders/returns` |
| `orders` | Orders | `orders` | `payments` | Payments | `/orders/payments` |
| `orders` | Orders | `orders` | `shipments` | Shipments | `/orders/shipments` |
| `purchasing` | Purchasing | `cart` | `orders` | Purchase orders | `/purchasing/orders` |
| `purchasing` | Purchasing | `cart` | `suppliers` | Suppliers | `/purchasing/suppliers` |
| `purchasing` | Purchasing | `cart` | `materials` | Materials | `/purchasing/materials` |
| `warehouses` | Warehouses | `warehouse` | `locations` | Locations | `/warehouses/locations` |
| `warehouses` | Warehouses | `warehouse` | `transfers` | Transfers | `/warehouses/transfers` |
| `warehouses` | Warehouses | `warehouse` | `counts` | Counts | `/warehouses/counts` |
| `dealers` | Dealers | `store` | `locations` | Dealer Locations | `/dealers/locations` |
| `dealers` | Dealers | `store` | `transfers` | Dealer Transfers | `/dealers/transfers` |
| `dealers` | Dealers | `store` | `counts` | Dealer Counts | `/dealers/counts` |
| `promotions` | Promotions | `tag` | `coupons` | Coupon Codes | `/promotions/coupons` |
| `promotions` | Promotions | `tag` | `discounts` | Product & Category Offers | `/promotions/discounts` |
| `promotions` | Promotions | `tag` | `dealers` | Dealer Special Schemes | `/promotions/dealers` |
| `promotions` | Promotions | `tag` | `banners` | Banners & Featured | `/promotions/banners` |
| `reviews` | Reviews | `star` | `all` | All Reviews | `/reviews/all` |
| `reviews` | Reviews | `star` | `products` | Product Ratings | `/reviews/products` |
| `reviews` | Reviews | `star` | `feedback` | Customer Feedback | `/reviews/feedback` |
| `analytics` | Analytics | `chart` | `overview` | Overview | `/analytics/overview` |
| `analytics` | Analytics | `chart` | `sales` | Sales | `/analytics/sales` |
| `analytics` | Analytics | `chart` | `stock` | Stock health | `/analytics/stock` |
| `customers` | Customers | `users` | `farmers` | Customers | `/customers/farmers` |
| `customers` | Customers | `users` | `stockists` | Stockists | `/customers/stockists` |
| `customers` | Customers | `users` | `shoppers` | Shoppers | `/customers/shoppers` |
| `settings` | Settings | `gear` | `account` | Account | `/settings/account` |
| `settings` | Settings | `gear` | `company` | Company | `/settings/company` |
| `settings` | Settings | `gear` | `team` | Team & roles | `/settings/team` |
| `settings` | Settings | `gear` | `notifications` | Notifications | `/settings/notifications` |
| `help` | Help | `help` | `center` | Help center | `/help/center` |
| `help` | Help | `help` | `tickets` | My tickets | `/help/tickets` |
| `login` | Login | `help` | empty sub | Sign in | `/login` |

### Alias routes parsed by `parseRoute` and local `Gu`

| Incoming alias | Parsed parent | Parsed params | Canonical path written to history |
| --- | --- | --- | --- |
| `/payments` | `orders` | `['payments']` | `/orders/payments` |
| `/payments/<rest>` | `orders` | `['payments', ...rest]` | `/orders/payments/<rest>` |
| `/shipments` | `orders` | `['shipments']` | `/orders/shipments` |
| `/shipments/<rest>` | `orders` | `['shipments', ...rest]` | `/orders/shipments/<rest>` |
| `/offers` | `promotions` | `['coupons']` | `/promotions/coupons` |
| `/offers/<rest>` | `promotions` | `['coupons', ...rest]` | `/promotions/coupons/<rest>` |
| `/farmers` | `customers` | `['farmers']` | `/customers/farmers` |
| `/farmers/<rest>` | `customers` | `['farmers', ...rest]` | `/customers/farmers/<rest>` |
| `/ratings` | `reviews` | `['products']` | `/reviews/products` |
| `/ratings/<rest>` | `reviews` | `['products', ...rest]` | `/reviews/products/<rest>` |
| `/login` | `login` | `[]` | `/login` |

### Dynamic detail and drawer routes found in code

| Route pattern | Source of link | Parsed result | Notes |
| --- | --- | --- | --- |
| `/products/item/:id` | finder, product cards, dashboard, analytics, purchasing, warehouses | `products`, `['item', id]` | `item` is not in `ROUTES_CONFIG.subs`; both parsers explicitly allow it only for `products`. Subtab pill is normalized to `catalog`. |
| `/products/batches/:id` | finder, products, analytics | `products`, `['batches', id]` | Batch drawer/detail. |
| `/orders/all/:id` | finder, dashboard, orders, analytics | `orders`, `['all', id]` | Sales-order detail. |
| `/orders/board/:id` | order board | `orders`, `['board', id]` | Board order detail. |
| `/orders/returns/:id` | returns table | `orders`, `['returns', id]` | Return detail. |
| `/warehouses/locations/:id` | warehouse and settings links | `warehouses`, `['locations', id]` | Location detail. |
| `/warehouses/counts/:id` | count rows and analytics | `warehouses`, `['counts', id]` | Count sheet/results. |
| `/customers/farmers/:id` | alias and customer detail checks | `customers`, `['farmers', id]` | Farmer detail. |
| `/customers/stockists/:id` | analytics and customer drawer logic | `customers`, `['stockists', id]` | Stockist detail. |
| `/customers/shoppers/:id` | finder | `customers`, `['shoppers', id]` | Shopper detail. |
| `/purchasing/orders/:id` | finder, purchasing | `purchasing`, `['orders', id]` | Purchase-order detail. |
| `/purchasing/suppliers/:id` | finder, purchasing | `purchasing`, `['suppliers', id]` | Supplier detail. |
| `/purchasing/materials/:id` | finder, products, purchasing | `purchasing`, `['materials', id]` | Material detail. |
| `/settings/billing/:id` | billing subtab | `settings`, `['account', id]` | ⚠️ UNCLEAR: `billing` is not in `settings.subs`, so parser rewrites this to `/settings/account/<id>` before the billing subtab sees it. |
| `/settings/team/:id` | team subtab | `settings`, `['account', id]` | ⚠️ UNCLEAR: `team` is a valid sub, so `/settings/team/:id` parses as `settings`, `['team', id]` and can remain canonical. |

### Default redirects and canonicalization

| Condition | Result |
| --- | --- |
| `location.pathname` is missing, empty, or `/` | Rewritten to `/dashboard/overview` unless unauthenticated, in which case auth guard rewrites to `/login`. |
| No `Vels:token`, or token length is not greater than 20, and path does not start with `/login` | Rewritten to `/login`. |
| Token exists and length is greater than 20, and path is `/login` or `/login/` | Rewritten to `/dashboard/overview`. |
| Unknown section | Rewritten to `/dashboard/overview`. |
| Known section with unknown first sub | First declared sub is used. Remaining segments are handled by parser rule. |
| `/products/item/:id` | Preserved as `products` with params `['item', id]`. |
| Path starts with `#/...` | Hash is stripped, pathname is replaced with the hash path, then parsing continues. |
| `navigateTo(url)` receives a string not starting with `/` | `/` is prepended. |
| Known parsed path | Rewritten to `/${name}/${params.map(encodeURIComponent).join('/')}`. |
| Login parsed path | Rewritten exactly to `/login`. |
| `document.title` | Set to `${page.title(params or string)} · Vels`; exact title `Cycle counts` is changed to `Counts` before formatting. |

### Parser rule for known parents

For a known parent `section` with path segments `rest`:

- If `rest[0]` matches a declared sub, params are `rest`.
- If parent is `products` and `rest[0] === 'item'`, params are `rest`.
- Otherwise params are `[firstDeclaredSub, ...rest.slice(1)]`.
- This means `/settings/billing/inv-1` becomes `['account', 'inv-1']`, while `/products/unknown/x` becomes `['catalog', 'x']`.

### Auth guard exact code behaviour

- Both `src/core/router.ts` and `src/main.ts` implement:
  - `const token = localStorage.getItem('Vels:token');`
  - `isAuthenticated = Boolean(token && token.length > 20);`
- `if (!isAuthenticated && !raw.startsWith('/login')) raw = '/login';`
- `else if (isAuthenticated && (raw === '/login' || raw === '/login/')) raw = '/dashboard/overview';`
- On startup, `main.ts` also directly rewrites unauthenticated `location.pathname` to `/login`, authenticated `#/...` to the pathname form, and authenticated `/` to `/dashboard/overview`.

### Router lifecycle behaviour

- Route transition increments an epoch counter; stale async loads are discarded.
- Current popover is closed immediately.
- Open `#modal` and `#drawer` dialogs are closed.
- `document.documentElement.dataset.route` is set to the parent route name.
- Feature module is lazy-loaded from `Wu[name]()` in `main.ts`.
- Feature `mount()` runs once per parent.
- All `.view` sections are hidden except the active one.
- Active view is prepended to `#main`.
- `page.enter({ params, first, same })` is called on every navigation.
- `page.leave?.()` is called when moving to a different parent route.
- Subtabs are rebuilt when parent changes; active tab receives `aria-current="page"`.
- Sidebar item for active parent receives `aria-current="page"`.

## Sidebar / menu structure

### Static shell from `index.html`

| Area | Element | Content / behaviour |
| --- | --- | --- |
| Top bar | `.brand` | Anchor to `/dashboard/overview`; logo `/brand/vels_logo_512.png`; text `Vels`, subtitle `Agro Machinery`. |
| Top bar | `#tabs` | Empty container populated at runtime with subtab anchors. |
| Top bar | `#btn-find` | Search button, label `Search`, kbd `⌘K`. |
| Top bar | settings gear anchor | `/settings/account`. |
| Top bar | `#btn-bell` | Notifications button with `#bell-badge`. |
| Top bar | `#btn-new` | Primary `New` button, `aria-haspopup="menu"`. |
| Top bar | `#btn-me` | Account menu button, populated by `kd()`. |
| Sidebar | `.theme-sw` | Light/dark theme switch with `data-theme-to="light"` and `data-theme-to="dark"`. |
| Sidebar | `.nav__track` | Main navigation anchors plus `.nav__more` button and `.nav__pill`. |
| Sidebar foot | Help anchor | `/help/center`, hidden with `style="display: none !important;"`. |
| Sidebar foot | `#btn-out` | Sign-out button. |
| Sidebar foot | `#btn-side` | Collapse/expand sidebar button. |
| Main | `.view[data-view=...]` | One hidden section per parent: login, dashboard, categories, products, orders, purchasing, warehouses, dealers, promotions, reviews, analytics, customers, settings, help. |
| Overlays | `.scrim`, `.pop-layer` | Scrim and popover layer. |
| Dialogs | `#finder`, `#modal`, `#drawer` | Native dialog overlays. |
| Toast | `.toast` | Message, icon slot, optional Undo button. |

### Visible sidebar navigation

| Order | Label | `href` | `data-route` | Visible |
| --- | --- | --- | --- | --- |
| 1 | Dashboard | `/dashboard/overview` | `dashboard` | yes |
| 2 | Categories | `/categories/list` | `categories` | yes |
| 3 | Products | `/products/catalog` | `products` | yes |
| 4 | Orders | `/orders/all` | `orders` | yes |
| 5 | Purchasing | `/purchasing/orders` | `purchasing` | no, inline `display: none !important` |
| 6 | Warehouses | `/warehouses/locations` | `warehouses` | yes |
| 7 | Dealers | `/dealers/locations` | `dealers` | yes |
| 8 | Offers & Promos | `/promotions/coupons` | `promotions` | yes |
| 9 | Reviews | `/reviews/all` | `reviews` | yes |
| 10 | Analytics | `/analytics/overview` | `analytics` | yes |
| 11 | Customers | `/customers/farmers` | `customers` | yes |
| 12 | Settings | `/settings/account` | `settings` | yes |
| 13 | More | button `.nav__more` | none | yes |
| foot | Help | `/help/center` | `help` | no, inline `display: none !important` |
| foot | Sign out | button `#btn-out` | none | yes |
| foot | Collapse | button `#btn-side` | none | yes |

- `.nav__pill` is a clone of the navigation items converted from anchors/buttons into spans, used as an animated active pill.
- `[data-count="products"]` and `[data-count="orders"]` are live count badges inside the Products and Orders nav items.
- On viewports matching `(max-width: 760px)`, the `.nav__more` button is selected as the active pill anchor for routes in `Uu`.

### Mobile “More” overflow menu

`Uu` in `main.ts`:

| Parent | Label shown | Icon | Destination on select |
| --- | --- | --- | --- |
| `purchasing` | Purchasing | `cart` | `/purchasing/orders` |
| `analytics` | Analytics | `chart` | `/analytics/overview` |
| `customers` | Customers | `users` | `/customers/farmers` |
| `settings` | Settings | `gear` | `/settings/account` |
| `help` | Help | `help` | `/help/center` |

### Runtime subtab bar

- Generated from `Vu[parent].subs`.
- First tab includes a `.tab__sec` span containing the parent label.
- Active subtab receives `aria-current="page"`.
- For `/products/item/:id`, `item` is normalized to `catalog` for tab highlighting.
- `#tabs` is emptied for `login`.
- Tabs track gains `is-scroll` when `scrollWidth > clientWidth + 1`.
- Active tab is scrolled into view horizontally.

### Quick-create menu on `#btn-new`

| Menu label | Icon | Destination / action |
| --- | --- | --- |
| Sales order | `orders` | Navigates to `#/orders/all`, opens new-order modal. Prefills `customerId` when current route is customer detail, or `productId` when current route is `/products/item/:id`. On save navigates to `/orders/all/<id>`. |
| Purchase order | `cart` | Navigates to `#/purchasing/orders`, opens new-PO modal. |
| Make a batch | `flask` | Navigates to `#/products/batches`, opens make-batch modal. |
| Move stock | `swap` | Navigates to `#/warehouses/transfers`, opens move-stock modal. |
| Schedule a count | `clipCheck` | Navigates to `#/warehouses/counts`, opens schedule-count modal. |
| separator | none | `-` |
| Customer | `userPlus` | Navigates to `#/customers/stockists`, opens new-customer modal. |
| Invite teammate | `users` | Navigates to `#/settings/team`, opens invite modal. |
| separator | none | `-` |
| Reorder low materials | `truck` | Calls low-material reorder draft helper, shows toast, navigates to `/purchasing/orders` if drafts were created. |

### Notifications popover on `#btn-bell`

- Popover label: `Notifications`.
- Popover class: `pop--wide`.
- Header: `Notifications` plus `Mark all read` button.
- Each notice row uses:
  - `href` from `notice.href`
  - `data-id` from `notice.id`
  - icon/tone from local map:
    - `stock` → `box`, `rose`
    - `expiry` → `calX`, `ochre`
    - `order` → `orders`, `sky`
    - `po` → `truck`, `teal`
    - `return` → `return`, `ocean`
    - fallback → `bell`, `pine`
  - `notice.text`
  - relative time from `notice.at`
- Empty state: `You’re all caught up.`
- Footer anchor: `/dashboard/alerts`, label `See every alert`.
- Clicking `Mark all read` sets every `X.notices[].read = true`, notifies `notices`, removes unread styling, and disables the button.
- Clicking a row marks that notice read and closes the popover.
- Unread count drives `#bell-badge`; aria-label becomes `Notifications, <n> unread`.

### Account menu on `#btn-me`

| Menu label | Icon | Action |
| --- | --- | --- |
| Account settings | `user` | Navigate `/settings/account`. |
| Keyboard shortcuts | `command` | Open shortcuts modal. |
| Export stock (CSV) | `download` | Run stock CSV export. |
| Export orders (CSV) | `download` | Run orders CSV export. |
| Export movements (CSV) | `download` | Run movements CSV export. |
| separator | none | `-` |
| Light | `sun` | Set theme `light`; checked when active. |
| Dark | `moon` | Set theme `dark`; checked when active. |
| Match system | `mobile` | Set theme `system`; checked when active. |
| Accent colour… | `sparkle` | Open accent popover. |
| separator | none | `-` |
| Reset demo data | `refresh`, `danger: true` | Confirm, reset local data, toast `Demo data reset`, reload. |
| Sign out | `logout` | Run sign-out flow. |

- Account button content:
  - avatar initials from active user name
  - greeting from `Od()`: `Good morning` before 12, `Good afternoon` before 18, otherwise `Good evening`
  - role from `activeUser.role`, or `Super Administrator` when `user_type === 'SUPER_ADMIN'`, otherwise `Staff`
  - name from `activeUser.name`, then `activeUser.first_name`, then `X.settings.me.name`.

### Accent popover

- IDs and colors:

| ID | Name | Light | Dark |
| --- | --- | --- | --- |
| `copper` | Copper | `#b9531f` | `#ffa77a` |
| `pine` | Pine | `#1f8a5c` | `#6fd6a1` |
| `cobalt` | Cobalt | `#3b5bdb` | `#9bb1ff` |
| `ocean` | Ocean | `#1f7f99` | `#7fd0e6` |
| `graphite` | Graphite | `#50505c` | `#c9c9d3` |

- `Vels:accent` accepts a named ID or a string starting with `#`.
- Bootstrap regex in `index.html` accepts `#`, `pine`, `cobalt`, `ocean`, or `graphite`.
- Popover also includes `More in Settings` anchor to `/settings/account`.

### Keyboard shortcuts

| Shortcut | Displayed action | Actual handling |
| --- | --- | --- |
| `⌘K` or `Ctrl+K` | Search | Toggle finder open/close. |
| `/` | Search | Open finder when not typing in an input. |
| `N` | New sales order | Open new-order modal. |
| `C` | Create… | Open quick-create menu. |
| `G` then `D` | Go to a section | `/dashboard/overview`. |
| `G` then `P` | Go to a section | `/products/catalog`. |
| `G` then `O` | Go to a section | `/orders/all`. |
| `G` then `U` | Go to a section | `/purchasing/orders`. |
| `G` then `W` | Go to a section | `/warehouses/locations`. |
| `G` then `A` | Go to a section | `/analytics/overview`. |
| `G` then `C` | Go to a section | `/customers/farmers`. |
| `G` then `S` | Go to a section | `/settings/account`. |
| `G` then `H` | Not displayed in shortcut list | `/help/center`. |
| `[` | Expand or collapse the sidebar | Toggle `.side-open`. |
| `Esc` | Close | Close active popover. |
| `?` | This list | Open keyboard shortcuts modal. |

- Shortcuts are ignored while `document.documentElement.classList.contains('signed-out')`.
- Shortcuts are ignored while target is `input`, `textarea`, `select`, or `[contenteditable="true"]`.
- Shortcuts are ignored while meta, ctrl, or alt is held, and while any dialog is open, except the finder toggle.

### Other global sidebar/topbar behaviour

- Sidebar toggle persists `Vels:side` as `'1'` or `'0'` and uses `document.startViewTransition` when available.
- On hover, collapsed sidebar items show a `.rail-tip` tooltip.
- On mobile scroll past 90 px, the top bar animates up and hides; it returns on upward scroll. This is disabled while a dialog is open.
- `ResizeObserver` on `.nav__track` and document font readiness reposition the nav pill.
- `ResizeObserver` on `#tabs` repositions the tab pill.
- `.scrim` click closes finder and active popover.
- `document.title` updates on every route transition.


# PHASE 2 – PAGE-WISE DETAIL

### Page: Login
- Route: `/login` — canonical path set in `src/main.ts` `sd()` (`canonicalPath = n === 'login' ? '/login' : ...`); `Gu()` maps `login` to `{ name: 'login', params: [] }`. If no valid `Vels:token`, `sd()` rewrites any requested route to `/login`; if authenticated and the requested path is `/login` or `/login/`, `sd()` rewrites to `/dashboard/overview`. Bootstrap at `src/main.ts:5496` also replaces the path with `/login` when no token exists.
- File: `src/features/login/login.ts` (module and behaviour), `src/features/login/login.css` (layout/theme/animation), `src/core/api/authService.ts` (auth calls and session persistence), `src/core/api/apiClient.ts` (request wrapper and `ApiError`), `src/main.ts` (routing, shell hiding, theme bootstrap, sign-out), `index.html` (shell, `<section class="view" data-view="login" hidden></section>`, pre-paint theme/session script).
- Purpose: Authenticate an administrator through the unified gateway, persist the returned session locally, show a success dialog, and redirect to `/dashboard/overview`; enforce a per-email client-side lockout after a backend `429`.
- Entity / Module: Authentication / `UserProfile` / `AuthLoginResponse` / session state / `LockoutEntry`. Exported page object: `page = { title: 'Admin Sign In', mount(el), bindEvents(el), enter(), leave() }`.
- Page type: Public full-screen single-form auth page with glassmorphic card, animated agricultural background, theme switcher, inline danger/warning alerts, and SweetAlert2 success modal. The standard app shell (`.top`, `.rail`, `.tabs`, `.skip`) is hidden by `html[data-route="login"]` rules.

#### A. Content Sections
- Background layer `.login-bg-layer` (`aria-hidden="true"`) containing:
  - `.login-bg-image` — `/brand/tractor_bg.jpg`, Ken-Burns animation `bgKenBurns 34s ease-in-out infinite alternate`.
  - `.login-bg-scrim` — light/dark gradient scrim plus `backdrop-filter: blur(6px)` / `blur(7px)` under `:root[data-theme="dark"]`.
  - `.login-bg-orb.login-bg-orb--1` and `.login-bg-orb.login-bg-orb--2` — drifting glow orbs.
  - `.login-bg-mesh` — radial dot grid, `28px 28px`, masked radially.
- Top utility bar `header.login-topbar` (`aria-label="System status & preferences"`):
  - `.login-status-pill` with `<i>` indicator and text `Vels Cloud Network • Operational`.
  - `button#login-theme-toggle.login-theme-toggle` (`type="button"`, `aria-label="Toggle light or dark theme"`, `title="Toggle theme"`) containing `svg.ico.ico--sun` and `svg.ico.ico--moon`; initial inline `display` driven by `document.documentElement.dataset.theme === 'dark'`.
- Centered wrapper `.login-view-wrap` containing `form.login-card#login-form` with `novalidate`.
  - `.login-card__top`: `.login-card__mark` with `img.login-card__logo` from `/brand/vels_logo.svg` (`alt="Vels Agro Logo"`), and `span.badge.badge--good` with `.dot` and text `Admin Portal`.
  - `.login-card__head`: `h1.login-card__title` = `Welcome back to Vels`; `p.login-card__sub` = `Sign in to Vels Agro Machinery & Parts stockroom`.
  - Field group `label.field[for="login-email"]` with `span.field__label` = `Work email`.
  - Field group `label.field[for="login-pass"]` with `span.field__label` = `Password`, `.field__input-wrap`, password input, and eye toggle button.
  - Row `.login-card__row` containing `label.login-card__remember` (`input#login-remember`, text `Keep me signed in`) and `span.login-card__ssl` (lock SVG and text `SSL Secured`).
  - Alert banner `div.login-alert#login-alert[role="alert"]`, hidden with `style="display: none;"` initially:
    - `div#login-alert.login-alert__icon` — SVG injected by `showLoginAlert()`.
    - `strong#login-alert-title.login-alert__title`.
    - `p#login-alert-desc.login-alert__desc`.
    - `div#login-alert-timer.login-alert-timer` with text `Lockout expires in: ` and `b#lockout-countdown` default `15:00`.
  - Submit `button#login-submit.btn.btn--primary.login-card__btn[type="submit"]`.
  - Footer `.login-card__foot` with shield/check SVG and text `Authorized administrator access only • Enterprise Edition`.
- Bottom signature `.login-footer-info`: `Vels Agro Machinery & Parts` • `Sai Techno Solutions`.
- State held by the module:
  - `containerEl: HTMLElement | null` — set in `page.mount(el)`.
  - `lockoutTimerInterval: any` — interval handle for countdown; cleared on every new alert, on expiry, and in `page.leave()`.
  - `remainingLockoutSeconds: number` — fallback countdown value when no `unlockAt` is supplied.
  - `LOCKOUT_STORAGE_KEY = 'Vels:lockout'` — `sessionStorage` key.
  - `LockoutEntry` shape: `{ unlockAt: string; message: string }`.
  - `getLockoutMap()` reads `sessionStorage`, supports a legacy single object `{ email, unlockAt, message }` and normalizes it to `{ [email.toLowerCase().trim()]: { unlockAt, message } }`; parses errors return `{}`.
  - `document.documentElement.dataset.theme` — `'dark'` or `'light'`, default `'light'` from `index.html` `<html lang="en" data-theme="light">`.
- CSS selectors tied to states: `.login-card .field input:focus`, `.is-invalid` (border `#ef4444`, red glow), `.login-card__btn.is-success` (green gradient), `.login-alert--danger`, `.login-alert--warning`, `.login-alert__timer b`, `.vels-swal-popup`, `.vels-swal-progress`, `html[data-route="login"] .app/.main/.view[data-view="login"]`. A legacy `.login-card .mform__err` and `.mform__err.is-active` rule exists in CSS but no element with class `mform__err` is rendered by `login.ts` — ⚠️ UNCLEAR: dead/unused styling.

#### B. Input Fields

| Field label | Code key / name attribute | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Work email | `id="login-email"`; no `name` attribute; read as `email = emailInput.value.trim()` | `<input type="email">`, `autocomplete="username"`, `placeholder="name@velsagro.com"`, `spellcheck="false"` | Yes — HTML `required` plus JS check `if (!email)` | Native validation disabled by form `novalidate`. JS: empty → adds `.is-invalid`, focuses input, danger alert title `Email Required`, desc `Please enter your administrator work email.` Regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` → danger alert title `Invalid Email Format`, desc `Please enter a valid business email address.` `.is-invalid` is removed by `clearLoginAlert()` | None — free text, no datalist/select | Empty normally; `page.enter()` fills `emailInput.value = lockedEmails[0]` when the input is empty and the lockout map has keys | ⚠️ UNCLEAR: no DB schema in audited files. Suggested: `users.email VARCHAR(255) NOT NULL UNIQUE` |
| Password | `id="login-pass"`; no `name` attribute; read as `pass = passInput.value.trim()` | `<input type="password">`, `autocomplete="current-password"`, `placeholder="••••••••••••"`; toggled to `type="text"` by `#btn-toggle-pass` | Yes — HTML `required` plus JS check `if (!pass)` | Native validation disabled by form `novalidate`. JS: empty → `.is-invalid`, focus, danger alert title `Password Required`, desc `Please enter your password.` `pass.length < 4` → `.is-invalid`, focus, danger alert title `Password Too Short`, desc `Password must be at least 4 characters.` On non-429 auth failure the same `.is-invalid`/focus is applied | None | Empty | ⚠️ UNCLEAR: no DB schema in audited files. Suggested: `users.password_hash VARCHAR(255) NOT NULL` |
| Keep me signed in | `id="login-remember"`; no `name` attribute | `<input type="checkbox">` inside `label.login-card__remember` | No validation seen | None seen. Value is never read by `login.ts`, `authService.ts`, or `main.ts` login flow | None | `checked` in rendered HTML | ⚠️ UNCLEAR: no persistence tied to this checkbox; no DB column implied in code |

#### C. Tables / Lists
- No `<table>`, `<ul>`, `<ol>`, data grid, or list of records is rendered on the Login page.
- The lockout collection is internal only: `Record<string, LockoutEntry>` stored as JSON under `sessionStorage['Vels:lockout']`. `page.enter()` reads `Object.keys(map)` and uses only `lockedEmails[0]` to prefill the email input; the map itself is not displayed. ⚠️ UNCLEAR: no UI list/table exists for locked accounts.

#### D. Buttons & Actions

| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| `button#login-submit[type="submit"]` (`Sign in`) inside `form#login-form` | Submits via `submit` listener bound in `page.bindEvents(el)`. `handleLoginSubmit(e)` calls `e.preventDefault()`, checks lockout first, clears alerts, validates email/password, disables button with text `Verifying credentials...`, awaits `unifiedLogin(email, pass)`, clears lockout for `res.user?.email || email`, adds `.is-success`, sets `✓ Authenticated`, fires SweetAlert2, then navigates | `POST /auth/login` via `unifiedLogin()` → `request<any>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })`; full URL is `${import.meta.env.VITE_API_URL}/auth/login` |
| `button#btn-toggle-pass.field__eye-btn[type="button"]` (`aria-label="Show password"`, `title="Show password"`) | On click: toggles `passInput.type` between `password` and `text`; toggles inline `display` of `.ico--eye` / `.ico--eye-off`; updates `aria-label` and `title` to `Hide password` when showing, `Show password` when hiding | None (client-only) |
| `button#login-theme-toggle.login-theme-toggle[type="button"]` | On click: `handleThemeToggle(e)` flips `document.documentElement.dataset.theme` between `light` and `dark`, writes `JSON.stringify(next)` to `localStorage['Vels:theme']`, calls `updateThemeIcons(next)`. With `document.startViewTransition`, animates `clipPath` from `circle(0px at xpx ypx)` to `circle(radiuspx at xpx ypx)` over `480ms` with `cubic-bezier(0.16, 1, 0.3, 1)` on `::view-transition-new(root)`; without it, applies theme immediately | None (client-only) |
| `input#login-email` `input` event | Calls `syncLockoutUiForCurrentEmail()` on every keystroke; re-checks `sessionStorage['Vels:lockout']`, disables/re-enables submit and clears a warning alert accordingly | None (client-only) |
| `showLoginAlert(type, title, desc, countdownSeconds?, unlockAt?)` | Clears existing `lockoutTimerInterval`; sets `#login-alert` class to `login-alert--danger` or `login-alert--warning`, `display: flex`, populates `#login-alert-icon`, `#login-alert-title`, `#login-alert-desc`. Danger hides `#login-alert-timer`; warning shows countdown and starts a `1000ms` interval. Always runs GSAP shake: `gsap.fromTo('.login-card', { x: -9 }, { x: 9, duration: 0.06, repeat: 5, yoyo: true, ease: 'power2.inOut', onComplete: () => gsap.set('.login-card', { x: 0 }) })` | None (client-only) |
| Lockout countdown interval (`setInterval(..., 1000)`) | `calculateRemaining()` uses `new Date(unlockAt).getTime()` when supplied, otherwise `remainingLockoutSeconds`; updates `#lockout-countdown` as `MM:SS`. At `<= 0`: clears interval, calls `clearLockoutForEmail(emailInput.value)` if an email is present, otherwise `sessionStorage.removeItem('Vels:lockout')`, then `clearLoginAlert()` and restores submit button to `Sign in` with arrow SVG | None (client-only) |
| `clearLoginAlert()` | Hides `#login-alert` via `style.display = 'none'` and removes `.is-invalid` from `#login-email` and `#login-pass` | None (client-only) |
| `syncLockoutUiForCurrentEmail()` | If locked: `submitBtn.disabled = true`, `submitBtn.innerHTML = '<span>Account Locked</span>'`, shows warning alert `Security Lockout (Too Many Attempts)` with `lockout.message` or `Account temporarily locked due to multiple failed attempts. Try again in ${Math.ceil(lockout.remaining / 60)} minute(s).`. If unlocked: clears the alert when it has `.login-alert--warning`, re-enables the button and restores `Sign in` + arrow SVG when it contains `Account Locked` | None (client-only) |
| `page.mount(el)` | Sets `containerEl = el`, writes `el.innerHTML = renderLoginForm()`, then calls `this.bindEvents(el)` | None (client-only) |
| `page.bindEvents(el)` | Registers `submit` on `#login-form`, `input` on `#login-email`, `click` on `#btn-toggle-pass`, `click` on `#login-theme-toggle` | None (client-only) |
| `page.enter()` | Reads `getLockoutMap()`; if email input is empty and `Object.keys(map).length > 0`, sets email to `lockedEmails[0]`; calls `syncLockoutUiForCurrentEmail()`. If not locked: re-enables submit, removes `.is-success`, restores `Sign in` + arrow SVG, clears alert, focuses empty email input | None (client-only) |
| `page.leave()` | Clears `lockoutTimerInterval` and sets it to `null` | None (client-only) |
| Successful authentication dialog (`Swal.fire`) | Title `Authentication Successful`; text `Welcome back, ${res.user.first_name || res.user.name || 'Admin'}! Secure session established.`; `icon: 'success'`; `timer: 1400`; `timerProgressBar: true`; `showConfirmButton: false`; `background: isDark ? '#142017' : '#ffffff'`; `color: isDark ? '#f0fdf4' : '#14532d'`; `iconColor: '#10b981'`; `customClass: { popup: 'vels-swal-popup', timerProgressBar: 'vels-swal-progress' }` | None (client-only) |
| Post-success navigation | Calls `(window as any).navigateTo('/dashboard/overview')` when available, otherwise `window.location.pathname = '/dashboard/overview'`; on thrown nav error logs `console.error('Navigation error:', navErr)` and repeats the pathname assignment | None (client-only) |
| `429` branch in `handleLoginSubmit` | Reads `err.data || {}`, `seconds = typeof data.remainingSeconds === 'number' ? data.remainingSeconds : (typeof data.remainingMinutes === 'number' ? data.remainingMinutes * 60 : 900)`, `unlockAt = data.unlockAt || new Date(new Date().getTime() + seconds * 1000).toISOString()`, calls `saveLockout(email, unlockAt, err.message)`, sets submit disabled with `Account Locked`, shows warning `Security Lockout (Too Many Attempts)` with `err.message` or fallback `Account temporarily locked due to multiple failed attempts. Try again in ${Math.ceil(seconds / 60)} minute(s).` | The call that produced the error is `POST /auth/login`; no separate lockout endpoint is called |
| Non-`429` failure branch in `handleLoginSubmit` | Removes `.is-success`, re-enables submit and restores `Sign in` + arrow SVG, adds `.is-invalid` to `#login-pass`, focuses password, shows danger alert title `Authentication Failed` with `err?.message || 'Invalid email or password.'` | `POST /auth/login` (same request; failure path) |
| `src/main.ts` sign-out `Nd()` via shell `#btn-out` (hidden on login route) | Confirms with `tl('Sign out of Vels Agro?', 'You will be redirected to the admin login page.', 'Sign out', !1)`, then POSTs with `Authorization: Bearer <Vels:token>`, removes `Vels:token`, `Vels:active_user`, `Vels:user_type`, sets `Vels:signedout = '1'`, calls `Kc()`, then `navigateTo('/login')` | `POST /api/v1/auth/logout` in `src/main.ts`; separately `authService.logout()` uses `POST /auth/logout` through `request()`. ⚠️ UNCLEAR: two different logout paths exist; login page itself does not call either |

#### E. Navigation / Links
- No `<a>` element is rendered inside `renderLoginForm()`; the login card has no in-page links, no "Forgot password" link, and no "Create account" link.
- Successful login navigates to `/dashboard/overview` using `window.navigateTo('/dashboard/overview')` with `window.location.pathname = '/dashboard/overview'` as fallback and in the `catch` block.
- `src/main.ts` routing: `Gu('/login')` → `{ name: 'login', params: [] }`; `sd()` canonicalizes to `/login`, rewrites unauthenticated requests to `/login`, and rewrites authenticated `/login` requests to `/dashboard/overview`. `navigateTo(url)` calls `history.pushState(null, '', path)` then `sd()`; `popstate` and `hashchange` also call `sd()`.
- `index.html` shell links exist in the DOM but are hidden on this route by `html[data-route="login"] .top, .rail, .tabs, .skip { display: none !important; }`: `.skip` (`href="#main"`), `.brand` (`href="/dashboard/overview"`), `.top__gear` (`href="/settings/account"`), sidebar `.nav__item` links (`/dashboard/overview`, `/categories/list`, `/products/catalog`, `/orders/all`, `/purchasing/orders`, `/warehouses/locations`, `/dealers/locations`, `/promotions/coupons`, `/reviews/all`, `/analytics/overview`, `/customers/farmers`, `/settings/account`, `/help/center`), `#btn-out`, and `#btn-side`.
- Shell account chip refresh `kd()` is deliberately skipped on login: `if (n !== 'login') kd();`.
- `index.html` pre-paint script: adds `js` class, `is-record` when `[?&]record\b` matches `location.search`, reads `localStorage['Vels:theme']` (default `'"light"'`, supports `'system'` via `matchMedia('(prefers-color-scheme: dark)')`), sets `data-theme`, adds `side-open` when `localStorage['Vels:side'] === '1'`, applies `data-accent` from `localStorage['Vels:accent']` when it matches `/^(#|pine$|cobalt$|ocean$|graphite$)/`, adds `.signed-out` when `localStorage['Vels:signedout'] === '1'`, and adds `.failsafe` after `4000ms` unless recording.

#### F. Relations
- `authService.ts` `UserProfile`: `id: number`, `email: string`, `name: string`, optional `first_name?: string`, `last_name?: string`, `role?: string`, `permissions?: string[]`, `user_type?: 'SUPER_ADMIN' | 'DASHBOARD_USER'`.
- `authService.ts` `AuthLoginResponse`: `{ token: string; user: UserProfile }`. `unifiedLogin()` returns `{ token: string; user: UserProfile; userType: 'SUPER_ADMIN' | 'DASHBOARD_USER' }`.
- `unifiedLogin()` response mapping: `const data = res.data`, `rawUser = data.user || data.admin`, `userType = rawUser.userType || (data.admin ? 'SUPER_ADMIN' : 'DASHBOARD_USER')`, `fullName = `${rawUser.firstName || ''} ${rawUser.lastName || ''}`.trim()`, `name = fullName || rawUser.email.split('@')[0]`, `role = rawUser.role || rawUser.roleName || (userType === 'SUPER_ADMIN' ? 'Super Administrator' : 'Staff')`, `permissions = rawUser.permissions || (userType === 'SUPER_ADMIN' ? ['*'] : [])`. Then `saveSession(data.token, userProfile)`.
- `saveSession(token, user)` writes four `localStorage` keys: `Vels:token` (raw token string), `Vels:active_user` (`JSON.stringify(user)`), `Vels:user_type` (`user.user_type || 'SUPER_ADMIN'`), `Vels:signedout` (`'0'`). Storage exceptions log `console.warn('Unable to persist session to localStorage:', err)`.
- `apiClient.ts` `request<T>()`: base URL strictly `import.meta.env.VITE_API_URL`; logs `FATAL: VITE_API_URL is missing in environment variables (.env).` when absent. Adds `Content-Type: application/json` when not already set and body is not `FormData`; adds `Authorization: Bearer <Vels:token>` from `localStorage['Vels:token']` when not already set. Parses JSON when `content-type` includes `application/json`, otherwise parses `res.text()` and falls back to `{ message: text }`.
- `ApiError`: `name = 'ApiError'`, `statusCode`, optional `errors: Array<{ field: string; message: string }>`, optional `data`. For `!res.ok || json?.success === false`: `statusCode = json?.statusCode || res.status`, `message = json?.message || 'Request failed'`, `errors = json?.errors || undefined`, `data = json?.data || undefined`. For 401, when the URL does not include `/auth/login` and does not include `/auth/admin/login`: removes `Vels:token` and `Vels:active_user`, sets `Vels:signedout = '1'`, and if `window.location.pathname` does not start with `/login`, sets `window.location.pathname = '/login'`. ⚠️ UNCLEAR: `/auth/dashboard/login` is not in that exclusion list.
- Network/parse failures throw `new ApiError(err?.message || 'Unable to connect to Vels Agro API server. Please check your network.', 0)`.
- Lockout persistence: `sessionStorage['Vels:lockout']` JSON map keyed by `email.toLowerCase().trim()`; `saveLockout()` merges into existing map; `clearLockoutForEmail()` deletes one key and removes the storage key entirely when the map becomes empty; `checkLockoutForEmail()` returns `{ isLocked: false, remaining: 0 }` for empty email or missing entry, auto-clears expired entries, otherwise returns `{ isLocked: true, remaining, unlockAt, message }`.
- Other endpoints defined in `authService.ts` but not called by the Login page: `adminLogin()` → `POST /auth/admin/login` (maps `res.data.user || res.data.admin`, default role `Super Administrator`, default permissions `['*']`, `user_type: 'SUPER_ADMIN'`); `dashboardLogin()` → `POST /auth/dashboard/login` (maps `res.data.user`, `roleName || role || 'Staff'`, default permissions `[]`, `user_type: 'DASHBOARD_USER'`); `logout()` → `POST /auth/logout`; `getMe()` → `GET /auth/me`; `updateProfile(data)` → `PUT /auth/me`; `getActiveSessions()` → `GET /auth/sessions`; `revokeOtherSessions()` → `POST /auth/sessions/revoke-others`.
- `logout()` in `authService.ts` clears `Vels:token`, `Vels:active_user`, `Vels:user_type` and sets `Vels:signedout = '1'` in a `finally` block even when the backend call fails; failure logs `console.warn('Server logout error (clearing local session anyway):', err)`.
- `src/main.ts` `kd()` (skipped on login) reads `Vels:active_user` and derives `role = activeUser?.role || (activeUser?.user_type === 'SUPER_ADMIN' ? 'Super Administrator' : 'Staff')` for the shell account chip.
- Theme bootstrap keys from `index.html`: `Vels:theme`, `Vels:side`, `Vels:accent`, `Vels:signedout`. Only `Vels:theme` is written by the Login page.

#### G. Mock Data Found
- No mock user, mock credential, mock token, or mock role is defined in `login.ts`, `authService.ts`, or `apiClient.ts`; login always goes through `POST /auth/login`.
- Static display strings: `name@velsagro.com`, `••••••••••••`, `Vels Cloud Network • Operational`, `Admin Portal`, `Welcome back to Vels`, `Sign in to Vels Agro Machinery & Parts stockroom`, `Keep me signed in`, `SSL Secured`, `Authorized administrator access only • Enterprise Edition`, `Vels Agro Machinery & Parts`, `Sai Techno Solutions`.
- Static asset paths: `/brand/tractor_bg.jpg`, `/brand/vels_logo.svg`; `index.html` shell also references `/brand/vels_logo_512.png`, `/favicon.ico`, `/favicon.svg`, `/apple-touch-icon.png`.
- Static fallback values: lockout default `900` seconds, `#lockout-countdown` initial text `15:00`, success fallback display name `Admin`, fallback auth error `Invalid email or password.`, request fallback error `Request failed`, network fallback error `Unable to connect to Vels Agro API server. Please check your network.`
- `src/main.ts` contains seeded mock datasets for other pages (products, orders, batches, customers, suppliers, members, locations) but none of those records are referenced by the Login page module or its auth service. ⚠️ UNCLEAR: no login-specific seed/mock fixture exists.

#### H. Permissions / Roles visible in UI
- Visible text only: `Admin Portal` badge, `Authorized administrator access only • Enterprise Edition` footer, and the success dialog greeting derived from `res.user.first_name || res.user.name || 'Admin'`.
- No role selector, permission checkbox, role gate, or role-based conditional rendering exists in `login.ts`. `SUPER_ADMIN` and `DASHBOARD_USER` are assigned in `authService.ts` from the backend response and stored under `Vels:user_type`; they are not displayed on the Login page.
- `permissions` from the response are stored inside `Vels:active_user` but are not read by `login.ts`. ⚠️ UNCLEAR: role/permission enforcement for the destination page is outside the audited Login files.
- Authentication gate in `src/main.ts` is token-only: `isAuthenticated = Boolean(token && token.length > 20)` using `Vels:token`; no server-side `GET /auth/me` validation runs before rendering Login.

### Page: Dashboard Overview

- Route: `/dashboard/overview` (`dashboard.ts` `enter({params})`: `params[0]` is `overview`, `activity`, or `alerts`; otherwise `overview`; unknown routes also fall through to `dashboard/overview`)
- Files: `src/features/dashboard/dashboard.ts`, `src/features/dashboard/subtabs/overview.ts`, `src/features/dashboard/services/dashboard-metrics.ts`, `src/features/dashboard/components/card-expand.ts`, `src/features/dashboard/dashboard.css`
- Purpose: Welcome header with quick-create actions; three KPI cards; inventory statistics grouped bars; sales overview fan meter; recent activity; alert summary; top sellers; ships today; stock by location.
- Entity / Module: Dashboard to `settings`, `orders`, `products`, `materials`, `batches`, `activity`, `moves`, `locations`, `months`, `weeks`, plus `customers` and `team` through lookup helpers.
- Page type: Dashboard

#### A. Content Sections
1. Welcome block (`.db-hello`)
   - `[data-k=clock]`: `${new Date().toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})} · ${formatTime(Date.now())}`; refreshed by `gsap.ticker` every `10000` ms in `dashboard.ts`.
   - `h1.db-hello__title`: `Welcome back, ${store.settings?.me?.name?.split(' ')[0] ?? 'there'}!`
   - `[data-k=hello-sub]`: `Here’s what’s moving in the stockroom today — <b>${pluralize(toShip,'order')}</b> to ship and <b>${pluralize(qaBatches,'batch','batches')}</b> waiting on QA.`; `toShip = getShippingOrdersToday().filter(o => ['new','picking','packed'].includes(o.status)).length`; `qaBatches = store.batches.filter(b => b.status === 'quarantine').length`.
   - Buttons: `data-act=order` labelled `New order`; `data-act=batch` labelled `Make a batch`.
2. KPI 1 (`a.kpi[data-k=kpi-units]`, href `/products/catalog`)
   - Label `Units on hand`; value `getTotalStockUnits()` which is `Σ getProductStock(p)` over `store.products`.
   - Delta `renderTrendBadge((units - getMonthStartStock()) / Math.max(1, getMonthStartStock()))`; `getMonthStartStock()` is current units minus `Σ m.qty` for `store.moves` with `m.at >= startOfMonth(Date.now())` and `findProductById(m.itemId)`.
   - Note `${store.products?.length ?? 0} SKUs · ${store.locations?.length ?? 0} sites`.
   - Art exact call: `renderSparklineSvg(getStockHistory(14), 120, 34)`.
3. KPI 2 (`a.kpi[data-k=kpi-value]`, href `/analytics/stock`)
   - Label `Total stock value`; value `getTotalInventoryValue()` which is `Σ getProductStock(p) * p.cost` plus `Σ m.onHand * m.cost`.
   - Delta versus `getLastMonthInventoryValue()` which is `store.months[store.months.length - 2]?.value ?? getTotalInventoryValue()`.
   - Note `At cost`; art exact call: `renderSparklineSvg((store.weeks ?? []).map(w => w.value), 120, 34)`.
4. KPI 3 (`a.kpi[data-k=kpi-low]`, href `/dashboard/alerts`)
   - Label `Low stock items`; value `getLowStockProducts().length + getLowStockMaterials().length`.
   - `getLowStockProducts()` is `store.products.filter(p => p.active && getAvailableStock(p,'dc') <= p.reorderAt)`; `getLowStockMaterials()` is `store.materials.filter(m => m.onHand <= m.reorderAt)`.
   - Delta `<span class=delta delta--bad>${outProducts.length} out</span>` when `getOutOfStockProducts().length > 0`.
   - Note `${lowProducts.length} products · ${lowMaterials.length} materials`; art is first four thumbs from `[...outProducts, ...lowProducts.filter(p => !outProducts.includes(p))]`.
5. Inventory statistics card (`.card.db-inv`)
   - Legend `button[data-s=0]` `Stock in` teal; `data-s=1` `Stock out` pine; `data-s=2` `Stock value` sky; all start `aria-pressed=true`.
   - Range button `[data-k=range]` starts `Monthly`; menu items `weekly`, `monthly`, `quarterly`; module variable `currentRange = 'monthly'`.
   - Chart `[data-k=hb]`: `renderGroupedBarChart`; `groups = getInventoryStatsGroups(currentRange)`; `weekly` maps `store.weeks` to `{label, values:[stockIn,stockOut,value]}`; `monthly` maps `store.months` to the same three values; `quarterly` groups months by `Math.floor(idx/3)` into `{label:'Q'+(q+1), values:[Σ stockIn, Σ stockOut, last value]}`; series `[{name:'Stock in',tone:'teal'},{name:'Stock out',tone:'pine'},{name:'Stock value',tone:'sky'}]`; tooltip `formatMoneyRound`; y-axis `formatMoneyK`; `pick = matchMedia('(max-width: 760px)').matches ? -1 : (store.months?.length ?? 1) - 1`.
   - Footer `[data-k=inv-foot]`: `${rangeName} so far: <b>in</b> in, <b>out</b> out — net ±<b>…</b>` plus value trend versus previous group when available; `rangeName` is `This week`, `This month`, or `This quarter`; `unitName` is `week`, `month`, or `quarter`.
   - `[data-expand]` wired by `bindCardExpand`.
6. Sales overview card (`.card.db-sales`)
   - Chart `[data-k=fan]`: exact call `renderFanMeter(fanEl, ratio, 1)`; `ratio = stats.rev / goal`; `goal = store.settings?.goal ?? 50000`.
   - `stats = getCurrentMonthSalesStats(currentSalesMode)`; `currentSalesMode = 'month'`.
   - `mode='month'`: orders with `createdAt >= startOfMonth(now)`, `createdAt <= now + ONE_DAY_MS`, `status !== 'cancelled'`; `rev = Σ getOrderRevenue(o)`; `getOrderRevenue(o) = Σ l.qty * l.price`; `label='Sales goal'`.
   - `mode='last'`: prior calendar month with `status !== 'cancelled'`; `label='Last month'`.
   - Figures: `[data-k=n-sales]` is `stats.n`; `[data-k=t-sales]` is `stats.rev` through `formatMoneyRound`.
   - `[data-k=goal-line]`: month plus reached gives `Goal of ₹goal reached — ₹(rev-goal) over.`; month plus not reached gives `₹(goal-rev) to the ₹goal goal, N days left.`; last gives `Last month closed at ₹rev.`
   - Menu `[data-k=sales-menu]`: `This month`, `Last month`, `Edit monthly goal`, `Sales analytics`.
7. Recent activities card: `[data-k=acts]` from `(store.activity ?? []).slice(0,4)`; row `<a href=${a.href ?? '/dashboard/activity'} data-key=${a.id}>`; icon and tone from `ACTIVITY_KIND_META`: `stock:['box','pine']`, `ship:['truck','teal']`, `order:['orders','sky']`, `return:['return','ocean']`, `po:['cart','ochre']`, `batch:['flask','ocean']`, `transfer:['swap','teal']`, `count:['clipCheck','sage']`, `team:['users','slate']`, `note:['note','slate']`; fallback `['clock','slate']`; empty state `Nothing yet today`.
8. Alerts and notifications card: `[data-k=alerts]` from `getDashboardAlertsSummary().slice(0,4)`; entries: `out` to `/dashboard/alerts`; `exp` to `/products/batches`; `low` to `/dashboard/alerts`; `pend` to `/orders/board`; `qa` to `/products/batches`; zero counts get `is-clear`.
9. Top sellers card: `[data-k=top]` from `getTopSellingProducts(3)`; 30-day window; `units += l.qty`, `revenue += l.qty*l.price`, `orders += 1` per matching line; sorted by `revenue` desc; row href `/products/item/${t.product.id}`; empty state `No sales yet`.
10. Ships today card: `[data-k=ship-sub]` is `${shippedCount} of ${pluralize(orders.length,'order')} out the door`; `orders = getShippingOrdersToday()`; `shippedCount = orders.filter(o => ['shipped','delivered'].includes(o.status)).length`; meter `[data-k=ship-fill]` scaleX `Math.max(0.02, shippedCount/orders.length)` or `1` when empty; `[data-k=ship-pct]` is `Math.round(ratio*100)%`.
   - `getShippingOrdersToday()`: `status !== 'cancelled'` and (`KANBAN_STAGES.indexOf(status) < 3 ? o.shipBy < startOfToday()+ONE_DAY_MS : (o.history?.find(h => h.to === 'shipped')?.at ?? 0) >= startOfToday()`); sorted by stage index then `shipBy`; `KANBAN_STAGES = ['new','picking','packed','shipped','delivered']`.
   - Rows `[data-k=ship]` first five: `renderAvatar(o.customerId,'md')`, customer name, `o.number`, `Σ l.qty`, `Σ l.qty*l.price`, `renderOrderStatusBadge(o.status)`; action `data-adv=${o.id}` labelled by `STAGE_ACTION_LABELS`: `new:'Start picking'`, `picking:'Packed'`, `packed:'Ship'`; otherwise check icon.
11. Stock by location card: `[data-k=locs]` from `store.locations`; anchor `/warehouses/locations/${l.id}`; icon and tone `dc → warehouse/pine`, `lab → flask/ocean`, other `store/ochre`; `[data-lu=${l.id}]` is `getLocationStockUnits(l.id)` which is `Σ (p.stock?.[l.id] ?? 0)`; meter `[data-lf=${l.id}]` is `units/(l.capacity || 1)` clamped to `1`.
12. CSS structure: `.db-top` is welcome plus three KPIs; `.db-mid` is inventory `2fr` plus sales `1fr`; `.db-low` is three equal cards; `.db-tail` is ships `1.4fr` plus locations `1fr`; breakpoints at `1279px`, `999px`, `760px` hide sparklines and reflow to two and one columns.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Stock in / Stock out / Stock value legend | `button[data-s=0]`, `button[data-s=1]`, `button[data-s=2]` | toggle buttons | No | Refuses last hidden series: `showToast('Keep at least one series on')` | Hardcoded template | all three `aria-pressed=true` | UI state only |
| Inventory range | `[data-k=range]`; menu `weekly`, `monthly`, `quarterly` | dropdown menu | No | None | Hardcoded | `currentRange='monthly'` | query param `range VARCHAR(16)` |
| Sales mode | `[data-k=sales-menu]` to `This month`, `Last month` | dropdown menu | No | None | Hardcoded | `currentSalesMode='month'` | query param `mode VARCHAR(8)` |
| Goal in INR | `name=goal` in `openQuickCreateModal` | number | Yes | `if (!(num >= 1000)) return 'Set a goal of at least ₹1,000.'`; `min:1000`, `step:500` | Hardcoded | `store.settings?.goal ?? 50000` | `settings.goal DECIMAL(12,2)` |
| Customer | `name=customer` in `openNewOrderModal` | select | Yes | `if (!findCustomerById(val)) return 'Choose a customer.'` | `store.customers` | empty string | `orders.customer_id VARCHAR(64)` |
| Channel | `name=channel` | select | No | None | `Object.keys(CHANNEL_NAMES)` gives `wholesale`, `online`, `studio` | `wholesale` for `kind === 'stockist'`, else `online` | `orders.channel VARCHAR(16)` |
| Ship from | `name=loc` | select | No | None | `store.locations.filter(l => l.kind !== 'lab')` | `dc` | `orders.loc_id VARCHAR(16)` |
| Product | `name=p1` | select | Yes | `if (!lines.length) return 'Add at least one product.'`; duplicate p1 and p2 rejected | `store.products.filter(p => p.active)` | empty string | `order_lines.product_id VARCHAR(64)` |
| Quantity | `name=q1` | number | No | `min:1`; used when `Number(q) > 0` | Hardcoded | `1` | `order_lines.qty INTEGER` |
| Second product | `name=p2` | select | No | Same duplicate rejection as `name=p1` | `store.products.filter(p => p.active)` | empty string | `order_lines.product_id VARCHAR(64)` |
| Second quantity | `name=q2` | number | No | `min:1`; used when `Number(q) > 0` | Hardcoded | `1` | `order_lines.qty INTEGER` |
| Product, make batch | `name=product` in `openMakeBatchModal` | select | Yes | `pu(product,qty)` returns error string | `store.products` | empty string or preselected product id | `batches.product_id VARCHAR(64)` |
| Units, make batch | `name=qty` | number | No | `min:1`, `step:10`; BOM preview from `fu(product,qty)` | Hardcoded | `r?.reorderQty ?? 300` | `batches.qty INTEGER` |
| From, move stock | `name=from` | select | No | `from !== to`; stock check at source location | `store.locations` | `dc` | `transfers.from_loc_id VARCHAR(16)` |
| To, move stock | `name=to` | select | No | `from !== to` | `store.locations` | `shop` | `transfers.to_loc_id VARCHAR(16)` |
| Product, move stock | `name=p1` | select | Yes | `if (!lines.length) return 'Add a product.'` | `[['','—'], ...store.products]` | `e.productId ?? ''` | `transfer_lines.product_id VARCHAR(64)` |
| Units, move stock | `name=q1` | number | No | `min:1`; stock check | Hardcoded | `12` | `transfer_lines.qty INTEGER` |
| Second product, move stock | `name=p2` | select | No | None | `[['','—'], ...store.products]` | empty string | `transfer_lines.product_id VARCHAR(64)` |
| Second units, move stock | `name=q2` | number | No | `min:1`; stock check | Hardcoded | `12` | `transfer_lines.qty INTEGER` |

#### C. Tables / Lists
- No HTML table on this page.
- Recent activities: max four rows from `store.activity`; fields `id`, `kind`, `title`, `text`, `at`, `href`; no search, sort, pagination.
- Alerts summary: max four rows from `getDashboardAlertsSummary()`; fields `key`, `tone`, `ico`, `title`, `text`, `href`, `n`; no search, sort, pagination.
- Top sellers: max three rows; fields `product`, `units`, `revenue`, `orders`; sorted by `revenue` desc; no search, sort UI, pagination.
- Ships today: max five rows; fields `customerId`, `number`, `lines`, `status`, `id`; sorted by stage index then `shipBy`; no search, sort UI, pagination.
- Stock by location: one row per `store.locations`; fields `id`, `name`, `city`, `kind`, `capacity`; no search, sort, pagination.
- No checkboxes, no row selection, no bulk actions.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action |
|---|---|---|
| `data-act=order` `New order` | Opens new order modal; on submit unshifts into `store.orders`, logs activity, notifies `orders` and `activity`, navigates to `/orders/all/${ord.id}` | `POST /api/orders`, then `GET /api/orders/{id}` |
| `data-act=batch` `Make a batch` | Opens make-batch modal; on submit creates batch, consumes materials, creates stock movement | `POST /api/batches`, `POST /api/stock-moves` |
| `data-act=transfer` `Move stock` | Calls `openMoveStockModal({}, actBtn)`; intended transfer creation | `POST /api/transfers` |
| `[data-expand]` | Expands or collapses card through `card:resize` | None |
| `button[data-s]` | `invBarChart.toggle(Number(btn.dataset.s))`; refuses last visible series | None |
| `[data-k=range]` | Sets `currentRange`, calls `invBarChart.update()` and `updateInventoryStatsFoot()` | `GET /api/analytics/inventory-statistics?range={weekly|monthly|quarterly}` |
| `[data-k=sales-menu]` to `This month` or `Last month` | Sets `currentSalesMode`, calls `updateSalesOverview()` | `GET /api/analytics/sales-overview?mode={month|last}` |
| `[data-k=sales-menu]` to `Edit monthly goal` | Opens goal modal; `setSalesGoal(num)` writes `store.settings.goal` | `PATCH /api/settings` with `{goal}` |
| `[data-k=sales-menu]` to `Sales analytics` | `navigateTo('/analytics/sales')` | None |
| `[data-k=act-menu]` to `All activity` | `navigateTo('/dashboard/activity')` | None |
| `[data-k=act-menu]` to `Stock ledger` | `navigateTo('/dashboard/activity')` | None |
| `[data-k=al-menu]` to `Every alert` | `navigateTo('/dashboard/alerts')` | None |
| `[data-k=al-menu]` to `Alert settings` | `navigateTo('/settings/notifications')` | None |
| `[data-k=top-menu]` to `Full catalog` | `navigateTo('/products/catalog')` | None |
| `[data-k=top-menu]` to `Sales by product` | `navigateTo('/analytics/sales')` | None |
| `Open board` | href `/orders/board` | None |
| `button[data-adv]` | `advanceOrderStatus(id)`; error calls `showToast(err)` | `PATCH /api/orders/{id}/status` |
| KPI cards | hrefs `/products/catalog`, `/analytics/stock`, `/dashboard/alerts` | None |
| Recent activity row | href `${a.href ?? '/dashboard/activity'}` | None |
| Alert row | href `${a.href}` | None |
| Top seller row | href `/products/item/${t.product.id}` | None |
| Ships-today customer link | href `/orders/all/${o.id}` | None |
| Location row | href `/warehouses/locations/${l.id}` | None |

#### E. Navigation / Links
- Links TO: sidebar `ROUTES_CONFIG.dashboard.subs` gives `['overview','Overview']`; `dashboard.ts` fallback for invalid subtab; Activity header `Overview` link.
- Links OUT: `/products/catalog`, `/analytics/stock`, `/dashboard/alerts`, `/orders/board`, `/products/batches`, `/analytics/sales`, `/settings/notifications`, `/dashboard/activity`, `/products/item/{product.id}`, `/orders/all/{order.id}`, `/warehouses/locations/{location.id}`, dynamic `a.href` from activity entries.
- Params: subtab through `params[0]`; order id through `data-adv`; product id in top-seller href; location id in location href; no query strings.

#### F. Relations
- `settings.me.name` gives welcome name; `settings.goal` gives fan meter and goal line; `settings.prefs.expiryWarnDays` gives alert summary expiry horizon.
- `order.customerId` gives `findCustomerById` for ships-today customer name and avatar.
- `order.lines[].productId`, `.qty`, `.price` give revenue, units, top sellers, sales stats.
- `order.status`, `order.shipBy`, `order.history[].to === 'shipped'` give ships-today filter and stage label.
- `product.stock[locId]` gives location units, `getProductStock`, `getAvailableStock`; `product.reorderAt`, `product.active`, `product.cost` give low and out-of-stock state and inventory value.
- `material.onHand`, `material.reorderAt`, `material.cost` give low materials and inventory value.
- `batch.status`, `batch.productId`, `batch.qty`, `batch.left`, `batch.expiresAt`, `batch.chemistId` give QA count, expiry alerts, hello sub text.
- `activity[].kind`, `.title`, `.text`, `.at`, `.href`, `.who` give recent activity rows.
- `moves[].itemId`, `.locId`, `.qty`, `.at` give `getStockHistory`, `getMonthStartStock`.
- `months[].value`, `.start`, `.stockIn`, `.stockOut` and `weeks[].value`, `.start`, `.stockIn`, `.stockOut` give value sparkline, last-month delta, grouped bars.

#### G. Mock Data Found
- `src/features/orders/agro-orders-data.ts` gives `INITIAL_AGRO_ORDERS[0]` with exact keys and values: `id:'so-agro-1081'`, `number:'#AG-1081'`, `customerId:'dlr-01'`, `channel:'wholesale'`, `status:'delivered'`, `createdAt:'NOW - 6 * DAY_MS'`, `shipBy:'NOW - 3 * DAY_MS'`, `locId:'dc'`, `carrier:'VRL Logistics (Flatbed Fleet)'`, `paid:true`, `orderType:'dealer_wholesale'`, `customerTypeLabel:'🏢 Authorized OEM Dealer'`, `invoiceNumber:'VELS-INV-2026-0841'`, `invoiceDate:'NOW - 4 * DAY_MS'`, `gstin:'33AAACK9842F1Z5'`, `transporterName:'VRL Logistics (Flatbed Fleet)'`, `lrNumber:'LR-VRL-84291'`, `ewayBillNumber:'2418 9032 8841'`, `vehicleNumber:'TN-38-BZ-4921'`, `driverPhone:'+91 98421 77201'`, `paymentMode:'NEFT/RTGS'`, `paymentTxnId:'UTR-SBIN2611029104'`, `advancePaid:1977800`, `balanceDue:0`, `chassisNumbers:{'vels-trac-55':'VIN-VELS55-TN26-091, VIN-VELS55-TN26-092'}`, `engineNumbers:{'vels-trac-55':'ENG-CRDI-4C-8190, ENG-CRDI-4C-8191'}`, `lines:[{productId:'vels-trac-55',qty:2,price:845000},{productId:'vels-till-7ft',qty:2,price:142000},{productId:'vels-spa-bld36',qty:10,price:380}]`, `history:[{at:'NOW - 6 * DAY_MS',to:'new',by:'K. R. Natarajan'},{at:'NOW - 5 * DAY_MS',to:'picking',by:'Vels Yard Supervisor'},{at:'NOW - 4 * DAY_MS',to:'packed',by:'PDI QC Lead'},{at:'NOW - 3 * DAY_MS',to:'shipped',by:'Fleet Dispatcher'},{at:'NOW - 1 * DAY_MS',to:'delivered',by:'Kovai Yard Manager'}]`.
- `src/features/products/agro-products-data.ts` gives `INITIAL_AGRO_PRODUCTS[0]` with exact keys and values: `id:'vels-trac-55'`, `sku:'VELS-TRAC-55X'`, `name:'Vels Shakti 55 HP 4WD Utility Tractor'`, `category:'Tractors'`, `subCategory:'Utility Tractors (45-60 HP)'`, `brand:'Vels Agro'`, `modelCode:'VS-554WD'`, `size:'55 HP · 4WD'`, `hp:55`, `hitch:'Cat-2'`, `ptoRPM:540`, `driveType:'4WD'`, `price:720000`, `mrp:785000`, `wholesale:660000`, `cost:580000`, `discountPct:8.3`, `gstPct:12`, `hsnCode:'870192'`, `reorderAt:8`, `reorderQty:20`, `bin:'YARD-A1'`, `shelfMonths:48`, `active:true`, `availability:'in_stock'`, `barcode:'8901234550011'`, `photo:'/brand/cat_tractor.jpg'`, `image:'/brand/cat_tractor.jpg'`, `compatibleModels:['Self / Prime Mover','All Cat-2 Implements','Vels 7Ft Rotavator','3-Furrow MB Plough']`, `specs:{enginePower:'55 HP @ 2200 RPM, 4-Cylinder Turbo DI',displacement:'3120 cc Water-cooled',liftCapacity:'2050 kg at lower link ends with ADDC',transmission:'12 Forward + 3 Reverse Synchromesh Side Shift',ptoSpline:'6-Spline 540 Dual Speed PTO with Reverse Option'}`, `blurb:'Flagship heavy-duty 4WD prime mover engineered for puddling, haulage, laser leveling, and commercial multi-crop farm operations.'`, `stock:{dc:14,lab:6,shop:4}`.
- `src/features/products/agro-batches-data.ts` gives `INITIAL_AGRO_BATCHES[0]` with exact keys and values: `id:'b-vels-trac-55-1'`, `lot:'L2609-140'`, `productId:'vels-trac-55'`, `status:'released'`, `initialQty:30`, `qty:30`, `left:24`, `madeAt:'NOW - 45 * DAY_MS'`, `mfgAt:'NOW - 45 * DAY_MS'`, `expiresAt:'NOW + 1436 * DAY_MS'`, `chemistId:'m-zhao'`, `locId:'dc'`, `notes:'Batch passed 50-hour dynamometer load test and chassis torque inspection.'`.
- `src/main.ts` line 1845 gives activity factory `ie = (e,t,n,r,i,a) => re.push({id:Xo('a'), at:e, who:t, kind:n, title:r, text:i, href:a})`; sample keys `id`, `at`, `who`, `kind`, `title`, `text`, `href`; sample values include `who:'m-asante'`, `kind:'ship'`, `title:'Shipment dispatched'`, `href:'/orders/all'`.
- `src/main.ts` lines 1675 to 1685 give stock-move literal keys `id`, `at`, `itemId`, `locId`, `qty`, `kind`, `ref`, `byId`, `value`; sample values include `kind:'sale'`, `qty:'-line.qty'`, `byId:'m-asante'`, `value:'-Zo(line.qty * product.cost)'`.
- `src/main.ts` lines 1805 to 1838 give month and week samples with exact keys `label`, `start`, `stockIn`, `stockOut`, `value`; example month values `label:'Jan'`, `stockIn:'round(8800..12400 × seasonal factor)'`, `stockOut:'round(stockIn × 0.9..1.04)'`.
- `src/main.ts` lines 510 to 527 give location sample with exact keys `id`, `name`, `kind`, `city`, `address`, `capacity`, `managerId`, `hours`, `zones`; values `id:'dc'`, `name:'Riverside DC'`, `kind:'dc'`, `city:'Asheville, NC'`, `capacity:9000`; zones with keys `id`, `name`, `kind`, `bins`.
- `src/main.ts` lines 2010 to 2053 give settings sample with exact keys `me`, `company`, `notify`, `prefs`, `goal`; values include `me.name:'Vels Okafor'`, `company.currency:'INR'`, `prefs:{expiryWarnDays:90,lowStockMode:'fixed',defaultLoc:'dc',weekStart:'mon'}`, `goal:'Math.ceil(monthlyRev/0.713/500)*500'`.

#### H. Permissions / Roles visible in UI
- No role gating, permission strings, or role-based rendering appear in `dashboard.ts`, `subtabs/overview.ts`, `services/dashboard-metrics.ts`, or `components/card-expand.ts`.
- `src/core/api/authService.ts` defines `role?: string` and `permissions?: string[]`, defaults `'Super Administrator'` and `['*']` for SUPER_ADMIN and `'Staff'` and `[]` otherwise; this page does not consume them.
- `src/main.ts` lines 5496 to 5508 checks `localStorage.getItem('Vels:token')` length greater than `20` and redirects to `/login`; this is global authentication, not page authorization.
- ⚠️ UNCLEAR: whether `setSalesGoal`, batch creation, transfers, or `advanceOrderStatus` require server-side authorization.

### Page: Dashboard Activity

- Route: `/dashboard/activity` (`dashboard.ts` `enter` selects `params[0] === 'activity'`)
- Files: `src/features/dashboard/subtabs/activity.ts`, `src/features/dashboard/dashboard.ts`, `src/features/dashboard/dashboard.css`
- Purpose: Chronological activity timeline with kind filters and search; seven-day stock-flow meters; latest stock ledger.
- Entity / Module: Dashboard to `activity`, `moves`, `products`, `materials`, `locations`, `team`.
- Page type: List

#### A. Content Sections
1. Header (`.head`): eyebrow `Everything that happened in the stockroom`; `h1` `Activity`; link `.btn[href='/dashboard/overview']` labelled `Overview`.
2. Activity log card
   - Chips `[data-k=a-kinds]` from `KIND_FILTERS`: `['all','Everything',[]]`, `['stock','Stock',['stock','count']]`, `['ship','Orders & shipping',['order','ship','return']]`, `['batch','Batches',['batch']]`, `['po','Purchasing',['po']]`, `['transfer','Transfers',['transfer']]`, `['team','Team',['team','note']]`; `currentKind='all'`.
   - Search input `[data-k=a-q]`: `type='search'`, placeholder `Search activity…`, aria-label `Search activity`; `searchQuery=''`.
   - Timeline `[data-k=a-list]`: `filtered = (store.activity ?? []).filter(a => kindMatch && textMatch)`; `kindMatch = !allowedKinds.length || allowedKinds.includes(a.kind)`; `textMatch = !q || '${a.title} ${a.text} ${findMemberById(a.who)?.name ?? ''}'.toLowerCase().includes(q)`.
   - Day headers `<h3 class=tl__day data-key=d-${dayLabel}>` when `formatRelativeDay(item.at)` changes.
   - Row `<a class=tl__item href=${item.href ?? '/dashboard/activity'} data-key=${item.id}>`; actor is `findMemberById(item.who)?.name ?? (item.who === 'web' ? 'Online store' : '')`; time is `formatTime(item.at)`.
   - `[data-k=a-more]` `Show more`: `displayLimit += 24`; hidden when `filtered.length <= displayLimit`; initial `displayLimit=24`.
3. Last seven days card (`[data-k=flow]`)
   - `recentMoves = store.moves.filter(m => m.at >= Date.now() - 7*86400000 && findProductById(m.itemId))`.
   - `sumMoves(predicate, sign)` filters by `m.kind` and `Math.sign(m.qty) === sign`, then sums `Math.abs(m.qty)`.
   - Rows: `Released from QA` with kind `production` and sign `+1` and tone `ocean`; `Shipped to customers` with kind `sale` and sign `-1` and tone `pine`; `Moved between sites` with kind `transfer` and sign `+1` and tone `teal`; `Returned to shelf` with kind `return` and sign `+1` and tone `sky`; `Adjusted or counted` with kinds `adjust` and `count`, both signs, and tone `ochre`.
   - Meter ratio is `qty / Math.max(1, ...flows.map(f => f[1]))`, minimum `0.02`.
4. Stock ledger card (`[data-k=ledger]`)
   - `(store.moves ?? []).slice(0,9)`.
   - Product thumb if `findProductById(m.itemId)`; otherwise `renderTag('drop','ocean','sm')`.
   - Name is `formatProductFullName(prod)` or `store.materials.find(mat => mat.id === m.itemId)?.name ?? m.itemId`.
   - Detail is `${STOCK_MOVE_REASON_NAMES[m.kind] ?? m.kind} · ${m.ref} · ${loc?.name ?? ''}`.
   - Signed quantity is `${m.qty >= 0 ? '+' : '−'}${formatInt(Math.abs(m.qty))}`; time is `formatRelativeTime(m.at)`.
5. CSS structure: `.db-actgrid` is activity log `1.7fr` plus `.db-actside` `1fr`; sticky `.tl__day`; vertical timeline connector on `.tl__item:before`.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Kind filter | `data-kind=all`, `stock`, `ship`, `batch`, `po`, `transfer`, `team` | toggle buttons | No | None | `KIND_FILTERS` | `currentKind='all'` | query param `kind VARCHAR(16)` |
| Search activity | `[data-k=a-q]` | search input | No | Trim plus lowercase; matches `title`, `text`, member name from `team` | Client `activity` fields and `team.name` | `searchQuery=''` | query param `q TEXT` |
| Show more | `[data-k=a-more]` | button | No | Hidden when no more results | Hardcoded increment `+24` | `displayLimit=24` | query params `offset`, `limit` |

#### C. Tables / Lists
- No HTML table.
- Activity timeline fields: `kind`, `title`, `text`, `who`, `at`, `href`; grouped by relative day; filtered by seven chips and one search field; order is existing `store.activity` order; client pagination in increments of `24`; no checkboxes or bulk actions.
- Stock-flow meters: five fixed rows with `title`, numeric total, meter ratio.
- Stock ledger: nine rows with `itemId`, `kind`, `ref`, `locId`, `qty`, `at`; no search, sort, pagination.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action |
|---|---|---|
| `Overview` link | href `/dashboard/overview` | None |
| `button[data-kind]` | Sets `currentKind`, resets `displayLimit=24`, re-renders with `morphReplace` | `GET /api/activity?kind={all|stock|ship|batch|po|transfer|team}` |
| `[data-k=a-q]` | Sets `searchQuery`, resets limit, re-renders | `GET /api/activity?q={text}` |
| `[data-k=a-more]` | `displayLimit += 24`, re-renders | `GET /api/activity?offset={n}&limit=24` |
| Activity item anchor | href `${item.href ?? '/dashboard/activity'}` | None |

#### E. Navigation / Links
- Links TO: sidebar `ROUTES_CONFIG.dashboard.subs` gives `['activity','Activity']`; Overview act-menu `All activity` and `Stock ledger`; Overview recent-activity fallback href.
- Links OUT: `/dashboard/overview`; dynamic `item.href`, with seed examples `/orders/all`, `/products/batches`, `/warehouses/transfers`, `/orders/returns`.
- Params: subtab key `activity`; row `data-key=${item.id}`; day header `data-key=d-${dayLabel}`; no query strings.

#### F. Relations
- `activity[].who` gives `findMemberById(a.who)` from `store.team`; literal `web` renders `Online store`.
- `activity[].kind` maps to `ACTIVITY_KIND_META` icon and tone and to `KIND_FILTERS[].2` allowed kinds.
- `activity[].id`, `.title`, `.text`, `.at`, `.href` give row rendering and link target.
- `moves[].itemId` gives `findProductById` for flow filtering and ledger thumb; fallback is `store.materials[].id`.
- `moves[].locId` gives `findLocationById` for ledger location name.
- `moves[].kind` maps to `STOCK_MOVE_REASON_NAMES` display and flow predicates.
- `moves[].qty`, `.at` give flow sums, signed ledger display, seven-day window.

#### G. Mock Data Found
- `src/main.ts` line 1845 factory keys: `id`, `at`, `who`, `kind`, `title`, `text`, `href`; sample literal: `{"id":"Xo('a')","at":"i - 18 * So","who":"m-asante","kind":"ship","title":"Shipment dispatched","text":"<last shipped order number> left the DC with UPS","href":"/orders/all"}`.
- Other literals in the same array use exact keys `id`, `at`, `who`, `kind`, `title`, `text`, `href` with values `who:'m-zhao'`, `kind:'batch'`, `title:'Batch made'`; values `who:'m-ferreira'`, `kind:'transfer'`, `title:'Transfer dispatched'`; values `who:'m-raman'`, `kind:'return'`, `title:'Return requested'`.
- `src/main.ts` lines 1675 to 1791 give moves literals with exact keys `id`, `at`, `itemId`, `locId`, `qty`, `kind`, `ref`, `byId`, `value`; sample `{"id":"Xo('mv')","at":"shipped history at","itemId":"line.productId","locId":"order.locId","qty":"-line.qty","kind":"sale","ref":"order.number","byId":"m-asante","value":"-Zo(line.qty * product.cost)"}`.
- `src/data/constants.ts` line 122 gives `STOCK_MOVE_REASON_NAMES = {"production":"Batch released","sale":"Shipped","transfer":"Transfer","adjustment":"Stock adjustment","return":"Customer return"}`.

#### H. Permissions / Roles visible in UI
- No role gating or permission strings in `src/features/dashboard/subtabs/activity.ts`.
- `role` attributes are not used in this file.
- ⚠️ UNCLEAR: whether activity reads should be restricted by role.

### Page: Dashboard Alerts

- Route: `/dashboard/alerts` (`dashboard.ts` `enter` selects `params[0] === 'alerts'`)
- Files: `src/features/dashboard/subtabs/alerts.ts`, `src/features/dashboard/services/dashboard-metrics.ts`
- Purpose: Decision groups for out-of-stock products, low stock, materials to reorder, expiring lots, QA lots, late orders, pending orders.
- Entity / Module: Dashboard to `products`, `materials`, `batches`, `orders`, `pos`, `customers`, `team`, `settings`.
- Page type: List

#### A. Content Sections
1. Header: eyebrow `What wants a decision today`; `h1` `Alerts`; segmented control `renderSegmentedControl('Show', [['all','All'],['stock','Stock'],['expiry','Expiry & QA'],['orders','Orders']], currentFilter)`; `currentFilter='all'`.
2. Alert groups `[data-k=al-groups]`; group rendered only when `g.items.length > 0` and (`currentFilter === 'all'` or `g.tab === currentFilter`); empty state `All clear`.
   - Out of stock (`key:'out'`, `tab:'stock'`, tone rose, icon box): items from `getOutOfStockProducts()`; text `${prod.stock?.dc ?? 0} at the DC` plus optional `${promised} promised to orders` plus ` · ${prod.stock?.shop ?? 0} at the shop` plus ` · ${qaCount || 'none'} in QA`; `promised = getActiveOrdersForLocation(prod.id,'dc')`; `qaCount = Σ b.qty` where `b.productId === prod.id && b.status === 'quarantine'`; actions `batch:${prod.id}` and conditional `movein:${prod.id}`.
   - Running low (`key:'low'`, `tab:'stock'`, tone ochre, icon alert): items from `getLowStockProducts().filter(p => !outOfStock.includes(p))`; text `${freeStock} free · reorder at ${prod.reorderAt} · makes ${prod.reorderQty} a run`; action `batch:${prod.id}`.
   - Materials to reorder (`key:'mat'`, `tab:'stock'`, tone ochre, icon drop): items from `getLowStockMaterials()`; text `${mat.onHand} ${mat.unit} on hand · reorder at ${mat.reorderAt}` plus optional ` · <b>${formatInt(onOrder)} on order</b>`; `onOrder = getMaterialOnOrder(mat.id)`; pill `On order` when `onOrder`, otherwise action `po:${mat.id}`; group action `reorder` when any material lacks on-order quantity.
   - Expiring soon (`key:'exp'`, `tab:'expiry'`, tone teal, icon calX): items from `getExpiringBatches()`; `prodTitle = prod ? formatProductFullName(prod) : (batch.productName || 'Agro Machinery')`; title includes `<span class=mono al-lot>${batch.lot}</span>`; text `${batch.left} left · expires ${formatDate(batch.expiresAt,true)} (${days <= 0 ? 'expired' : 'in '+pluralize(days,'day')})`; actions `move:${prod?.id || ''}` and `hold:${batch.id}`.
   - Waiting on QA (`key:'qa'`, `tab:'expiry'`, tone ocean, icon flask): items are `store.batches.filter(b => b.status === 'quarantine')`; text `${batch.qty} units · made ${formatRelativeTime(batch.madeAt)} by ${findMemberById(batch.chemistId)?.name ?? 'QC Inspector'}` plus optional ` · ${batch.note}`; action `release:${batch.id}`.
   - Late to ship (`key:'late'`, `tab:'orders'`, tone rose, icon clock): `overdueOrders = activeOrders.filter(o => o.shipBy < Date.now())`; anchor `/orders/all/${ord.id}`; text `${ord.number} · due ${formatRelativeTime(ord.shipBy)} · ${ORDER_STATUS_META[ord.status]?.name ?? ord.status}`.
   - Waiting to ship (`key:'pend'`, `tab:'orders'`, tone sky, icon hourglass): `activeOrders.filter(o => !overdueOrders.includes(o)).slice(0,8)`; anchor `/orders/all/${ord.id}`; text `${ord.number} · ship by ${formatRelativeDay(ord.shipBy).toLowerCase()} · ${formatInt(getOrderTotal(ord))}`; status badge from `renderOrderStatusBadge(ord.status)`.
   - `getActiveOrders()` is `store.orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled')`.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Show filter | `.seg` items `data-value=all`, `stock`, `expiry`, `orders` | segmented buttons | No | None | Hardcoded | `currentFilter='all'` | query param `tab VARCHAR(16)` |
| Reason, Hold lot | `name=note` labelled `Reason` | text | Yes | `required:true` | Hardcoded | `Near expiry — moving to sample stock` | `batches.note TEXT` |
| Product, Make a batch | `name=product` | select | Yes | `pu(product,qty)` validator | `store.products` | preselected `prod.id` | `batches.product_id VARCHAR(64)` |
| Units, Make a batch | `name=qty` | number | No | `min:1`, `step:10` | Hardcoded | `prod.reorderQty ?? 300` | `batches.qty INTEGER` |
| From, move actions | `name=from` | select | No | `from !== to`; source stock check | `store.locations` | `dc` for `movein` and `move` | `transfers.from_loc_id VARCHAR(16)` |
| To, move actions | `name=to` | select | No | `from !== to` | `store.locations` | `shop` for `movein` and `move` | `transfers.to_loc_id VARCHAR(16)` |
| Product, move actions | `name=p1` | select | Yes | at least one product required | `[['','—'], ...store.products]` | action parameter product id | `transfer_lines.product_id VARCHAR(64)` |
| Units, move actions | `name=q1` | number | No | `min:1`; stock check | Hardcoded | `12` | `transfer_lines.qty INTEGER` |
| Second product, move actions | `name=p2` | select | No | None | `[['','—'], ...store.products]` | empty string | `transfer_lines.product_id VARCHAR(64)` |
| Second units, move actions | `name=q2` | number | No | `min:1`; stock check | Hardcoded | `12` | `transfer_lines.qty INTEGER` |
| Material, Order | `name=material` in `openNewPoModal({materialId:param})` | select | Yes | `if (!findMaterialById(val)) return 'Choose a material.'` | `store.materials` filtered by supplier | `mat.id` from row | `purchase_order_lines.material_id VARCHAR(64)` |
| Quantity, Order | `name=qty` | number | No | `if (!(n > 0)) return 'Quantity must be more than zero.'` | Hardcoded | `material.reorderQty ?? 1` | `purchase_order_lines.qty INTEGER` |
| Note to supplier | `name=note` placeholder `Optional` | text | No | None | Hardcoded | empty string | `purchase_orders.note TEXT` |

#### C. Tables / Lists
- Seven `.card.al-group` sections with `.rows` lists; no HTML table.
- Group header fields: `key`, `tab`, `title`, `tone`, `ico`, `items.length`; optional `Draft every reorder` on `mat`.
- Row fields: `out` has thumb, full name, dc and shop and QA counts, promised count, up to two actions; `low` has thumb, full name, free and reorder and make-run text, one action; `mat` has drop tag, name, on-hand and unit and reorder and on-order data, pill or action; `exp` has thumb, product full name plus lot, left and expiry and days, two actions; `qa` has thumb, product full name plus lot, qty and madeAt and chemist and note, one action; `late` has avatar, customer name, number and due and status name, chevron; `pend` has avatar, customer name, number and ship-by and order total, status badge.
- Filters: one segmented control; no search, sort controls, or page-size control; `pend` limited to eight rows; other groups unbounded; no row checkboxes; `Draft every reorder` is the only group-level action.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action |
|---|---|---|
| Segmented `All`, `Stock`, `Expiry & QA`, `Orders` | Sets `currentFilter`, re-renders with `morphReplace` | `GET /api/alerts?tab={all|stock|expiry|orders}` |
| `data-do=batch:{productId}` | `openMakeBatchModal(param, actBtn)` | `POST /api/batches` |
| `data-do=movein:{productId}` | `openMoveStockModal({from:'shop',to:'dc',productId:param}, actBtn)` | `POST /api/transfers` |
| `data-do=move:{productId}` | `openMoveStockModal({from:'dc',to:'shop',productId:param}, actBtn)` | `POST /api/transfers` |
| `data-do=po:{materialId}` | `openNewPoModal({materialId:param}, actBtn)` | `POST /api/purchase-orders` |
| `data-do=reorder` | `getDraftPoSupplierIds()` creates draft POs grouped by supplier; toast `Drafted N purchase order(s)` or `Everything low is already on order` | `POST /api/purchase-orders` per supplier |
| `data-do=release:{batchId}` | `releaseBatch(param)` sets status `released`, adds `batch.left` to `product.stock[locId]`, logs move | `PATCH /api/batches/{id}/release`, `POST /api/stock-moves` |
| `data-do=hold:{batchId}` | Reason modal; `updateBatchStatus(param, vals.note)` sets status `hold`, removes units from stock when previously released | `PATCH /api/batches/{id}/status` with `{status:'hold',note}` |
| Late and pending row anchor | href `/orders/all/${ord.id}` | None |

#### E. Navigation / Links
- Links TO: sidebar `ROUTES_CONFIG.dashboard.subs` gives `['alerts','Alerts']`; Overview KPI `Low stock items`; Overview alert-summary `out` and `low`; Overview `Every alert`.
- Links OUT: `/orders/all/{order.id}`.
- Params: subtab key `alerts`; `data-key` values `o-${prod.id}`, `l-${prod.id}`, `m-${mat.id}`, `e-${batch.id}`, `q-${batch.id}`, `t-${ord.id}`, `p-${ord.id}`; actions encoded as `data-do=action:param` and split with `.split(':')`.

#### F. Relations
- `product.id` maps to `stock.dc`, `stock.shop`, `reorderAt`, `reorderQty`, `active`; `getAvailableStock(prod,'dc')` subtracts active allocations.
- `batch.productId` gives `findProductById`; `batch.status === 'quarantine'` selects QA group; `batch.chemistId` gives teammate name; row uses `batch.left`, `batch.qty`, `batch.lot`, `batch.note`, `batch.madeAt`, `batch.expiresAt`.
- `material.id` maps to `onHand`, `unit`, `reorderAt`, `reorderQty`, `supplierId`, `cost`; `pos[].lines[].materialId`, `.qty`, `.received`; PO status filter `sent` and `partial`.
- `order.customerId` gives `findCustomerById`; row uses `order.status`, `order.shipBy`, `order.number`, `order.lines[].productId`, `.qty`; `getOrderTotal(ord)`.
- `settings.prefs.expiryWarnDays` gives expiry horizon.
- `ORDER_STATUS_META[ord.status]?.name` gives late-order label.

#### G. Mock Data Found
- `src/features/products/agro-batches-data.ts` quarantine batch exact keys and values: `id:'b-vels-trac-55-2'`, `lot:'L2610-182'`, `productId:'vels-trac-55'`, `status:'quarantine'`, `initialQty:15`, `qty:15`, `left:15`, `madeAt:'NOW - 3 * DAY_MS'`, `mfgAt:'NOW - 3 * DAY_MS'`, `expiresAt:'NOW + 1450 * DAY_MS'`, `chemistId:'m-sato'`, `locId:'dc'`, `notes:'Pending final PDI audit and dual-clutch transmission alignment.'`.
- `src/features/products/agro-products-data.ts` gives `INITIAL_AGRO_PRODUCTS[0]` with exact keys `id`, `sku`, `name`, `category`, `subCategory`, `brand`, `modelCode`, `size`, `hp`, `hitch`, `ptoRPM`, `driveType`, `price`, `mrp`, `wholesale`, `cost`, `discountPct`, `gstPct`, `hsnCode`, `reorderAt`, `reorderQty`, `bin`, `shelfMonths`, `active`, `availability`, `barcode`, `photo`, `image`, `compatibleModels`, `specs`, `blurb`, `stock`; literal values used here: `id:'vels-trac-55'`, `cost:580000`, `reorderAt:8`, `reorderQty:20`, `active:true`, `stock:{dc:14,lab:6,shop:4}`.
- `src/features/orders/agro-orders-data.ts` gives `INITIAL_AGRO_ORDERS[1]` with exact keys `id`, `number`, `customerId`, `channel`, `status`, `createdAt`, `shipBy`, `locId`, `carrier`, `paid`, `orderType`, `customerTypeLabel`, `invoiceNumber`, `invoiceDate`, `transporterName`, `lrNumber`, `ewayBillNumber`, `vehicleNumber`, `driverPhone`, `paymentMode`, `paymentTxnId`, `advancePaid`, `lines`, `history`; literal values include `id:'so-agro-1082'`, `number:'#AG-1082'`, `customerId:'c-farmer-01'`, `channel:'online'`, `status:'shipped'`, `createdAt:'NOW - 3 * DAY_MS'`, `shipBy:'NOW + 1 * DAY_MS'`, `locId:'dc'`.
- `src/features/orders/agro-orders-data.ts` gives `AGRO_FARMER_CUSTOMERS[0]` with exact keys and values: `id:'c-farmer-01'`, `name:'Selvakumar Palanisamy'`, `kind:'shopper'`, `contact:'Selvakumar P'`, `email:'selva.farmer@gmail.com'`, `phone:'+91 98422 10923'`, `city:'Pollachi'`, `region:'Coimbatore Dist, Tamil Nadu'`, `tags:['Farmer (Direct)','18 Acres Sugarcane','Tractor Owner','Subsidized']`, `note:'Progressive sugarcane farmer with 18 acres in Pollachi. Has sub-surface drip irrigation and Vels 55HP Tractor.'`, `discountPct:5`, `ordersCount:2`, `totalSpent:1630000`.
- `src/main.ts` line 3690 `getDraftPoSupplierIds()` builds PO literal keys `id`, `number`, `supplierId`, `status`, `createdAt`, `eta`, `lines`; line keys `materialId`, `qty`, `received`, `cost`; sample values `id:'po-'+i`, `status:'draft'`, `eta:'Eo() + supplier.leadDays * J'`.

#### H. Permissions / Roles visible in UI
- No permission strings, role checks, or conditional rendering by role in `subtabs/alerts.ts`.
- Stateful actions are rendered for every user who reaches the page.
- ⚠️ UNCLEAR: whether the backend should restrict release, hold, PO drafting, transfers, or batch creation.

### Page: Analytics Overview (Reports)

- Route: `/analytics/overview` (`analytics.ts` `VALID_SUBTABS = ['overview','sales','stock']`; invalid params default to `overview`; title `Reports`)
- Files: `src/features/analytics/subtabs/overview.ts`, `src/features/analytics/analytics.ts`, `src/features/analytics/services/stats-cache.ts`
- Purpose: Six-metric report builder with range, granularity, channel, comparison, CSV export, channel and location breakdown, category breakdown, monthly goal.
- Entity / Module: Analytics to `orders`, `products`, `materials`, `locations`, `moves`, `months`, `weeks`, `settings`.
- Page type: Dashboard

#### A. Content Sections
1. Page header: eyebrow `Annual Gross Revenue — Build a report from your own numbers`; title `Reports`; range segmented `[['30','30 days'],['90','90 days'],['ytd','This year']]`; `[data-k=ov-export]` `Export CSV`.
   - `RANGE_LABELS = {'30':'Last 30 days','90':'Last 90 days',ytd:'This year'}`.
   - `ALLOWED_GRANULARITIES = {'30':['day','week'],'90':['day','week','month'],ytd:['week','month']}`.
   - `DEFAULT_GRANULARITY = {'30':'day','90':'week',ytd:'month'}`.
2. Metric grid `[data-k=ov-metrics]`: buttons `data-metric=rev`, `orders`, `units`, `aov`, `stock`, `margin`; value `[data-mv=${key}]`; delta `[data-md=${key}]`; sparkline `[data-ms=${key}]`; floating `.an-ring`; `currentMetric='rev'`.
   - `METRIC_CONFIGS`: `rev` gives `Revenue`, dollar icon, pine tone, `formatMoneyRound`, axis `formatMoneyK`, note `Order value before tax, every channel`; `orders` gives `Orders`, orders icon, sky tone, `formatInt`, note `Orders placed, cancelled ones left out`; `units` gives `Units sold`, boxes icon, ochre tone, `formatInt`, note `Bottles, jars and tubes on those orders`; `aov` gives `Avg order value`, receipt icon, ocean tone, `formatMoney`, note `Revenue divided by orders`; `stock` gives `Stock value`, layers icon, teal tone, `formatMoneyRound`, note `Products and materials at cost, at each period’s close`; `margin` gives `Gross margin`, trend icon, sage tone, `formatPercent(v,1)`, note `Revenue less the cost of the goods sold`.
   - `renderDeltaBadge`: when `!canCompare`, shows `First year in Vels` for `ytd`, otherwise `—`; for `margin`, shows `(total-prevTotal)*100` points; otherwise `renderTrendBadge((total-prevTotal)/prevTotal)`.
3. Main chart card (`.card.an-main`)
   - `[data-k=ov-title]` is config label; `[data-k=ov-sub]` is `${RANGE_LABELS[currentRange]} · by ${currentGranularity}${channelParam === 'all' ? '' : ' · '+CHANNEL_NAMES[channelParam]}`.
   - Group-by `.an-gran`: `day`, `week`, `month`; disabled per `ALLOWED_GRANULARITIES[currentRange]`.
   - Compare switch `[data-k=ov-cmp]` has `role=switch`; `compareWithPrevious=true`; disabled when `!seriesData.canCompare`.
   - Channel chips `[data-k=ov-chan]`: `data-chan=all`, `wholesale`, `online`, `studio`; disabled for `stock`; `currentChannel='all'`.
   - Chart `[data-k=ov-chart]`: `renderLineChart`; labels `seriesData.buckets.map(b=>b.label)`; current series `{name:config.label,values:seriesData.cur,tone:config.tone}`; comparison series `{name:currentRange==='ytd'?'Last year':'Previous '+currentRange+' days',values:seriesData.prev,tone:'muted',dashed:true}`; axis `config.axis`; `height:300`; label `Report chart`.
   - Legend `[data-k=ov-legend]`; empty overlay `[data-k=ov-empty]` when `seriesData.empty`, with `[data-k=ov-clear]` `Show every channel`.
   - Footer `[data-k=ov-foot]`: total text, comparison text, `Best ${currentGranularity}` bucket, estimated note when `seriesData.est`, goal meter `[data-k=ov-goal-fill]` is `Math.max(0.02,Math.min(1,mtdRev/goal))`; `mtdRev = sumChannelStats(getRangeDayStats(startOfMonth(now), startOfToday()+ONE_DAY_MS).day,'all').rev`; `goal = store.settings.goal`; `[data-k=ov-goal]` `Edit goal`.
4. By channel and By location donut card (`.card.an-donut`)
   - For `metric !== 'stock'`: title `By channel`; `partsData` per `CHANNELS` with `value` equal to `orders` for metric `orders`, `units` for metric `units`, `rev-cogs` for metric `margin`, and `rev` for metrics `rev` and `aov`; `show` is `formatMoney` for `aov`, `formatPercent(...,1)` for `margin`, otherwise `METRIC_CONFIGS[metric].fmt`; center per metric is `orders`, `units`, `rev/orders`, `(rev-cogs)/rev`, and `rev`; sub per metric is `orders`, `units`, `per order`, `margin`, and `revenue`.
   - For `metric === 'stock'`: title `By location`; sub `Products and materials on the shelves today`; part `value = Σ (p.stock[loc.id] ?? 0)*p.cost + (loc.id === 'lab' ? Σ m.onHand*m.cost : 0)`; center `formatMoneyK(total)`; sub `at cost`; tones cycle `['pine','ocean','ochre']`.
   - `[data-k=ov-donut]` uses `renderDonutRingMeter`; `[data-k=ov-parts]` shows dot, label, `show`, `formatPercent(Math.max(0,p.value)/totalSum)`.
5. By category card (`.card.an-cats`)
   - `[data-k=ov-cat-sub]`: `stock` gives `Products at cost, on hand today`; `units` gives `Units sold`; `margin` gives `Gross margin per category`; `orders` and `aov` give `Revenue (an order can span categories)`; `rev` gives `Revenue`.
   - `[data-k=ov-bars]` uses `renderColumnBarChart` with `labels = PRODUCT_CATEGORIES`; `stock` values `Σ getProductStock(p)*p.cost`; `units` values `sumCategoryStats(dayStats, catTargetChannel, cat).units`; `margin` values `catTotal.rev ? (catTotal.rev-catTotal.cogs)/catTotal.rev : 0`; other metrics use `catTotal.rev`.
   - Footer `[data-k=ov-cat-foot]`: best category plus formatted value plus share of total, or `Nothing sold in this range.`
6. CSS structure: `.an-metrics` is six columns; `.an-split` is two equal cards; `.an-main__plot` min-height `300px`; responsive reflow at `1279px`, `999px`, `760px`.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Metric selector | `data-metric=rev`, `orders`, `units`, `aov`, `stock`, `margin` | toggle buttons | No | None | `Object.keys(METRIC_CONFIGS)` | `currentMetric='rev'` | query param `metric VARCHAR(16)` |
| Date range | `.an-range .seg__btn[data-value]` with `30`, `90`, `ytd` | segmented buttons | No | Granularity auto-corrected through `DEFAULT_GRANULARITY` | `RANGE_LABELS` | `currentRange='30'` | query param `range VARCHAR(8)` |
| Group by | `.an-gran .seg__btn[data-value]` with `day`, `week`, `month` | segmented buttons | No | Disabled per `ALLOWED_GRANULARITIES` | Hardcoded | `currentGranularity='day'` | query param `granularity VARCHAR(8)` |
| Compare | `[data-k=ov-cmp]` | switch | No | Disabled when `!seriesData.canCompare` | Hardcoded | `compareWithPrevious=true` | query param `compare BOOLEAN` |
| Channel | `data-chan=all`, `wholesale`, `online`, `studio` | chip buttons | No | Disabled when metric `stock` | `CHANNELS`, `CHANNEL_NAMES` | `currentChannel='all'` | query param `channel VARCHAR(16)` |
| Show every channel | `[data-k=ov-clear]` | button | No | None | Hardcoded | n/a | UI state only |
| Goal in INR | `name=goal` | number | Yes | `if (!(num >= 1000)) return 'Set a goal of at least ₹1,000.'`; `min:1000`, `step:500`, `wide:true` | Hardcoded | `store.settings.goal` | `settings.goal DECIMAL(12,2)` |
| Expand report chart | `[data-expand]` | button | No | None | Hardcoded | collapsed | UI state only |

#### C. Tables / Lists
- No HTML table.
- Lists: six metric buttons, four channel chips, up to two legend items, three channel or location donut parts, five category bars with injected `.bars__val` labels.
- No search, sort, pagination.
- CSV headers: `Period start`, `Period`, `<Metric label> (<Channel>)` plus `Previous period` when comparable; one row per bucket; final row with empty first cell, `Total`, total, prevTotal when comparable.
- CSV filename: `Vels-${config.label.toLowerCase().replace(non-word character sequences with hyphen)}-${rangeCode}-by-${currentGranularity}-${YYYY-MM-DD}.csv`; `rangeCode = currentRange === 'ytd' ? 'ytd' : currentRange+'d'`.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action |
|---|---|---|
| `[data-k=ov-export]` `Export CSV` | Builds CSV from `getMetricSeriesData`, downloads through `downloadFile`, toast `${label} report exported — N rows` | `GET /api/analytics/reports?metric={rev|orders|units|aov|stock|margin}&range={30|90|ytd}&granularity={day|week|month}&channel={all|wholesale|online|studio}` CSV response |
| `[data-k=ov-goal]` `Edit goal` | Opens goal modal; `setSalesGoal(num)` | `PATCH /api/settings` with `{goal}` |
| `data-metric` | Sets `currentMetric`, moves `.an-ring`, refreshes chart | `GET /api/analytics/reports?metric=...` |
| `.an-range` segmented | Sets range, adjusts granularity, refreshes grid and chart | `GET /api/analytics/reports?range=...` |
| `.an-gran` segmented | Sets granularity, refreshes grid and chart | `GET /api/analytics/reports?granularity=...` |
| `[data-k=ov-cmp]` | Toggles `compareWithPrevious`, refreshes chart | `GET /api/analytics/reports?compare=true` |
| `[data-chan]` | Sets channel, refreshes grid and chart | `GET /api/analytics/reports?channel=...` |
| `[data-k=ov-clear]` | Resets `currentChannel='all'` | None |
| `[data-expand]` | Card expand or collapse | None |

#### E. Navigation / Links
- Links TO: sidebar `ROUTES_CONFIG.analytics.subs` gives `['overview','Overview']`; `analytics.ts` default for invalid subtab.
- Links OUT: none rendered as anchors in `subtabs/overview.ts`; CSV is a client download.
- Params: subtab key `overview`; local variables `currentMetric`, `currentRange`, `currentGranularity`, `compareWithPrevious`, `currentChannel`; no URL query strings.

#### F. Relations
- `order.channel` gives channel series and donut parts; `order.createdAt` gives day buckets; `order.status !== 'cancelled'` gives `isOrderActive`.
- `order.lines[].productId` gives `findProductById`; `product.category` gives `dayData.c[channel][category]`; `product.cost` gives `cogs = qty*product.cost`; `line.qty` and `line.price` give `rev` and `units`.
- `product.stock[loc.id]`, `product.cost`, `material.onHand`, `material.cost`, `locations[].id` give By location breakdown.
- `moves[].at`, `.value` give `getHistoricalStockCost` last 42 days; `weeks[].start`, `.value`, `.stockIn`, `.stockOut` and `months[].start`, `.value`, `.stockIn`, `.stockOut` give older stock estimation.
- `settings.goal` gives goal meter; `settings.prefs.weekStart` gives week bucket boundaries; `store.months[0].start` gives `canCompare`.

#### G. Mock Data Found
- `src/features/analytics/services/stats-cache.ts` line 50 `createEmptyDayStats()` returns key structure `{o:{wholesale:0,online:0,studio:0},c:{wholesale:{Cleanse:{rev:0,units:0,cogs:0},Treat:{rev:0,units:0,cogs:0},Moisturise:{rev:0,units:0,cogs:0},Protect:{rev:0,units:0,cogs:0},Body:{rev:0,units:0,cogs:0}},online:{Cleanse:{rev:0,units:0,cogs:0},Treat:{rev:0,units:0,cogs:0},Moisturise:{rev:0,units:0,cogs:0},Protect:{rev:0,units:0,cogs:0},Body:{rev:0,units:0,cogs:0}},studio:{Cleanse:{rev:0,units:0,cogs:0},Treat:{rev:0,units:0,cogs:0},Moisturise:{rev:0,units:0,cogs:0},Protect:{rev:0,units:0,cogs:0},Body:{rev:0,units:0,cogs:0}}}}`.
- `DAY_WEIGHTS = [0.5,2,2,2,2,2,1.5]`.
- `CHANNELS = ['wholesale','online','studio']`; `CHANNEL_TONES = {wholesale:'pine',online:'sky',studio:'ochre'}`.
- `src/main.ts` month sample exact keys `label`, `start`, `stockIn`, `stockOut`, `value`; values include `label:'Jan'`, `start:'new Date(year,0,1).getTime()'`, `stockIn:'~8800-12400 seasonal'`, `stockOut:'~0.9-1.04 × stockIn'`.
- `INITIAL_AGRO_ORDERS[0]` exact keys observed in Dashboard Overview G; values used here: `id:'so-agro-1081'`, `channel:'wholesale'`, `createdAt:'NOW - 6 * DAY_MS'`, `status:'delivered'`, `lines:[{productId:'vels-trac-55',qty:2,price:845000},{productId:'vels-till-7ft',qty:2,price:142000},{productId:'vels-spa-bld36',qty:10,price:380}]`.
- `INITIAL_AGRO_PRODUCTS[0]` exact keys observed in Dashboard Overview G; values used here: `id:'vels-trac-55'`, `category:'Tractors'`, `cost:580000`, `stock:{dc:14,lab:6,shop:4}`.
- ⚠️ UNCLEAR: no static literal `ChannelDayStats` object exists; it is always derived.

#### H. Permissions / Roles visible in UI
- No role gating or permission strings in `subtabs/overview.ts` or `analytics.ts`.
- ARIA roles present: `role=group` on metric grid and channel chips, `role=switch` on compare button.
- ⚠️ UNCLEAR: whether CSV export or goal editing should be permission-gated.

### Page: Analytics Sales

- Route: `/analytics/sales` (`analytics.ts` `enter` with `params[0] === 'sales'`; title `Sales`)
- Files: `src/features/analytics/subtabs/sales.ts`, `src/features/analytics/services/stats-cache.ts`
- Purpose: Sales performance with headline stats, revenue-by-channel trend, sales-by-state ranking, searchable and sortable product table with sparklines, order-time heatmap, top wholesale stockists.
- Entity / Module: Analytics to `orders`, `products`, `customers`, `settings`.
- Page type: Dashboard

#### A. Content Sections
1. Page header: eyebrow `Who buys, what sells, and when`; title `Sales`; range segmented `[['30','30 days'],['90','90 days']]`; `[data-k=sa-export]` `Export orders`; `currentRange='30'`.
   - Header stats: `rev` dollar icon, label `Revenue`, value `Σ getOrderTotal(o)`, format `money`, pine tone; `orders` orders icon, label `Orders`, value `orders.length`, sky tone; `aov` receipt icon, label `Average order`, value `totalRev/orders.length`, format `money`, ocean tone; `units` boxes icon, label `Units sold`, value `Σ o.lines.reduce((s,l)=>s+l.qty,0)`, ochre tone.
   - `getPeriodOrders()` is `store.orders.filter(o => isOrderActive(o) && o.createdAt >= start && o.createdAt < end)` from `getDateRangeBoundaries(currentRange)`.
   - `getPriorPeriodOrders()` is active orders in `[addDays(start,-daysCount), start)`.
   - Deltas appended for `rev` and `orders` only: `(cur-prev)/prev`, badge `badge--good` or `badge--bad`, text `±X.X%`.
2. Revenue by channel card
   - `[data-k=sa-ch-sub]` is `Last 30 days` or `Last 90 days`, plus `by day` or `by week`; legend tones `pine`, `sky`, `ochre`.
   - Chart `[data-k=sa-chart]`: `renderLineChart`; labels `buckets.map(b=>b.label)`; series `CHANNELS.map(ch => ({name:CHANNEL_NAMES[ch],tone:CHANNEL_TONES[ch],values:buckets.map(b => sumChannelStats(getRangeDayStats(b.s,b.e).day,ch).rev)}))`; format `formatMoneyK`; `height:330`; label `Revenue by channel over time`; granularity `currentRange==='30'?'day':'week'`.
   - `[data-k=sa-chsum]`: per channel shows `formatMoneyRound(totals.rev)`, `formatPercent(totals.rev/overallRev)`, `pluralize(Math.round(totals.orders),'order')`.
3. Sales by state card
   - `stateMap` keyed by `findCustomerById(order.customerId)?.region || '—'`; accumulators `{rev,count}`; sorted by `rev` desc; top eight.
   - `US_STATES` keys: `OR`, `TX`, `SC`, `GA`, `MN`, `NC`, `NM`, `WA`, `VT`, `IL`, `AZ`, `MA`, `MI`, `LA`, `CA`, `PA`, `CO`, `WI`, `FL`, `TN`, `VA`, `NY`.
   - Row fields: rank, `pluralize(count,'order')`, `formatPercent(data.rev/totalRev)`, `formatMoneyRound(data.rev)`, meter tone `pine` for rank one and `ocean` otherwise; empty state `No sales yet`.
4. Products table card
   - `<table class=table table--stack an-ptable>` headers: `Product`, `Units` with `data-th=units` and `button[data-sort=units]` and `aria-sort`, `Revenue` with `data-th=rev` and `button[data-sort=rev]`, `Share`, `Daily units`.
   - `productAggMap` from active orders in range: `units += line.qty`, `rev += line.qty*line.price`; `share = rev/totalRev`; sorted by `sortColumn`, `rev` default or `units`, desc; `searchFilter` matches `${p.name} ${p.size} ${p.sku} ${p.line}`.
   - Row `<tr class=is-link data-key=${p.id} data-href=/products/item/${p.id}>`; sparkline `renderSparklineSvg(sparkSeries, CATEGORY_TONES[p.category] ?? 'pine', 96, 26)`; `sparkDays = currentRange==='30'?30:91`; 91-day series grouped into weekly sums.
   - Empty state `Nothing matches “${searchFilter.trim()}”` with `[data-k=sa-clear]` `Clear search`.
5. When orders come in card
   - `weekStartOffset = settings.prefs.weekStart === 'sun' ? 0 : 1`; `daysOrder = [0..6].map(idx => (weekStartOffset+idx)%7)`; day labels `['Sun','Mon','Tue','Wed','Thu','Fri','Sat']`.
   - Sixteen hour columns map hours `6` through `21` through `hourIdx = Math.min(15, Math.max(0, d.getHours()-6))`; cells accumulate `n` and `rev`.
   - Intensity `--k = (cell.n / maxOrdersInCell).toFixed(3)`; `data-tip=${hourRange}|${pluralize(cell.n,'order')}|${formatMoneyRound(cell.rev)}`; only peak cell has `tabindex=0`; Arrow keys move focus.
   - Subtitle: `Busiest: <day> <hour>–<next hour> · N orders in last 30/90 days`, or `No orders in this range`.
6. Top stockists card
   - Wholesale orders grouped by `order.customerId` into `{rev,count,last=max(createdAt)}`; sorted by `rev` desc; top six.
   - Row fields: avatar, `/customers/stockists/${cId}`, `customer?.name`, `customer?.city`, `customer?.region`, `pluralize(count,'order')`, `last ${formatRelativeTime(last)}`, `formatMoneyRound(rev)`, button `data-reorder=${cId}`.
   - Header link `All` to `/customers/stockists`; empty state `No wholesale orders`.
7. CSS structure: `.an-row--21` is chart `2fr` plus state ranking `1fr`; `.an-row--32` is heatmap `3fr` plus stockists `2fr`.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Date range | `.an-srange .seg__btn[data-value]` with `30`, `90` | segmented buttons | No | None | Hardcoded | `currentRange='30'` | query param `range VARCHAR(8)` |
| Search products | `[data-k=sa-q]` | search input | No | Trim plus lowercase; matches `name`, `size`, `sku`, `line` | Client product fields | `searchFilter=''` | query param `q TEXT` |
| Sort Units | `button[data-sort=units]`, `th[data-th=units]` | button | No | Descending only | Hardcoded | `sortColumn='rev'` | query param `sort VARCHAR(8)` |
| Sort Revenue | `button[data-sort=rev]`, `th[data-th=rev]` | button | No | Descending only | Hardcoded | `sortColumn='rev'` | query param `sort VARCHAR(8)` |
| Clear search | `[data-k=sa-clear]` | button | No | None | Hardcoded | n/a | UI state only |
| Heatmap cell focus | `.an-heat__c[tabindex]` | gridcell | No | Only peak initially focusable | Generated grid | peak cell | UI state only |

#### C. Tables / Lists
- One HTML table: `.an-ptable` with five columns `Product`, `Units`, `Revenue`, `Share`, `Daily units`; sorted by `rev` or `units`; no pagination; filtered by one search input; no row checkboxes; whole row navigates unless click target is `a` or `button`.
- Sales by state: ordered list `[data-k=sa-regions]`, top eight, no controls.
- Channel summary: three tiles from `CHANNELS`.
- Stockists: six rows max, no search, sort, pagination.
- CSV export through `exportOrdersCsv()` has no range parameter passed by this page.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action |
|---|---|---|
| `.an-srange` segmented | Sets `currentRange`, calls `updateSalesSubtab(container,false)` | `GET /api/analytics/sales?range={30|90}` |
| `[data-k=sa-export]` | `exportOrdersCsv()` download | `GET /api/orders/export.csv` |
| `[data-k=sa-q]` | Sets `searchFilter`, re-renders product table with `morphReplace` | `GET /api/analytics/products?q={text}` |
| `button[data-sort]` | Sets `sortColumn`, re-renders product table | `GET /api/analytics/products?sort={units|rev}` |
| `[data-k=sa-clear]` | Clears `searchFilter` and input value | None |
| `button[data-reorder]` | `openNewOrderModal({customerId:custId}, btn, cb)`; on create navigates `/orders/all/${createdOrder.id}` | `POST /api/orders`, then `GET /api/orders/{id}` |
| Product row | `data-href=/products/item/${p.id}` | None |
| `All` stockists link | href `/customers/stockists` | None |
| Stockist row anchor | href `/customers/stockists/${cId}` | None |
| Expand chart | `[data-expand]` | None |

#### E. Navigation / Links
- Links TO: sidebar `ROUTES_CONFIG.analytics.subs` gives `['sales','Sales']`; Dashboard Overview `Sales analytics` and `Sales by product`.
- Links OUT: `/products/item/{product.id}`, `/customers/stockists`, `/customers/stockists/{customer.id}`, `/orders/all/{order.id}` after quick order creation.
- Params: subtab key `sales`; product id in `data-key` and `data-href`; customer id in `data-reorder` and stockist href; no URL query strings.

#### F. Relations
- `order.customerId` gives `findCustomerById` for state grouping, stockist name, city, region, reorder preselection.
- `order.createdAt` gives range filter, heatmap day and hour, prior period comparison.
- `order.channel` gives `wholesale` stockist filter and channel revenue series.
- `order.status !== 'cancelled'` gives `isOrderActive`.
- `order.lines[].productId`, `.qty`, `.price` give product table, revenue, units.
- `product.id`, `.name`, `.size`, `.sku`, `.line`, `.category` give table rows, search, sparkline tone.
- `settings.prefs.weekStart` gives heatmap row order.

#### G. Mock Data Found
- `src/features/analytics/subtabs/sales.ts` lines 54 to 77 give `US_STATES` exact key and value pairs: `OR:'Oregon'`, `TX:'Texas'`, `SC:'South Carolina'`, `GA:'Georgia'`, `MN:'Minnesota'`, `NC:'North Carolina'`, `NM:'New Mexico'`, `WA:'Washington'`, `VT:'Vermont'`, `IL:'Illinois'`, `AZ:'Arizona'`, `MA:'Massachusetts'`, `MI:'Michigan'`, `LA:'Louisiana'`, `CA:'California'`, `PA:'Pennsylvania'`, `CO:'Colorado'`, `WI:'Wisconsin'`, `FL:'Florida'`, `TN:'Tennessee'`, `VA:'Virginia'`, `NY:'New York'`.
- `INITIAL_AGRO_ORDERS[0]` exact keys: `id`, `number`, `customerId`, `channel`, `status`, `createdAt`, `shipBy`, `locId`, `carrier`, `paid`, `orderType`, `customerTypeLabel`, `invoiceNumber`, `invoiceDate`, `gstin`, `transporterName`, `lrNumber`, `ewayBillNumber`, `vehicleNumber`, `driverPhone`, `paymentMode`, `paymentTxnId`, `advancePaid`, `balanceDue`, `chassisNumbers`, `engineNumbers`, `lines`, `history`; values used here: `id:'so-agro-1081'`, `channel:'wholesale'`, `createdAt:'NOW - 6 * DAY_MS'`, `customerId:'dlr-01'`, `lines:[{productId:'vels-trac-55',qty:2,price:845000},{productId:'vels-till-7ft',qty:2,price:142000},{productId:'vels-spa-bld36',qty:10,price:380}]`.
- `AGRO_FARMER_CUSTOMERS[0]` exact keys: `id`, `name`, `kind`, `contact`, `email`, `phone`, `city`, `region`, `tags`, `note`, `discountPct`, `ordersCount`, `totalSpent`; values used here: `id:'c-farmer-01'`, `name:'Selvakumar Palanisamy'`, `city:'Pollachi'`, `region:'Coimbatore Dist, Tamil Nadu'`.
- `INITIAL_AGRO_PRODUCTS[0]` exact keys: `id`, `sku`, `name`, `category`, `subCategory`, `brand`, `modelCode`, `size`, `hp`, `hitch`, `ptoRPM`, `driveType`, `price`, `mrp`, `wholesale`, `cost`, `discountPct`, `gstPct`, `hsnCode`, `reorderAt`, `reorderQty`, `bin`, `shelfMonths`, `active`, `availability`, `barcode`, `photo`, `image`, `compatibleModels`, `specs`, `blurb`, `stock`; values used here: `id:'vels-trac-55'`, `name:'Vels Shakti 55 HP 4WD Utility Tractor'`, `size:'55 HP · 4WD'`, `sku:'VELS-TRAC-55X'`, `category:'Tractors'`.
- `src/features/analytics/services/stats-cache.ts` gives `CHANNEL_TONES = {wholesale:'pine',online:'sky',studio:'ochre'}` and `CHANNELS = ['wholesale','online','studio']`.

#### H. Permissions / Roles visible in UI
- No role gating or permission strings in `subtabs/sales.ts`.
- ARIA roles: `role=grid` on heatmap, `role=rowheader`, `role=gridcell`, `role=status`, `aria-live=polite` on tooltip.
- ⚠️ UNCLEAR: whether order export and quick order creation should be permission-gated.

### Page: Analytics Stock (Stock health)

- Route: `/analytics/stock` (`analytics.ts` `enter` with `params[0] === 'stock'`; title `Stock health`)
- Files: `src/features/analytics/subtabs/stock.ts`, `src/features/analytics/services/stock-calculator.ts`, `src/features/analytics/services/stats-cache.ts`
- Purpose: Stock-health dashboard with days of cover, stock accuracy, value by location and category, sell-through, expiry exposure, dead stock.
- Entity / Module: Analytics to `products`, `materials`, `batches`, `orders`, `locations`, `counts`, `settings`.
- Page type: Dashboard

#### A. Content Sections
1. Page header: eyebrow `How healthy the shelves are`; title `Stock health`; actions `[data-k=sh-export]` `Export stock` and `[data-k=sh-count]` `Schedule a count`.
   - Stats: `value` layers icon, label `Stock value`, value `getTotalInventoryValue()`, format money, teal tone; `cover` calendar icon, label `Median cover`, value `calculateMedianDaysOfCover()`, suffix `days`, pine tone; `turn` refresh icon, label `Time on the shelf`, value `isFinite(turns.days)?turns.days:0`, suffix `days`, ocean tone; `exp` calX icon, label `Expiring ≤ ${Math.min(90, expiryWarnDays)} days`, value from expiring lots within `Math.max(30,Math.min(90,expiryWarnDays))` days, format money, rose tone.
   - `MAX_COVER_SCALE_DAYS = 120`.
2. Days of cover card
   - Products are `store.products.filter(p=>p.active).map(p=>({p,d:calculateProductDaysOfCover(p)})).sort((a,b)=>a.d-b.d)`.
   - `isAtRisk(days) = days < 30`.
   - Filter counts `[data-cvn=all]`, `risk`, `ok`; chips `[data-cv=all]`, `risk`, `ok`; `activeFilter='all'`; search `[data-k=sh-q]`; `searchFilter=''`.
   - Scale labels `[0,30,60,90,120]`; final label `120+ days`.
   - Row fields: thumb, name, size, `formatInt(getAvailableStock(p))` free, `formatInt(getProductRecentSales(p.id,30))` sold, meter scale `d === Infinity ? 1 : Math.max(0.015,Math.min(1,d/120))`, days text `—` or `N days`, tier label from `COVER_TIER_META`, action `data-make=${p.id}` `Make` only for `bad` or `warn`.
   - `getCoverTier(days)`: `Infinity` gives `none`; `<14` gives `bad`; `<30` gives `warn`; otherwise `ok`; `COVER_TIER_META = {bad:['Critical','rose'],warn:['Watch','ochre'],ok:['Healthy','sage'],none:['No sales','slate']}`.
3. Stock accuracy card
   - `[data-k=sh-gauge]` uses `renderRadialGaugeMeter`; `accuracyData = calculateStockAccuracy()`; `scaledVal = Math.max(0,Math.min(1,(accuracyData.acc-0.9)/0.1))`; format `(90+val*10).toFixed(1)+'%'`; sub `${pluralize(counts.length,'count')} · ${pluralize(lines,'line')}`; zones `{bad:0.5,warn:0.8}`.
   - `[data-k=sh-counts]`: first three `counts`; row href `/warehouses/counts/${count.id}`; fields `count.number`, `findLocationById(count.locId)?.name`, `count.zone`, `count.lines.length`, `formatRelativeTime(count.at)`, `offCount = Σ |(line.counted ?? line.expected)-line.expected|`; pill `${offCount} off` or `Exact`.
   - Header link `Counts` to `/warehouses/counts`.
4. Value by location card
   - `materialCost = Σ m.onHand*m.cost`; parts per `store.locations` with `value = Σ (p.stock[loc.id] ?? 0)*p.cost + (loc.id==='lab' ? materialCost : 0)`; tones cycle `['pine','ocean','ochre']`.
   - Donut `[data-k=sh-donut]` center `formatMoneyK(totalValue)` sub `at cost`; parts list `[data-k=sh-locparts]` with anchor `/warehouses/locations/${p.id}`, value, share percent.
5. Value by category card
   - `catValues = PRODUCT_CATEGORIES.map(cat => store.products.filter(p=>p.category===cat).reduce((sum,p)=>sum+getProductStock(p)*p.cost,0))`.
   - `[data-k=sh-cat]` uses `renderColumnBarChart` with `format:formatMoneyRound`, `tone:'teal'`, label `Stock value by category`; injected `.bars__val` equals `formatMoneyK(value)`.
   - Footer `[data-k=sh-cat-foot]`: `<b>${bestCategory}</b> holds ${share} of it — <b>${value}</b>.`
6. Sell-through card
   - `sellThroughValues = PRODUCT_CATEGORIES.map(cat => soldQty/(soldQty+onHandQty) or 0)`; `soldQty = Σ getProductRecentSales(p.id,30)`; `onHandQty = Σ getProductStock(p)` for products in category.
   - `[data-k=sh-st]` uses `renderColumnBarChart` with `formatPercent`, tone `ocean`, label `Sell-through by category, last 30 days`.
   - Footer `[data-k=sh-st-foot]`: `Stock turns ${turns.t.toFixed(1)}× a year — about ${isFinite(turns.days)?formatInt(turns.days):'—'} days on the shelf. Fastest: <b>${bestCategory}</b> (${percent}).`
7. Expiry exposure card
   - `calculateExpiringLots()` buckets `[30,60,90]`; eligible batches have `b.left>0` and `(b.status==='released'||b.status==='hold')`; lot value `b.left * (findProductById(b.productId)?.cost ?? 0)`; bucket fields `d`, `lots`, `value`, `units`.
   - Header sub links `/settings/company` with `${expiryWarnDays} days`.
   - Tiles `[data-k=sh-exp]`: `${≤d or prev+1–d} days`, value, `${pluralize(bucket.lots.length,'lot')} · ${formatInt(bucket.units)} units`, meter `bucket.value/totalExpValue`.
   - Soonest lots `[data-k=sh-lots]`: first four after sorting by `expiresAt`; fields product full name, `batch.lot`, `batch.left`, `on hold` when `status==='hold'`, pill `Expired` or `Nd`; tone `daysLeft<=30` gives `rose`, `<=60` gives `ochre`, otherwise `sky`; href `/products/batches/${batch.id}`.
   - Header link `Batches` to `/products/batches`.
8. Dead stock card
   - `deadProducts = store.products.filter(p => p.active && getProductStock(p)>0 && getProductRecentSales(p.id,30)===0)`.
   - Row fields thumb, full name, on hand, cost value, location names where `(p.stock[loc.id] ?? 0)>0`, conditional `data-move=${p.id}` `Sell at the shop` when `(p.stock.dc ?? 0)>0`, href `/products/item/${p.id}`.
   - Empty state `No dead stock`.
9. CSS structure: `.an-row--cover` is cover chart `2fr` plus stack `1fr`; `.an-row--3` is three equal cards; `.an-stack` is accuracy plus location donut; `.an-bar--scale` renders `0`, `30`, `60`, `90`, `120` ticks.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Days-of-cover filter | `data-cv=all`, `risk`, `ok` | chip buttons | No | None | Hardcoded | `activeFilter='all'` | query param `filter VARCHAR(8)` |
| Search products | `[data-k=sh-q]` | search input | No | Trim plus lowercase; matches `name`, `size`, `sku` | Client product fields | `searchFilter=''` | query param `q TEXT` |
| Show everything | `[data-k=sh-clear]` | button | No | Resets `searchFilter=''` and `activeFilter='all'` | Hardcoded | n/a | UI state only |
| Location | `name=loc` in `openScheduleCountModal` | select | No | None | `store.locations` | `dc` | `counts.loc_id VARCHAR(16)` |
| Counter | `name=by` | select | No | None | `store.team.filter(e=>e.status!=='invited')` | `m-asante` | `counts.by_id VARCHAR(64)` |
| Day | `name=when` | date | No | None | Hardcoded `new Date(Eo()+J).toISOString().slice(0,10)` | tomorrow | `counts.scheduled_at DATE` |
| Product, Make | `name=product` in `openMakeBatchModal` | select | Yes | `pu(product,qty)` validator | `store.products` | preselected `data-make` product id | `batches.product_id VARCHAR(64)` |
| Units, Make | `name=qty` | number | No | `min:1`, `step:10` | Hardcoded | `p.reorderQty ?? 300` | `batches.qty INTEGER` |
| From, Sell at shop | `openNewBatchModal({from:'dc',to:'shop',productId})` | modal preset | No | source stock check | Hardcoded `dc` | `dc` | `transfers.from_loc_id VARCHAR(16)` |
| To, Sell at shop | same modal preset fields `from`, `to`, `productId`, `q1` | modal preset | No | `from !== to` | Hardcoded `shop` | `shop` | `transfers.to_loc_id VARCHAR(16)` |
| Product, Sell at shop | same modal preset fields `from`, `to`, `productId`, `q1` | modal preset | Yes | at least one product | Hardcoded `moveBtn.dataset.move` | product id from row | `transfer_lines.product_id VARCHAR(64)` |
| Units, Sell at shop | `name=q1` in transfer modal | number | No | `min:1`; stock check | Hardcoded | `12` | `transfer_lines.qty INTEGER` |

#### C. Tables / Lists
- No HTML table.
- Days of cover: one `.an-bar` row per active product, filtered by `activeFilter` and `searchFilter`; fields thumb, name, size, available stock, 30-day sold units, days, tier, optional `Make` button; no sort UI; no pagination; no checkboxes.
- Stock accuracy counts: three rows with `number`, location, zone, line count, time, off or exact pill.
- Location donut: one part per `store.locations` with label, value, share.
- Category bars: five categories for value and five categories for sell-through.
- Expiry tiles: three buckets; soonest lots: four rows.
- Dead stock: one row per product meeting the dead-stock predicate; no controls beyond `Sell at the shop`.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action |
|---|---|---|
| `[data-k=sh-export]` `Export stock` | `exportStockCsv()` download | `GET /api/stock/export.csv` |
| `[data-k=sh-count]` `Schedule a count` | `openScheduleCountModal(target)` | `POST /api/counts` |
| `button[data-cv]` | Sets `activeFilter`, re-renders cover list | `GET /api/analytics/stock-cover?filter={all|risk|ok}` |
| `[data-k=sh-q]` | Sets `searchFilter`, re-renders cover list | `GET /api/analytics/stock-cover?q={text}` |
| `[data-k=sh-clear]` | Clears filter and search | None |
| `button[data-make]` | `openMakeBatchModal(id, btn)` | `POST /api/batches` |
| `button[data-move]` | `openNewBatchModal({from:'dc',to:'shop',productId:id}, btn)` | `POST /api/transfers` |
| `Counts` link | href `/warehouses/counts` | None |
| Count row | href `/warehouses/counts/${count.id}` | None |
| Location part anchor | href `/warehouses/locations/${p.id}` | None |
| Lot row | href `/products/batches/${batch.id}` | None |
| `Batches` link | href `/products/batches` | None |
| Product row anchor | href `/products/item/${p.id}` | None |

#### E. Navigation / Links
- Links TO: sidebar `ROUTES_CONFIG.analytics.subs` gives `['stock','Stock health']`; Dashboard Overview KPI value to `/analytics/stock`.
- Links OUT: `/warehouses/counts`, `/warehouses/counts/{count.id}`, `/warehouses/locations/{location.id}`, `/products/batches`, `/products/batches/{batch.id}`, `/products/item/{product.id}`, `/settings/company`.
- Params: subtab key `stock`; product id through `data-make`, `data-move`, and product href; location id in donut href; batch id in lot href; count id in count href.

#### F. Relations
- `product.active`, `.stock`, `.cost`, `.reorderQty`, `.category`, `.size`, `.sku` give cover bars, category value, sell-through, dead stock.
- `getProductStock(p)` is `Σ Object.values(p.stock)`; `getAvailableStock(p)` subtracts active allocations.
- `order.createdAt`, `.status !== 'cancelled'`, `.lines[].productId`, `.qty` give `getProductRecentSales`.
- `material.onHand`, `.cost` give location value at `lab` and total inventory value.
- `batch.left`, `.status`, `.expiresAt`, `.lot`, `.productId` give expiry buckets and soonest lots.
- `count.status === 'done'`, `.lines[].expected`, `.lines[].counted`, `.locId`, `.zone`, `.number`, `.at` give accuracy.
- `settings.prefs.expiryWarnDays` gives expiry bucket warning class and header label.

#### G. Mock Data Found
- `src/features/products/agro-batches-data.ts` released batch exact keys and values: `id:'b-vels-trac-55-1'`, `lot:'L2609-140'`, `productId:'vels-trac-55'`, `status:'released'`, `initialQty:30`, `qty:30`, `left:24`, `madeAt:'NOW - 45 * DAY_MS'`, `mfgAt:'NOW - 45 * DAY_MS'`, `expiresAt:'NOW + 1436 * DAY_MS'`, `chemistId:'m-zhao'`, `locId:'dc'`, `notes:'Batch passed 50-hour dynamometer load test and chassis torque inspection.'`.
- `src/features/products/agro-batches-data.ts` quarantine batch exact keys and values: `id:'b-vels-trac-55-2'`, `lot:'L2610-182'`, `productId:'vels-trac-55'`, `status:'quarantine'`, `initialQty:15`, `qty:15`, `left:15`, `madeAt:'NOW - 3 * DAY_MS'`, `mfgAt:'NOW - 3 * DAY_MS'`, `expiresAt:'NOW + 1450 * DAY_MS'`, `chemistId:'m-sato'`, `locId:'dc'`, `notes:'Pending final PDI audit and dual-clutch transmission alignment.'`.
- `src/features/products/agro-products-data.ts` gives `INITIAL_AGRO_PRODUCTS[0]` with exact keys `id`, `sku`, `name`, `category`, `subCategory`, `brand`, `modelCode`, `size`, `hp`, `hitch`, `ptoRPM`, `driveType`, `price`, `mrp`, `wholesale`, `cost`, `discountPct`, `gstPct`, `hsnCode`, `reorderAt`, `reorderQty`, `bin`, `shelfMonths`, `active`, `availability`, `barcode`, `photo`, `image`, `compatibleModels`, `specs`, `blurb`, `stock`; values used here: `id:'vels-trac-55'`, `category:'Tractors'`, `cost:580000`, `reorderQty:20`, `stock:{dc:14,lab:6,shop:4}`.
- `src/features/analytics/services/stock-calculator.ts` runtime bucket literal keys: `d`, `lots`, `value`, `units`; values `d:30`, `d:60`, `d:90`; `value = Σ b.left * product.cost`; `units = Σ b.left`.
- `src/main.ts` count-like entities and count data are runtime-generated; no static literal count object was found in the requested feature files.

#### H. Permissions / Roles visible in UI
- No role gating or permission strings in `subtabs/stock.ts`.
- `bindMagnetic`, `initLiftAnimations`, `playHaptic` are presentation helpers, not permissions.
- ⚠️ UNCLEAR: whether scheduling counts, exporting stock, or creating transfers should be permission-gated.


### Page: Products Catalog
- Route: `/products/catalog` (also default products subtab `catalog`; product card navigates to `/products/item/:id`)
- File: `src/features/products/products.ts`
- Purpose: Browse/search/filter/sort agro machinery and spares catalog; view stock/cover; quick DC stock adjust; move stock; export CSV; add/edit product.
- Entity / Module: `Product` / Products Catalog
- Page type: List

#### A. Content Sections
- **Page header** (`renderPageHeader`): eyebrow "Agricultural tractors, combine harvesters, tillers and OEM spares across Central DC and dealers"; title "Machinery & Spares Catalog"; actions: Add Product, Export CSV, Move stock.
- **Stats cards**: `Machinery SKUs` (`skus`), `Units on hand` (`units`), `Fleet inventory value` (`retail`, money), `Low stock alerts` (`low`, badge/tone).
- **Toolbar/filter bar (`.pc-bar`)**:
  - Category chips: `All` + `AGRO_CATEGORIES` (`Tractors`, `Harvesters`, `Tillers`, `Sprayers`, `Spares`, `Implements`) with counts.
  - `Low only` toggle chip with low count.
  - Search input (`data-k="q"`).
  - Sort button/menu (`data-k="sort"`).
  - View segmented control (`pc-view`, `grid`/`list`).
- **Catalog grid/list wrapper (`.pc-wrap`)**: list header columns when list view; product cards/grid (`data-k="grid"`).
- **Product card (`.pcard--agro`)**: photo/thumb, GST badge, flag/spill status, brand/SKU, name link, category/size tags, spec chips (HP, drive, hitch, PTO), compatible models preview, pricing (current, MRP, discount, dealer price), stock-by-location meters (DC/Lab/Shop), available/reserved, quick count-fix adjuster at DC, edit button, move stock button.
- **Empty state**: "No products match" with Clear filters, or "No products yet".
- **Footer** (`data-k="foot"`): showing count, total, sort description.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Search products | `data-k="q"` / state `bt` | `search` input | No | Trim/lowercase match in `Ct()`; matches `name,size,sku,line,brand,modelCode,category,barcode,compatibleModels` | N/A | empty | N/A (client filter) |
| Category filter chip | `data-cat` / state `z` | button/chip group (single-select) | No | Must be `all` or category in `AGRO_CATEGORIES` | `all` + `AGRO_CATEGORIES` | `all` | N/A |
| Low only | `data-low` / state `H` | toggle chip/button (`aria-pressed`) | No | Boolean toggle | N/A | `false` | N/A |
| Sort | `data-k="sort"` / state `V` | menu button/popover options | No | Allowed keys `name,stock,cover,price,hp` | `yt` options | `name` | N/A |
| View mode | segmented control `pc-view` / state `B` | segmented control | No | `grid` or `list` | fixed | `grid` | N/A |
| Product Name * (Add/Edit Product modal) | `#prod-in-name` | text | Yes | Required; toast if missing with SKU | N/A | empty/edit value | `products.name varchar` |
| Category * (modal) | `#prod-in-cat` | select | Yes (UI marked *) | Uses selected value; default fallback `Tractors` | `AGRO_CATEGORIES` | edit `category` or `Tractors` | `products.category varchar/enum` |
| Brand (modal) | `#prod-in-brand` | select | No | Fallback `Vels Agro` | `['Vels Agro','Captain','Shaktiman','Lemken','Maschio','Mahindra']` | edit brand or `Vels Agro` | `products.brand varchar` |
| SKU / Part Number * (modal) | `#prod-in-sku` | text | Yes | Required; toast if missing | N/A | edit SKU or `VELS-` + timestamp slice | `products.sku varchar unique` |
| Horsepower (HP) (modal) | `#prod-in-hp` | number | No | `min=0 max=250`; parsed Number | N/A | edit hp or `0` | `products.horsepower_hp int` |
| Drive System (modal) | `#prod-in-drive` | select | No | Fallback `4WD` | `4WD,2WD,Track,N/A` | edit driveType or `4WD` | `products.drive_type varchar/enum` |
| 3-Point Hitch (modal) | `#prod-in-hitch` | select | No | Fallback `Cat-2` | `Cat-2,Cat-1,Cat-3,N/A` | edit hitch or `Cat-2` | `products.hitch_category varchar/enum` |
| PTO RPM (modal) | `#prod-in-pto` | select | No | Parsed Number; fallback 0 | `540,1000,0` | edit ptoRPM or `540` in UI default selected when edit 540; else 0 | `products.pto_rpm int` |
| Working Size / Spec Summary (modal) | `#prod-in-size` | text | No | Fallback computed `${hp} HP • ${driveType}` or `Standard` | N/A | edit size or `55 HP • 4WD` | `products.size_label varchar` |
| HSN Code (modal) | `#prod-in-hsn` | text | No | Fallback `870192` | N/A | edit hsnCode or `870192` | `products.hsn_code varchar` |
| Compatible Machinery Models (Comma separated) (modal) | `#prod-in-compat` | text | No | Split by comma, trim, filter empty | N/A | edit joined list or `Vels 55HP 4WD, Vels 45HP 2WD, Captain 28HP` | `products.compatible_models_json jsonb` |
| MRP (₹) * (modal) | `#prod-in-mrp` | number | Yes (UI marked *) | `min=0 step=500`; parsed Number | N/A | edit mrp or `785000` | `products.mrp_inr numeric` |
| Selling Price (₹) * (modal) | `#prod-in-price` | number | Yes | `min=0 step=500`; fallback to mrp if falsy | N/A | edit price or `720000` | `products.selling_price_inr numeric` |
| Dealer Price (₹) (modal) | `#prod-in-wholesale` | number | No | `min=0 step=500`; fallback `round(price*0.9)` | N/A | edit wholesale or `660000` | `products.dealer_price_inr numeric` |
| GST Slab * (modal) | `#prod-in-gst` | select | Yes (UI marked *) | Parsed Number; fallback 12 | `12,18,5` | 12 for machinery default, 18 for spares default | `products.gst_pct numeric` |
| Machinery Photo / Banner presets (modal) | `.cat-img-preset-btn[data-url]` | button presets | No | Sets `#prod-in-image` | preset URLs `/brand/cat_tractor.jpg,/brand/tractor_bg.jpg,/brand/cat_harvester.jpg,/brand/cat_tiller.jpg,/brand/cat_sprayer.jpg,/brand/cat_spares.jpg` | selected by current image | N/A (UI helper) |
| Machinery Photo / Banner URL (modal) | `#prod-in-image` | text | No | Fallback `/brand/cat_tractor.jpg` | N/A | edit image/photo or `/brand/cat_tractor.jpg` | `products.image_url varchar` |
| Riverside Central DC (modal) | `#prod-in-stock-dc` | number | No | `min=0`; parsed Number | N/A | edit `stock.dc` or `12` | `inventory.stock_dc int` / inventory row |
| Salem Regional Depot (modal) | `#prod-in-stock-lab` | number | No | `min=0` | N/A | edit `stock.lab` or `6` | `inventory.stock_lab int` |
| Coimbatore Hub (modal) | `#prod-in-stock-shop` | number | No | `min=0` | N/A | edit `stock.shop` or `4` | `inventory.stock_shop int` |
| Technical Description & Engineering Notes (modal) | `#prod-in-blurb` | textarea | No | Saved as blurb string | N/A | edit blurb or empty | `products.description_blurb text` |

#### C. Tables / Lists
- **Primary view**: product cards in `.pc-grid` (grid/list toggle). Not a traditional `<table>`.
- **List header (`.pc-lhead`) columns**: Photo, Product, Stock by location, Free to sell, Cover, Count fix at the DC.
- **Card/list data shown**: image, GST badge, status flag, brand, SKU, name, category tag, size tag, HP/drive/hitch/PTO chips, compatible models, price/MRP/discount/dealer price, stock by location meters (DC/Lab/Shop with `data-m` and `data-f="loc-*"`) , available (`data-f="avail"`), reserved (`data-f="res"`), cover (`data-f="cover"` in item/detail style; catalog has cover via meter logic in code), DC adjuster (`data-f="adj-dc"`), actions.
- **Search fields**: single search input matches name, size, sku, line, brand, modelCode, category, barcode, compatibleModels.
- **Filters**: category chips (`all` + 6 agro categories), Low only toggle.
- **Sort options**: `Name, A to Z` (`name`), `Most on hand` (`stock`), `Fewest days of cover` (`cover`), `Highest price` (`price`), `Highest HP (Tractors & Implements)` (`hp`).
- **Pagination**: None observed. Footer shows "Showing X of Y products".
- **Row/card actions**: open item (click card/link `/products/item/:id`), quick DC adjust minus/plus (`data-adj="-1"/"1"`), edit product (`.btn-edit-prod`, `data-edit-id`), move stock (`data-do="move"`).
- **Bulk actions**: None observed.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Add Product (`#btn-add-agro-prod`) | Opens Add/Edit Product modal in create mode | Suggested: `POST /api/products` |
| Export CSV (`[data-do="export"]`, `.pc-export`) | Exports stock/products CSV via `exportStockCsv()` | Suggested: `GET /api/products/export?format=csv` (or client export from API data) |
| Move stock (header `[data-do="move"]`) | Opens move-stock modal | Suggested: `POST /api/stock-moves` |
| Category chips `[data-cat]` | Filters catalog by category | Suggested: `GET /api/products?category=` |
| Low only `[data-low]` | Toggles low-stock-only filter | Suggested: `GET /api/products?low_stock=true` |
| Sort button `[data-k="sort"]` | Opens sort menu, reorders list | Suggested: `GET /api/products?sort=` |
| Grid/List segmented control `.pc-view` | Toggles card/list layout with Flip animation | N/A (client UI) |
| Clear filters (`[data-do="clear"]` in empty state) | Resets category/search/low filter | N/A (client UI) |
| Product name/photo link | Navigates to product detail | Suggested: `GET /api/products/:id` |
| DC minus (`[data-adj="-1"]`) | Decrements DC stock by 1 with reason "Damaged" | Suggested: `POST /api/products/:id/stock-adjustments` |
| DC plus (`[data-adj="1"]`) | Increments DC stock by 1 with reason "Found in stock" | Suggested: `POST /api/products/:id/stock-adjustments` |
| Edit product (`.btn-edit-prod`) | Opens Add/Edit Product modal prefilled | Suggested: `PUT /api/products/:id` |
| Move stock on card (`[data-do="move"]`) | Opens new batch/move modal prefilled with product | Suggested: `POST /api/stock-moves` |
| Modal close (`.btn-close-modal`, dialog backdrop click) | Closes modal with animation | N/A |
| Save Changes / Create Product (`#btn-save-prod-modal`) | Validates name/SKU, updates store/localStorage or creates product, refreshes catalog | Suggested: `POST /api/products` or `PUT /api/products/:id` |

#### E. Navigation / Links
- **Links TO**: `/products/item/:id` from card photo/name and card click; product detail actions open drawers/modals.
- **Reached FROM**: Products module subtab navigation (catalog default); other app links to `#/products/catalog` / `/products/catalog` (⚠️ exact shell nav not fully audited).
- **Params passed**: `:id` product id on item route. Move/order modals receive `productId`.

#### F. Relations
- **Category**: `product.category` from `AGRO_CATEGORIES`.
- **Brand**: `product.brand` select fixed options.
- **Compatible models**: `product.compatibleModels[]` free-text comma list; also conceptually related to category machinery models.
- **Locations/stock**: `store.locations` (DC/Lab/Shop kinds) drives stock meters; `stock.dc/lab/shop`.
- **Batches/orders/moves/materials**: catalog stats and item detail depend on `store.batches`, `store.orders`, `store.moves`, `store.materials`.

#### G. Mock Data Found
- **File**: `src/features/products/agro-products-data.ts` (`INITIAL_AGRO_PRODUCTS`, 12 objects).
- **Sample shape**:
```json
{
  "id": "vels-trac-55",
  "sku": "VELS-TRAC-55X",
  "name": "Vels Shakti 55 HP 4WD Utility Tractor",
  "category": "Tractors",
  "subCategory": "Utility Tractors (45-60 HP)",
  "brand": "Vels Agro",
  "modelCode": "VS-554WD",
  "size": "55 HP × 4WD",
  "hp": 55,
  "hitch": "Cat-2",
  "ptoRPM": 540,
  "driveType": "4WD",
  "price": 720000,
  "mrp": 785000,
  "wholesale": 660000,
  "cost": 580000,
  "discountPct": 8.3,
  "gstPct": 12,
  "hsnCode": "870192",
  "reorderAt": 8,
  "reorderQty": 20,
  "bin": "YARD-A1",
  "shelfMonths": 48,
  "active": true,
  "availability": "in_stock",
  "barcode": "8901234550011",
  "photo": "/brand/cat_tractor.jpg",
  "image": "/brand/cat_tractor.jpg",
  "compatibleModels": ["Self / Prime Mover", "All Cat-2 Implements", "Vels 7Ft Rotavator", "3-Furrow MB Plough"],
  "specs": {
    "enginePower": "55 HP @ 2200 RPM, 4-Cylinder Turbo DI",
    "displacement": "3120 cc Water-cooled",
    "liftCapacity": "2050 kg at lower link ends with ADDC",
    "transmission": "12 Forward + 3 Reverse Synchromesh Side Shift",
    "ptoSpline": "6-Spline 540 Dual Speed PTO with Reverse Option"
  },
  "blurb": "Flagship heavy-duty 4WD prime mover...",
  "stock": { "dc": 14, "lab": 6, "shop": 4 }
}
```

#### H. Permissions / Roles visible in UI
- ⚠️ UNCLEAR: No explicit role-based UI gating observed in `products.ts`.

---

### Page: Product Item Detail
- Route: `/products/item/:id`
- File: `src/features/products/products.ts` (`Gt` render, `Xt/$t/q/Zt/Qt` lifecycle)
- Purpose: Detailed view of a single machinery/spare product: specs, pricing, stock by location, sales chart, batches, open orders, recent movements, BOM; edit/move/order/adjust actions.
- Entity / Module: `Product`, related `Batch`, `Order`, `StockMove`, `Material/BOM`
- Page type: View

#### A. Content Sections
- **Header**: back to `/products/catalog`; eyebrow `${category} • ${line} line • ${size}`; title product name; actions include prev/next browse (`.pi-nav`), Edit Product, Move stock, New order.
- **Hero/product facts card (`.pi-hero`)**: photo, status flag, tags (category, size/HP, GST slab, on sale/archived), agricultural specs card (HP, Drive Type, 3-Point Hitch, PTO Speed, HSN Code, Brand/OEM, compatible model tags), blurb, identifiers (SKU, Barcode, Bin, Shelf life, Reorder), money facts (Retail price, Wholesale, Unit cost, Retail margin).
- **Stock section (`.pi-stock`)**: figures On hand/Reserved/Available/Cover; per-location rows with location tag, name, bin/reserved note, meter, qty, Adjust button.
- **Units sold chart (`.pi-sales`)**: range segmented control 30/90 days, line chart, legend (Units sold a day, 7-day average), sales subtitle.
- **Batches card**: recent/related batches, link to All lots `/products/batches`.
- **Open orders card**: active orders containing product; New order button.
- **Recent movements card**: latest 7 moves for item.
- **Bill of materials card**: per-unit BOM lines with material link `/purchasing/materials/:id`, on-hand, limiting material.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Range (sales chart) | `.pi-range` segmented control / state `K` | segmented control | No | `30` or `90` | fixed `[30 days, 90 days]` | `30` | N/A (client filter) |
| Adjust stock modal trigger inputs | `#modal select[name="loc"]` prefilled by adjust button | select in external modal | ⚠️ UNCLEAR: not specified in source | modal opened by `openStockAdjustModal(G, r)` and sets location | `store.locations` via shared modal | selected location id | `stock_adjustments.location_id varchar` |
| Edit Product modal fields | same as Catalog Add/Edit modal | modal form | same | same validation | same | prefilled product | same as Product entity |

#### C. Tables / Lists
- **Stock by location list**: rows per `store.locations`; columns/fields shown: location icon/name, descriptive note (`Bt()`), meter, on-hand qty, Adjust action.
- **Batches list (`[data-i="batches"]`)**: lot link `/products/batches/:id`, made/expiry/left/status, hold/release action for eligible lots. No table header; row list.
- **Open orders list (`[data-i="orders"]`)**: customer avatar/name, order number, qty, ship-by relative day, order status badge; link `/orders/all/:id`.
- **Recent movements list (`[data-i="moves"]`)**: movement kind, reason/ref/location/relative time, signed qty.
- **BOM list (`[data-i="bom"]`)**: material icon/name/code/per-unit, on-hand, enough-for/limits-at units; link to material.
- **Search/filters/sort/pagination/bulk**: none observed on item detail lists; batches limited by `Ht()` sort and display logic; movements sliced to 7.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Back (`/products/catalog`) | Returns to catalog | N/A |
| Prev/Next (`.pi-nav a[data-dir]`) | Navigates to previous/next product in store order | Suggested: `GET /api/products/:id` |
| Edit Product (`[data-do="edit-prod"]`) | Opens Add/Edit Product modal | Suggested: `PUT /api/products/:id` |
| Move stock (header/stock section `[data-do="move"]`) | Opens move/new batch modal with product prefill | Suggested: `POST /api/stock-moves` |
| New order (`[data-do="order"]`) | Opens new order modal with `productId` | Suggested: `POST /api/orders` |
| Range 30/90 days (`.pi-range`) | Updates sales chart dataset | Suggested: `GET /api/products/:id/sales?days=30|90` |
| Adjust location (`[data-adjust]`) | Opens stock adjust modal for location | Suggested: `POST /api/products/:id/stock-adjustments` |
| Batch lot link | Opens batch detail drawer/route | Suggested: `GET /api/batches/:id` |
| Batch Release (`[data-rel]`) | Releases batch | Suggested: `POST /api/batches/:id/release` |
| Batch Hold (`[data-hold]`) | Opens hold reason modal and updates batch status | Suggested: `POST /api/batches/:id/hold` |
| All lots link | Navigates to `/products/batches` | Suggested: `GET /api/batches?product_id=` |
| Open order row | Navigates to `/orders/all/:id` | Suggested: `GET /api/orders/:id` |
| Material row | Navigates to `/purchasing/materials/:id` | Suggested: `GET /api/materials/:id` |

#### E. Navigation / Links
- **Links TO**: `/products/catalog`, `/products/item/:prev|next`, `/products/batches`, `/products/batches/:id`, `/orders/all/:id`, `/purchasing/materials/:id`.
- **Reached FROM**: catalog card/photo/name, direct route.
- **Params passed**: `:id` product id; adjust passes location id; move/order modals receive productId.

#### F. Relations
- `product.compatibleModels[]` displayed as tags.
- `store.locations` for stock by location.
- `store.batches` filtered by `productId`.
- `store.orders` filtered by line `productId`.
- `store.moves` filtered by `itemId`.
- `product.bom[].materialId` -> `materials`.

#### G. Mock Data Found
- Uses `store.products` seeded from `INITIAL_AGRO_PRODUCTS` in `main.ts`.
- BOM/materials/moves/orders/batches come from shared store seed data; ⚠️ exact agro BOM seed not in audited files.

#### H. Permissions / Roles visible in UI
- ⚠️ UNCLEAR: No explicit role-based UI gating observed.

---

### Page: Products Batches
- Route: `/products/batches` (list) and `/products/batches/:id` (drawer/detail route behavior)
- File: `src/features/products/products.ts`
- Purpose: Monitor production lots, QA release, hold, expiry, and lot details.
- Entity / Module: `Batch`, related `Product`, `Member/Chemist`, `Location`, `StockMove`
- Page type: List (+ detail drawer on batch id route)

#### A. Content Sections
- **Header**: eyebrow "Production lots • QA release and expiry"; title "Batches"; action "Make a batch".
- **Stats**: Waiting on QA (`qa`), Units in released lots (`rel`), Expiring in N days (`exp`), On hold (`hold`).
- **Batches card (`.pb-card`)**: status segmented control (`All`, `In QA`, `Released`, `On hold`, `Expired`) with counts; search input; table; show more; empty state.
- **Batch detail drawer** (`openDrawer`/`bn`): lot header, product thumb, stamp/status, pills (status, made by chemist, location), facts (Made on, Expires, Run size, Left), QA checklist/notes section, "Where its units went" movements, actions (Release lot / Put on hold / Open product).

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Status segment | `.pb-seg` / state `J` | segmented control | No | Values `all, quarantine, released, hold, expired` | `en` fixed | `all` | N/A |
| Lot or product search | `data-k="bq"` / state `Y` | search input | No | Lowercase match against lot and product name/SKU | N/A | empty | N/A |
| QA checklist checkbox (drawer, quarantine only) | `data-qa` | checkbox (`.check`) | No (gates release button) | Release enabled only when all checklist items checked | `fn(product)` generated checks | unchecked/set in memory `un` map | `batch_qa_checks` table/json |
| Hold reason (modal from `gt/openQuickCreateModal`) | `note` | text/field in quick-create modal | Yes | `required: true` | N/A | `Customer complaint — checking the retained sample` | `batches.hold_reason text` |
| Make a batch modal fields | `openMakeBatchModal` | external modal | ⚠️ UNCLEAR: not specified in source | Not defined in this file | shared modal | ⚠️ UNCLEAR: not specified in source | `batches.*` |

#### C. Tables / Lists
- **Table (`.pb-table`) columns**: Product, Lot, Made, Expires, Left, Chemist, Status, Action (screen-reader "Action").
- **Row data**: product thumb/name/size, lot link, made date, expiry date + days-left meter, left/qty meter, chemist avatar/name, status pill, row action (Release/Hold/QA & release).
- **Search**: lot or product name/SKU.
- **Filters**: status segmented control.
- **Sort**: fixed by `madeAt` desc in `rn()`.
- **Pagination**: "Show more" button; initial `Z=12`, increments by 12.
- **Row actions**: open batch drawer on row click (`data-open`), Release (`data-rel`), Hold (`data-hold`), QA & release link to `/products/batches/:id`.
- **Bulk actions**: None observed.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Make a batch (`[data-do="make"]`) | Opens make-batch modal | Suggested: `POST /api/batches` |
| Status segment buttons | Filters batches by status | Suggested: `GET /api/batches?status=` |
| Show more (`[data-do="bmore"]`) | Loads 12 more rows client-side | Suggested: `GET /api/batches?limit=&offset=` |
| Show every lot / clear (`[data-do="bclear"]`) | Resets status/search | N/A |
| Row click / lot link | Opens batch detail drawer/route | Suggested: `GET /api/batches/:id` |
| QA & release link | Navigates to batch detail | Suggested: `GET /api/batches/:id` |
| Release (`[data-rel]`, drawer `[data-drel]`) | Releases batch; drawer requires QA checklist complete when quarantine | Suggested: `POST /api/batches/:id/release` |
| Hold (`[data-hold]`, drawer `[data-dhold]`) | Opens hold modal requiring reason | Suggested: `POST /api/batches/:id/hold` |
| Open product (drawer) | Navigates to `/products/item/:id` | Suggested: `GET /api/products/:id` |

#### E. Navigation / Links
- **Links TO**: `/products/batches/:id`, `/products/item/:id`.
- **Reached FROM**: product item batches card "All lots", batch QA links, app nav.
- **Params passed**: batch `:id`.

#### F. Relations
- `batch.productId` -> product.
- `batch.chemistId` -> member/chemist.
- `batch.locId` -> location.
- Batch movements by `move.ref === batch.lot`.

#### G. Mock Data Found
- **File**: `src/features/products/agro-batches-data.ts` (`INITIAL_AGRO_BATCHES`, 16 objects).
- **Sample shape**:
```json
{
  "id": "b-vels-trac-55-1",
  "lot": "L2609-140",
  "productId": "vels-trac-55",
  "status": "released",
  "initialQty": 30,
  "qty": 30,
  "left": 24,
  "madeAt": 1710000000000,
  "mfgAt": 1710000000000,
  "expiresAt": 1834000000000,
  "chemistId": "m-zhao",
  "locId": "dc",
  "notes": "Batch passed 50-hour dynamometer load test and chassis torque inspection."
}
```

#### H. Permissions / Roles visible in UI
- ⚠️ UNCLEAR: in UI. `main.ts` seed settings include permission key `batch` "Release batches from QA" roles `owner,admin,manager`, but `products.ts` does not visibly enforce it.

---

### Page: Categories Main Categories
- Route: `/categories/list` (default categories subtab)
- File: `src/features/categories/categories.ts`
- Purpose: Manage main machinery category taxonomy: view, filter, search, sort, reorder priority, add/edit/delete, export.
- Entity / Module: `MainCategory`
- Page type: List

#### A. Content Sections
- **Header**: eyebrow "Catalog taxonomy across prime movers, harvesters, tillers, sprayers & spares"; title "Machinery Categories"; actions Export CSV, Add Category.
- **Stats**: Main categories, Active sub-categories, Machinery & spares mapped SKUs, Storefront sync.
- **Toolbar (`.pc-bar`)**: category filter chips (All + category chips), Featured only toggle, search input, sort menu, Grid/List segmented control.
- **Category cards/list (`.pcard`)**: banner image, code spill, name/code/slug, storefront rank tag, composition meters (Types, SKUs, Sync), availability (sub-categories, SKUs), priority cover bar, actions (reorder up/down, view subs, edit, delete).
- **Empty state**: "No categories match" with Clear filters.
- **Footer**: showing count and SKUs mapped.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Category filter chips | `#cat-chips [data-cat]` / `catFilter` | chip group | No | exact id/all | categories + all | `all` | N/A |
| Featured only | `#cat-btn-featured` / `catFeaturedOnly` | toggle chip | No | boolean | N/A | `false` | N/A |
| Search categories | `#cat-search-input` / `searchCategoryQuery` | search | No | matches name/code/slug lowercase | N/A | empty | N/A |
| Sort | `#btn-cat-sort` / `catSort` | menu | No | `order,name,skus,subs` | fixed | `order` | N/A |
| View | `.cat-view-seg` / `catViewMode` | segmented control | No | `grid/list` | fixed | `grid` | N/A |
| Category Name * (Add/Edit modal) | `#cat-in-name` | text | Yes | required toast if empty | N/A | edit or empty | `categories.name varchar` |
| Category Code (modal) | `#cat-in-code` | text | No | fallback to existing/generated `CAT-XXXX` | N/A | edit or empty | `categories.code varchar` |
| URL Slug (modal) | `#cat-in-slug` | text | No | fallback existing/generated slug | N/A | edit or empty | `categories.slug varchar` |
| Machinery Banner Image presets | `#cat-img-presets .cat-img-preset-btn[data-url]` | button presets | No | sets banner input | 5 preset image URLs | selected/current | N/A |
| Machinery Banner Image URL (modal) | `#cat-in-banner` | text | No | fallback `/brand/cat_tractor.jpg` | N/A | edit or preset | `categories.banner_url varchar` |
| Description & Specification Summary (modal) | `#cat-in-desc` | textarea | No | saved string | N/A | edit or empty | `categories.description text` |
| Icon Identifier (modal) | `#cat-in-icon` | select | No | default `grid` for new | `truck,box,layers,drop,gear,grid` | edit or `truck` selected by UI | `categories.icon_key varchar` |
| Storefront Theme Accent chips | `.cat-color-chip[data-color]` | button chips | No | sets active color | `#009140,#0284c7,#d97706,#dc2626,#475569` + custom | edit or `#009140` | `categories.accent_color_hex varchar` |
| Custom color (modal) | `#cat-in-color` | color input | No | syncs preview/chips | N/A | `activeColor` | `categories.accent_color_hex varchar` |

#### C. Tables / Lists
- **List header**: Photo, Category, Catalog Composition, Availability, Storefront Priority, Actions.
- **Search fields**: name/code/slug.
- **Filters**: category chip (single selected id/all), featured only.
- **Sort**: Storefront Priority, Name A-Z, Most SKUs, Sub-categories.
- **Pagination**: None observed.
- **Row/card actions**: reorder up/down, View sub-categories, Edit, Delete.
- **Bulk actions**: None observed.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Export CSV (`#btn-export-cats`) | Exports categories CSV | Suggested: `GET /api/categories/export?format=csv` |
| Add Category (`#btn-add-main-cat`) | Opens add/edit category dialog | Suggested: `POST /api/categories` |
| Featured only (`#cat-btn-featured`) | Filters featured categories | Suggested: `GET /api/categories?featured=true` |
| Sort (`#btn-cat-sort`) | Sorts categories | Suggested: `GET /api/categories?sort=` |
| Grid/List (`.cat-view-seg`) | Toggles view | N/A |
| Reorder up/down (`.btn-reorder-up/.btn-reorder-down`) | Swaps display order and saves | Suggested: `PATCH /api/categories/reorder` or `PUT /api/categories/:id` |
| View sub-categories (`[data-act="view-subs"]`) | Sets subParentFilter and navigates to `#/categories/sub?parent=:id` | Suggested: `GET /api/categories/:id/subcategories` |
| Edit (`[data-act="edit"]`) | Opens edit category dialog | Suggested: `PUT /api/categories/:id` |
| Delete (`[data-act="delete"]`) | Confirms and deletes category | Suggested: `DELETE /api/categories/:id` |
| Save/Create Category (`.btn-save-cat`) | Validates name, saves localStorage, refreshes grid | Suggested: `POST/PUT /api/categories` |

#### E. Navigation / Links
- **Links TO**: `#/categories/sub?parent=:id` (card name link also points to `#/categories/sub?parent=...`).
- **Reached FROM**: categories module nav/subtabs.
- **Params passed**: `parent` query param.

#### F. Relations
- MainCategory has `subCategoryCount`, `productCount` denormalized; view-subs filters by `parentId`.

#### G. Mock Data Found
- **File**: `src/features/categories/category-data.ts`, `INITIAL_CATEGORIES` (5 items).
- **Sample shape**:
```json
{
  "id": "cat-tractors",
  "name": "Agro Tractors & Prime Movers",
  "slug": "agro-tractors",
  "code": "CAT-TRAC",
  "description": "Heavy duty, compact utility, and 4WD field tractors from 25HP to 90HP for multi-crop farming.",
  "icon": "truck",
  "accentColor": "#009140",
  "order": 1,
  "subCategoryCount": 4,
  "productCount": 38,
  "featured": true,
  "active": true,
  "bannerUrl": "/brand/cat_tractor.jpg"
}
```

#### H. Permissions / Roles visible in UI
- ⚠️ UNCLEAR: No explicit role-based UI gating observed.

---

### Page: Categories Sub-categories
- Route: `/categories/sub` (supports `?parent=<categoryId>`)
- File: `src/features/categories/categories.ts`
- Purpose: Manage sub-categories/implement types under main categories; inspect mapped SKUs in drawer.
- Entity / Module: `SubCategory`, related `MainCategory`, `Product` (drawer preview)
- Page type: List

#### A. Content Sections
- **Header**: "Sub-Categories & Implements"; actions Export CSV, Add Sub-Category.
- **Stats**: Total Sub-categories, Storefront Active, Machinery SKUs, Max Power Rating.
- **Toolbar**: parent category chips, Active only toggle, search, sort menu, Grid/List segmented control.
- **Cards/list**: banner by parent, code spill, name/parent/code, HP range tag, equipment specs (Hitch, Power, Active), availability (SKUs, live/inactive), specs cover bar, actions View Products drawer, Edit, Delete.
- **Drawer**: "Mapped Storefront SKUs" for selected sub-category, spec card, description, sample product rows, "Assign More Machinery SKUs" button.
- **Empty state** and footer.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Parent category filter | `#sub-parent-chips [data-parent]` / `subParentFilter` | chip group | No | all or parentId | all + main categories | `all` or query param `parent` | N/A |
| Active only | `#sub-btn-active` / `subActiveOnly` | toggle chip | No | boolean | N/A | `false` | N/A |
| Search sub-categories | `#sub-search-input` / `searchSubQuery` | search | No | matches name/code/implementType/parentName | N/A | empty | N/A |
| Sort | `#btn-sub-sort` / `subSort` | menu | No | `parent,name,products` | fixed | `parent` | N/A |
| View | `.sub-view-seg` / `subViewMode` | segmented control | No | grid/list | fixed | `grid` | N/A |
| Parent Category * (modal) | `#sub-in-parent` | select | Yes | selected id; parent name resolved | `getStoredCategories()` | edit parent or first option | `sub_categories.parent_category_id varchar` |
| Sub-Category Name * (modal) | `#sub-in-name` | text | Yes | required toast | N/A | edit or empty | `sub_categories.name varchar` |
| Sub Code (modal) | `#sub-in-code` | text | No | fallback existing/generated `SUB-XXXX` | N/A | edit or empty | `sub_categories.code varchar` |
| Recommended HP Range (modal) | `#sub-in-hp` | text | No | saved as string | N/A | edit or empty | `sub_categories.min_hp_range varchar` |
| Implement / Attachment Hitch Type (modal) | `#sub-in-imp` | text | No | fallback `Cat-1 Standard` on create | N/A | edit or empty | `sub_categories.implement_type varchar` |
| Description (modal) | `#sub-in-desc` | textarea | No | saved string | N/A | edit or empty | `sub_categories.description text` |
| Storefront Status (modal) | `#sub-in-status` | select | No | `'true'/'false'` to boolean | `true` Live, `false` Draft/Hidden | edit active or true | `sub_categories.is_active boolean` |
| Display Order (modal) | `#sub-in-order` | number | No | `min=1 max=99`, fallback 1 | N/A | edit order or 1 | `sub_categories.display_order int` |

#### C. Tables / Lists
- **List header**: Photo, Sub-Category & Implement, Equipment Specs, Products Mapped, Power Rating, Actions.
- **Search**: name, code, implementType, parentName.
- **Filters**: parent chip, active only.
- **Sort**: Parent Line, Sub-Category Name, Most Products.
- **Pagination**: None observed.
- **Row/card actions**: View Products drawer, Edit, Delete.
- **Bulk actions**: None observed.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Export CSV (`#btn-export-subs`) | Exports sub-categories CSV | Suggested: `GET /api/subcategories/export?format=csv` |
| Add Sub-Category (`#btn-add-sub-cat`) | Opens add/edit sub-category dialog | Suggested: `POST /api/subcategories` |
| Parent chips | Filters by parent | Suggested: `GET /api/subcategories?parent_id=` |
| Active only | Filters active sub-categories | Suggested: `GET /api/subcategories?active=true` |
| View Products (`.btn-view-drawer`, `.btn-inspect-sub`) | Opens drawer with mapped SKUs/specs | Suggested: `GET /api/subcategories/:id/products` |
| Edit (`[data-act="edit-sub"]`) | Opens edit dialog | Suggested: `PUT /api/subcategories/:id` |
| Delete (`[data-act="del-sub"]`) | Confirms and deletes | Suggested: `DELETE /api/subcategories/:id` |
| Assign More Machinery SKUs (`#btn-assign-prods` in drawer) | Toast and navigates to `#/products/catalog` | Suggested: `GET /api/products?sub_category_id=` (assignment UI ⚠️ UNCLEAR: not specified in source) |
| Save/Create (`.btn-save-sub`) | Validates name, saves | Suggested: `POST/PUT /api/subcategories` |

#### E. Navigation / Links
- **Links TO**: drawer product links `#/products/item/:id`; drawer button to `#/products/catalog`.
- **Reached FROM**: main categories "View sub-categories" action with `?parent=`.
- **Params passed**: `parent` query param.

#### F. Relations
- `SubCategory.parentId/parentName` -> `MainCategory`.
- Drawer previews `store.products` (current implementation slices first 8 products; not strictly filtered by subcategory in code) ⚠️ UNCLEAR: mapping.

#### G. Mock Data Found
- **File**: `src/features/categories/category-data.ts`, `INITIAL_SUBCATEGORIES` (12 items).
- **Sample shape**:
```json
{
  "id": "sub-trac-4wd",
  "parentId": "cat-tractors",
  "parentName": "Agro Tractors & Prime Movers",
  "name": "Heavy 4WD Field Tractors (55HP—90HP)",
  "slug": "heavy-4wd-tractors",
  "code": "SUB-TRAC-01",
  "description": "Dual clutch, planetary drive 4x4 tractors engineered for wet paddy puddling and deep plowing.",
  "implementType": "Cat-2 Three Point Hitch",
  "productCount": 16,
  "order": 1,
  "active": true,
  "minHPRange": "55-90 HP"
}
```

#### H. Permissions / Roles visible in UI
- ⚠️ UNCLEAR: No explicit role-based UI gating observed.

---

### Page: Categories Brand Compatibility
- Route: `/categories/brands`
- File: `src/features/categories/categories.ts`
- Purpose: Manage machinery model compatibility matrix against implements; add/edit/delete models; toggle compatibility rules; export matrix.
- Entity / Module: `MachineryModel`, `MachineryBrand`, `ImplementAttachment`, `CompatibilityRule`
- Page type: List/Dashboard (grid/list/matrix views)

#### A. Content Sections
- **Header**: "Brand & Model Compatibility"; actions Export Matrix, Reset Defaults, Add Model.
- **Stats**: Machinery Models, Implements Mapped, Compatibility Pairs, Ballast Required.
- **Toolbar**: brand filter chips, Needs Ballast toggle, search, sort menu, Grid/List/Matrix segmented control.
- **Grid/List cards**: model photo, HP/drive spill, name/brand/model code, drive/hitch tag, specs meters (Power, PTO, Price), attachments fit count/ballast warning, linkage bar, actions Matrix inspect, Edit, Delete.
- **Matrix view table**: rows per model, columns per implement (`INITIAL_IMPLEMENTS`), clickable status pill cycles compatible/not_recommended/incompatible.
- **Empty state** and footer.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Brand filter | `#brand-chips [data-brand]` / `brandFilter` | chip group | No | all or brandId | all + `INITIAL_BRANDS` | `all` | N/A |
| Needs Ballast | `#brand-btn-flagged` / `brandFlaggedOnly` | toggle chip | No | boolean | N/A | `false` | N/A |
| Search model, HP, PTO | `#brand-search-input` / `searchBrandQuery` | search | No | matches name/modelCode/brandName/horsePower/driveType | N/A | empty | N/A |
| Sort | `#btn-brand-sort` / `brandSort` | menu | No | `hp,name,brand,price` | fixed | `hp` | N/A |
| View | `.brand-view-seg` / `brandViewMode` | segmented control | No | `grid,list,matrix` | fixed | `grid` | N/A |
| Matrix rule toggle | `.btn-toggle-rule[data-model][data-imp]` | button cell | No | cycles status | existing rule/default | computed | `compatibility_rules.status enum` |
| Model Name * (modal) | `#mod-in-name` | text | Yes | required toast | N/A | edit or empty | `machinery_models.name varchar` |
| Brand Line * (modal) | `#mod-in-brand` | select | Yes | from `INITIAL_BRANDS` | `INITIAL_BRANDS` | edit brandId or first | `machinery_models.brand_id varchar` |
| Model Code * (modal) | `#mod-in-code` | text | UI marked * | fallback generated `VELS-HP-DRIVE` on create; ⚠️ explicit required validation not shown | N/A | edit or empty | `machinery_models.model_code varchar` |
| Power Rating (HP) (modal) | `#mod-in-hp` | number | No | `min=10 max=250`, fallback 45 | N/A | edit or 50 | `machinery_models.horsepower_hp int` |
| Chassis Drive Type (modal) | `#mod-in-drive` | select | No | `2WD/4WD` | fixed | edit or `4WD` | `machinery_models.drive_type enum` |
| PTO Output Speed (modal) | `#mod-in-pto` | select | No | 540/1000 | fixed | edit or 540 | `machinery_models.pto_rpm int` |
| Three-Point Hitch Category (modal) | `#mod-in-hitch` | select | No | Cat-1/2/3 | fixed | edit or Cat-2 | `machinery_models.hitch_category enum` |
| Ex-Showroom Price (INR ₹) (modal) | `#mod-in-price` | number | No | `step=10000`, fallback 600000 | N/A | edit or 650000 | `machinery_models.ex_showroom_price_inr numeric` |
| Machinery Photo Preset (modal) | `#mod-img-presets .cat-img-preset-btn[data-url]` | button presets | No | sets image URL | 4 preset URLs | edit/current or tractor | N/A |
| Machinery Photo URL (modal) | `#mod-in-image` | text | No | fallback `/brand/cat_tractor.jpg` | N/A | edit or preset | `machinery_models.image_url varchar` |

#### C. Tables / Lists
- **Matrix table columns**: `Machinery Model / Specs` + one column per implement from `INITIAL_IMPLEMENTS` (name, min HP, hitch type).
- **Matrix rows**: model thumb/name/specs; each implement cell has toggleable status pill.
- **Grid/list header**: Photo, Brand & Model, Equipment Specs, Attachments & Fit, Power & Hitch, Actions.
- **Search**: model name/code/brand/HP/driveType.
- **Filters**: brand, Needs Ballast.
- **Sort**: HP high-low, name A-Z, brand, price high-low.
- **Pagination**: None observed.
- **Row/card actions**: inspect matrix, edit, delete, toggle rule.
- **Bulk actions**: None observed.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Export Matrix (`#btn-export-matrix`) | Exports compatibility CSV | Suggested: `GET /api/compatibility-matrix/export?format=csv` |
| Reset Defaults (`#btn-reset-rules`) | Confirms and restores `INITIAL_COMPATIBILITY_RULES` | Suggested: `POST /api/compatibility-rules/reset` |
| Add Model (`#btn-add-model`) | Opens add/edit model modal | Suggested: `POST /api/machinery-models` |
| Brand chips / Needs Ballast / Sort / View | Client filter/sort/view | Suggested: `GET /api/machinery-models` with query params |
| Matrix button on card (`.btn-open-matrix`) | Switches to matrix view and scrolls to model row | N/A/client |
| Edit model (`[data-act="edit-model"]`) | Opens model modal prefilled | Suggested: `PUT /api/machinery-models/:id` |
| Delete model (`[data-act="del-model"]`) | Confirms delete, saves | Suggested: `DELETE /api/machinery-models/:id` |
| Toggle rule (`.btn-toggle-rule`) | Cycles compatibility status and saves localStorage | Suggested: `PUT /api/compatibility-rules` (composite key modelId+implementId) |
| Save/Register Model (`.btn-save-mod`) | Validates name, saves model | Suggested: `POST/PUT /api/machinery-models` |

#### E. Navigation / Links
- **Links TO**: none external; internal view switch to matrix.
- **Reached FROM**: categories subtabs.
- **Params passed**: none observed.

#### F. Relations
- `MachineryModel.brandId` -> `MachineryBrand`.
- `CompatibilityRule.modelId` -> `MachineryModel`.
- `CompatibilityRule.implementId` -> `ImplementAttachment`.

#### G. Mock Data Found
- **File**: `src/features/categories/category-data.ts`.
- **Brands sample**: `{"id":"br-vels","name":"Vels Agro Machinery","origin":"Coimbatore, India","modelsCount":8,"tier":"oem"}`
- **Model sample**: `{"id":"mod-v45","brandId":"br-vels","brandName":"Vels Agro","name":"Vels 45HP Compact Utility","modelCode":"VELS-45-DI","horsePower":45,"driveType":"2WD","ptoRPM":540,"hitchCategory":"Cat-1","price":640000,"imageUrl":"/brand/cat_tractor.jpg"}`
- **Implement sample**: `{"id":"imp-rot7","name":"Rotavator 7ft (Multi-Speed)","category":"Soil Prep","minHP":45,"requiredPTO":540,"hitchType":"Cat-2"}`
- **Rule sample**: `{"modelId":"mod-v45","implementId":"imp-rot7","status":"compatible","notes":"Optimal fuel efficiency in light soil"}`

#### H. Permissions / Roles visible in UI
- ⚠️ UNCLEAR: No explicit role-based UI gating observed.

---

### Page: Dealers Dealer Locations
- Route: `/dealers/locations` (default dealers subtab)
- File: `src/features/dealers/dealers.ts`
- Purpose: View dealer network locations, approval status, yard/bay map, dealer stock/movements, and admin actions (register, approve/reject, pricing, profile, export).
- Entity / Module: `Dealer`, related `Product`, `DealerTransfer`/movement mock, inventory by dealer
- Page type: Dashboard/List hybrid

#### A. Content Sections
- **Header**: "Dealer Locations"; actions Export report, Register dealer.
- **Stats**: Units at dealerships, Network capacity used, Showroom bays active, Promised to farmers.
- **Status filter chips**: All, Active, Pending Approval, Rejected.
- **Dealer location cards (`.wh-locs`)**: dealer name/code/city/state, contact, avatar/contact person, units/capacity meter, tier/discount pill, inline actions Approve/Reject for pending or Pricing/Profile for others.
- **Yard & Showroom Map card (`.wh-map`)**: map title/subtitle, legend, zone sections with bins, hover tooltip.
- **Recent movements card (`.wh-moves`)**: mock recent in/out rows.
- **Stock here card (`.wh-stock`)**: table of machinery/equipment at selected dealer.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Status filter chips | `[data-filter-status]` / `currentStatusFilter` | chip group | No | `all,active,pending,rejected` | fixed | `all` | N/A |
| Dealer selection | `.wh-loc[data-loc]` | clickable card/button | No | selects dealer by id | stored dealers | `dlr-01` initial | N/A |
| Register Dealer - Dealership Legal Name | `#reg-name` | text | Yes (UI required) | name/city required by toast check | N/A | empty | `dealers.name varchar` |
| Register Dealer - City | `#reg-city` | text | Yes | required in validation | N/A | empty | `dealers.city varchar` |
| Register Dealer - State | `#reg-state` | text | Yes (UI required attr) | fallback `Tamil Nadu` on save | N/A | empty | `dealers.state varchar` |
| Register Dealer - Contact Person | `#reg-contact` | text | Yes (UI required) | fallback `Manager` | N/A | empty | `dealers.contact_person varchar` |
| Register Dealer - Phone | `#reg-phone` | text | Yes (UI required) | fallback `+91 98000 00000` | N/A | empty | `dealers.phone varchar` |
| Register Dealer - GSTIN | `#reg-gstin` | text | Yes (UI required) | fallback default GSTIN | N/A | empty | `dealers.gstin varchar` |
| Register Dealer - Pricing Tier | `#reg-tier` | select | No | sets tier/discount | `silver,gold,platinum,standard` | `silver` | `dealers.pricing_tier enum` |
| Pricing modal - Pricing Tier | `#modal-tier-select` | select | No | saved on submit | standard/silver/gold/platinum | dealer tier | `dealers.pricing_tier enum` |
| Pricing modal - Dealer Discount Margin (%) | `#modal-discount-range` | range | No | `min=0 max=30 step=1` | N/A | dealer.discountPct | `dealers.discount_pct numeric` |
| Pricing modal - Credit Limit (₹) | `#modal-credit-limit` | number | No | `step=100000` | N/A | dealer.creditLimit or 5000000 | `dealers.credit_limit_inr numeric` |
| Profile modal - Dealership Name | `#prof-name` | text | No explicit required shown | saved as-is | N/A | dealer.name | `dealers.name varchar` |
| Profile modal - Dealer Code | `#prof-code` | text | No | saved | N/A | dealer.code | `dealers.dealer_code varchar` |
| Profile modal - City | `#prof-city` | text | No | saved | N/A | dealer.city | `dealers.city varchar` |
| Profile modal - State | `#prof-state` | text | No | saved | N/A | dealer.state | `dealers.state varchar` |
| Profile modal - Full Yard Address | `#prof-address` | text | No | saved | N/A | dealer.address | `dealers.address text` |
| Profile modal - Contact Person | `#prof-contact` | text | No | saved | N/A | dealer.contactPerson | `dealers.contact_person varchar` |
| Profile modal - Phone | `#prof-phone` | text | No | saved | N/A | dealer.phone | `dealers.phone varchar` |
| Profile modal - GSTIN | `#prof-gstin` | text | No | saved | N/A | dealer.gstin | `dealers.gstin varchar` |
| Profile modal - Account Status | `#prof-status` | select | No | saved | `active,pending,rejected,inactive` | dealer.status | `dealers.status enum` |

#### C. Tables / Lists
- **Stock here table (`.wh-stable`) columns**: Machinery / Equipment, On hand, Reserved, Free.
- **Search**: none observed.
- **Filters**: dealer status chips; dealer selection card.
- **Sort**: none observed.
- **Pagination**: none observed.
- **Row actions**: product name links to `#/products/item/:id`.
- **Bulk actions**: none observed.
- **Map bins**: interactive visual list by zones; tooltip on hover.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Export report (`#btn-export-dealer-csv`) | Exports dealer report CSV | Suggested: `GET /api/dealers/export?format=csv` |
| Register dealer (`#btn-add-dealer`) | Opens register dealer modal | Suggested: `POST /api/dealers/registrations` |
| Status chips (`[data-filter-status]`) | Filters dealer cards | Suggested: `GET /api/dealers?status=` |
| Select dealer card (`.wh-loc`) | Loads selected dealer map/stock/movements/stats | Suggested: `GET /api/dealers/:id/dashboard` |
| Approve (`.btn-approve-dlr`) | Sets status active, approvedAt now | Suggested: `POST /api/dealers/:id/approve` |
| Reject (`.btn-reject-dlr`) | Sets status rejected | Suggested: `POST /api/dealers/:id/reject` |
| Pricing (`.btn-pricing-dlr`) | Opens pricing dialog | Suggested: `PUT /api/dealers/:id/pricing` |
| Profile (`.btn-profile-dlr`) | Opens profile dialog | Suggested: `PUT /api/dealers/:id` |
| Save Pricing Policy (`.btn-save-pricing`) | Saves tier/discount/credit limit | Suggested: `PUT /api/dealers/:id/pricing` |
| Save Changes profile (`.btn-save-profile`) | Saves profile fields and status | Suggested: `PUT /api/dealers/:id` |
| Submit Registration (`.btn-submit-reg`) | Validates name/city, creates pending dealer | Suggested: `POST /api/dealers/registrations` |

#### E. Navigation / Links
- **Links TO**: `#/products/item/:id` from stock table rows.
- **Reached FROM**: dealers module default subtab.
- **Params passed**: dealer selection in local state `currentDealerId`.

#### F. Relations
- Dealer stock keyed by `productId` (`dealer.stock`).
- Dealer `hubId` references DC/hub (`dc`).
- Map/movements are built from dealer + `store.products`; transfers/moves are mock/derived in UI.

#### G. Mock Data Found
- **File**: `src/features/dealers/dealer-data.ts`, `INITIAL_DEALERS` (12 items).
- **Sample shape**:
```json
{
  "id": "dlr-01",
  "code": "VELS-DLR-TN01",
  "name": "Kovai Agro Machineries & Implements",
  "contactPerson": "R. Sundaram",
  "phone": "+91 98421 77210",
  "email": "sundaram@kovaiagro.in",
  "city": "Coimbatore",
  "state": "Tamil Nadu",
  "address": "42, Pollachi Main Road, Eachanari, Coimbatore - 641021",
  "gstin": "33AABCV1234F1Z8",
  "hubId": "dc",
  "status": "active",
  "registrationDate": "2025-04-12",
  "approvedAt": "2025-04-15",
  "pricingTier": "platinum",
  "discountPct": 25,
  "creditLimit": 7500000,
  "creditUsed": 2240000,
  "annualSalesTarget": 18000000,
  "salesYTD": 14850000,
  "stock": { "p-01": 14, "p-02": 18, "p-03": 8, "p-04": 22 },
  "ordersCount": 38
}
```

#### H. Permissions / Roles visible in UI
- ⚠️ UNCLEAR: No explicit role-based UI gating observed; approval/pricing/profile actions are visible in admin-style UI.

---

### Page: Dealers Dealer Transfers
- Route: `/dealers/transfers`
- File: `src/features/dealers/dealers.ts`
- Purpose: Track and progress machinery/spare dispatches to dealers; view on-road/planned/received transfers.
- Entity / Module: `DealerTransfer`, `Dealer`, `Product`
- Page type: List/Dashboard

#### A. Content Sections
- **Header**: "Dealer Transfers"; action "Dispatch to dealer".
- **Stats**: On the road units, Planned dispatches, Delivered 30 days, Average transit time.
- **Status chips**: All, On the road, Planned, Received.
- **Transfer cards (`.wh-trs`)**: transfer number, planner/carrier, status pill, route visual DC->dealer, item lines with thumb/name/unit price/qty, ETA/dispatch footer, action button Receive Shipment / Dispatch Now.
- **Completed deliveries section**: received transfer history rows.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Transfer status filter | `[data-trf]` / `currentTransferFilter` | chip group | No | `all,dispatched,draft,received` | fixed | `all` | N/A |
| Dispatch to dealer/create transfer form fields | `#btn-new-dealer-transfer` | button (opens toast only) | ⚠️ UNCLEAR: not specified in source | no form observed; toast "Dispatch scheduler ready — select stock to move." | ⚠️ UNCLEAR: not specified in source | ⚠️ UNCLEAR: not specified in source | `dealer_transfers.*` |

#### C. Tables / Lists
- **Main list**: card grid/list of non-received filtered transfers; received history in card rows below.
- **History columns/fields**: transfer number, from DC to dealer, units, received recently, carrier, item count badges.
- **Search**: none observed.
- **Filters**: status chips.
- **Sort**: none explicit observed; stored array order.
- **Pagination**: none observed.
- **Row/card actions**: step transfer button on card (`.btn-step-transfer`), product item links.
- **Bulk actions**: none observed.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Dispatch to dealer (`#btn-new-dealer-transfer`) | Shows toast; no create form implemented in audited code | Suggested: `POST /api/dealer-transfers` |
| Status chips (`[data-trf]`) | Filters transfers | Suggested: `GET /api/dealer-transfers?status=` |
| Receive Shipment (`.btn-step-transfer` on dispatched) | Sets status to `received`, saves, toasts | Suggested: `POST /api/dealer-transfers/:id/receive` |
| Dispatch Now (`.btn-step-transfer` on draft) | Sets status to `dispatched`, saves, toasts | Suggested: `POST /api/dealer-transfers/:id/dispatch` |
| Product links in lines | Navigates to `#/products/item/:id` | Suggested: `GET /api/products/:id` |

#### E. Navigation / Links
- **Links TO**: `#/products/item/:id`.
- **Reached FROM**: dealers subtabs.
- **Params passed**: none.

#### F. Relations
- `DealerTransfer.dealerId/dealerName` -> dealer.
- `items[].productId` -> product.
- `fromLocId/fromLocName` source location.

#### G. Mock Data Found
- **File**: `src/features/dealers/dealer-data.ts`, `INITIAL_DEALER_TRANSFERS` (5 items).
- **Sample shape**:
```json
{
  "id": "dtr-01",
  "number": "DTR-2026-081",
  "dealerId": "dlr-01",
  "dealerName": "Kovai Agro Machineries & Implements",
  "fromLocId": "dc",
  "fromLocName": "Vels Central DC & Yard",
  "createdAt": "2026-10-30",
  "expectedAt": "2026-11-02",
  "status": "dispatched",
  "carrier": "VRL Logistics (Heavy Haul)",
  "trackingNumber": "VRL-TN-884910",
  "items": [
    { "productId": "p-01", "productName": "Vels 55HP 4WD Agro Tractor", "units": 4, "unitPrice": 780000 }
  ],
  "totalUnits": 20,
  "totalValue": 4090000,
  "notes": "Kovai regional festive stock allocation. Dispatched on low-bed trailer."
}
```

#### H. Permissions / Roles visible in UI
- ⚠️ UNCLEAR: No explicit role-based UI gating observed.

---

### Page: Dealers Dealer Counts
- Route: `/dealers/counts` (list) and `/dealers/counts/:id` (drawer open by param)
- File: `src/features/dealers/dealers.ts`
- Purpose: Schedule and perform dealer inventory audits/cycle counts; reconcile variances.
- Entity / Module: `DealerCount`, `Dealer`, `Product`
- Page type: List (+ detail drawer)

#### A. Content Sections
- **Header**: "Dealer Inventory Counts"; action "Schedule dealer audit".
- **Stats**: Items audited, Audits in progress, Net discrepancy, Stock accuracy.
- **Status chips**: All, Counting, Scheduled, Completed.
- **Counts table card (`.wh-counts`)**: audit rows with progress meter and status/variance.
- **Count drawer (`.wh-sheet`)**: audit ref, dealer/auditor, pills, summary facts/progress, blind-count reveal toggle, machinery count sheet lines with expected/counted/variance, Finish count action.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Count status filter | `[data-ctf]` / `currentCountFilter` | chip group | No | `all,in_progress,scheduled,completed` | fixed | `all` | N/A |
| Show expected quantities (blind count reveal) | `#btn-toggle-reveal` role=switch / `blindCountRevealed` | switch button | No | toggles aria-checked/state | N/A | `false` | N/A (UI state) |
| Counted units stepper minus/plus | `.btn-step-count[data-pid][data-step]` | button | No | step -1/+1, min 0 | N/A | `line.countedUnits ?? line.systemUnits` | `dealer_count_lines.counted_units int` |
| Counted units input | `.count-input[data-pid]` | number | No | `min=0`; UI renders value; ⚠️ direct input change handler not observed in audited snippet | N/A | counted/system units | `dealer_count_lines.counted_units int` |
| Schedule dealer audit create form | `#btn-schedule-dealer-count` | button (creates sample count) | ⚠️ UNCLEAR: not specified in source | no form; creates hardcoded sample count and opens drawer | N/A | hardcoded sample | `dealer_counts.*` |

#### C. Tables / Lists
- **Main table columns**: Audit Ref, Dealer Location, Audit Date, Auditor, Progress, Variance, Status.
- **Progress column**: counted/total lines + meter.
- **Search**: none observed.
- **Filters**: status chips.
- **Sort**: none explicit observed.
- **Pagination**: none observed.
- **Row actions**: click row opens drawer (`tr[data-ct]`).
- **Bulk actions**: none observed.
- **Drawer lines**: product thumb/name/id, expected (hidden when blind), counted stepper/input, variance/match pill.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Schedule dealer audit (`#btn-schedule-dealer-count`) | Creates sample in-progress count, saves, opens drawer | Suggested: `POST /api/dealer-counts` |
| Status chips (`[data-ctf]`) | Filters counts | Suggested: `GET /api/dealer-counts?status=` |
| Row click (`tr[data-ct]`) | Opens count drawer | Suggested: `GET /api/dealer-counts/:id` |
| Blind reveal switch (`#btn-toggle-reveal`) | Shows/hides expected quantities | N/A/client |
| Stepper minus/plus (`.btn-step-count`) | Adjusts counted units, recalculates variance, saves | Suggested: `PATCH /api/dealer-counts/:id/lines/:productId` |
| Finish count (`#btn-finish-count`) | Marks completed, sets completedAt, saves, closes drawer | Suggested: `POST /api/dealer-counts/:id/complete` |
| View Dealership (completed drawer) | Navigates to `/dealers/locations` | N/A/client route |

#### E. Navigation / Links
- **Links TO**: `/dealers/locations` from completed drawer button.
- **Reached FROM**: dealers subtabs; can open by `/dealers/counts/:id` param.
- **Params passed**: optional count id param opens drawer.

#### F. Relations
- `DealerCount.dealerId/dealerName` -> dealer.
- `lines[].productId` -> product.
- Auditor displayed as name/avatar; no auditor id field in interface.

#### G. Mock Data Found
- **File**: `src/features/dealers/dealer-data.ts`, `INITIAL_DEALER_COUNTS` (3 items).
- **Sample shape**:
```json
{
  "id": "dct-01",
  "number": "DCT-2026-031",
  "dealerId": "dlr-01",
  "dealerName": "Kovai Agro Machineries • Coimbatore",
  "scheduledDate": "2026-11-04",
  "auditorName": "S. Ramanathan (Territory Service Mgr)",
  "status": "in_progress",
  "lines": [
    { "productId": "p-01", "productName": "Vels 55HP 4WD Agro Tractor", "systemUnits": 14, "countedUnits": 14, "variance": 0, "unitPrice": 780000 }
  ],
  "varianceUnits": -1,
  "varianceValue": -28000
}
```

#### H. Permissions / Roles visible in UI
- ⚠️ UNCLEAR: No explicit role-based UI gating observed.

### Page: Purchasing — Purchase orders
- Route: `/purchasing/orders`; detail drawer at `/purchasing/orders/{id}`
- File: `src/features/purchasing/purchasing.ts` (styles: `src/features/purchasing/purchasing.css`)
- Purpose: Browse, filter, create, send, receive, partially receive and cancel purchase orders; inspect a PO’s lines, supplier, timeline and delivery progress.
- Entity / Module: `store.pos`, `store.suppliers`, `store.materials`, `store.moves`, `store.activity`
- Page type: List (with Create modal and View drawer)

#### A. Content Sections
- Page header: eyebrow `Ingredients and packaging on their way to the lab`, title `Purchase orders`, action buttons `Reorder low materials` and `New PO`.
- Stat cards from `Ze()`:
  - `open` / `Open PO value` = sum of `getPoTotalCost()` for `status === 'draft'` or `status === 'sent' | 'partial'`, formatted as money.
  - `week` / `Due this week` = count of sent/partial POs with `eta >= startOfToday()` and `< startOfToday() + 7 days`, suffix `POs`.
  - `late` / `Late` = count of sent/partial POs with `eta < startOfToday()`, suffix `POs`.
  - `ontime` / `Avg supplier on-time` = average of `supplier.onTime` across `store.suppliers`, formatted percent.
- Toolbar: status chips `All`, `Draft`, `Sent`, `Part in`, `Received`, `Cancelled` with live counts in `<b data-n>`; search input `data-k="po-q"`.
- PO card grid `.pu-pos` / `.pu-po`, one card per PO:
  - Supplier monogram from `renderRating(supplier.name)` and tone `--c:var(--supplier.tone)`.
  - Link `/purchasing/orders/{id}` showing supplier name, PO number and `drafted <relative>` or `sent <date>`.
  - Status pill from `PO_STATUS_NAMES[status]` and `TRANSFER_STATUS_NAMES[status]` tone; separate `Late` pill when overdue.
  - Four-step progress bar `Draft`, `Sent`, `Part in`, `Received` from `Ke` status index; cancelled POs render `.is-off`.
  - Line preview: first two `lines[].materialId` resolved via `findMaterialById`, quantity formatted by `Me()` (`formatInt ×` for `pcs`, otherwise `formatNumber(qty,2) unit`), plus `+N more`.
  - Received meter: `Received` = `sum(lines[].received) / sum(lines[].qty)`.
  - ETA meter: label/value from `tt()` — draft: `Not sent yet` + `leadDays`-day lead; cancelled: `Cancelled`; received: `Received <date>` + `on time`/`arrived late`; late: `Was due <date>` + `N days late`; open: `ETA <date with day>` + `in N days`/`tomorrow`/`today`.
  - Footer: line count, `getPoTotalCost()` total, row actions, and `More` menu for draft/sent/partial POs.
- Empty states: no matches for search/status, no POs in selected status, or no POs at all with `New PO` CTA.
- PO detail drawer (`ct()`), label `Purchase order`, wide drawer:
  - Header: supplier monogram, PO number, supplier city/country.
  - Pills: status or `Late`, plus `Has a note` when `note` is non-empty.
  - Same four-step progress bar.
  - Facts: `Order total`, ETA/received date, `Received so far` with received-at-cost money, `Created` date plus relative time.
  - Note paragraph when `note` exists.
  - `Lines` section: one row per `line` linking to `/purchasing/materials/{materialId}`; shows material kind tag, material code, unit cost, per-line received/qty meter, line total `qty * cost`, and `due` / `part in` / `in full`.
  - Totals block: `Subtotal`, `Still due`, `Freight: Supplier pays`.
  - `Supplier` section: contact, email `mailto:`, phone `tel:`, link `Supplier profile` to `/purchasing/suppliers/{supplierId}`.
  - `Timeline` section from `f[]`: `Drafted`, `Sent to <contact>` with email, grouped `Delivery received` entries from `store.moves` where `kind === 'receipt' && ref === po.number`, `Cancelled` from `store.activity` where title `Purchase order cancelled` and text equals PO number, `Received in full` fallback, and future `Would arrive` / `Expected` / `Was due` with supplier lead time.
  - Drawer actions: `Send`, `Receive all`, `Receive half`, `Cancel PO` depending on status.
- New PO modal (`au()` via generic `$c()`): title `New purchase order`, sub `Saved as a draft. Send it when it’s right.`, submit `Save draft`.
- Styling-only details in `purchasing.css`: card step states, PO meters, drawer timeline, star ratings, on-time ring, low-stock tags, responsive stacking.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Search purchase orders | `data-k="po-q"`; state `G` | `<input type="search">` | No | `trim().toLowerCase()` substring match | None | `''` | `GET /purchasing/orders?q=` query parameter; no DB column |
| Status filter chips | `data-pof`; state `W` | buttons (`aria-pressed`) | No | Value one of `all`, `draft`, `sent`, `partial`, `received`, `cancelled` | Hard-coded `n[]` in `Qe()` | `all` | `purchase_orders.status` filter |
| Material | `name="material"`, `id="f-material"` | `<select>` | Yes | `if (!t) return 'Choose a material.'` | `store.materials`, filtered by `supplierId` when passed | `materialId` from caller else `''` | `purchase_order_lines.material_id` |
| Quantity | `name="qty"`, `id="f-qty"` | `<input type="number">`, `min="1"` | No | `if (!(n > 0)) return 'Quantity must be more than zero.'` | None | material `reorderQty` or `1` | `purchase_order_lines.qty` |
| Note to supplier | `name="note"`, `id="f-note"` | `<input type="text">` | No | No field-level validation; placeholder only | None | `''` | `purchase_orders.note` |
| Reset filters button | `data-clear="po"` | button | No | Resets `W='all'`, `G=''` | None | None | No DB column |

⚠️ No multi-line PO line-item editor exists. `openNewPoModal()` always creates exactly one line from one selected material. There is no supplier dropdown in the PO modal; `supplierId` is derived from `material.supplierId`.

#### C. Tables / Lists
- PO cards `.pu-po`: not a `<table>`. Displayed data per card: supplier name, PO number, created/sent date, status pill, late pill, 4-step progress, first two material lines, `+N more`, received count vs total, ETA bar label/value, line count, total cost, row actions.
- PO detail lines `.rows`: material kind tag, material name, material code, cost per unit, received/qty meter, line total, receipt state text.
- Search fields: `data-k="po-q"`.
- Filters: `data-pof` status chips.
- Sort options: custom `Ye()` — open group priority `draft → sent/partial → received → other`; drafts newest `createdAt` first; sent/partial by `eta` ascending; received by `receivedAt ?? createdAt` descending; then stable order from previous render `it[]` unless `K` is true.
- Pagination: none. All filtered POs render.
- Row actions: `Send`, `Receive all`, `Receive half`, `Cancel PO`, `Details`, `More` menu (`Open details`, `Email <contact>`, `Cancel PO`).
- Bulk actions: `Reorder low materials` creates one draft per supplier for low-stock materials with no open PO.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| `New PO` (`data-act="newpo"`) | Opens single-line PO draft modal | `POST /purchasing/orders` |
| `Reorder low materials` (`data-act="reorder"`) | Calls `getDraftPoSupplierIds()`, creates grouped drafts, toast, navigates to `/purchasing/orders` | `POST /purchasing/orders/reorder-low` |
| Status chip (`data-pof`) | Client filter and re-render | `GET /purchasing/orders?status={value}` |
| Search input (`data-k="po-q"`) | Client filter over number, supplier name, material names, note | `GET /purchasing/orders?q={text}` |
| `Clear filters` (`data-clear="po"`) | Resets `W` and `G` | `GET /purchasing/orders` |
| `Send` (`data-act="send"`, draft) | Calls aliased `cancelPo()` → `ou()`: sets `status='sent'`, `sentAt=Date.now()`, recomputes `eta` from supplier `leadDays` | `POST /purchasing/orders/{id}/send` |
| `Receive all` (`data-act="recv"`) | Calls aliased `sendPo()` → `su()`: increments every line to full qty, increases `material.onHand`, creates `receipt` moves, sets `receivedAt` | `POST /purchasing/orders/{id}/receive` body `{"mode":"all"}` |
| `Receive half` (`data-act="half"`) | Calls `su()` with `half=true`: adds `ceil((qty - received) / 2)` per line; sets `status='partial'` unless fully received | `POST /purchasing/orders/{id}/receive` body `{"mode":"half"}` |
| `Cancel PO` (`data-act="cancel"` in drawer or More menu) | Calls aliased `receivePo()` → `cu()`: sets `status='cancelled'`, activity log, toast with undo | `POST /purchasing/orders/{id}/cancel` |
| `More` (`data-more`) | Opens custom popover menu | No backend call beyond loaded PO |
| `Open details` (More menu) | Navigates to `/purchasing/orders/{id}` | `GET /purchasing/orders/{id}` |
| `Email <contact>` (More menu) | Opens `mailto:` using `supplier.email`, subject = PO number | No REST endpoint; mail client |
| Supplier name / card / `Details` | Opens detail drawer via route param | `GET /purchasing/orders/{id}` |
| PO line row in drawer | Navigates to material drawer | `GET /purchasing/materials/{materialId}` |
| `Supplier profile` / email / phone icons in drawer | Navigates to supplier drawer or external mail/phone client | `GET /purchasing/suppliers/{supplierId}` |

#### E. Navigation / Links
- Links TO:
  - `/purchasing/orders/{id}` from PO card, `More → Open details`, card background click, empty search result actions.
  - `/purchasing/materials/{materialId}` from drawer line rows.
  - `/purchasing/suppliers/{supplierId}` from drawer supplier section.
  - `mailto:` and `tel:` from drawer and More menu.
  - `/purchasing/orders` after `Reorder low materials` when invoked from another subtab.
- Reached FROM:
  - Sidebar/subtab navigation from `ROUTES_CONFIG.purchasing.subs` (`orders`).
  - Finder (`src/ui/finder.ts`) and global search (`src/main.ts`), which build `/purchasing/orders/{id}` results.
  - Dashboard activity and notices with href `/purchasing/orders`.
  - Global `New` menu entry `Purchase order` and `Reorder low materials`.
  - Suppliers page PO rows and Materials page purchase-history rows.
- Params passed: `params[0] = 'orders'`, `params[1] = PO id` for drawer; `openNewPoModal()` receives `{supplierId}` or `{materialId}` programmatically.

#### F. Relations
- `supplierId` → `store.suppliers[].id`; supplies name, city, country, contact, email, phone, leadDays, onTime, rating, tone.
- `lines[].materialId` → `store.materials[].id`; supplies name, code, kind, unit and cost snapshot at order time.
- `eta` computed from `supplier.leadDays`; `late` compares `eta` with `startOfToday()`.
- `store.moves` filtered by `kind === 'receipt' && ref === po.number` for delivery timeline.
- `store.activity` filtered by `kind === 'po'`, `title === 'Purchase order cancelled'`, `text === po.number` for cancellation time.
- On receipt, `material.onHand` at `material.locId` is increased and a `StockMovement` with `itemId = materialId`, `locId = material.locId`, `kind = 'receipt'`, `ref = po.number` is written.

#### G. Mock Data Found
- No literal mock objects are defined in `src/features/purchasing/purchasing.ts`; all data comes from the inline generated seed in `src/main.ts` `ls()` and then `initStore(X)`.
- Supplier literal sample from `src/main.ts` (`ts[]`, hydrated with `since` and `favorite` in `ls()`):
```json
{
  "id": "s-nkuru",
  "name": "Nkuru Shea Collective",
  "country": "Ghana",
  "city": "Tamale",
  "contact": "Abena Mensah",
  "email": "orders@nkurushea.gh",
  "phone": "+233 37 202 1180",
  "leadDays": 21,
  "onTime": 0.91,
  "rating": 4.8,
  "supplies": "Shea butter, cocoa butter",
  "tone": "ochre",
  "since": "<runtime epoch ms>",
  "favorite": true
}
```
- Material literal sample from `src/main.ts` (`ns[]`, hydrated with `onHand` from `as[]`):
```json
{
  "id": "r-shea",
  "code": "RM-101",
  "name": "Unrefined shea butter",
  "kind": "Ingredient",
  "unit": "kg",
  "reorderAt": 20,
  "reorderQty": 60,
  "cost": 14.2,
  "supplierId": "s-nkuru",
  "locId": "lab",
  "onHand": 46
}
```
- PO literal sample shape from `src/main.ts` generator `E()` (timestamps computed at runtime):
```json
{
  "id": "po-1193",
  "number": "PO-1193",
  "supplierId": "s-kessler",
  "status": "sent",
  "createdAt": "<runtime epoch ms>",
  "sentAt": "<createdAt + 2 hours>",
  "eta": "<startOfDay(createdAt) + supplier.leadDays days>",
  "receivedAt": null,
  "lines": [
    { "materialId": "p-airless", "qty": 1200, "received": 0, "cost": 1.12 }
  ],
  "note": "Rush: sunscreen is out at the DC."
}
```
- Receipt movement literal sample shape from `src/main.ts` `w` → `M` generation:
```json
{
  "id": "mv-<generated>",
  "at": "<runtime epoch ms>",
  "itemId": "r-shea",
  "locId": "lab",
  "qty": 60,
  "kind": "receipt",
  "ref": "PO-1186",
  "byId": "m-menon",
  "value": "<received qty * line cost>"
}
```

#### H. Permissions / Roles visible in UI
- No role, permission or ownership check is present in `purchasing.ts`; all buttons render regardless of role.
- Global config `ROLE_PERMISSIONS` in `src/data/constants.ts` defines `po` = `Create and send purchase orders` for `owner`, `admin`, `manager`, and `view` for all five roles. ⚠️ This config is not consulted by this page.
- No role badge, disabled action or read-only state is rendered for viewers.

---

### Page: Purchasing — Suppliers
- Route: `/purchasing/suppliers`; detail drawer at `/purchasing/suppliers/{id}`
- File: `src/features/purchasing/purchasing.ts` (styles: `src/features/purchasing/purchasing.css`)
- Purpose: Review supplier performance, contact details, supplied materials and purchase orders; mark suppliers as favourites; create a PO for a supplier.
- Entity / Module: `store.suppliers`, `store.materials`, `store.pos`
- Page type: List (with View drawer; PO Create modal)

#### A. Content Sections
- Page header: eyebrow `The growers, makers and printers behind every jar`, title `Suppliers`, action `New PO`.
- Stat cards from `gt()`:
  - `n` / `Active suppliers` = `store.suppliers.length`.
  - `ontime` / `Average on-time` = average `onTime`.
  - `spend` / `Spend, last 90 days` = sum of PO totals where `supplierId` matches, status is not `draft`/`cancelled`, `createdAt >= Date.now() - 90 days`.
  - `lead` / `Average lead time` = average `leadDays`, suffix `days`.
- Toolbar: `Favourites` chip with star icon and count; segmented control `Sort suppliers` with options `Name`, `On-time`, `Lead time`, `Spend`; search `data-k="sup-q"`.
- Supplier cards `.pu-sup`:
  - Supplier monogram `renderRating(name)`, tone `--c:var(--tone)`.
  - Link `/purchasing/suppliers/{id}` with name and `city, country`.
  - Star button `data-act="fav"` with `aria-pressed`.
  - `supplies` text.
  - Three figures: on-time ring `pt()` with percent and tone thresholds (`>=0.95 sage`, `>=0.88 ochre`, else `rose`), `leadDays` with `d`, star rating with `rating.toFixed(1)`.
  - Footer: open PO count via `dt()` and money total via `getPoTotalCost()`, or `No open POs`; low-material count; chevron.
- Empty states: no favourites, no search matches, or no suppliers.
- Supplier detail drawer (`xt()`), label `Supplier`:
  - Header: monogram, name, `city, country · supplier since <year>` from `since`.
  - Pills: `Favourite`, `<leadDays>-day lead`, open PO count or `Nothing open`.
  - `Performance`: large on-time ring, facts `Lead time`, `Spend, 90 days`, `Rating`, `Our deliveries` (computed from received POs on-time rate or `onTime` fallback).
  - `Contact`: contact name, `mailto:` email row, `tel:` phone row.
  - `What they supply` list: materials with `supplierId`, code, on-hand, on-order, `Low` pill or unit cost, each linking to `/purchasing/materials/{id}`.
  - `Purchase orders` list: first 8 POs sorted by `Ye()`, each linking to `/purchasing/orders/{id}` with number, created date, line count, status/late pill, total.
  - Actions: `New PO to <first name>` with `data-act="newpo" data-id`, and favourite toggle button `data-act="fav"`.
- New PO modal is the same `au()` modal as on the Orders page, with materials filtered by the current supplier. ⚠️ No supplier create/edit form exists in this file.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Search suppliers | `data-k="sup-q"`; state `lt` | `<input type="search">` | No | Lowercase substring over name, city, country, supplies, contact | None | `''` | `GET /purchasing/suppliers?q=` query parameter |
| Favourites filter | `data-supfav`; state `Y` | button (`aria-pressed`) | No | Boolean toggle | None | `false` | `suppliers.is_favorite` filter |
| Sort suppliers | `.pu-sort`; state `J` | segmented control | No | Values `name`, `ontime`, `lead`, `spend` | Hard-coded list in `_t()` | `name` | `GET /purchasing/suppliers?sort=` |
| Material | `name="material"`, `id="f-material"` | `<select>` | Yes | `Choose a material.` | `store.materials.filter(m => !supplierId || m.supplierId === supplierId)` | `''` | `purchase_order_lines.material_id` |
| Quantity | `name="qty"`, `id="f-qty"` | `<input type="number">`, `min="1"` | No | `Quantity must be more than zero.` | None | `1` | `purchase_order_lines.qty` |
| Note to supplier | `name="note"`, `id="f-note"` | `<input type="text">` | No | Placeholder `Optional` | None | `''` | `purchase_orders.note` |

#### C. Tables / Lists
- Supplier cards `.pu-sup` (not a `<table>`): monogram, name, city/country, favourite star, supplies text, on-time ring, lead time, rating, open PO count and value, low-material count.
- Drawer `What they supply` list: kind icon, name, code, on-hand quantity and unit, on-order quantity when present, low badge or unit cost.
- Drawer `Purchase orders` list: number, created date, line count, status pill, total cost; limited to 8 rows via `.slice(0, 8)`.
- Search fields: `data-k="sup-q"`.
- Filters: `Favourites` chip.
- Sort options: `name`, `ontime`, `lead`, `spend`.
- Pagination: none. All filtered suppliers render.
- Row actions: favourite star, card click, drawer PO rows, drawer material rows, `New PO to <name>`.
- Bulk actions: none.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| `New PO` (header) | Opens PO modal with no supplier preselected | `POST /purchasing/orders` |
| `Favourites` chip (`data-supfav`) | Toggles client filter `Y` | `GET /purchasing/suppliers?favorite=true` |
| Star button (`data-act="fav"`, `data-id`) | Flips `supplier.favorite`, notifies `suppliers`, pops icon animation | `PATCH /purchasing/suppliers/{id}` body `{"favorite": true|false}` |
| `Show every supplier` (`data-clear="sup"`) | Clears favourite filter and search | `GET /purchasing/suppliers` |
| Sort control (`name`, `ontime`, `lead`, `spend`) | Re-sorts cards client-side | `GET /purchasing/suppliers?sort={value}` |
| Search input (`data-k="sup-q"`) | Re-filters cards client-side | `GET /purchasing/suppliers?q={text}` |
| Supplier card / name | Opens supplier drawer via route param | `GET /purchasing/suppliers/{id}` |
| Drawer material row | Navigates to material drawer | `GET /purchasing/materials/{id}` |
| Drawer PO row | Navigates to PO drawer | `GET /purchasing/orders/{id}` |
| Drawer email / phone rows | External `mailto:` / `tel:` links | No REST endpoint |
| `New PO to <name>` (`data-act="newpo"`, `data-id`) | Opens PO modal filtered to that supplier | `POST /purchasing/orders` |
| Drawer favourite button | Same as star button | `PATCH /purchasing/suppliers/{id}` body `{"favorite": true|false}` |

#### E. Navigation / Links
- Links TO:
  - `/purchasing/suppliers/{id}` from card, card background click, finder, global search.
  - `/purchasing/materials/{id}` from drawer supply rows.
  - `/purchasing/orders/{id}` from drawer PO rows.
  - `mailto:` and `tel:` from drawer contact rows.
- Reached FROM:
  - Sidebar/subtab navigation (`suppliers`).
  - Finder and global search results for suppliers.
  - PO detail drawer `Supplier profile`.
  - Material detail drawer `Supplier`.
- Params passed: `params[0] = 'suppliers'`, `params[1] = supplier id`; `New PO to <name>` passes `supplierId` programmatically into `openNewPoModal()`.

#### F. Relations
- `store.materials[].supplierId` → `supplier.id` for `What they supply`.
- `store.pos[].supplierId` → `supplier.id` for open POs, 90-day spend, received on-time calculation.
- `supplier.onTime` is the fallback when no received POs exist.
- `supplier.tone`, `supplier.rating`, `supplier.leadDays`, `supplier.since`, `supplier.favorite` are display fields on the supplier record.
- `findCustomerByEmail(material.id)` is an alias for the on-order quantity calculation, not a customer lookup.

#### G. Mock Data Found
- No literal mock objects in `src/features/purchasing/purchasing.ts`; suppliers come from `src/main.ts` `ts[]` and `ls()`.
- Literal sample:
```json
{
  "id": "s-kessler",
  "name": "Kessler Packaging",
  "country": "USA",
  "city": "Charlotte, NC",
  "contact": "Marta Kessler",
  "email": "marta@kesslerpack.com",
  "phone": "(704) 555-0162",
  "leadDays": 5,
  "onTime": 0.97,
  "rating": 4.9,
  "supplies": "Airless pumps, tubes, cartons",
  "tone": "pine",
  "since": "<runtime epoch ms>",
  "favorite": false
}
```

#### H. Permissions / Roles visible in UI
- No permission gate in `purchasing.ts`; favourite toggles and `New PO` render for every visitor.
- Global `ROLE_PERMISSIONS.po` grants PO creation/send to `owner`, `admin`, `manager`; ⚠️ not enforced here.
- No role-specific text or UI state.

---

### Page: Purchasing — Materials
- Route: `/purchasing/materials`; detail drawer at `/purchasing/materials/{id}`
- File: `src/features/purchasing/purchasing.ts` (styles: `src/features/purchasing/purchasing.css`)
- Purpose: Track raw materials, packaging and shipping supplies, reorder levels, on-order quantities, supplier links and usage in product formulas.
- Entity / Module: `store.materials`, `store.suppliers`, `store.pos`, `store.products`
- Page type: List (with View drawer; PO Create modal)

#### A. Content Sections
- Page header: eyebrow `Raw materials, packaging and shipping supplies`, title `Materials`, actions `Reorder low materials`, `New PO`.
- Stat cards:
  - `value` / `Materials value` = `getCustomerOrdersCount()` alias of `Hs()` = sum of `material.onHand * material.cost`, formatted money.
  - `low` / `Below reorder point` = count where `isMaterialLowStock()` (`onHand <= reorderAt`).
  - `due` / `On order, still due` = `Tt()` = sum over sent/partial PO lines of `(qty - received) * cost`.
  - `n` / `Materials tracked` = `store.materials.length`.
- Toolbar inside `.pu-mats` card: chips `All`, `Ingredients`, `Packaging`, `Shipping`, separator, `Low only`; search `data-k="mat-q"`.
- Table `.pu-mtable` with sticky header and stacked mobile layout.
- Empty states: no matches, nothing low, or no materials tracked with `drop` icon.
- Material detail drawer (`jt()`), label `Material`:
  - Header: kind tag, name, code, kind, `kept at the lab`.
  - Pills: kind, `Below reorder point` or `Stocked`, `<qty> <unit> on order` when present.
  - Level panel: `On hand` with large number, meter from `Dt()` (`onHand / (reorderAt + reorderQty)`, tick at `reorderAt / (reorderAt + reorderQty)`), text `Reorder at X unit · orders of Y unit`.
  - Facts: unit cost, value on hand, on order with `sent, not yet in` or `nothing open`, supplier link with lead days.
  - `Used in` list: products whose `bom[].materialId` matches; shows product full name, `per` quantity and units it could make; warns when made units are below product `reorderQty`.
  - `Purchase history` list: first 8 POs whose lines include the material, with received/qty text and line total.
  - Actions: `Order <reorderQty> <unit>` or `Order more` for `pcs`, and `Supplier` link.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Search materials | `data-k="mat-q"`; state `St` | `<input type="search">` | No | Lowercase substring over code, name, supplier name | None | `''` | `GET /purchasing/materials?q=` query parameter |
| Kind filter | `data-mk`; state `Z` | buttons (`aria-pressed`) | No | Values `all`, `Ingredient`, `Packaging`, `Shipping` | Hard-coded in `Et()` | `all` | `materials.kind` filter |
| Low only toggle | `data-mlow`; state `Q` | button (`aria-pressed`) | No | Uses `isMaterialLowStock()` | None | `false` | `materials.on_hand <= reorder_at` filter |
| Material | `name="material"`, `id="f-material"` | `<select>` | Yes | `Choose a material.` | `store.materials`, filtered by supplierId when passed | material id from `Order` caller else `''` | `purchase_order_lines.material_id` |
| Quantity | `name="qty"`, `id="f-qty"` | `<input type="number">`, `min="1"` | No | `Quantity must be more than zero.` | None | material `reorderQty` or `1` | `purchase_order_lines.qty` |
| Note to supplier | `name="note"`, `id="f-note"` | `<input type="text">` | No | Placeholder `Optional` | None | `''` | `purchase_orders.note` |
| Reset filters | `data-clear="mat"` | button | No | Resets `Z`, `Q`, `St` | None | None | No DB column |

⚠️ No material create/edit form exists in this file.

#### C. Tables / Lists
- Columns exactly as `<th>` order:
  1. `Code`
  2. `Material`
  3. `Kind`
  4. `On hand`
  5. `On order` (right aligned)
  6. `Supplier`
  7. `Unit cost` (right aligned)
  8. `Value` (right aligned)
  9. `<span class="sr">Actions</span>`
- Cell contents: code with search highlight; name plus stacked code/supplier; kind pill plus `Low` tag; on-hand, unit, stacked on-order and reorder-at text with meter; on-order qty or `—`; supplier monogram/name; cost; `onHand * cost`; `Order` button.
- Search fields: `data-k="mat-q"`.
- Filters: `data-mk` kind chips, `data-mlow` low toggle.
- Sort options: low-stock rows first (`isMaterialLowStock()` descending), then `code.localeCompare()` ascending.
- Pagination: none. All filtered rows render.
- Row actions: row click, Enter/Space on focused row, `Order` button `data-act="order" data-id`.
- Bulk actions: `Reorder low materials`.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| `Reorder low materials` (`data-act="reorder"`) | Creates drafts grouped by supplier | `POST /purchasing/orders/reorder-low` |
| `New PO` (`data-act="newpo"`) | Opens PO modal | `POST /purchasing/orders` |
| Kind chip (`data-mk`) | Client filter | `GET /purchasing/materials?kind={value}` |
| `Low only` (`data-mlow`) | Client filter | `GET /purchasing/materials?low_only=true` |
| Search (`data-k="mat-q"`) | Client filter | `GET /purchasing/materials?q={text}` |
| `Show every material` (`data-clear="mat"`) | Resets filters | `GET /purchasing/materials` |
| `Order` row button (`data-act="order"`, `data-id`) | Opens PO modal prefilled with material | `POST /purchasing/orders` |
| Table row / Enter / Space | Opens material drawer | `GET /purchasing/materials/{id}` |
| Drawer `Order ...` | Opens PO modal prefilled with material | `POST /purchasing/orders` |
| Drawer `Supplier` link | Opens supplier drawer | `GET /purchasing/suppliers/{supplierId}` |
| Drawer `Used in` row | Navigates to product item | `GET /products/{productId}` |
| Drawer purchase-history row | Opens PO drawer | `GET /purchasing/orders/{id}` |

#### E. Navigation / Links
- Links TO:
  - `/purchasing/materials/{id}` from table row and drawer route.
  - `/purchasing/suppliers/{supplierId}` from drawer.
  - `/products/item/{productId}` from `Used in`.
  - `/purchasing/orders/{id}` from purchase history.
  - `/purchasing/orders` after bulk reorder when called from another subtab.
- Reached FROM:
  - Sidebar/subtab navigation (`materials`).
  - Finder and global search material results.
  - Supplier detail drawer supply rows.
  - PO detail drawer line rows.
  - Warehouse bin map popover via `href: /purchasing/materials/{id}`.
  - Dashboard notice `Non-nano zinc oxide is below its reorder level`.
- Params passed: `params[0] = 'materials'`, `params[1] = material id`; `Order` passes `materialId` programmatically into `openNewPoModal()`.

#### F. Relations
- `supplierId` → `store.suppliers[].id` for supplier name, lead days, search and modal filtering.
- `locId` → `store.locations[].id`; used for receipt stock destination and warehouse bin map grouping.
- `store.products[].bom[].materialId` → `material.id` for `Used in`.
- `store.pos[].lines[].materialId` → `material.id` for on-order quantity and purchase history.
- `reorderAt`, `reorderQty`, `onHand`, `cost` drive meters, low badges, values and reorder drafts.

#### G. Mock Data Found
- No literal mock objects in `src/features/purchasing/purchasing.ts`; material seed is inline in `src/main.ts` `ns[]` and `as[]`.
- Literal samples:
```json
{
  "id": "x-carton",
  "code": "SH-301",
  "name": "Recycled mailer cartons",
  "kind": "Shipping",
  "unit": "pcs",
  "reorderAt": 300,
  "reorderQty": 1000,
  "cost": 0.38,
  "supplierId": "s-kessler",
  "locId": "dc",
  "onHand": 2600
}
```
```json
{
  "id": "p-label",
  "code": "PK-240",
  "name": "Printed labels (roll of 1,000)",
  "kind": "Packaging",
  "unit": "rolls",
  "reorderAt": 6,
  "reorderQty": 20,
  "cost": 42,
  "supplierId": "s-blueridge",
  "locId": "lab",
  "onHand": 14
}
```

#### H. Permissions / Roles visible in UI
- No permission checks or disabled states in `purchasing.ts`.
- Global `ROLE_PERMISSIONS.po` allows `owner`, `admin`, `manager`; ⚠️ not applied to `Order`, `New PO` or `Reorder low materials` buttons here.

---

### Page: Warehouses — Locations
- Route: `/warehouses/locations`; selected location at `/warehouses/locations/{locationId}`
- File: `src/features/warehouses/warehouses.ts` (styles: `src/features/warehouses/warehouses.css`)
- Purpose: Visualise bins by zone for a location, show capacity, stock, reservations and recent stock movements; move stock between locations.
- Entity / Module: `store.locations`, `store.products`, `store.materials`, `store.batches`, `store.moves`, `store.orders`, `store.team`
- Page type: Dashboard / List (with Create transfer modal)

#### A. Content Sections
- Page header: eyebrow `Where every jar, dropper and carton sits`, title `Locations`, action `Move stock`.
- Stat cards from `ze()`:
  - `units` / `Units here` = `getLocationStockUnits(from.id)` = sum of `product.stock[locId]` over all products.
  - `cap` / `Capacity used` = `units / location.capacity`, formatted percent.
  - `bins` / `Bins in use` = used bins vs total bins from generated bin map `H`, suffix `of N`.
  - `res` / `Promised to orders` = sum of `getActiveOrdersForLocation(product.id, locId)` over products, suffix `units`.
- Location selector cards `.wh-loc`, state `from` default `dc`:
  - Kind tag via `Oe`/`Ae` (`warehouse/pine` for `dc`, `flask/ocean` for `lab`, `store/ochre` for `shop`).
  - Name, city, opening hours, manager avatar/name, units of capacity, percent, capacity meter.
- Bin map card `.wh-map`:
  - Title `<location name> · bin map`; subtitle `<N> zones · <used> of <total> bins in use · <address>`.
  - Legend: `Empty`, `Running low`, `Part full`, `Full`, `Out`.
  - Zones from `location.zones`; each zone header shows name, optional kind label (`Ambient`, `Cool`, `Quarantine`, `Dispatch`), `<used>/<bins> bins`, optional unit count.
  - Bin states computed in `He()`: `out` when flagged out and empty, `full` at `fill >= 0.66`, `mid` at `fill >= 0.25`, `low` otherwise, `empty` when no items. Multi-item bins show a count badge.
  - Bin tooltip/popover lists items with product thumb or kind tag, name and sub text.
  - Bin contents are derived in `Le()` from:
    - `store.products`: `product.stock[locId]`, `product.bin` split into zone/bin for `dc`, finished goods in cool zone for `lab`, floor/back-room split for `shop`.
    - `store.materials` where `material.locId === locId`, grouped by `Ingredient`, `Packaging`, `Shipping`.
    - `store.batches` where `batch.locId === locId` and `status === 'quarantine' | 'hold'` and `left > 0`.
- Recent movements card `.wh-moves`: first 6 `store.moves` where `locId === from`; product thumbnail or material tag, product full name/material name, `STOCK_MOVE_REASON_NAMES[kind]`, `ref`, signed quantity, relative time.
- Stock here card `.wh-stock`: table of products with `on > 0` or reserved units, sorted by on-hand descending; shows product thumb/name/size/bin code, on hand, reserved, free (`on - res` with bad/warn colouring).
- Move stock modal (`yu()` via `$c()`): title `Move stock`, submit `Plan transfer`.
- Styling-only details in `warehouses.css`: bin fill gradients, bin state classes, tooltip, zone columns, stock table, responsive scroll-snap location cards.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Location selector | `data-loc`; state `from` | buttons (`aria-pressed`) | No | Must exist in `exportDataBackup()` lookup | `store.locations` | `dc` | `locations.id` route param |
| From | `name="from"`, `id="f-from"` | `<select>` | No | `if (from === to) return 'Pick two different locations.'` | `store.locations` | preset `from` else `dc` | `transfers.from_location_id` |
| To | `name="to"`, `id="f-to"` | `<select>` | No | Must differ from `from` | `store.locations` | preset `to` else `shop` | `transfers.to_location_id` |
| Product | `name="p1"`, `id="f-p1"` | `<select>` | Yes | Required plus `if (!lines.length) return 'Add a product.'` | `[['', '—'], ...products.map(p => [p.id, formatProductFullName(p)])]` | preset `productId` else `''` | `transfer_lines.product_id` |
| Units | `name="q1"`, `id="f-q1"` | `<input type="number">`, `min="1"` | No | Stock check: source must have at least qty | None | `12` | `transfer_lines.qty` |
| Second product (optional) | `name="p2"`, `id="f-p2"` | `<select>` | No | Ignored when empty | Same product options | `''` | `transfer_lines.product_id` |
| Units | `name="q2"`, `id="f-q2"` | `<input type="number">`, `min="1"` | No | Stock check when product selected | None | `12` | `transfer_lines.qty` |

#### C. Tables / Lists
- `.wh-locs` location cards: name, city, kind tag, hours, manager, units/capacity, percent, meter.
- Bin map is a set of `.wh-zone` sections with `.wh-bin` buttons/spans; no table.
- Recent movements list: 6 rows maximum; columns/fields shown: thumbnail/tag, product or material name, movement reason, reference, signed quantity, relative time.
- `Stock here` table columns exactly:
  1. `Product`
  2. `On hand` (right aligned)
  3. `Reserved` (right aligned)
  4. `Free` (right aligned)
- Search fields: none.
- Filters: location selection cards (`data-loc`); no text search.
- Sort options: stock table sorted by `on` descending; movements are first 6 from `store.moves` in stored order; bin zones follow `location.zones` order.
- Pagination: none. `renderPagination()` is used only for the bin popover, not for lists.
- Row actions: location card click, bin click, stock product link.
- Bulk actions: none.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Location card (`data-loc`) | Navigates to `/warehouses/locations/{id}` and refreshes all widgets | `GET /warehouses/locations/{id}` |
| `Move stock` (`data-act="move"`) | Opens Move stock modal with `from` and computed `to` (`shop` unless current is `shop`, then `dc`) | `POST /warehouses/transfers` |
| Bin button (`data-bin`) | Hover/focus shows tooltip; click navigates when exactly one item, otherwise opens item popover | `GET /warehouses/locations/{id}/bins/{binCode}` |
| `Plan transfer` (modal submit) | Creates `Transfer` with `status='planned'`, `eta = startOfDay(now) + 1 day + 11 hours`, `byId` current user | `POST /warehouses/transfers` |
| Stock table product link | Navigates to product item | `GET /products/{productId}` |
| Bin popover item link | Navigates to `/products/item/{id}` or `/purchasing/materials/{id}` or `/products/batches/{id}` | `GET /products/{id}`, `GET /purchasing/materials/{id}`, or `GET /products/batches/{id}` |

#### E. Navigation / Links
- Links TO:
  - `/warehouses/locations/{id}` from location cards.
  - `/products/item/{id}` from stock table, bin map product items, batch items.
  - `/purchasing/materials/{id}` from bin map material items.
  - `/products/batches/{id}` from bin map quarantine/hold batch items.
- Reached FROM:
  - Sidebar/subtab navigation (`locations`).
  - Finder and quick navigation entries for Warehouses.
  - Cycle count drawer `Results` for a done count links to `/warehouses/locations/{locId}`.
- Params passed: `params[0] = 'locations'`, `params[1] = location id`; invalid id triggers toast `That location isn’t on file` and `history.replaceState(..., '/warehouses/locations')`.

#### F. Relations
- `location.managerId` → `store.team[].id` via `findMemberById()`.
- `location.zones[].id` forms bin codes `${zoneId}-${String(n+1).padStart(2,'0')}`.
- `product.stock[location.id]` supplies units, capacity and stock table.
- `product.bin` supplies DC bin placement.
- `material.locId` → `location.id` for material bin placement.
- `batch.locId` → `location.id` for quarantine/hold bin placement.
- `order.locId` → `location.id` for `Promised to orders`.
- `move.locId` → `location.id` for recent movements.
- `count.locId` and `count.zone` → location and zone for schedule/count sheets.
- `transfer.from` and `transfer.to` → `location.id` for planned movement modal defaults.

#### G. Mock Data Found
- No literal mock objects in `src/features/warehouses/warehouses.ts`; location seed is inline in `src/main.ts` `es[]`.
- Literal sample:
```json
{
  "id": "dc",
  "name": "Riverside DC",
  "kind": "dc",
  "city": "Asheville, NC",
  "address": "18 Riverside Dr, Unit C",
  "capacity": 9000,
  "managerId": "m-ferreira",
  "hours": "Mon–Fri · 7:00–16:00",
  "zones": [
    { "id": "A", "name": "Aisle A · Finished goods", "kind": "ambient", "bins": 24 },
    { "id": "B", "name": "Aisle B · Finished goods", "kind": "ambient", "bins": 24 },
    { "id": "C", "name": "Cool room", "kind": "cool", "bins": 12 },
    { "id": "Q", "name": "Quarantine", "kind": "quarantine", "bins": 6 },
    { "id": "D", "name": "Dispatch", "kind": "dispatch", "bins": 8 }
  ]
}
```

#### H. Permissions / Roles visible in UI
- No permission gate in `warehouses.ts`; `Move stock` is always visible.
- Global `ROLE_PERMISSIONS.adjust` covers `Adjust stock and run counts` for `owner`, `admin`, `manager`, `staff`; ⚠️ not enforced here.
- No role-specific UI.

---

### Page: Warehouses — Transfers
- Route: `/warehouses/transfers`
- File: `src/features/warehouses/warehouses.ts` (styles: `src/features/warehouses/warehouses.css`)
- Purpose: Plan, dispatch and receive stock transfers between locations; review received transfer history.
- Entity / Module: `store.transfers`, `store.locations`, `store.products`, `store.moves`, `store.team`
- Page type: List (with Create transfer modal)

#### A. Content Sections
- Page header: eyebrow `Stock moving between the lab, the DC and the shop`, title `Transfers`, action `Move stock`.
- Stat cards from `tt()`:
  - `road` / `On the road` = sum of `lines[].qty` for `status === 'in-transit'`, suffix `units`.
  - `planned` / `Planned` = count of `status === 'planned'`, suffix `transfers`.
  - `rec` / `Received, 30 days` = sum of qty for received transfers with `receivedAt >= Date.now() - 30 days`.
  - `hours` / `Average time on the road` = average of `receivedAt - createdAt` over received transfers, in hours.
- Filter chips `All`, `Planned`, `In transit`, `Received` with counts.
- Active transfer cards `.wh-tr`:
  - Number, `Planned <relative day> <time> by <member name>`, status pill.
  - `Running late` pill when `in-transit` and `eta < Date.now()`.
  - Route visualisation: from/to location tags, names, cities, animated dashed line and truck position computed from `(now - createdAt) / (eta - createdAt)`.
  - Line list: product thumb, name, size, `× qty`.
  - Footer: ETA text (`Was due`, `Arrives`, or `Leaves when dispatched · ETA`), unit/line counts, `Dispatch` or `Receive` button.
- Received history card `.wh-histcard`: title `Received <count>`; rows show number, from → to, units, received date/time and member name, plus first 3 product thumbnails; limited to 12 via `.slice(0, 12)`.
- Empty states for no active transfers, no filtered transfers and no received transfers.
- Move stock modal (`yu()`): title `Move stock`, submit `Plan transfer`, same fields as Locations page.
- Styling-only details in `warehouses.css`: route line/truck animation classes, received history thumbs, responsive route layout.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Status filter | `data-trf`; state `q` | buttons (`aria-pressed`) | No | Values `all`, `planned`, `in-transit`, `received` | Hard-coded in `nt()` | `all` | `transfers.status` filter |
| From | `name="from"`, `id="f-from"` | `<select>` | No | `from !== to` | `store.locations` | `dc` | `transfers.from_location_id` |
| To | `name="to"`, `id="f-to"` | `<select>` | No | `from !== to` | `store.locations` | `shop` | `transfers.to_location_id` |
| Product | `name="p1"`, `id="f-p1"` | `<select>` | Yes | `Add a product.` | `[['', '—'], ...products]` | `''` | `transfer_lines.product_id` |
| Units | `name="q1"`, `id="f-q1"` | `<input type="number">`, `min="1"` | No | Source stock check | None | `12` | `transfer_lines.qty` |
| Second product (optional) | `name="p2"`, `id="f-p2"` | `<select>` | No | Ignored when empty | Same product options | `''` | `transfer_lines.product_id` |
| Units | `name="q2"`, `id="f-q2"` | `<input type="number">`, `min="1"` | No | Stock check when product selected | None | `12` | `transfer_lines.qty` |

⚠️ No search field exists on Transfers.

#### C. Tables / Lists
- Active transfer cards `.wh-tr` (not a `<table>`): number, planned-by line, status pill, late pill, from/to route, line list, ETA text, unit/line counts, action button.
- Received history `.wh-hist` rows: number, route, units, received timestamp, member name, up to 3 product thumbnails.
- Search fields: none.
- Filters: `data-trf` status chips.
- Sort options: active list excludes `received`; `in-transit` first, then other statuses, then `eta` ascending. Received history sorted by `receivedAt` descending.
- Pagination: none; received list capped at 12 rows.
- Row actions: `Dispatch` / `Receive` (`data-step`); route line product links.
- Bulk actions: none.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| `Move stock` (`data-act="move"`) | Opens transfer modal with no preset | `POST /warehouses/transfers` |
| Status chip (`data-trf`) | Client filter and re-render | `GET /warehouses/transfers?status={value}` |
| `Plan transfer` (modal submit) | Creates planned transfer, activity log, toast | `POST /warehouses/transfers` |
| `Dispatch` (`data-step`, status `planned`) | Calls `receiveTransfer()` alias `bu()`: checks source stock, decrements source stock, creates `transfer` moves, sets `status='in-transit'`, logs activity | `POST /warehouses/transfers/{id}/dispatch` |
| `Receive` (`data-step`, status `in-transit`) | Calls `bu()`: increments destination stock, creates `transfer` moves, sets `status='received'`, `receivedAt=Date.now()` | `POST /warehouses/transfers/{id}/receive` |
| Transfer line product link | Navigates to product item | `GET /products/{productId}` |

#### E. Navigation / Links
- Links TO:
  - `/products/item/{productId}` from transfer lines and received thumbs.
  - `/warehouses/transfers` after modal creation and from chip state.
- Reached FROM:
  - Sidebar/subtab navigation (`transfers`).
  - Finder and global search entries.
  - Dashboard activity rows `Transfer dispatched` and `Transfer received`.
  - Global `New` menu `Move stock`.
  - Help FAQ link `Open transfers`.
- Params passed: `params[0] = 'transfers'`; no detail id param is used.

#### F. Relations
- `from` and `to` → `store.locations[].id` via `exportDataBackup()` alias `bs()`.
- `lines[].productId` → `store.products[].id`.
- `byId` → `store.team[].id` via `findMemberById()`.
- `store.moves` records created on dispatch/receive use `ref = transfer.number`, `kind = 'transfer'`, `itemId = product.id`, `locId = from` for negative qty and `to` for positive qty.
- `eta` drives progress, late detection and sorting.

#### G. Mock Data Found
- No literal mock objects in `src/features/warehouses/warehouses.ts`; transfer seed is inline in `src/main.ts` `k[]`.
- Literal sample:
```json
{
  "id": "tr-318",
  "number": "TR-318",
  "from": "dc",
  "to": "shop",
  "lines": [
    { "productId": "crb50", "qty": 24 },
    { "productId": "nia30", "qty": 18 },
    { "productId": "hbd250", "qty": 12 }
  ],
  "status": "in-transit",
  "createdAt": "<runtime epoch ms>",
  "eta": "<runtime epoch ms>",
  "byId": "m-ferreira"
}
```
- Received sample:
```json
{
  "id": "tr-317",
  "number": "TR-317",
  "from": "lab",
  "to": "dc",
  "lines": [
    { "productId": "nia15", "qty": 60 },
    { "productId": "crb15", "qty": 80 }
  ],
  "status": "received",
  "createdAt": "<runtime epoch ms>",
  "eta": "<runtime epoch ms>",
  "receivedAt": "<runtime epoch ms>",
  "byId": "m-zhao"
}
```

#### H. Permissions / Roles visible in UI
- No permission check in `warehouses.ts`; `Move stock`, `Dispatch` and `Receive` always render.
- Global `ROLE_PERMISSIONS.adjust` is defined for `owner`, `admin`, `manager`, `staff`; ⚠️ not enforced here.
- No role label or disabled state.

---

### Page: Warehouses — Cycle counts
- Route: `/warehouses/counts`; count sheet drawer at `/warehouses/counts/{countId}`
- File: `src/features/warehouses/warehouses.ts` (styles: `src/features/warehouses/warehouses.css`)
- Purpose: Schedule counts, start counting, enter counted quantities blind or revealed, finish counts and inspect variance/value corrections.
- Entity / Module: `store.counts`, `store.locations`, `store.products`, `store.moves`, `store.team`
- Page type: List (with Create modal and View/Edit drawer)

#### A. Content Sections
- Page header: eyebrow `Shelf by shelf, the stock on file meets the stock on the shelf`, title `Cycle counts`, action `New count`.
- Stat cards from `ht()`:
  - `sched` / `Scheduled` = count of `status === 'scheduled'`.
  - `counting` / `In progress` = count of `status === 'counting'`.
  - `acc` / `Lines matched, 60 days` = matched lines / total lines for done counts with `at >= now - 60 days`, formatted percent.
  - `fixed` / `Units corrected` = sum of over + under for those done counts.
- Filter chips `All`, `Scheduled`, `Counting`, `Done` with counts.
- Counts table `.wh-ctable` with columns described in C.
- Variance calculation `Q()`:
  - `over` = sum of positive `counted - expected`.
  - `under` = sum of absolute negative differences.
  - `net = over - under`.
  - `value = Σ((counted - expected) * product.cost)`.
  - `matched` = lines where difference is 0.
- Count sheet drawer (`xt()`), label `Count sheet <number>`, wide:
  - Header with count kind tag, number, location name, zone name, counter name.
  - Pills: status, relative day + time, line count.
  - Done state facts: `Lines matched`, `Net variance` with money at cost, `Found extra`, `Missing`.
  - In-progress state: progress panel with `N of M lines counted`, net so far or `Not started` / `Start with any shelf`, meter.
  - `Show expected quantities` reveal switch: when off expected values render `•••`; when on they render `expected`.
  - `Count sheet` rows: product thumb, name, size, SKU, expected value, counted stepper or counted display, variance pill via `pt()` (`Not counted`, `Match`, `+N`/`−N`, warn when `|diff| <= 2`, bad otherwise).
  - Error paragraph `[data-err]` shown when finish validation fails.
  - Actions: `Start count` for scheduled, `Finish count` plus remaining-lines hint for counting, location link for done.
- Schedule count modal (`Cu()` via `$c()`): title `Schedule a count`, sub `Every product with stock in that place goes on the count sheet.`, submit `Schedule`.
- Styling-only details in `warehouses.css`: variance pills, progress bar, reveal switch, sheet row grid, missing-line shake styling.

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Status filter | `data-ctf`; state `Y` | buttons (`aria-pressed`) | No | Values `all`, `scheduled`, `counting`, `done` | Hard-coded in `gt()` | `all` | `cycle_counts.status` filter |
| Location | `name="loc"`, `id="f-loc"` | `<select>` | No | `if (!products) return 'Nothing is stocked there.'` | `store.locations` | `dc` | `cycle_counts.location_id` |
| Counter | `name="by"`, `id="f-by"` | `<select>` | No | No field-level validation | `store.team.filter(m => m.status !== 'invited')` | `m-asante` | `cycle_counts.counted_by_id` |
| Day | `name="when"`, `id="f-when"`, `wide` | `<input type="date">` | No | Parsed as `YYYY-MM-DD` with fallback tomorrow 08:00 | Calendar | tomorrow ISO date | `cycle_counts.scheduled_at` |
| Counted quantity | `.stepper__in`, `data-pid`, no `name`/`id`; state via `updateCountLine()` | `<input type="number">`, `inputmode="numeric"`, `min="0"` | No | `Math.max(0, Number(r) || 0)`, rounded by `Tu()`; empty stores `null` | product line | `counted ?? ''`, placeholder `–` | `cycle_count_lines.counted_qty` |
| One less / One more | `data-step="-1"` / `data-step="1"` | buttons | No | Clamps to 0 | None | None | No DB column |
| Show expected quantities | `data-reveal`, `role="switch"`, `aria-checked` | button switch | No | Client-only reveal; no validation | None | `false` | No DB column |
| Start count (drawer) | `data-sheet="start"` | button | No | Calls `cancelCount()` alias `wu()` | None | None | `POST /cycle_counts/{id}/start` |
| Finish count (drawer) | `data-sheet="finish"` | button | No | `if (counted === null) return 'Count every line first.'` | None | None | `POST /cycle_counts/{id}/complete` |

#### C. Tables / Lists
- Columns exactly as `<th>` order:
  1. `Count`
  2. `Counter`
  3. `When`
  4. `Lines`
  5. `Variance` (right aligned)
  6. `Status`
  7. `<span class="sr">Action</span>`
- Cell contents: location tag, number, location name, zone name; counter avatar/name; relative day and time; line count or `A/B counted` with progress meter; variance summary (net with money at cost, `No variance`, `so far`, or `—`); status pill; action button/link.
- Search fields: none.
- Filters: `data-ctf` status chips.
- Sort options: `counting → scheduled → done`; within `counting`/`scheduled` by `at` ascending; within `done` by `at` descending.
- Pagination: none. All filtered rows render.
- Row actions: `Start count`, `Count sheet`, `Results`, row click, Enter/Space.
- Bulk actions: none.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| `New count` (`data-act="newcount"`) | Opens schedule modal | `POST /warehouses/counts` |
| Status chip (`data-ctf`) | Client filter | `GET /warehouses/counts?status={value}` |
| `Show every count` (`data-clear="ct"`) | Resets filter to `all` | `GET /warehouses/counts` |
| `Start count` in table (`data-start`) | Calls aliased `cancelCount()` → `wu()`: sets `status='counting'`, refreshes expected values, navigates to sheet | `POST /warehouses/counts/{id}/start` |
| `Count sheet` / `Results` link | Opens drawer | `GET /warehouses/counts/{id}` |
| Row click / Enter / Space | Opens drawer | `GET /warehouses/counts/{id}` |
| `Schedule` (modal submit) | Creates count with lines for all products with stock at location, `zone = first zone id`, `at = chosen day 08:00`, `byId` counter | `POST /warehouses/counts` |
| `−` / `+` stepper (`data-step`) | Changes counted value and calls `updateCountLine()` | `PATCH /warehouses/counts/{id}/lines/{productId}` body `{"counted": n}` |
| Counted input (`data-pid`) | Stores counted quantity; empty → `null` | `PATCH /warehouses/counts/{id}/lines/{productId}` body `{"counted": n|null}` |
| `Show expected quantities` switch | Client-only reveal of expected values | No REST endpoint |
| `Start count` in drawer (`data-sheet="start"`) | Same as table start | `POST /warehouses/counts/{id}/start` |
| `Finish count` (`data-sheet="finish"`) | Calls `completeCount()` → `Eu()`: validates all lines counted, adjusts `product.stock[locId]`, writes `count` moves, sets `status='done'`, `at=Date.now()` | `POST /warehouses/counts/{id}/complete` |
| Done drawer location link | Navigates to location | `GET /warehouses/locations/{locId}` |

#### E. Navigation / Links
- Links TO:
  - `/warehouses/counts/{id}` from table links, row click, keyboard activation and start action.
  - `/warehouses/locations/{locId}` from done-count drawer.
- Reached FROM:
  - Sidebar/subtab navigation (`counts`).
  - Finder and global search entries.
  - Dashboard activity row `Cycle count closed`.
  - Analytics stock page `Counts` link and count rows.
  - Global `New` menu `Schedule a count`.
  - Help FAQ link `Open counts`.
- Params passed: `params[0] = 'counts'`, `params[1] = count id`; invalid id triggers toast `That count isn’t here any more` and `replaceState` to `/warehouses/counts`.

#### F. Relations
- `locId` → `store.locations[].id`; `zone` → `store.locations[].zones[].id`.
- `byId` → `store.team[].id` via `findMemberById()`.
- `lines[].productId` → `store.products[].id`; `expected` comes from `product.stock[count.locId]` at schedule/start time.
- `product.cost` drives variance money `Q().value`.
- Completion writes `StockMovement` with `kind='count'`, `ref=count.number`, `locId=count.locId`, `itemId=product.id`, `qty=counted-expected`, `byId=count.byId`.
- `count.at` is reused: initially scheduled time, then overwritten with completion time on `done`.

#### G. Mock Data Found
- No literal mock objects in `src/features/warehouses/warehouses.ts`; count seed is inline in `src/main.ts` `j[]`, with lines generated by `A()`.
- Literal sample:
```json
{
  "id": "ct-91",
  "number": "CC-091",
  "locId": "dc",
  "zone": "A",
  "status": "scheduled",
  "at": "<runtime epoch ms>",
  "byId": "m-asante",
  "lines": [
    { "productId": "crb15", "expected": 612, "counted": null },
    { "productId": "crb50", "expected": 128, "counted": null },
    { "productId": "clo30", "expected": 388, "counted": null },
    { "productId": "clo100", "expected": 702, "counted": null },
    { "productId": "clo200", "expected": 214, "counted": null }
  ]
}
```
- In-progress literal sample from `ct-90` after seed mutations:
```json
{
  "id": "ct-90",
  "number": "CC-090",
  "locId": "shop",
  "zone": "F",
  "status": "counting",
  "at": "<runtime epoch ms>",
  "byId": "m-whitfield",
  "lines": [
    { "productId": "crb50", "expected": 38, "counted": 38 },
    { "productId": "nia30", "expected": 9, "counted": 7 },
    { "productId": "hgc50", "expected": 18, "counted": 18 },
    { "productId": "hbd250", "expected": 21, "counted": null },
    { "productId": "hbd-wash", "expected": 27, "counted": null },
    { "productId": "clo100", "expected": 44, "counted": null }
  ]
}
```

#### H. Permissions / Roles visible in UI
- No permission gate in `warehouses.ts`; `New count`, `Start count`, counted inputs and `Finish count` render for every visitor.
- Global `ROLE_PERMISSIONS.adjust` includes `owner`, `admin`, `manager`, `staff`; ⚠️ not enforced here.
- No role badge or read-only state.

---


### Page: Settings Account
- Route: `/settings/account`
- File: `src/features/settings/subtabs/account.ts` (render/init/animate/exported helpers), mounted by `src/features/settings/settings.ts`
- Purpose: View/edit current user profile, inspect active sessions, view privileges/security metadata, and configure local appearance (theme/accent).
- Entity / Module: User profile (`/auth/me`), Auth sessions (`/auth/sessions`), local appearance preferences.
- Page type: Settings

#### A. Content Sections
| Section | Type | Content shown | Key data attributes / notes |
|---|---|---|---|
| Page header | Header | Eyebrow: `User Account — Your live profile and security credentials`; Title: `Account` | `renderPageHeader(...)` |
| Profile | Card/form | Avatar, display name, role line (`jobTitle · roleName`), profile form, dirty indicator, discard/save buttons | `[data-k="ac-p-t"]`, `[data-k="ac-av"]`, `[data-k="ac-name"]`, `[data-k="ac-role"]`, `[data-k="ac-form"]`, `[data-k="ac-dirty"]`, `[data-k="ac-reset"]`, `[data-k="ac-save"]` |
| Where you’re signed in | Card/list | Active session count subtitle, list of sessions, sign-out-other-sessions button (hidden when <2 sessions) | `[data-k="ac-s-t"]`, `[data-k="ac-s-sub"]`, `[data-k="ac-out"]`, `[data-k="ac-sessions"]` |
| Privileges & Security | Card/rows | Account Tier, Security Status, Assigned Role, Session Protocol; static/security metadata badges | `[data-k="ac-sec-t"]`, `[data-k="ac-tier"]`, `[data-k="ac-priv-role"]` |
| Appearance | Card/controls | Theme buttons (`light`, `dark`, `system`), accent picker, current accent name; saved locally note | `[data-k="ac-th-t"]`, `.st-theme[data-pref]`, `[data-k="ac-accent-name"]`, `[data-k="ac-accents"]` |

**Session row content (rendered per session):**
- Device/workstation label parsed from `user_agent`.
- `This device` badge when `is_current` is true.
- App/browser + OS + IP line: `${app} · IP: ${ip}`.
- End label: `Active now` pill for current session, else relative time from `created_at`.
- Empty state: `No active sessions found.`

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Full name | `name` (`form.elements.namedItem('name')`) | `text` | Yes (client validation) | `trim().length >= 2`; error: `Enter your name.`; first invalid field focused | N/A | `activeProfile.name` from localStorage/`/auth/me` | `users.full_name VARCHAR(255)` or split `first_name`/`last_name` ⚠️ backend receives `name` |
| Work email (Account Identity) | `name="email"` | `email` | Displayed, not editable | Readonly/disabled-for-edit in UI: `readonly aria-readonly="true" tabindex="-1"`, hint shown; reset enforces readonly; not submitted by update call | N/A | `activeProfile.email` | `users.email VARCHAR(320) UNIQUE NOT NULL` |
| Job title | `name="title"` | `text` | No explicit required validation | Trimmed; no error message shown | N/A | `activeProfile.jobTitle` | `users.job_title VARCHAR(120)` |
| Phone number | `name="phone"` | `tel` | No explicit required validation | Trimmed; no format validation shown | N/A | `activeProfile.phone` | `users.phone VARCHAR(32)` |

**Form behavior fields/buttons (not persisted as data columns):**
| Field/control | Code key | Type | Required? | Validation/behavior | Options/default | Suggested DB column + type |
|---|---|---|---|---|---|---|
| Unsaved changes indicator | `[data-k="ac-dirty"]` | UI indicator | N/A | Shown when form differs from `activeProfile` (`name`, `title`, `phone`) | Hidden by default | N/A |
| Discard | `[data-k="ac-reset"]` | Button | N/A | Resets form to `activeProfile`; clears field errors | Hidden when clean | N/A |
| Save profile | `[data-k="ac-save"]` submit | Button | N/A | Disabled when clean; on submit validates name; calls `updateProfile`; success toast/failure toast | Disabled initially when clean | N/A |
| Theme selection | `.st-theme[data-pref]` | Button group (`aria-pressed`) | N/A | Saves local theme via `setSavedTheme`; updates pressed state | `light`, `dark`, `system`; default from `getSavedTheme()` | Local preference only (`localStorage`) ⚠️ no DB column seen |
| Accent colour | `[data-k="ac-accents"]` picker | Accent picker component | N/A | Bound by `bindAccentPicker`; updates `[data-k="ac-accent-name"]` | Current accent from `getCurrentAccentName()` | Local preference only ⚠️ no DB column seen |

#### C. Tables / Lists
| Collection | Type | Columns/fields shown | Search | Filters | Sort | Pagination | Row actions | Bulk actions |
|---|---|---|---|---|---|---|---|---|
| Active sessions | Rows/list (`.rows [data-k="ac-sessions"]`) | Icon, device, "This device" badge, app/browser+OS, IP, status/time (`Active now` or relative time) | No | No | No explicit sort in UI; rendered in API order | No | No per-row action; global "Sign out other sessions" | No |

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Discard (`[data-k="ac-reset"]`) | Resets profile form fields to current `activeProfile` | None (client-only) |
| Save profile (`[data-k="ac-save"]`, form submit) | Validates name, sends profile update, updates UI/local cached user, shows toast | `PUT /auth/me` via `authService.updateProfile({ name, jobTitle, phone })` |
| Theme buttons (`.st-theme`) | Sets theme preference locally and updates button state | None (local storage/UI state) |
| Accent picker (`[data-k="ac-accents"]`) | Changes accent locally and updates accent name label | None (local storage/UI state) |
| Sign out other sessions (`[data-k="ac-out"]`) | Confirms, revokes other sessions, refreshes session list, shows toast | `POST /auth/sessions/revoke-others` via `authService.revokeOtherSessions()` |

**Implicit data loads on init:**
| Trigger | UI effect | Backend action |
|---|---|---|
| Account subtab init | Loads fresh profile, populates header/form/role metadata | `GET /auth/me` via `authService.getMe()` |
| Account subtab init | Loads live sessions list and session count/subtitle | `GET /auth/sessions` via `authService.getActiveSessions()` |

#### E. Navigation / Links
| Link/Navigation | From | To | Params/state |
|---|---|---|---|
| Settings shell subtab route | Sidebar/router (outside this file) | `/settings/account` | Subtab param `account` |
| No in-page links in Account subtab | N/A | N/A | N/A |

#### F. Relations
| UI element | Depends on | Notes |
|---|---|---|
| Profile/session data | Authenticated current user/token | Uses `localStorage` seed (`Vels:active_user`) then refreshes from `/auth/me` and `/auth/sessions` |
| Privileges & Security role/tier | `activeProfile.userType`, `activeProfile.roleName` | `SUPER_ADMIN` shown as Tier 1 / Super Administrator full privilege |
| Session rows | `liveSessions[]` from API | `is_current` determines "This device"/Active now |

#### G. Mock Data Found
**File:** `src/features/settings/subtabs/account.ts` (fallback initial profile when no `Vels:active_user` in localStorage)
```json
{
  "id": 1,
  "email": "admin@velsagro.com",
  "name": "Super Administrator",
  "jobTitle": "Super Administrator",
  "phone": "",
  "roleName": "Super Administrator",
  "userType": "SUPER_ADMIN",
  "permissions": ["*"],
  "isActive": true,
  "lastLoginAt": "2026-...ISO",
  "createdAt": "2026-...ISO"
}
```
**LocalStorage seed shape read by code (`Vels:active_user`):**
```json
{
  "id": 1,
  "email": "admin@velsagro.com",
  "firstName": "Admin",
  "lastName": "",
  "first_name": "Admin",
  "last_name": "",
  "name": "Admin User",
  "jobTitle": "Super Administrator",
  "job_title": "Super Administrator",
  "phone": "",
  "roleName": "Super Administrator",
  "role": "Super Administrator",
  "roleId": null,
  "userType": "SUPER_ADMIN",
  "user_type": "SUPER_ADMIN",
  "permissions": ["*"],
  "lastLoginAt": "2026-...ISO",
  "createdAt": "2026-...ISO"
}
```

#### H. Permissions / Roles visible in UI
| Role/permission visibility | Where | Behavior |
|---|---|---|
| `activeProfile.roleName` | Profile header and Privileges card | Display-only; comes from local seed/API |
| `activeProfile.userType` | Privileges card | `SUPER_ADMIN` => "Super Administrator (Full System Privilege)", Tier 1 pill; else "Dashboard Staff User", Tier 2 pill |
| `permissions` | Loaded into `activeProfile.permissions` | Not rendered as matrix/list in Account UI; only stored in client state. ⚠️ UNCLEAR: whether UI gates Account actions by these permissions. |
| Session revocation | "Sign out other sessions" button | No explicit permission check in this file; relies on authenticated API behavior. ⚠️ UNCLEAR: server-side permission requirement. |

---

### Page: Settings Company
- Route: `/settings/company`
- File: `src/features/settings/subtabs/company.ts`, mounted by `src/features/settings/settings.ts`
- Purpose: Manage business/company details, stock/location preferences, location overview, exports, and demo-data reset.
- Entity / Module: Company settings (`store.settings.company`), preferences (`store.settings.prefs`), locations, exports (stock/orders/movements), demo reset.
- Page type: Settings

#### A. Content Sections
| Section | Type | Content shown | Key data attributes / notes |
|---|---|---|---|
| Page header | Header | Eyebrow: `The business behind Vels`; Title: `Company` | `renderPageHeader(...)` |
| Business details | Card/form | Trading/legal/contact/address/tax/currency/timezone/fiscal start; dirty indicator; save button | `[data-k="co-d-t"]`, `[data-k="co-form"]`, `[data-k="co-dirty"]`, `[data-k="co-save"]` |
| Stock preferences | Card/preferences | Expiry warning segmented control + live expiring lot count; low-stock mode segmented control; default ship-from location select; week starts segmented control; saved badges per pref row | `[data-k="co-p-t"]`, `[data-k="pref-exp"]`, `[data-k="pref-low"]`, `[data-k="pref-loc"]`, `[data-k="pref-week"]`, `[data-k="co-exp-n"]`, `[data-k="co-loc"]` |
| Locations | Card/list | Site count subtitle, location rows with kind icon/tone, address/city/manager, capacity meter, stock/capacity, Manage link | `[data-k="co-l-t"]`, `[data-k="co-locs"]` |
| Your data | Card/actions | Export Stock/Orders/Stock ledger buttons; Reset demo data danger zone | `[data-k="co-x-t"]`, `[data-export="stock|orders|moves"]`, `[data-k="co-reset"]` |

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Trading name | `name="name"` | `text` | Yes (client) | Trim required; error: `Enter the trading name.` | N/A | `store.settings.company.name` | `company_settings.trading_name VARCHAR(255) NOT NULL` |
| Legal name | `name="legal"` | `text` | Yes (client) | Trim required; error: `Enter the legal name.` | N/A | `store.settings.company.legal` | `company_settings.legal_name VARCHAR(255) NOT NULL` |
| Contact email | `name="email"` | `email` | Yes (client format) | `EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/`; error: `That email doesn’t look right.` | N/A | `store.settings.company.email` | `company_settings.contact_email VARCHAR(320)` |
| Phone | `name="phone"` | `tel` | No explicit required validation | Trimmed on save; no format validation | N/A | `store.settings.company.phone` | `company_settings.phone VARCHAR(32)` |
| Registered address | `name="address"` | `text` | No explicit required validation; wide field | Trimmed on save | N/A | `store.settings.company.address` | `company_settings.registered_address TEXT` |
| EIN | `name="taxId"`, placeholder `00-0000000` | `text` | Yes (format) | `EIN_REGEX = /^\d{2}-?\d{7}$/`; error: `An EIN is nine digits: 12-3456789.` | N/A | `store.settings.company.taxId` | `company_settings.tax_id VARCHAR(20)` |
| Currency | `name="currency"` | `select` | No explicit required validation | Must be selected option; saved as trimmed value | `CURRENCY_OPTIONS`: `INR` Indian rupee (INR), `USD` US dollar (USD), `CAD` Canadian dollar (CAD), `EUR` Euro (EUR), `GBP` Pound sterling (GBP) | `store.settings.company.currency` | `company_settings.currency_code CHAR(3)` |
| Time zone | `name="timezone"` | `select` | No explicit required validation | Saved as selected value | `TIMEZONE_OPTIONS`: `America/New_York`, `America/Chicago`, `America/Denver`, `America/Los_Angeles` | `store.settings.company.timezone` | `company_settings.timezone VARCHAR(64)` |
| Financial year starts | `name="fiscalStart"` | `select` | No explicit required validation | Saved as selected month name | `MONTH_NAMES`: January-December | `store.settings.company.fiscalStart` | `company_settings.fiscal_year_start_month VARCHAR(16)` or `SMALLINT` |
| Expiry warning | segmented control `.st-seg-exp` (`aria-label="Expiry warning"`) | segmented button group | N/A | On change updates `store.settings.prefs.expiryWarnDays = Number(val)`, notifies `settings,batches`, updates count, shows toast | `30 d`/`60 d`/`90 d`/`120 d` values `30,60,90,120` | `String(prefs.expiryWarnDays)` | `company_preferences.expiry_warn_days SMALLINT` |
| Low stock is judged by | segmented control `.st-seg-low` | segmented button group | N/A | Updates `prefs.lowStockMode` to `fixed` or `cover` | `Reorder point`=`fixed`, `Days of cover`=`cover` | `prefs.lowStockMode` | `company_preferences.low_stock_mode ENUM('fixed','cover')` |
| Ship from | `[data-k="co-loc"]` select, `aria-label="Default ship-from location"` | `select` | N/A | Updates `prefs.defaultLoc` to selected location id; toast includes location name | `store.locations.map(loc => [loc.id, loc.name])` | `prefs.defaultLoc` | `company_preferences.default_ship_from_location_id VARCHAR/UUID/INT` ⚠️ type depends on location id |
| Week starts on | segmented control `.st-seg-week` | segmented button group | N/A | Updates `prefs.weekStart` to `mon` or `sun` | `Monday`=`mon`, `Sunday`=`sun` | `prefs.weekStart` | `company_preferences.week_starts_on ENUM('mon','sun')` |

#### C. Tables / Lists
| Collection | Type | Columns/fields shown | Search | Filters | Sort | Pagination | Row actions | Bulk actions |
|---|---|---|---|---|---|---|---|---|
| Locations | Rows/list (`[data-k="co-locs"]`) | Location icon/tag by kind, name, address/city, manager name, stock meter, `stock of capacity` | No | No | No | No | Row is link to `/warehouses/locations/${loc.id}` | No |
| Exports | Action list/buttons | Stock, Orders, Stock ledger labels/descriptions/counts | No | No | No | No | Click exports CSV | No |

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Save details (`[data-k="co-save"]`, submit) | Validates company form; updates `store.settings.company`; notifies store; toast | No API call in this file; updates client store only. ⚠️ UNCLEAR: backend persistence endpoint. |
| Expiry warning segmented options | Updates expiry warning pref, recalculates expiring-lot count, saves badge/toast | No API call in this file; client store `settings,batches` notify. ⚠️ UNCLEAR: persistence. |
| Low stock mode segmented options | Updates low-stock mode pref | No API call in this file. ⚠️ UNCLEAR: persistence. |
| Ship from select (`[data-k="co-loc"]`) | Updates default ship-from location pref | No API call in this file. ⚠️ UNCLEAR: persistence. |
| Week starts segmented options | Updates week-start pref | No API call in this file. ⚠️ UNCLEAR: persistence. |
| Export Stock (`[data-export="stock"]`) | Downloads stock CSV | Client-side export via `exportStockCsv()`; no backend endpoint in this file. |
| Export Orders (`[data-export="orders"]`) | Downloads orders CSV | Client-side export via `exportOrdersCsv()`; no backend endpoint. |
| Export Stock ledger (`[data-export="moves"]`) | Downloads movements CSV | Client-side export via `exportMovementsCsv()`; no backend endpoint. |
| Reset data (`[data-k="co-reset"]`) | Confirms destructive reset, resets demo data, reloads page | Client-side `resetDemoData()` + `location.reload()`; no backend endpoint in this file. |
| Manage (locations card) | Navigates to warehouses locations | Route navigation to `/warehouses/locations` |

#### E. Navigation / Links
| Link/Navigation | From | To | Params/state |
|---|---|---|---|
| Manage locations | Company Locations card header | `/warehouses/locations` | None |
| Location row | Locations list row | `/warehouses/locations/${loc.id}` | `loc.id` path param |
| Settings route | Settings shell | `/settings/company` | Subtab `company` |

#### F. Relations
| UI element | Depends on | Notes |
|---|---|---|
| Currency/timezone/fiscal selects | Hardcoded option arrays in file | Not loaded from backend in this file |
| Ship-from select | `store.locations` | Uses `loc.id`, `loc.name` |
| Location rows | `store.locations`, `getLocationStockUnits`, `findMemberById(loc.managerId)` | Manager name displayed from team member lookup |
| Expiry warning count | `store.settings.prefs.expiryWarnDays`, `getExpiringBatches()` | Recomputed on batches/settings changes |
| Exports | `store.orders.length`, `store.moves.length`, export helpers | Counts shown in descriptions |
| Company save/reset | `store.settings.company`, store notify/subscriptions | Other settings subtabs react through store subscriptions |

#### G. Mock Data Found
**File:** `src/features/settings/subtabs/company.ts` (hardcoded option catalogs)
```json
{
  "TIMEZONE_OPTIONS": [
    ["America/New_York", "Eastern (New York)"],
    ["America/Chicago", "Central (Chicago)"],
    ["America/Denver", "Mountain (Denver)"],
    ["America/Los_Angeles", "Pacific (Los Angeles)"]
  ],
  "CURRENCY_OPTIONS": [
    ["INR", "Indian rupee (INR)"],
    ["USD", "US dollar (USD)"],
    ["CAD", "Canadian dollar (CAD)"],
    ["EUR", "Euro (EUR)"],
    ["GBP", "Pound sterling (GBP)"]
  ],
  "MONTH_NAMES": ["January","February","March","April","May","June","July","August","September","October","November","December"]
}
```
**Company object shape inferred from usage:**
```json
{
  "name": "string",
  "legal": "string",
  "email": "string",
  "phone": "string",
  "address": "string",
  "taxId": "string",
  "currency": "INR|USD|CAD|EUR|GBP",
  "timezone": "America/New_York|America/Chicago|America/Denver|America/Los_Angeles",
  "fiscalStart": "January...December"
}
```

#### H. Permissions / Roles visible in UI
| Role/permission visibility | Where | Behavior |
|---|---|---|
| No explicit role/permission gating in Company subtab code | Entire page | Any user reaching page can interact with visible controls in UI code. ⚠️ UNCLEAR: server-side authorization. |
| Manager names in locations | Locations list | Display-only relation to team members; no role-based action gating. |

---

### Page: Settings Team & Roles
- Route: `/settings/team` (deep link: `/settings/team/:memberId` opens member drawer)
- File: `src/features/settings/subtabs/team.ts`, mounted by `src/features/settings/settings.ts`
- Purpose: Manage dashboard staff users, assign roles, manage CRUD permission matrix per role, create custom roles, and view seat usage.
- Entity / Module: Dashboard users, roles, permissions, RBAC matrix, seats/billing plan context.
- Page type: Settings (with list/table, matrix editor, drawers/modals)

#### A. Content Sections
| Section | Type | Content shown | Key data attributes / notes |
|---|---|---|---|
| Page header | Header/stats | Eyebrow `Who works in Vels and what they can do`; title `Team & roles`; Invite teammate button; stats: Members, Active today, Pending invites, Seats left | `[data-k="tm-invite"]`, stat keys `members,active,invited,seats` |
| Members | Card/table + toolbar | Search input, role filter chips, members table, empty state | `[data-k="tm-t"]`, `[data-k="tm-sub"]`, `[data-k="tm-q"]`, `[data-k="tm-roles"]`, `[data-k="tm-rows"]` |
| What each role can do | Card/matrix editor | CRUD permission matrix grouped by module; dirty/discard/save; create role button; Owner locked column; dynamic role columns | `[data-k="tm-p-t"]`, `[data-k="tm-matrix-dirty"]`, `[data-k="tm-matrix-reset"]`, `[data-k="tm-matrix-save"]`, `[data-k="tm-add-role"]`, `[data-k="tm-matrix-wrap"]`, `[data-k="tm-matrix-table"]` |
| Seats | Card/summary | Used seats, cap, plan label, meter, key, note, link to billing | `[data-k="tm-s-t"]`, `[data-k="tm-used"]`, `[data-k="tm-cap"]`, `[data-k="tm-plan"]`, `[data-k="tm-meter"]`, `[data-k="tm-note"]` |
| Create new role modal | Quick-create modal | Role name, description, starting CRUD preset | opened by `handleCreateRoleModal` |
| Invite new teammate modal | Quick-create modal | Full name, work email, job title, phone, assigned role | opened by `handleInviteTeammateModal` |
| Member drawer | Drawer (deep link/click path exists) | Avatar, name, job title, active/inactive pill, role pill, contact rows (email, phone), email action | `openMemberDrawer(memberId)` |

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Search staff members… | `[data-k="tm-q"]` input, `aria-label="Search people"` | `search` | No | Case-insensitive client filter on full name, email, job title | N/A | `''` | N/A (query param for `GET /admin/dashboard-users?q=` possible; UI currently filters client-side after load) |
| Role filter chips | `[data-role-f]` buttons | chip/button group (`aria-pressed`) | No | Filters by `all` or role id string | `Everyone` + dynamic `liveRoles` | `all` | N/A |
| Member role assignment | `select.st-role[data-user-id]`, `aria-label="Role for <name>"` | `select` | Yes (must pick existing role) | On change parses ints; calls update API; on failure toast; on success updates local role and chips | `liveRoles.map(r => [r.id, r.name])` | `user.role_id` selected | `dashboard_users.role_id BIGINT/INT NOT NULL FK -> roles.id` |
| Permission matrix checkbox (role columns) | `.st-perm-cb[data-role-id][data-perm-id]` | `checkbox` | No | Toggle updates in-memory `rolePermMap`; marks matrix dirty; disabled if `permId` missing | Dynamic roles x CRUD_SCHEMA permissions | Checked if role has permission id in `rolePermMap` | `role_permissions.role_id FK`, `role_permissions.permission_id FK` (junction) |
| Owner matrix checkbox | Owner column checkbox | `checkbox` disabled checked | N/A | Always checked/disabled; locked indicator | Fixed Owner/Tier 1 column | checked | N/A (Superadmin implicit full access) |
| Discard matrix changes | `[data-k="tm-matrix-reset"]` | Button | N/A | Restores `savedRolePermMap`, rerenders matrix, clears dirty | Hidden unless dirty | N/A | N/A |
| Save matrix changes | `[data-k="tm-matrix-save"]` | Button | N/A | Computes dirty roles; sends `updateRole` per dirty role; refreshes roles; toast | Hidden unless dirty | N/A | N/A |

**Create New Role modal fields (`handleCreateRoleModal`):**
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Role name | `name` | text (quick modal field) | Yes | Trim required; error `Role name is required.`; duplicate name check case-insensitive against `liveRoles`: `A role with this name already exists in the system.` | N/A | empty | `roles.name VARCHAR(120) UNIQUE NOT NULL` |
| Role description | `description` | text (quick modal field, wide) | No | Trimmed; sent as `''` if empty | N/A | empty | `roles.description TEXT NULL` |
| Starting CRUD permission preset | `crudPreset` | `select` | No (has default) | Used to compute initial `permission_ids`; not sent as separate DB field | `crud` Full CRUD; `cru` CRU no Delete; `crd` CRD no Edit; `read` Read-Only; `empty` Clean slate | `cru` | N/A (transient UI preset) |

**Invite New Teammate modal fields (`handleInviteTeammateModal`):**
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Full name | `name` | text | Yes | Trim required; error `Full name is required.`; split into first/last by whitespace | N/A | empty | `dashboard_users.first_name VARCHAR(100)`, `dashboard_users.last_name VARCHAR(100)` |
| Work email | `email` | `email` | Yes | Trim/lowercase; must include `@`; error `A valid work email is required.` | N/A | empty | `dashboard_users.email VARCHAR(320) UNIQUE NOT NULL` |
| Job title | `title` | text | No | Trimmed; default fallback `Operations Staff` when submitting | N/A | empty | `dashboard_users.job_title VARCHAR(120)` |
| Phone number | `phone` | `tel` | No | Trimmed; sent as `undefined` if empty | N/A | empty | `dashboard_users.phone VARCHAR(32) NULL` |
| Assigned Role | `roleId` | `select` | Yes (selected) | Parsed as int; fallback to first live role or 1 | `liveRoles.map(r => [String(r.id), r.name])` | `String(liveRoles[0]?.id || 1)` | `dashboard_users.role_id INT/BIGINT NOT NULL FK -> roles.id` |

#### C. Tables / Lists
| Collection | Type | Columns shown | Search fields | Filters | Sort options | Pagination | Row actions | Bulk actions |
|---|---|---|---|---|---|---|---|---|
| Members table (`.st-mtable`) | Table | `Person` (avatar, full name, job title · email), `Phone`, `Role` (select), `Status` pill, `Actions` (sr-only header, toggle button) | Search input `[data-k="tm-q"]` filters by name, email, job title (client-side) | Role chips: `Everyone` + one chip per `liveRoles` by role id | None visible | None visible | Role dropdown change updates user role; Activate/Deactivate button toggles status; row has `data-open` but click handler in code only handles toggle/clear - ⚠️ UNCLEAR: if row click opens drawer in current code | None |

**Role chip counts:** `Everyone <b data-rn="all">total</b>` and per role `<b data-rn="${r.id}">count</b>`.

**Member row actions/buttons:**
- Role select: `data-user-id="${user.id}"`.
- Status toggle: `data-toggle-status="${user.id}"`, title/text `Deactivate` or `Activate`, icon `close` or `check`.

**Permission matrix table (`.st-matrix`):**
| Column | Description |
|---|---|
| Permission (CRUD Action) | Grouped by module section headers; each row shows CRUD badge (`C/R/U/D`), permission name |
| Owner | Locked checked disabled checkbox; `Tier 1 / Superadmin` |
| Dynamic role columns | One column per `liveRoles`, shows role name, `Custom` badge if `!r.is_system`, staff count `data-rc` |

**Matrix row grouping/permission keys (exact):**
| Module label | Module key | Permission code | Action | Action label | Permission name |
|---|---|---|---|---|---|
| Products & Formulas | `products` | `products.create` | C | Create | Create products, raw materials & formulas |
| Products & Formulas | `products` | `products.read` | R | Read | View product catalog, formulas & inventory stock |
| Products & Formulas | `products` | `products.update` | U | Update | Edit product specifications, pricing & adjustments |
| Products & Formulas | `products` | `products.delete` | D | Delete | Delete or archive discontinued products & batches |
| Sales Orders & Fulfillment | `orders` | `orders.create` | C | Create | Create new sales orders, quotes & invoices |
| Sales Orders & Fulfillment | `orders` | `orders.read` | R | Read | View sales orders, stages, dispatch & status |
| Sales Orders & Fulfillment | `orders` | `orders.update` | U | Update | Advance fulfillment stages & update order notes |
| Sales Orders & Fulfillment | `orders` | `orders.delete` | D | Delete | Cancel, refund or delete sales orders |
| Customers & Stockists | `customers` | `customers.create` | C | Create | Register new stockists, distributors & shoppers |
| Customers & Stockists | `customers` | `customers.read` | R | Read | View customer directory, order history & credit |
| Customers & Stockists | `customers` | `customers.update` | U | Update | Update customer credit terms, contacts & addresses |
| Customers & Stockists | `customers` | `customers.delete` | D | Delete | Delete or blacklist customer accounts |
| Purchasing & Raw Materials | `purchasing` | `purchasing.create` | C | Create | Create purchase orders & vendor delivery requests |
| Purchasing & Raw Materials | `purchasing` | `purchasing.read` | R | Read | View purchase orders, supplier logs & raw stock |
| Purchasing & Raw Materials | `purchasing` | `purchasing.update` | U | Update | Update purchase orders & receive vendor deliveries |
| Purchasing & Raw Materials | `purchasing` | `purchasing.delete` | D | Delete | Cancel, void or delete supplier purchase orders |
| Team & RBAC Permissions | `team` | `team.create` | C | Create | Invite teammates & create custom roles |
| Team & RBAC Permissions | `team` | `team.read` | R | Read | View staff directory, assigned roles & permissions |
| Team & RBAC Permissions | `team` | `team.update` | U | Update | Modify teammate details, roles & permission matrix |
| Team & RBAC Permissions | `team` | `team.delete` | D | Delete | Deactivate/remove teammates & delete custom roles |

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Invite teammate (`[data-k="tm-invite"]`) | Opens invite modal | Modal submit: `POST /admin/dashboard-users` via `createDashboardUser()` |
| Send invite (modal submit) | Validates fields, splits name, creates dashboard user, refreshes users/chips/table | `POST /admin/dashboard-users`, payload `{ email, password, first_name, last_name?, phone?, job_title?, role_id }`; password defaults to `'Staff@123456'` if absent |
| Search input (`[data-k="tm-q"]`) | Filters members table client-side | No API call; `getDashboardUsers(search?)` exists in service but UI uses local filter only. ⚠️ UNCLEAR: intended behavior. |
| Role filter chip (`[data-role-f]`) | Filters members by all/role id | None (client-side) |
| Role select in row (`[data-user-id]`) | Updates staff role in DB, toast, updates local user/chips | `PUT /admin/dashboard-users/${id}` via `updateDashboardUser(id,{role_id})` |
| Activate/Deactivate (`[data-toggle-status]`) | Toggles `is_active`, updates DB, refreshes table, toast | `PATCH /admin/dashboard-users/${id}/status` via `toggleDashboardUserStatus(id,isActive)`, payload `{ is_active: boolean }` |
| Create role (`[data-k="tm-add-role"]`) | Opens create role modal | Modal submit: `POST /admin/roles` |
| Create role (modal submit) | Validates name uniqueness/presence, computes initial permission IDs by preset, creates role, refreshes roles/matrix/chips/table | `POST /admin/roles`, payload `{ name, description?, permission_ids: number[] }` |
| Matrix checkbox toggle | Marks permission add/remove in memory, sets dirty state | No immediate API call; saved by Save changes |
| Discard (`[data-k="tm-matrix-reset"]`) | Reverts matrix to saved state | None |
| Save changes (`[data-k="tm-matrix-save"]`) | Saves dirty roles' permission sets to DB, refreshes roles, toast | `PUT /admin/roles/${id}` per dirty role via `updateRole(id,{permission_ids})` |
| Change seats (`/settings/billing` link) | Navigates to billing | Route navigation |
| Show everyone (`[data-k="tm-clear"]` in empty state) | Clears search/filter and rerenders table | None |

**Implicit data loads on init:**
| Trigger | UI effect | Backend action |
|---|---|---|
| Team subtab init | Loads roles, permission catalog, dashboard users; builds matrix/maps/filters/table | `GET /admin/roles`, `GET /admin/roles/permissions`, `GET /admin/dashboard-users` via `Promise.all(getRoles(), getAllPermissions(), getDashboardUsers())` |

#### E. Navigation / Links
| Link/Navigation | From | To | Params/state |
|---|---|---|---|
| Settings route | Settings shell | `/settings/team` | Subtab `team` |
| Deep link member drawer | Route `/settings/team/:memberId` | Opens member drawer | `memberId` used by `openMemberDrawer`; on close replaces state to `/settings/team` if path starts with `/settings/team/` |
| Change seats | Seats card | `/settings/billing` | None |
| Email staff (drawer) | Member drawer actions/contact rows | `mailto:${user.email}` | Email address |
| Phone (drawer) | Member drawer contact row if phone exists | `tel:${user.phone}` | Phone number |

#### F. Relations
| UI element | Depends on | Notes |
|---|---|---|
| Role columns/chips/select options | `liveRoles` from `/admin/roles` | Dynamic; Owner column is hardcoded in UI |
| Matrix checkboxes | `livePermissionsCatalog` and CRUD_SCHEMA codes | Permission ID resolved by `getPermissionIdByCode(code)`; checkbox disabled if permission ID not found in catalog |
| Members table | `liveDashboardUsers` from `/admin/dashboard-users` | Role name displayed/selected by `role_id` |
| Seats section | `store.settings.billing.seats`, `billing.plan`, active users count | Also updated by settings store subscription in `settings.ts` |
| Invite modal role options | `liveRoles` | Defaults to first role or fallback id 1 |

#### G. Mock Data Found
**File:** `src/features/settings/subtabs/team.ts` (hardcoded CRUD schema / UI permission model; not mock user data)
```json
{
  "CRUD_SCHEMA_sample": {
    "module": "products",
    "label": "Products & Formulas",
    "perms": [
      {
        "action": "C",
        "actionLabel": "Create",
        "code": "products.create",
        "name": "Create products, raw materials & formulas"
      }
    ]
  }
}
```
**Runtime data shapes from API interfaces (teamService.ts):**
```json
{
  "RoleDetail": {
    "id": 1,
    "name": "Manager",
    "description": "string|null",
    "is_system": 1,
    "created_at": "ISO/string",
    "permissionsCount": 0,
    "permissions": [
      {
        "id": 10,
        "code": "products.read",
        "module": "products",
        "description": "..."
      }
    ]
  },
  "DashboardUserItem": {
    "id": 1,
    "email": "user@velsagro.com",
    "first_name": "Karthik",
    "last_name": "Raja",
    "phone": "+91 98400 12345",
    "job_title": "Warehouse Logistics",
    "role_id": 2,
    "role_name": "Manager",
    "is_active": 1,
    "created_by_name": "Admin",
    "last_login_at": "ISO/string",
    "created_at": "ISO/string"
  },
  "PermissionItem": {
    "id": 10,
    "code": "products.read",
    "module": "products",
    "description": "..."
  }
}
```

#### H. Permissions / Roles visible in UI
| Role/permission concept | UI representation | Behavior |
|---|---|---|
| Owner (Superadmin) | Fixed matrix column: `Owner`, `Tier 1`, `Superadmin`, all checkboxes checked+disabled | Always full access in matrix UI; not editable |
| Dynamic roles | Columns from `liveRoles`, chips, member role selects, invite/create role targets | `is_system` roles show no "Custom" badge; non-system show `Custom` badge. No delete/edit role UI visible except permission matrix updates. ⚠️ UNCLEAR: role deletion/edit name/description UI. |
| Permission keys | CRUD matrix uses exact codes in `CRUD_SCHEMA` | Codes: `products.create/read/update/delete`, `orders.create/read/update/delete`, `customers.create/read/update/delete`, `purchasing.create/read/update/delete`, `team.create/read/update/delete` |
| Permission IDs | Checkboxes carry `data-perm-id`, resolved from `/admin/roles/permissions` catalog by code | Save sends `permission_ids` arrays to `PUT /admin/roles/${id}` |
| Team management actions | Invite, role change, activate/deactivate, matrix save/create role | No explicit client-side permission gating in this file; relies on backend auth/RBAC. ⚠️ UNCLEAR: required permission codes for these screens/actions. |

---

### Page: Settings Billing
- Route: `/settings/billing` (deep link: `/settings/billing/:invoiceId` opens invoice drawer)
- File: `src/features/settings/subtabs/billing.ts`, mounted by `src/features/settings/settings.ts`
- Purpose: Manage subscription plan/cycle, payment card, seats, and invoices.
- Entity / Module: Billing plan, seats, payment card, invoices; related to team active member count.
- Page type: Settings / Dashboard hybrid

#### A. Content Sections
| Section | Type | Content shown | Key data attributes / notes |
|---|---|---|---|
| Page header | Header/stats | Eyebrow `Your plan, seats and invoices`; title `Billing`; stats: Per month, Seats in use, Paid this year | stat keys `bill,seats,paid` |
| Plan | Card/plans grid | Billing cycle segmented control, next invoice summary, 3 plan cards with features/current badge/switch buttons | `[data-k="bi-p-t"]`, `[data-k="bi-next"]`, `.st-seg-cycle`, `[data-k="bi-plans"]`, `[data-plan]`, `[data-switch]`, `[data-price]`, `[data-billed]` |
| Payment method | Card | Visual credit card face, charged-on text, Update card button | `[data-k="bi-c-t"]`, `[data-k="bi-card"]`, `[data-k="bi-update"]` |
| Seats | Card/control | Seat subtitle/cap, stepper, seats count/cost/note, meter, help note, holders avatar stack, Manage team link | `[data-k="bi-s-t"]`, `[data-k="bi-seat-sub"]`, `[data-k="bi-seatrow"]`, `[data-k="bi-seat-cost"]`, `[data-k="bi-seat-note"]`, `[data-k="bi-seat-meter"]`, `[data-k="bi-seat-help"]`, `[data-k="bi-holders"]` |
| Invoices | Card/table | Filter segmented control, invoice table, empty states | `[data-k="bi-i-t"]`, `[data-k="bi-inv-sub"]`, `.st-seg-inv`, `[data-k="bi-rows"]` |
| Update card modal | Quick-create modal | Card number, expiry, CVC, name on card | `openUpdateCardModal()` |
| Invoice drawer | Drawer | Invoice ID/date/status, amount, paid with, lines, billed-to company info, download CSV | `openInvoiceDrawer(invoiceId)` |

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Billing cycle | `.st-seg-cycle` segmented control, `aria-label="Billing cycle"` | segmented button group | N/A | Updates `store.settings.billing.cycle` to `monthly`/`yearly`; notifies settings; toast | `Monthly`=`monthly`, `Yearly · save 20%`=`yearly` | `billing.cycle` | `billing_settings.cycle ENUM('monthly','yearly')` |
| Seats stepper | `.stepper__in` inside `[data-k="bi-seatrow"]`, `aria-label` passed as `seats` to `renderStepper` | number stepper/input | N/A | Clamped to `min=used active members`, `max=plan cap`; on blur resets display; invalid rounds/fallback to used | Min/max dynamic | `billing.seats` | `billing_settings.seats INT NOT NULL` |
| Invoice filter | `.st-seg-inv`, `aria-label="Show invoices"` | segmented button group | N/A | Filters invoice list client-side | `All`=`all`, `Paid`=`paid`, `Due`=`due` | `all` | N/A |
| Card number (modal) | `name="number"` | text with `inputMode=numeric`, `autocomplete=cc-number` | Yes | Digits only, grouped in 4s, max 19 digits; length 15-16; Amex must be 15; Luhn checksum; error messages specific | N/A | empty | ⚠️ Do not store raw PAN. Suggest `payment_methods.card_last4 CHAR(4)`, `payment_methods.brand VARCHAR(20)`, tokenized provider reference |
| Expiry (modal) | `name="exp"` | text with `inputMode=numeric`, `autocomplete=cc-exp`, placeholder `MM/YY` | Yes | Must match `MM/YY`, month 01-12; must not be expired relative to current date | N/A | empty | `payment_methods.exp_month SMALLINT`, `payment_methods.exp_year SMALLINT` or `exp_char CHAR(5)` |
| Security code (modal) | `name="cvc"` | text with `inputMode=numeric` | Yes | Must match `/^\d{3,4}$/` | N/A | empty | ⚠️ Never store CVC; transient PCI field only |
| Name on card (modal) | `name="name"` | text | Yes | Required by modal field config; stored to `billing.card.name` | N/A | `store.settings.billing.card.name` | `payment_methods.cardholder_name VARCHAR(255)` |

**Plan cards (action controls, not form fields):**
| Control | Code key | Type | Validation/behavior | Options/default | Suggested DB column + type |
|---|---|---|---|---|---|
| Switch plan button | `[data-switch="${plan.name}"]` | Button | Disabled for current plan; checks active members <= target cap; confirms; updates plan and seats cap clamp | Plans: Studio/Growth/Scale | `billing_settings.plan_name VARCHAR(50)` |

#### C. Tables / Lists
| Collection | Type | Columns shown | Search fields | Filters | Sort options | Pagination | Row actions | Bulk actions |
|---|---|---|---|---|---|---|---|---|
| Invoices table (`.st-itable`) | Table | `Invoice` (mono id + date), `Description` (`Vels ${plan} · Month Year`), `Status` pill Paid/Due, `Amount` money, download icon button column | None | Segmented filter: all/paid/due | None visible | None visible | Row click navigates to `/settings/billing/${inv.id}` (except button/a clicks); download button downloads CSV; drawer opened by deep link | None |

**Plan list/cards:** Studio, Growth, Scale with price, billed text, feature list, switch/current button.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Billing cycle toggle | Changes monthly/yearly billing display and stored cycle | No API call in file; client store update. ⚠️ UNCLEAR: persistence endpoint. |
| Switch to {plan} (`[data-switch]`) | Confirms plan switch, validates seat cap vs active members, updates plan/seats, animates badge, toasts | No API call in file; client store update. ⚠️ UNCLEAR: persistence endpoint. |
| Update card (`[data-k="bi-update"]`) | Opens update card modal | Modal submit updates client store card only. ⚠️ UNCLEAR: payment provider/backend endpoint; should be tokenized PCI flow. |
| Save card (modal submit) | Validates card number/expiry/CVC/name; detects brand; stores masked card in store; animates card flip; toast | No API call in file. ⚠️ UNCLEAR: backend/payment gateway endpoint. |
| Seats stepper +/-/input | Adjusts seats within used..cap; saves badge on change | No API call in file; client store update. ⚠️ UNCLEAR: persistence endpoint. |
| Manage team link | Navigates to team settings | Route `/settings/team` |
| Invoice filter (`.st-seg-inv`) | Filters invoices table | None |
| Download invoice row button (`[data-dl]`) | Downloads invoice CSV | Client-side `downloadFile`; no backend endpoint. |
| Invoice row click (`[data-inv]`) | Navigates to `/settings/billing/${invoiceId}`; deep-link opens drawer | Route navigation only |
| Download CSV in drawer (`[data-d-dl]`) | Downloads invoice CSV | Client-side download |
| Show all invoices (`[data-k="bi-all"]`) | Resets invoice filter to All | None |

#### E. Navigation / Links
| Link/Navigation | From | To | Params/state |
|---|---|---|---|
| Settings route | Settings shell | `/settings/billing` | Subtab `billing` |
| Invoice deep link | Route param | `/settings/billing/:invoiceId` opens drawer | `invoiceId` matched against `store.settings.billing.invoices` |
| Manage team | Seats card | `/settings/team` | None |
| Invoice row | Invoices table row click | `/settings/billing/${inv.id}` | Invoice ID |

#### F. Relations
| UI element | Depends on | Notes |
|---|---|---|
| Plan prices/capacity | Hardcoded `PLANS` array | Plan cap constrains seats and plan switch |
| Seats in use | `getActiveMembersCount()` from team subtab/store | Uses live dashboard users if loaded; fallback store.team active members |
| Holders avatar stack | `store.team` active/non-invited members | Display-only |
| Invoice plan name | `getPlanNameByPrice(amount)` maps amount to plan name or current plan | Uses hardcoded plan prices and yearly 20% |
| Billed-to drawer | `store.settings.company` and `store.settings.billing.card` | Company legal/address/taxId displayed |
| Next invoice date | `getNextInvoiceDate()` = 3rd of current/next month based on current date | UI-calculated |

#### G. Mock Data Found
**File:** `src/features/settings/subtabs/billing.ts` (hardcoded plans)
```json
{
  "PLANS": [
    {
      "name": "Studio",
      "price": 49,
      "cap": 5,
      "blurb": "One maker, one shelf",
      "feats": [
        "Up to 5 seats",
        "1 stock location",
        "Batches with expiry dates",
        "Online and studio orders"
      ]
    },
    {
      "name": "Growth",
      "price": 149,
      "cap": 15,
      "blurb": "A lab that sells wholesale",
      "feats": [
        "Up to 15 seats",
        "3 stock locations",
        "QA release and lot holds",
        "Wholesale orders and stockists",
        "Purchase orders and suppliers"
      ]
    },
    {
      "name": "Scale",
      "price": 349,
      "cap": 50,
      "blurb": "Several sites and a team",
      "feats": [
        "Up to 50 seats",
        "Unlimited locations",
        "Everything in Growth",
        "API and webhooks",
        "SSO and audit export"
      ]
    }
  ]
}
```
**Billing store shapes inferred from usage:**
```json
{
  "billing": {
    "plan": "Studio|Growth|Scale",
    "cycle": "monthly|yearly",
    "seats": 15,
    "card": {
      "brand": "Visa",
      "last4": "4242",
      "exp": "MM/YY",
      "name": "Card Holder"
    },
    "invoices": [
      {
        "id": "INV-001",
        "at": 1710000000000,
        "amount": 149,
        "status": "paid|due"
      }
    ]
  }
}
```

#### H. Permissions / Roles visible in UI
| Role/permission visibility | Where | Behavior |
|---|---|---|
| No explicit role/permission gating in Billing subtab code | Entire page | UI allows plan/card/seat/invoice interactions based on visible controls. ⚠️ UNCLEAR: backend authorization and whether only Owner/Admin can access. |
| Plan capabilities listed as features | Plan cards | "SSO and audit export" shown as Scale feature text only; no enforcement logic in this file. |

---

### Page: Settings Notifications
- Route: `/settings/notifications`
- File: `src/features/settings/subtabs/notifications.ts`, mounted by `src/features/settings/settings.ts`
- Purpose: Configure alert types, delivery channels, and morning digest; send test notification.
- Entity / Module: Notification settings (`store.settings.notify`), alert preferences, digest, test notification.
- Page type: Settings

#### A. Content Sections
| Section | Type | Content shown | Key data attributes / notes |
|---|---|---|---|
| Page header | Header | Eyebrow `What Vels tells you, and where`; title `Notifications`; "Send a test" button | `[data-k="nt-test"]` |
| Alerts | Card/list + filter | Alert rows with icon, title, dynamic text, saved badge, switch; filter segmented control; subtitle with on-count and channel warning | `[data-k="nt-a-t"]`, `[data-k="nt-sub"]`, `.st-seg-nf`, `[data-k="nt-list"]` |
| Where they go | Card/list | Email and Push channel rows with switches and saved badges; email destination uses `store.settings.me.email` | `[data-k="nt-c-t"]`, `[data-row="email"]`, `[data-row="push"]` |
| Morning digest | Card | Digest on/off switch, arrival time select, preview of tomorrow's digest counts | `[data-k="nt-d-t"]`, `[data-row="digest"]`, `[data-k="nt-at-row"]`, `[data-k="nt-at"]`, `[data-k="nt-prev"]` |

#### B. Input Fields
| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Show alerts filter | `.st-seg-nf`, `aria-label="Show alerts"` | segmented button group | N/A | Filters alert list by all/on/off | `All`=`all`, `On`=`on`, `Off`=`off` | `all` (local `activeAlertsFilter`) | N/A (UI filter only) |
| Low stock alert | `data-n="lowStock"` switch, `aria-label="Low stock"` | switch button (`role="switch"`, `aria-checked`) | N/A | Toggles boolean in `store.settings.notify.lowStock`; notifies store; may rerender list when filter active | Boolean | `notify.lowStock` | `notification_settings.low_stock_enabled BOOLEAN` |
| Lots near expiry alert | `data-n="expiry"` | switch | N/A | Toggles `notify.expiry` | Boolean | `notify.expiry` | `notification_settings.expiry_enabled BOOLEAN` |
| New orders alert | `data-n="orders"` | switch | N/A | Toggles `notify.orders` | Boolean | `notify.orders` | `notification_settings.orders_enabled BOOLEAN` |
| Purchase orders alert | `data-n="poUpdates"` | switch | N/A | Toggles `notify.poUpdates` | Boolean | `notify.poUpdates` | `notification_settings.po_updates_enabled BOOLEAN` |
| Returns alert | `data-n="returns"` | switch | N/A | Toggles `notify.returns` | Boolean | `notify.returns` | `notification_settings.returns_enabled BOOLEAN` |
| Email notifications | `data-n="email"`, `aria-label="Email notifications"` | switch | N/A | Toggles `notify.email`; updates alert subtitle warning | Boolean | `notify.email` | `notification_settings.email_enabled BOOLEAN` |
| Push notifications | `data-n="push"`, `aria-label="Push notifications"` | switch | N/A | Toggles `notify.push`; updates alert subtitle warning | Boolean | `notify.push` | `notification_settings.push_enabled BOOLEAN` |
| Morning digest | `data-n="digest"`, `aria-label="Morning digest"` | switch | N/A | Toggles `notify.digest`; updates digest section disabled/preview | Boolean | `notify.digest` | `notification_settings.digest_enabled BOOLEAN` |
| Arrives at | `[data-k="nt-at"]` select inside `[data-k="nt-at-row"]` | `select` | N/A | Disabled when digest off; on change stores `notify.digestAt`, notifies, saves badge/toast | `06:00, 06:30, 07:00, 07:30, 08:00, 09:00` displayed as locale time strings | `notify.digestAt ?? '07:00'` | `notification_settings.digest_at TIME` or `VARCHAR(5)` |

#### C. Tables / Lists
| Collection | Type | Columns/fields shown | Search fields | Filters | Sort options | Pagination | Row actions | Bulk actions |
|---|---|---|---|---|---|---|---|---|
| Alerts list (`[data-k="nt-list"]`) | Row list | Icon/tag, title, dynamic description, saved badge, switch | None | All/On/Off segmented filter | None | None | Toggle switch per alert | None |
| Channels list | Row list | Email and Push rows with switch | None | None | None | None | Toggle switch | None |
| Digest preview | Preview list | "Tomorrow’s would say" + counts for low stock, lots near expiry, orders to ship; or off message | None | None | None | None | Digest toggle and time select | None |

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Send a test (`[data-k="nt-test"]`) | If no channel enabled, shows warning toast; else adds notification, notifies notices, shows success toast with destination | No backend endpoint in file; client-side `addNotification(...)` + store notify. ⚠️ UNCLEAR: real push/email send endpoint. |
| Alert filter segmented control | Filters alert rows | None |
| Alert/channel/digest switches (`[data-n]`) | Toggles corresponding setting in store, updates UI, toast/save badge behavior | No API call in file; client store update. ⚠️ UNCLEAR: persistence endpoint. |
| Digest time select (`[data-k="nt-at"]`) | Saves digest time, toast | No API call in file; client store update. ⚠️ UNCLEAR: persistence endpoint. |
| Show all alerts (`[data-k="nt-all"]`) | Appears in empty state; clicks first filter button to show all | None |

#### E. Navigation / Links
| Link/Navigation | From | To | Params/state |
|---|---|---|---|
| Settings route | Settings shell | `/settings/notifications` | Subtab `notifications` |
| Test notification target | `addNotification` call | `/settings/notifications` | Link passed in notification payload |

#### F. Relations
| UI element | Depends on | Notes |
|---|---|---|
| Low stock alert text/count | `getLowStockProducts()`, `getLowStockMaterials()` | Dynamic count in alert description |
| Expiry alert text/count | `store.settings.prefs.expiryWarnDays`, `getExpiringBatches()` | Expiry window from company prefs |
| Digest preview counts | `getLowStockProducts()+getLowStockMaterials()`, `getExpiringBatches()`, `getActiveOrders()` | Live store-derived preview |
| Email channel destination | `store.settings.me.email` | Display-only |
| Alert subtitle warning | `notify.email`, `notify.push`, alert on-count | Warns when no channel on |

#### G. Mock Data Found
**File:** `src/features/settings/subtabs/notifications.ts` (hardcoded alert definitions and digest times)
```json
{
  "ALERT_DEFS": [
    { "key": "lowStock", "title": "Low stock", "ico": "alert", "tone": "ochre" },
    { "key": "expiry", "title": "Lots near expiry", "ico": "calX", "tone": "teal" },
    { "key": "orders", "title": "New orders", "ico": "orders", "tone": "sky" },
    { "key": "poUpdates", "title": "Purchase orders", "ico": "truck", "tone": "ocean" },
    { "key": "returns", "title": "Returns", "ico": "return", "tone": "rose" }
  ],
  "DIGEST_TIMES": ["06:00", "06:30", "07:00", "07:30", "08:00", "09:00"]
}
```
**Notification settings shape inferred from usage:**
```json
{
  "notify": {
    "lowStock": true,
    "expiry": true,
    "orders": true,
    "poUpdates": true,
    "returns": true,
    "email": true,
    "push": false,
    "digest": true,
    "digestAt": "07:00"
  }
}
```

#### H. Permissions / Roles visible in UI
| Role/permission visibility | Where | Behavior |
|---|---|---|
| No explicit role/permission gating in Notifications subtab code | Entire page | All visible users can toggle settings and send test in UI code. ⚠️ UNCLEAR: backend authorization. |
| Test notification | Header action | Blocked only by channel availability (`email` or `push` must be on), not by role/permission check. |

---


### Page: Customers Farmers (alias /farmers)

- Route: `/customers/farmers`; alias `/farmers` is parsed in `src/core/router.ts` to `{ name: 'customers', params: ['farmers', ...rest] }`; sidebar label is `Customers`.
- File: `src/features/customers/subtabs/farmers.ts`; shell: `src/features/customers/customers.ts`; data: `src/features/customers/farmers-data.ts`; styles: `src/features/customers/customers.css` plus imported `src/features/promotions/promotions.css`.
- Purpose: Manage the Section 11 farmer customer database: landholdings, crops, machinery assets, tractor purchase histories, account status and revenue-tahsildar KYC compliance; register customers and export the directory as CSV.
- Entity / Module: `FarmerCustomer` / `customers → farmers`; localStorage `Vels:farmers`.
- Page type: List (with Create and View modals).

#### A. Content Sections
- Sub-header `Customer Database` with inline badge `Section 11` and text: “Manage verified customer profiles, agricultural landholdings, crop cycles, tractor purchase histories and revenue tahsildar KYC compliance.”
- Header actions: `Export Customers CSV` (`#farmer-export-csv-btn`), `Register New Customer` (`#farmer-register-btn`).
- Four KPI cards computed by `calculateKPIs()`:
  - `Verified Customer Base`: `${totalFarmers} Registered`; meta `${activeCount} active customer accounts`.
  - `Mechanized Land Coverage`: `${totalAcres} Acres`; meta `Sugarcane, Paddy, Cotton & Plantations`.
  - `Cumulative Machinery Spend`: `₹${totalRevenueLakhs} L` where `totalRevenueLakhs = (sum(totalSpent) / 100000).toFixed(2)`; meta `Lifetime direct customer invoice value`.
  - `Revenue KYC Compliance`: `${kycRate}%` where `kycRate = Math.round((kycVerified count / totalFarmers) * 100)`; meta `Pattadhar Passbook & Aadhaar linked`.
- Toolbar with filter pill group `#farmer-filter-pills`: `All Customers`, `✓ Active Accounts`, `🛡️ KYC Verified`, `🚜 Large Holdings (25+ Ac)`, `🌱 Small / Medium (<25 Ac)`; each shows a live `<span class="count">`.
- Search box containing `#farmer-search-input` with placeholder `Search Customer, District, Crops...`.
- Table card `#farmer-table-container` rendering `.promo-table`; empty state `No matching customer records` / `Try adjusting your search keywords.`
- Modal container `#farmer-modals` (used as a mounting point; the two actual dialogs are appended to `document.body`).
- `Customer Dossier — <name>` modal (`openFarmerProfileModal`): quick card with initials avatar, name, `village, district, state`, `tel:` link for `phone`, `🛡️ Verified KYC` or `⏳ Pending KYC`, `Registered: <formatted date>`; grid fields `Total Agricultural Holding`, `Soil Profile`, `Crops Cultivated`, `Pattadhar Passbook No`, `Kisan Credit Card (KCC)`, `Machinery Assets Owned on Farm`, `Direct Purchases & Invoices` (`₹totalSpent (ordersCount orders)` plus link `View Orders & GST Invoices →`), `Agronomist & Field Notes`; footer `Close`, `Send Tractor Quotation`.
- `Register Customer Account` modal (`openRegisterFarmerModal`) with form `#farmer-register-form` and 10 inputs listed in section B.
- Toasts: account activated/deactivated, quotation link sent, customer registered successfully.
- Persistence: `getStoredFarmers()` reads `localStorage['Vels:farmers']`; `saveStoredFarmers()` writes the whole array after create/toggle. The page shell also subscribes to store keys `customers` and `orders`, which re-renders this subtab when those stores change, but farmer records themselves are not in `store.customers`.

#### B. Input Fields

| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Search Customer, District, Crops... | `#farmer-search-input` → module `searchQuery` | `input type="text"` | No | None; lowercased `.trim()` substring match over `name`, `district`, `village`, `phone`, `primaryCrops` | Local `farmers[]` | `''` | No DB column; server-side `GET /customers/farmers?search=` filter |
| Filter pill selection | `#farmer-filter-pills .promo-filter-pill[data-filter]` → `activeFilter` | Button group; values `all`, `active`, `kyc`, `large`, `small` | No | Only client-side predicate | Hardcoded pill list | `'all'` | `is_active BOOLEAN`, `kyc_verified BOOLEAN`, `land_holding_acres DECIMAL(10,2)` |
| Account Active toggle | `.farmer-toggle-active[data-id]` | `input type="checkbox"` | No | None; `change` mutates `f.isActive` then saves all farmers | Row `f.id` | `checked` when `f.isActive` | `is_active BOOLEAN` |
| Customer Full Name * | `#rf-name` | `input type="text"` | Yes (`required`) | Native required only; `.trim()` on submit | User input | Placeholder `Thangavelu K.` | `name VARCHAR(255)` |
| Mobile Number (WhatsApp) * | `#rf-phone` | `input type="tel"` | Yes (`required`) | Native required only; `.trim()` on submit | User input | Placeholder `+91 94431 00000` | `phone VARCHAR(40)` |
| Village / Revenue Block * | `#rf-village` | `input type="text"` | Yes (`required`) | Native required only | User input | Placeholder `Kodumudi, Erode` | `village VARCHAR(255)` |
| District & State * | `#rf-district` | `input type="text"` | Yes (`required`) | Native required only; entire string assigned to `district`; `state` is hardcoded `'Tamil Nadu'` | User input | Placeholder `Erode, Tamil Nadu` | `district VARCHAR(255)`; `state VARCHAR(120)` hardcoded |
| Total Land Holding (Acres) * | `#rf-acres` | `input type="number"` | Yes (`required`) | `step="0.5"`; `parseFloat()` on submit; no range check | User input | Placeholder `20` | `land_holding_acres DECIMAL(10,2)` |
| Dominant Soil Type | `#rf-soil` | `input type="text"` | No | None; falls back to `'Alluvial Clay'` | User input | Placeholder `Red Loam / Clay Soil` | `soil_type VARCHAR(255)` |
| Primary Crops (Comma separated) * | `#rf-crops` | `input type="text"` | Yes (`required`) | Split on `,`, trim, drop empty; fallback `['Sugarcane']` | User input | Placeholder `Turmeric, Sugarcane, Banana` | `primary_crops JSONB` / `TEXT[]` |
| Pattadhar Passbook No | `#rf-patta` | `input type="text"` | No | None; `kycVerified = !!patta` | User input | Placeholder `PATTA-ERD-4412` | `pattadhar_passbook_no VARCHAR(120)` |
| Kisan Credit Card (KCC) No | `#rf-kcc` | `input type="text"` | No | None; stored as `undefined` when blank | User input | Placeholder `KCC-SBI-991024` | `kisan_credit_card_no VARCHAR(120)` |
| Machinery Currently Inquiring / Owned | `#rf-machinery` | `input type="text"` | No | Split on `,`, trim, drop empty; fallback `['Power Tiller']` | User input | Placeholder `Vels Bull 45HP Tractor, 7ft Rotavator` | `machinery_owned JSONB` / `TEXT[]` |
| Reason for rejection | Not present on this page | — | — | — | — | — | — |

#### C. Tables / Lists
- Single table `.promo-table` with exact headers, in order: `Customer Profile & Location`, `Landholding & Crops`, `Machinery Owned`, `Lifetime Spend`, `KYC / Patta Record`, `Account Active`, `Customer Action`.
- Cell contents:
  - `Customer Profile & Location`: two-letter initials avatar from `name`, `name`, `${village}, ${district}`, `tel:${phone}` link.
  - `Landholding & Crops`: `${landHoldingAcres} Acres` tag, `primaryCrops.join(', ')`.
  - `Machinery Owned`: one tag per `machineryOwned` string.
  - `Lifetime Spend`: `₹${totalSpent.toLocaleString('en-IN')}` and link `${ordersCount} tractor orders` → `#/orders/all`.
  - `KYC / Patta Record`: `✓ KYC Verified` or `⏳ Pending Tahsildar`; `pattadharPassbookNo || 'No Passbook'`.
  - `Account Active`: `.farmer-toggle-active` checkbox with `data-id`.
  - `Customer Action`: `Profile` button `.farmer-btn-view-profile[data-id]`.
- Search: case-insensitive substring over `name`, `district`, `village`, `phone`, any `primaryCrops` item.
- Filters: the five pill values from section B; `large` is `landHoldingAcres >= 25`, `small` is `< 25`.
- Sort options: none visible in code; insertion order from `farmers[]`.
- Pagination: none; all filtered rows rendered.
- Row actions: active toggle, `Profile`; the phone link is an anchor.
- Bulk actions: none.
- Grid/list view toggles: none on this subtab.

#### D. Buttons & Actions

| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| `Export Customers CSV` (`#farmer-export-csv-btn`) | Builds a Blob from all `farmers` rows (not the filtered set) and downloads `Vels_Agro_Customers_Directory_<YYYY-MM-DD>.csv`; headers `Customer Name, Phone, Village, District, State, Landholding (Acres), Soil Type, Primary Crops, Machinery Owned, Total Spent (INR), Orders Count, KYC Verified, Patta Passbook No` | None observed; client-side Blob. Suggested if server-side: `GET /customers/farmers/export` |
| `Register New Customer` (`#farmer-register-btn`) | Opens `#farmer-register-form` dialog | `POST /customers/farmers` |
| `Register Customer & Issue Dossier` | Creates `FarmerCustomer` with `id: c-farmer-${Date.now()}`, derived `email`, hardcoded `state: 'Tamil Nadu'`, `ordersCount: 0`, `totalSpent: 0`, `isActive: true`, `kycVerified: !!patta`, `registeredDate: Date.now()`, `notes: 'Newly registered customer; scheduled for field survey.'`; unshifts into local array and saves | `POST /customers/farmers` |
| Filter pill | Sets `activeFilter` and re-renders table | None observed; suggested `GET /customers/farmers?filter=<all|active|kyc|large|small>` |
| Search input | Re-renders only `#farmer-table-container` | None observed; suggested `GET /customers/farmers?search=<q>` |
| `.farmer-toggle-active` | Sets `isActive`, saves all farmers, toast `Customer account for <name> is now Active/Deactivated.` | `PATCH /customers/farmers/{id}` with `{ is_active }` |
| `Profile` (`.farmer-btn-view-profile`) | Opens the `Customer Dossier — <name>` dialog | None observed; `GET /customers/farmers/{id}` if data is not already loaded |
| `Send Tractor Quotation` (`#farmer-send-quote-btn`) | Closes dialog and shows toast `Quotation link sent to <name> at <phone>!` | None observed; suggested `POST /customers/farmers/{id}/quotations` |
| `View Orders & GST Invoices →` | Anchor only; navigates to `#/orders/all` | `GET /orders?customerId={id}` suggested; no call in this file |
| `[data-close]` / `×` / `Cancel` | Closes and removes the active dialog | None |
| `tel:` phone anchors | Opens phone dialer | None |

#### E. Navigation / Links
- Links TO: `#/orders/all` from the `Lifetime Spend` orders count and from dossier `View Orders & GST Invoices`; `tel:${f.phone}` in table and dossier; no `#/customers/farmers/{id}` route is produced by this page.
- Reached FROM: sidebar `Customers → Customers` (`/customers/farmers`), alias `/farmers`, and `customers.ts` default `activeSubtab = 'farmers'`. `customers.ts enter()` reads `params[0]` as subtab and `params[1]` as customer id; if an id is supplied it calls `openCustomerProfileDrawer(id, 'farmers')`.
- Params passed: route `params[0] = 'farmers'`; optional `params[1] = customerId`. ⚠️ The drawer looks up `findCustomerById()` in `store.customers`, which contains only `kind: 'stockist' | 'shopper'`, so a farmer id passed here shows toast `That customer isn’t on file` and `history.replaceState` back to `#/customers/farmers`.

#### F. Relations
- No foreign keys in `FarmerCustomer`; `id` strings like `c-farmer-01` are standalone.
- `ordersCount` and `totalSpent` are denormalized counters; this page does not join `store.orders` for farmer rows.
- `machineryOwned` and `primaryCrops` are free-text arrays, not product/category ids.
- `pattadharPassbookNo`, `kisanCreditCardNo`, `aadhaarLast4`, `soilType` are plain strings; no KYC provider entity id is present.
- `district`/`state` are strings; registration stores the combined `rf-district` input in `district` and hardcodes `state`.
- `customer-drawer.ts` relation via `customerId` to `store.orders` and `store.products` does not apply to farmer records created here (see section E).

#### G. Mock Data Found
- `src/features/customers/farmers-data.ts`: `INITIAL_FARMERS: FarmerCustomer[]`, 8 records, keys exactly as `FarmerCustomer`. Representative literal sample (source lines 31–52; `NOW` and `DAY_MS` are module constants):

```json
{
  "id": "c-farmer-01",
  "name": "Selvakumar Palanisamy",
  "phone": "+91 98421 77301",
  "email": "selvakumar.muthur@gmail.com",
  "village": "Muthur, Kangeyam Road",
  "district": "Tiruppur",
  "state": "Tamil Nadu",
  "landHoldingAcres": 18,
  "primaryCrops": ["Sugarcane", "Cotton", "Maize"],
  "machineryOwned": ["Vels Bull 45HP 2WD Tractor", "5ft Cultivator"],
  "kisanCreditCardNo": "KCC-IOB-8819204",
  "pattadharPassbookNo": "PATTA-TPR-9941",
  "aadhaarLast4": "4819",
  "ordersCount": 2,
  "totalSpent": 782800,
  "isActive": true,
  "kycVerified": true,
  "registeredDate": "Date.now() - 120 * DAY_MS",
  "soilType": "Red Loam & Black Soil",
  "notes": "Progressive sugarcane grower; PACB cooperative farm mechanization loan approved."
}
```

- Second representative record shape from the same file shows optional KYC fields populated and inactive account: `id: 'c-farmer-05'`, `isActive: false`, `kycVerified: false`, `totalSpent: 0`, `ordersCount: 1`, `landHoldingAcres: 12`, `primaryCrops: ['Cotton', 'Millets (Ragi/Cumbu)', 'Red Chillies']`, `machineryOwned: ['2-Row Seed Drill (Manual)']`, `kisanCreditCardNo: 'KCC-IB-110492'`, `pattadharPassbookNo: 'PATTA-VDR-3310'`, `aadhaarLast4: '1094'`, `registeredDate: Date.now() - 40 * DAY_MS`, `soilType: 'Deep Black Cotton Soil'`.
- Storage key: `Vels:farmers`; `getStoredFarmers()` returns `JSON.parse(raw)` when present, otherwise `[...INITIAL_FARMERS]`.

#### H. Permissions / Roles visible in UI
- No role guard, permission check or disabled state is present in `farmers.ts`, `farmers-data.ts` or `customers.ts`.
- The only role-related text on this page is the KYP/KYC framing: `Revenue KYC Compliance`, `Pattadhar Passbook & Aadhaar linked`, `Pending Tahsildar`, and the dossier badges `Verified KYC` / `Pending KYC`.
- `Send Tractor Quotation` is shown to every viewer of the page; no author/role is recorded on the toast or in data.
- FAQ role policy elsewhere in the app states viewers can see stock, orders and reports; staff can process, pack, ship, adjust stock and run counts; managers can release batches and send POs; admins can change prices/costs and invite people; only the owner sees billing. That text is in `src/features/help/data/faq-data.ts`, not enforced here.

---

### Page: Customers Stockists

- Route: `/customers/stockists`.
- File: `src/features/customers/subtabs/stockists.ts`; card renderer: `src/features/customers/components/stockist-card.ts`; drawer: `src/features/customers/components/customer-drawer.ts`; metrics: `src/features/customers/services/customer-metrics.ts`; shell: `src/features/customers/customers.ts`; styles: `src/features/customers/customers.css`.
- Purpose: Browse wholesale stockists as cards or a compact list, filter by tag, search, sort, compute lifetime/wholesale KPIs, open a customer profile drawer with monthly spend, recent orders and top products, and create new customers.
- Entity / Module: `Customer` with `kind: 'stockist'` / `customers → stockists`; metrics derived from `orders`.
- Page type: List (with Create modal and View drawer).

#### A. Content Sections
- Page header `renderPageHeader`: eyebrow `Shops that sell Marlow & Fern on their shelves`, title `Stockists`, action `New customer`.
- Four header stats from `computeStockistKpis()`:
  - `Stockists`: `store.customers.filter(kind === 'stockist').length`, badge `${activeCount} active` where active means last order within `60 * ONE_DAY_MS`.
  - `Wholesale · 90 days`: sum of `getOrderTotal()` for orders with `channel === 'wholesale'`, `status !== 'cancelled'`, `createdAt >= Date.now() - 90 days`; formatted as money.
  - `Average order`: `wholesaleRev / wholesaleOrders.length`, or `0`; formatted as money.
  - `On account, unpaid`: sum of `metrics.unpaid` for all stockists; badge `Net 30` when nonzero, otherwise `All settled`.
- Toolbar inside `.card.cs-wrap`:
  - Tag chip group `[data-k="s-tags"]`: `All stockists`, `VIP`, `Net 30`, `New` from `CUSTOMER_TAG_NAMES`, each with live count `<b>`.
  - Search input `[data-k="s-q"]` with placeholder `Name, contact or city…`, aria-label `Search stockists`.
  - Sort button `[data-k="s-sort"]` opening dropdown with exact options: `revenue` → `Lifetime revenue` (default), `last` → `Last order`, `name` → `Name, A–Z`, `since` → `Newest stockists`.
  - Layout group `.cs-views` with icon buttons `data-view="grid"` (label `Cards`) and `data-view="list"` (label `List`); preference persisted in `localStorage['Vels:stockist-view']`.
- Card grid `[data-k="s-grid"]`; grid areas `id`, `loc`, `tags`, `figs`, `spark`. Each `renderStockistCardHtml()` card is an `<a class="cs-card" href="#/customers/stockists/{id}" data-key="{id}" data-lift>` showing:
  - Avatar `renderAvatar(customer.id, 'lg')`.
  - `<h3><b>name</b></h3>` with `highlightSearchMatch`, and `contact` as `<small>`.
  - `map` icon plus `${city}, ${region ?? ''}`.
  - Tag badges via `renderCustomerTagBadge()` or `<span class="cs-none">No tags</span>`.
  - `Lifetime` = `formatMoneyRound(metrics.revenue)`; `Last order` = `formatLastOrderRelative(metrics.last)`.
  - Sparkline `renderSparklineSvg(metrics.monthly, 'pine', 220, 40)` when any monthly value > 0, otherwise `.cs-flat`; caption `${formatMoneyRound(metrics.monthly.at(-1) ?? 0)} this month` or `No spend in six months`.
- Empty states: `No stockists match` with `Clear filters` (`data-act="sclear"`) when stockists exist but filters match none; `No stockists yet` with `New customer` (`data-act="new"`) when no stockists exist.
- Customer profile drawer (`openCustomerProfileDrawer`, `#drawer` element):
  - Header: large avatar, `customer.name`, `${contact} · Stockist` or `Shopper`, `${city}, ${region ?? ''}`.
  - Pills: one per `customer.tags`, plus `Since <formatDate(customer.since ?? Date.now(), true)>`.
  - Contact cards: `mailto:${email}`, optional `tel:${phone.replace(/[^\d+]/g, '')}`, and `Ships to` for stockists / `Lives in` for shoppers with city and region.
  - Facts: `Orders` (`metrics.n`, subtext `${orders.length - n} cancelled` or `none cancelled`), `Revenue` (`metrics.revenue`, subtext `${metrics.unpaid} unpaid` or `All paid`), `Average order` (`metrics.avg`, subtext `Wholesale prices` or `Retail prices`), `Last order` (`formatRelativeTime(metrics.last)` or `—`, with absolute date or `Hasn’t ordered yet`).
  - `Monthly spend` column chart in `[data-ds="bars"]`: 6 month buckets from `generateMonthlyBucketTimestamps(6)`, labels via `toLocaleDateString('en-US', { month: 'short' })`, tone `pine` for stockists and `sky` otherwise, highlight index 5.
  - `Orders` section `[data-ds="orders"]`: up to `MAX_RECENT_DRAWER_ORDERS = 6` anchors to `#/orders/all/{order.id}` with `order.number`, formatted date, `pluralize(findBatchByLotNumber(order), 'unit')`, `renderOrderStatusBadge(order.status)`, `formatMoneyRound(getOrderTotal(order))`; if more, `${n} older order(s) — see the order book`; if none, `renderEmptyState('No orders yet', 'Their first order will show up here.', 'orders')`.
  - `Buys most` section when `getCustomerTopProducts(metrics)` is nonempty: top 4 products by summed `line.qty`, each anchor `#/products/item/{p.id}` with product thumbnail, `p.name`, `p.size` and `pluralize(u, 'unit')`.
  - `Note` section: `customer.note` or `No note on this account yet.`
  - Footer: `New order` button `[data-do="order"]` and anchor `Email <first name>` using stockist `contact.split(' ')[0]` or shopper `name.split(' ')[0]`.
- `New customer` modal from `openNewCustomerModal()` in `src/main.ts`: fields listed in section B; on success navigates to `/customers/{kind}/{id}`.
- `New order` modal from `openNewOrderModal()` in `src/main.ts`: fields listed in section B; on success navigates to `/orders/all/{id}`.
- Live refresh: `customers.ts` subscribes to store keys `customers` and `orders`; on change it calls `updateStockistHeaderKpis()`, `renderStockistsList(true)` and `refreshActiveDrawer()`.

#### B. Input Fields

| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Search stockists | `[data-k="s-q"]` → `searchQuery` | `input type="search"` | No | None; concatenated lowercased match on `name contact city region email` | `store.customers` | `''` | No DB column; suggested `GET /customers?kind=stockist&q=` |
| Tag filter chip | `[data-tag]` → `selectedTag` | Button group; values `all`, `vip`, `net30`, `new` | No | Client-side `c.tags.includes(tag)` | Hardcoded `tagKeys` | `'all'` | `customer_tags.tag VARCHAR(40)` |
| Sort | `[data-k="s-sort"]` → `currentSort` | Dropdown menu; values `revenue`, `last`, `name`, `since` | No | Menu `checked` marks current value | `STOCKIST_SORT_OPTIONS` | `'revenue'` | Order-by on `revenue`, `last_order_at`, `name`, `since` |
| Layout | `[data-view]` → `viewMode` | Button group; values `grid`, `list` | No | `aria-pressed`; persisted in `localStorage['Vels:stockist-view']` | Hardcoded | `'grid'` unless stored `'list'` | No DB column; user preference `stockist_view VARCHAR(10)` if server-side |
| Clear filters | `[data-act="sclear"]` | Button | No | Resets `searchQuery`, `selectedTag`, input value | — | — | No DB action |
| Type | `name="kind"` in `openNewCustomerModal` form | `select`; options `stockist` → `Stockist (wholesale)`, `shopper` → `Shopper` | No (has default) | On submit normalized to `shopper` or `stockist` | Hardcoded | `'stockist'` | `kind VARCHAR(20)` |
| Business or full name | `name="name"` | Text input | Yes (`required`) | Native required | User input | Placeholder `Wren & Willow Apothecary` | `name VARCHAR(255)` |
| Contact person | `name="contact"` | Text input | No | Falls back to `name` on submit | User input | Placeholder `For stockists` | `contact VARCHAR(255)` |
| Email | `name="email"` | `input type="email"` | Yes (`required`) | Regex `/^\S+@\S+\.\S+$/`; duplicate check against `store.customers[].email.toLowerCase()` | User input | — | `email VARCHAR(255) UNIQUE` |
| Phone | `name="phone"` | `input type="tel"` | No | None; `''` when absent | User input | Placeholder absent in code | `phone VARCHAR(40)` |
| City | `name="city"` | Text input | Yes (`required`) | Native required | User input | Placeholder absent in code | `city VARCHAR(120)` |
| State | `name="region"` | Text input | No | Uppercased on submit | User input | Placeholder `NC` | `region VARCHAR(120)` |
| Customer (new order) | `name="customer"` | `select` | Yes (`required`) | `if (!findCustomerById(...)) return 'Choose a customer.'` | `store.customers` | Prefilled from `e.customerId` | `order.customer_id VARCHAR` |
| Channel (new order) | `name="channel"` | `select` | No | Values `wholesale`, `online`, `studio` | `jo = { wholesale: 'Wholesale', online: 'Online store', studio: 'Studio shop' }` | `wholesale` when customer kind is stockist, else `online` | `orders.channel VARCHAR(20)` |
| Ship from (new order) | `name="loc"` | `select` | No | Locations filtered by `kind !== 'lab'` | `store.locations` | `'dc'` | `orders.loc_id VARCHAR` |
| Product (new order) | `name="p1"` | `select` | Yes (`required`) | Must be present; `—` option is empty | `store.products.filter(active)` plus empty option | `''` (or `e.productId`) | `order_lines.product_id VARCHAR` |
| Quantity (new order) | `name="q1"` | `input type="number"` | No | `min="1"`; `Number(value) > 0`; rounded | — | `1` | `order_lines.qty INTEGER` |
| Second product (optional) | `name="p2"` | `select` | No | If chosen with `p1`, must differ from `p1` | Same active product list | `''` | `order_lines.product_id VARCHAR` |
| Quantity (second product) | `name="q2"` | `input type="number"` | No | `min="1"`; considered only if `p2` set | — | `1` | `order_lines.qty INTEGER` |

#### C. Tables / Lists
- No `<table>` on this subtab; `.cs-grid` is a card grid and `.cs-grid.is-list` is a compact row list.
- Grid list areas: `id`, `loc`, `tags`, `figs`, `spark`; CSS `grid-template-columns: repeat(auto-fill, minmax(250px, 1fr))`, gap `14px`.
- List mode areas: `id loc tags figs spark`; CSS columns `minmax(0, 1.5fr) minmax(0, 0.9fr) minmax(0, 0.9fr) minmax(220px, 1.1fr) 150px`; at `<=1279px` sparkline is hidden; at `<=760px` location is hidden.
- Search fields in one concatenated string: `${c.name} ${c.contact ?? ''} ${c.city} ${c.region ?? ''} ${c.email}`.
- Filters: tag chips `all`, `vip`, `net30`, `new`.
- Sort options: `Lifetime revenue`, `Last order`, `Name, A–Z`, `Newest stockists`; revenue and last use `metricsMap`, `since` uses `customer.since`, name uses `localeCompare`.
- Pagination: none; all filtered stockists rendered.
- Row actions: the whole card is a link to `#/customers/stockists/{id}`; no separate action buttons on cards.
- Bulk actions: none.
- View toggles: `Cards` / `List`, persisted in localStorage.

#### D. Buttons & Actions

| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| `New customer` (header and empty state `data-act="new"`) | Opens the New customer modal; on submit adds to `store.customers`, logs activity `Customer added`, navigates to `/customers/{kind}/{id}` | `POST /customers` |
| Tag chip `[data-tag]` | Sets `selectedTag`, re-renders cards and animates counts | None observed; suggested `GET /customers?kind=stockist&tag=<tag>` |
| Search input | Sets `searchQuery`, re-renders cards | None observed; suggested `GET /customers?kind=stockist&q=<q>` |
| Sort menu `[data-k="s-sort"]` | Sets `currentSort` and re-sorts locally | None observed; suggested `GET /customers?kind=stockist&sort=<revenue|last|name|since>` |
| `Cards` / `List` `[data-view]` | Toggles `.is-list` with animation and stores `Vels:stockist-view` | None |
| `Clear filters` (`data-act="sclear"`) | Resets query and tag | None |
| Stockist card anchor | Navigates to `#/customers/stockists/{id}`, which opens the customer drawer | `GET /customers/{id}` and `GET /customers/{id}/metrics` suggested; no call in code |
| `New order` in drawer | Opens New sales order modal prefilled with `customerId`; on submit creates order and navigates to `/orders/all/{id}` | `POST /orders` |
| `Email <first name>` in drawer | `mailto:` link to `customer.email` | None |
| Order row in drawer | Anchor to `#/orders/all/{order.id}` | `GET /orders/{id}` suggested |
| `see the order book` | Anchor to `#/orders/all` | `GET /orders` suggested |
| `Buys most` product tile | Anchor to `#/products/item/{p.id}` | `GET /products/{id}` suggested |
| `tel` link in drawer | Phone dialer for normalized `customer.phone` | None |
| Drawer close | Removes hash suffix and closes `#drawer` | None |

#### E. Navigation / Links
- Links TO: `#/customers/stockists/{id}` from `renderStockistCardHtml`; `#/customers/{newCustomer.kind === 'stockist' ? 'stockists' : 'shoppers'}/{newCustomer.id}` after create; `#/orders/all/{order.id}` and `#/orders/all` from drawer; `#/products/item/{p.id}` from top products; `mailto:` and `tel:` from drawer.
- Reached FROM: sidebar `Customers → Stockists`; `customers.ts` fallback `targetSub` when `params[0]` is not a recognized subtab; after New customer modal when the created customer is a stockist; global finder/search entry `Customers — Stockists, retail shoppers & RFM ledger` (`src/ui/finder.ts`) links to `/customers/stockists`.
- Params passed: `params[0] = 'stockists'`; `params[1] = customerId` opens the drawer. Drawer close rewrites hash to `#/customers/stockists`.

#### F. Relations
- `customer.kind === 'stockist'` selects rows from `store.customers`.
- `customer.tags` values `vip`, `net30`, `new`, `subscriber`; labels from `CUSTOMER_TAG_NAMES`; color vars in `CUSTOMER_TAG_COLOR_VARS` (`vip: pine`, `net30: sky`, `new: sage`, `subscriber: ocean`, fallback `slate`).
- `orders.customerId === customer.id` filters orders in `calculateCustomerMetrics()`; `order.status !== 'cancelled'` for revenue/counts; `order.paid === false` for unpaid.
- `order.lines[].productId` → `findProductById()` for `getCustomerTopProducts()`.
- `order.channel === 'wholesale'` for the 90-day wholesale KPI.
- New order `loc` uses `store.locations` filtered to exclude `kind === 'lab'`; `customer` uses `store.customers`.
- `findBatchByLotNumber(order)` supplies the unit count shown in drawer order rows; exact lot-number field is defined outside these files (⚠️ UNCLEAR: not specified in source).

#### G. Mock Data Found
- No dedicated mock data file exists under `src/features/customers/` for stockists or shoppers; source is `store.customers`, seeded in `src/main.ts` (outside the requested file list). Representative seed tuple from `src/main.ts`: `['Juniper & Moss Apothecary', 'Clara Lindqvist', 'Portland', 'OR', ['vip', 'net30']]`, mapped to the `Customer` shape:

```json
{
  "id": "c-juniper-moss-apothecary",
  "name": "Juniper & Moss Apothecary",
  "kind": "stockist",
  "contact": "Clara Lindqvist",
  "email": "clara@junipermoss.com",
  "phone": "(###) 555-0###",
  "city": "Portland",
  "region": "OR",
  "since": "Date.now() - (90 + index * 61) * ONE_DAY_MS",
  "tags": ["vip", "net30"],
  "note": "Reorders the balm every 4–5 weeks. Prefers UPS."
}
```

- Exact interface keys from `src/types/customer.ts`: `id`, `name`, `kind`, `contact?`, `email`, `phone`, `city`, `region?`, `since?`, `tags`, `note?`, `discountPct?`, `ordersCount?`, `totalSpent?`, `rfm?`.
- Metrics object from `src/features/customers/services/customer-metrics.ts`: `{ orders, n, revenue, last, avg, monthly, unpaid }`.

#### H. Permissions / Roles visible in UI
- No role guard in `stockists.ts`, `stockist-card.ts`, `customer-drawer.ts` or `customer-metrics.ts`; `New customer`, `New order`, moderation of customer data and drawer access are shown unconditionally.
- The drawer's official-reply role text is not present on this page; FAQ article `roles` in `src/features/help/data/faq-data.ts` describes viewer/staff/manager/admin/owner capabilities but is not enforced here.
- `stockist` is a customer kind, not an admin role.

---

### Page: Customers Shoppers

- Route: `/customers/shoppers`.
- File: `src/features/customers/subtabs/shoppers.ts`; drawer: `src/features/customers/components/customer-drawer.ts`; metrics: `src/features/customers/services/customer-metrics.ts`; shell: `src/features/customers/customers.ts`; styles: `src/features/customers/customers.css`.
- Purpose: List retail shoppers with order count, spend, last order and tags; search/filter/sort with a 25-row “Show more” window; open the shared customer profile drawer and create new customers.
- Entity / Module: `Customer` with `kind: 'shopper'` / `customers → shoppers`; metrics derived from `orders`.
- Page type: List (with Create modal and View drawer).

#### A. Content Sections
- Page header: eyebrow `People who buy online and at the studio shop`, title `Shoppers`, action `New customer`.
- Four header stats from `computeShopperKpis()`:
  - `Shoppers`: total `kind === 'shopper'`, badge `${newThisMonthCount} new this month` where `since >= Date.now() - 30 days`.
  - `Subscribers`: count of `tags.includes('subscriber')`, badge `formatPercent(subscribers / shoppers)`.
  - `Spent · 30 days`: sum of non-cancelled orders belonging to shopper ids within 30 days, badge `pluralize(recentOrders.length, 'order')`.
  - `Average spend`: `totalRevenue / activeShoppers.length` where active shoppers have `metrics.n > 0`; formatted money.
- Toolbar `.card.sh-card`: tag chips `[data-k="p-tags"]` with values `all`, `vip`, `subscriber`, `new`, `none` (`none` label `No orders yet` and uses `!metricsMap.get(c.id)?.n`), search `[data-k="p-q"]` with placeholder `Name, email or city…`.
- Table `.table.table--stack.sh-table` with `[data-k="p-head"]` and `[data-k="p-body"]`; footer `[data-k="p-foot"]`.
- Column headers are clickable sort buttons `[data-sort]`; `SHOPPER_TABLE_COLUMNS` exact keys/labels/classes: `['name','Shopper','a-t']`, `['city','City','a-s']`, `['orders','Orders','a-h r']`, `['spend','Spend','a-r r']`, `['last','Last order','a-p']`, `['','Tags','a-g']`.
- Rows: avatar `renderAvatar(id,'md')`, name anchor `#/customers/shoppers/{id}`, email small text, city with map icon, order count, spend with `sh-n` small order count, last order relative plus absolute date when different, tag badges or `—`.
- Footer states: `Showing <n> of <total> shoppers` + `Show more` when over `displayLimit`; otherwise `<total> shoppers · <money> spent`; empty when no results.
- Empty states: `No shoppers match` / `Try another name, email or city — or clear the filter.` with `Clear filters` (`data-act="pclear"`); `No shoppers yet` / `People who buy online or in the studio shop appear here after their first order.` with `New customer` (`data-act="new"`).
- Customer profile drawer is the same component as Stockists (header, pills, contact cards, four facts, 6-month `Monthly spend` column chart, up to 6 recent orders, top 4 products, note, `New order`, `Email`); for shoppers the subtitle is `Shopper`, location label `Lives in`, average-order subtext `Retail prices`, chart tone `sky`.
- New customer and New order modals are the same forms described in the Stockists page section B.
- Live refresh: `customers.ts` subscribes to `customers` and `orders` and calls `updateShopperHeaderKpis()`, `renderShoppersTable(true)` and `refreshActiveDrawer()`.

#### B. Input Fields

| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Search shoppers | `[data-k="p-q"]` → `searchQuery` | `input type="search"` | No | None; lowercase substring over `name email city region` | `store.customers` | `''` | No DB column; suggested `GET /customers?kind=shopper&q=` |
| Tag filter chip | `[data-tag]` → `selectedTag` | Button group; `all`, `vip`, `subscriber`, `new`, `none` | No | `none` means `!metricsMap.get(c.id)?.n` | Hardcoded `tagKeys` | `'all'` | `customer_tags.tag VARCHAR(40)` / derived order count |
| Sortable column headers | `[data-sort]` → `sortColumn`, `sortDirection` | Button group; keys `name`, `city`, `orders`, `spend`, `last` | No | Clicking same column flips direction; new column resets to ascending for `name`/`city`, descending otherwise | `SHOPPER_TABLE_COLUMNS` | `sortColumn='spend'`, `sortDirection=-1` | ORDER BY on `name`, `city`, order count, revenue, last order |
| Show more | `[data-do="more"]` → `displayLimit` | Button | No | Adds 25 to limit | — | `25` | Pagination `GET /customers?kind=shopper&limit=&offset=` suggested |
| Clear filters | `[data-act="pclear"]` | Button | No | Resets `searchQuery`, `selectedTag`, input value, `displayLimit = 25` | — | — | No DB action |
| Type | `name="kind"` in New customer modal | `select`; `stockist`, `shopper` | No | Normalized on submit | Hardcoded | `'stockist'` | `kind VARCHAR(20)` |
| Business or full name | `name="name"` | Text input | Yes (`required`) | Native required | User input | Placeholder `Wren & Willow Apothecary` | `name VARCHAR(255)` |
| Contact person | `name="contact"` | Text input | No | Falls back to `name` | User input | Placeholder `For stockists` | `contact VARCHAR(255)` |
| Email | `name="email"` | `input type="email"` | Yes (`required`) | Regex and duplicate-email check | User input | — | `email VARCHAR(255) UNIQUE` |
| Phone | `name="phone"` | `input type="tel"` | No | None | User input | — | `phone VARCHAR(40)` |
| City | `name="city"` | Text input | Yes (`required`) | Native required | User input | — | `city VARCHAR(120)` |
| State | `name="region"` | Text input | No | Uppercased | User input | Placeholder `NC` | `region VARCHAR(120)` |
| Customer (new order) | `name="customer"` | `select` | Yes | Must resolve to a customer | `store.customers` | Prefilled `customerId` | `orders.customer_id VARCHAR` |
| Channel (new order) | `name="channel"` | `select`; `wholesale`, `online`, `studio` | No | — | `jo` labels | `wholesale` for stockists, else `online` | `orders.channel VARCHAR(20)` |
| Ship from (new order) | `name="loc"` | `select` | No | Excludes `kind === 'lab'` locations | `store.locations` | `'dc'` | `orders.loc_id VARCHAR` |
| Product (new order) | `name="p1"` | `select` | Yes | Must be nonempty | Active `store.products` | `''` / `e.productId` | `order_lines.product_id VARCHAR` |
| Quantity (new order) | `name="q1"` | `number` | No | `min=1`, `>0`, rounded | — | `1` | `order_lines.qty INTEGER` |
| Second product (optional) | `name="p2"` | `select` | No | Must differ from `p1` when both set | Active products | `''` | `order_lines.product_id VARCHAR` |
| Quantity (second product) | `name="q2"` | `number` | No | `min=1` | — | `1` | `order_lines.qty INTEGER` |

#### C. Tables / Lists
- Exact columns: `Shopper`, `City`, `Orders`, `Spend`, `Last order`, `Tags` (the `Tags` column has empty sort key).
- Sort extractors: `name` → `c.name.toLowerCase()`, `city` → `c.city`, `orders` → `metrics.n`, `spend` → `metrics.revenue`, `last` → `metrics.last`.
- Search string: `${c.name} ${c.email} ${c.city} ${c.region ?? ''}`.
- Filters: `All shoppers`, `VIP`, `Subscriber`, `New`, `No orders yet`.
- Pagination: client-side incremental `displayLimit` starting at 25 and increasing by 25; no backend offset/limit.
- Row actions: clicking anywhere on `tr[data-open]` navigates to `/customers/shoppers/{id}` unless the click target is an `a` or `button`; the name is an explicit anchor to the same route.
- Bulk actions: none.
- Grid/list toggles: none; table is responsive via `.table--stack`.

#### D. Buttons & Actions

| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| `New customer` | Opens New customer modal; on success navigates to `/customers/shoppers/{id}` or `/customers/stockists/{id}` depending on `kind` | `POST /customers` |
| Tag chip | Sets `selectedTag`, resets `displayLimit = 25`, re-renders | None observed; suggested `GET /customers?kind=shopper&tag=` |
| Search input | Sets `searchQuery`, resets limit, re-renders | None observed; suggested `GET /customers?kind=shopper&q=` |
| Column header `[data-sort]` | Toggles sort column/direction and re-renders `<thead>` with `aria-sort` | None observed; suggested `GET /customers?kind=shopper&sort=&dir=` |
| Row click / name anchor | Navigates to `#/customers/shoppers/{id}` and opens drawer | `GET /customers/{id}` suggested |
| `Show more` | `displayLimit += 25` | None observed; suggested `GET /customers?kind=shopper&limit=50&offset=25` |
| `Clear filters` | Resets query, tag and limit | None |
| `New order` in drawer | Opens New sales order modal with `customerId` and navigates to created order | `POST /orders` |
| `Email`, `tel`, order/product links in drawer | `mailto:`, `tel:`, `#/orders/all/{id}`, `#/products/item/{id}` | No direct call; suggested `GET /orders/{id}`, `GET /products/{id}` |

#### E. Navigation / Links
- Links TO: `#/customers/shoppers/{id}` from row anchor and row click; `#/customers/{kind}/{id}` after create; drawer links `#/orders/all/{order.id}`, `#/orders/all`, `#/products/item/{p.id}`, `mailto:`, `tel:`.
- Reached FROM: sidebar `Customers → Shoppers`; `customers.ts` `activateSubtab('shoppers')`; New customer modal when `kind === 'shopper'`.
- Params passed: `params[0] = 'shoppers'`; `params[1] = customerId` opens the drawer; closing the drawer rewrites hash to `#/customers/shoppers`.

#### F. Relations
- `customer.kind === 'shopper'` selects rows.
- `orders.customerId === customer.id` drives `metrics.n`, `metrics.revenue`, `metrics.last`, `metrics.monthly`, `metrics.unpaid`.
- `order.status !== 'cancelled'` excludes cancelled orders; `order.paid === false` contributes to unpaid revenue.
- `customer.tags` drives chips and badges; `subscriber` drives the KPI.
- `customer.since >= Date.now() - 30 days` drives `new this month`.
- `order.lines[].productId` → `findProductById()` for `Buys most`.
- `findBatchByLotNumber(order)` supplies drawer unit count; its exact source field is outside these files (⚠️ UNCLEAR: not specified in source).

#### G. Mock Data Found
- No dedicated mock data file in `src/features/customers/` for shoppers; seed data lives in `store.customers` from `src/main.ts` (outside requested list). Representative seed tuple: `['Amara Nwosu', 'Raleigh', 'NC', ['subscriber']]`, mapped to:

```json
{
  "id": "c-amara-nwosu",
  "name": "Amara Nwosu",
  "kind": "shopper",
  "contact": "Amara Nwosu",
  "email": "amara.nwosu@mail.com",
  "phone": "(###) 555-0###",
  "city": "Raleigh",
  "region": "NC",
  "since": "Date.now() - (20 + index * 23) * ONE_DAY_MS",
  "tags": ["subscriber"],
  "note": ""
}
```

- Exact `Customer` field keys are the same as in the Stockists page section G; exact `CustomerMetrics` keys are `{ orders, n, revenue, last, avg, monthly, unpaid }`.

#### H. Permissions / Roles visible in UI
- No role checks in `shoppers.ts`; create, sort, filter, row navigation and drawer actions are visible to all page viewers.
- `subscriber`, `vip`, `new` are customer tags, not staff roles.
- The FAQ `roles` article text describes staff permissions elsewhere in the app but does not gate this page.

---

### Page: Reviews All Reviews
- Route: `/reviews/all`.
- File: `src/features/reviews/subtabs/all-reviews-subtab.ts`; shell: `src/features/reviews/reviews.ts`; data: `src/features/reviews/reviews-data.ts`; styles: `src/features/reviews/reviews.css`.
- Purpose: Moderate Section 22 farmer/dealer/contractor reviews: inspect ratings, verified credentials, field photos, official replies, and approve/reject/flag/reply/delete.
- Entity / Module: `ReviewItem` / `reviews → all`; admin replies embedded in `adminReply`.
- Page type: List (Dashboard KPIs with moderation modals).

#### A. Content Sections
- Header `⭐ Customer Reviews & Moderation` with badge `Section 22` and text about moderating reviews, verifying landholding credentials and publishing official responses.
- Header action `Export Reviews CSV` (`#reviews-export-csv-btn`).
- Four KPI cards from `calculateKPIs()`:
  - `Average Customer Rating`: `${avgRating} / 5.0` where `avgRating = (sum(rating)/total).toFixed(1)` or `'5.0'` when empty; meta `Based on <total> verified field reviews`.
  - `Pending Moderation`: `${pending} Reviews`; meta `Awaiting administrator approval`.
  - `Published Online`: `${approved} Live`; meta `Displayed on app & catalog`.
  - `Verified Farmer Base`: `${farmerReviews} Reviews`; meta `Backed by landholding & Tahsildar Patta`.
- Toolbar with filter pills `#reviews-filter-pills`: `All Reviews`, `⏳ Pending Moderation`, `✓ Approved`, `⚠️ Flagged`, `⭐ 5-Star Reviews` with counts; search `#reviews-search-input` with placeholder `Search customer, machine, village...`.
- Feed `#reviews-feed-container` of `.review-item-card` cards. Each card shows:
  - Initials avatar, `customerName`, optional `🌾 Verified Farmer (<landholdingAcres> Ac)`, `✓ Verified Buyer`, `🏪 Authorized Dealer` when `customerType === 'dealer'`.
  - `📍 location`, `📅 formatTimestamp(date)` (`en-IN`, day 2-digit, month short, year numeric).
  - Product pill with `productImage` thumbnail and `🚜 productName`; status pill `✓ Live on Store` / `⏳ Pending Moderation` / `⚠️ Flagged For Action` / `✕ Declined`.
  - Five-star SVG row via `renderStarsHtml(rating)` and `title="<rating> of 5 Stars"`, `title`, `comment`.
  - Tags rendered as `#<tag>`.
  - Field photos `.review-photo-thumb` with `data-full-src`; clicking opens the `🌾 Field Photo Attachment` lightbox.
  - Existing `adminReply` box: `Vels Agro Official Response`, `formatTimestamp(adminReply.date)`, quoted `replyText`, `— author (role)`.
  - Footer: `${helpfulCount} farmers found this review helpful`; buttons `Approve & Publish` (hidden when already approved), `Reject` (hidden when rejected), `Flag` (hidden when flagged), `Admin Reply` / `Edit Reply`, delete icon.
- `Post Official Response to <customerName>` modal `#reviews-reply-form`: original review summary plus inputs in section B.
- `Decline / Reject Review` modal: explanatory text, `#rej-reason` select with five exact options, `Cancel`, `Confirm Rejection`.
- `Field Photo Attachment` lightbox with full image and `Close`.
- Toast messages for approve, flag, reply, reject, delete and CSV export.
- Persistence: `getStoredReviews()` / `saveStoredReviews()` using `localStorage['vels_agro_reviews_v1']`.

#### B. Input Fields

| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Search customer, machine, village... | `#reviews-search-input` → `searchQuery` | `input type="text"` | No | None; lowercase substring over `customerName`, `location`, `productName`, `comment`, `title` | `reviews[]` | `''` | No DB column; suggested `GET /reviews?q=` |
| Status/rating filter pill | `#reviews-filter-pills .reviews-filter-pill[data-filter]` → `activeFilter` | Button group; `all`, `pending`, `approved`, `flagged`, `5star` | No | `5star` uses `rating === 5` | Hardcoded | `'all'` | `reviews.status`, `reviews.rating` |
| Responder Name * | `#rep-author` | `input type="text"` | Yes (`required`) | Native required; `.trim()` | User input | `rev.adminReply?.author` or `'Vels Agro Support Division'` | `review_replies.author VARCHAR(255)` |
| Designation / Role * | `#rep-role` | `input type="text"` | Yes (`required`) | Native required; `.trim()` | User input | `rev.adminReply?.role` or `'Customer Experience & Agronomy Team'` | `review_replies.role VARCHAR(255)` |
| Official Signed Response * | `#rep-text` | `textarea rows="4"` | Yes (`required`) | Native required; `.trim()` | User input | `rev.adminReply?.replyText` or `''` | `review_replies.reply_text TEXT` |
| Reason for Rejection * | `#rej-reason` | `select.promo-select` | Label says `*` but no `required` attribute on the select | No validation; `.value` read directly | Hardcoded options: `Non-product delivery issue (routed to logistics support)`, `Contains sensitive personal contact information`, `Spam / Advertisements / Competitor promotional link`, `Unverified purchase / Duplicate account`, `Other grievance resolved directly via phone` | First option | `reviews.rejection_reason VARCHAR(255)` |
| Confirm Rejection | `#btn-confirm-reject` | Button | No | Sets `status='rejected'`, stores reason | — | — | `PATCH /reviews/{id}/reject` |

#### C. Tables / Lists
- Not a table: vertical feed `.reviews-list-grid` of review cards.
- Search fields: `customerName`, `location`, `productName`, `comment`, `title`.
- Filters: five pills listed in section B. `rejected` status has a badge but no filter pill.
- Sort options: none; order is the order in `reviews[]` from localStorage/initial array.
- Pagination: none; all filtered reviews rendered.
- Row actions per card: Approve & Publish, Reject, Flag, Admin Reply/Edit Reply, delete; photo thumbnails open a lightbox.
- Bulk actions: none.
- Grid/list toggles: none.

#### D. Buttons & Actions

| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| `Export Reviews CSV` | Downloads `Vels_Agro_Customer_Reviews_<YYYY-MM-DD>.csv` from all `reviews`, headers `Review ID, Customer Name, Type, Location, Verified Farmer, Landholding (Acres), Product Name, Category, Rating, Title, Comment, Status, Date, Admin Replied` | None observed; client-side Blob. Suggested `GET /reviews/export` |
| Filter pill | Sets `activeFilter` and re-renders with GSAP fade | None observed; suggested `GET /reviews?status=` / `GET /reviews?rating=5` |
| Search input | Updates only `#reviews-feed-container` and rebinds actions | None observed; suggested `GET /reviews?q=` |
| `Approve & Publish` (`.btn-approve-review[data-id]`) | Sets `rev.status = 'approved'`, saves, toast `Review by <name> approved and published to store!` | `PATCH /reviews/{id}` with `{ status: 'approved' }` |
| `Reject` (`.btn-reject-review[data-id]`) | Opens rejection modal | `GET /reviews/{id}` suggested; no call in code |
| `Confirm Rejection` | Sets `status = 'rejected'` and `rejectionReason`, saves, toast | `PATCH /reviews/{id}/reject` with `{ reason }` |
| `Flag` (`.btn-flag-review[data-id]`) | Sets `status = 'flagged'`, saves, toast `Review #<id> flagged for service department inspection.` | `PATCH /reviews/{id}` with `{ status: 'flagged' }` |
| `Admin Reply` / `Edit Reply` | Opens reply modal with existing values | `GET /reviews/{id}` suggested |
| `Publish Official Reply` | Sets `adminReply = { author, role, replyText, date: Date.now() }`; if status was `pending`, sets `approved`; saves, toast | `POST /reviews/{id}/replies` (or `PUT /reviews/{id}/reply`) |
| Delete icon (`.btn-delete-review[data-id]`) | `confirm(...)` then filters review out, saves, toast `Review permanently deleted.` | `DELETE /reviews/{id}` |
| Field photo thumbnail | Opens lightbox with `data-full-src` | `GET /reviews/photos/{id}` suggested; image URL is embedded in data |
| Lightbox `Close` / modal `[data-close]` | Closes and removes dialog | None |

#### E. Navigation / Links
- Links TO: no internal page anchors from review cards; the product pill is a `<div>`, not a link. Photo URLs are external `images.unsplash.com` URLs embedded in mock data.
- Reached FROM: sidebar `Reviews → All Reviews`; `reviews.ts enter()` with `params[0] = 'all'`; alias none.
- Params passed: `params[0] = 'all'`; no id deep link in this subtab. `reviews.ts` re-renders the subtab on every `enter()`.

#### F. Relations
- `productId`, `productName`, `productCategory`, `productImage` are denormalized on each `ReviewItem`; no join to `store.products` is performed here.
- `customerName` is free text; no `customerId` field exists in `ReviewItem`, so no relation to `store.customers`.
- `landholdingAcres` and `verifiedFarmer` are independent flags; no KYC record id.
- `adminReply.author`/`role` are free text, not team member ids.
- `status` values used in code: `pending`, `approved`, `rejected`, `flagged`; `rejectionReason` is written only on rejection.
- `helpfulCount` is display-only; no helpful-vote action exists in this page.

#### G. Mock Data Found
- `src/features/reviews/reviews-data.ts`: `INITIAL_REVIEWS: ReviewItem[]`, 8 records. Representative literal sample:

```json
{
  "id": "rev-101",
  "customerName": "Thangavelu K.",
  "customerType": "farmer",
  "location": "Kodumudi, Erode, Tamil Nadu",
  "verifiedBuyer": true,
  "verifiedFarmer": true,
  "landholdingAcres": 20,
  "productId": "ag-tr-454wd",
  "productName": "Vels Bull 45HP 4WD Agro Tractor",
  "productCategory": "Tractor 4WD",
  "productImage": "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=200&auto=format&fit=crop&q=80",
  "rating": 5,
  "title": "Superb wet soil pulling power and low diesel consumption",
  "comment": "We purchased this tractor for sugarcane and turmeric farming. In Kodumudi Cauvery basin wet fields, the 4WD grip is rock solid without slippage. Fuel burn is around 3.2 litres/hour with 7ft rotavator. PACB subsidy clearance was smooth.",
  "photos": ["https://images.unsplash.com/photo-1589923188900-85dae523342b?w=400&auto=format&fit=crop&q=80"],
  "date": "Date.now() - 2 * 24 * 3600 * 1000",
  "status": "approved",
  "helpfulCount": 24,
  "adminReply": {
    "author": "Vels Engineering Care",
    "role": "Chief Agronomist & Service Lead",
    "replyText": "Thank you Thangavelu sir! Delighted to see our 45HP 4WD Bull perform exceptionally in your Kodumudi sugarcane fields. Your complimentary 50-hour engine oil inspection is scheduled for next Tuesday.",
    "date": "Date.now() - 1 * 24 * 3600 * 1000"
  },
  "tags": ["Heavy Pulling", "Fuel Efficient", "4WD Wet Field", "PACB Subsidy"]
}
```

- Second representative sample with no admin reply and actionable status: `id: 'rev-103'`, `customerType: 'farmer'`, `rating: 4`, `status: 'pending'`, `helpfulCount: 11`, `photos` with one URL, `tags: ['Paddy Protection', 'Delta Farming', 'Uniform Misting']`.
- Third representative sample with dealer type: `id: 'rev-107'`, `customerType: 'dealer'`, `verifiedFarmer: false`, `verifiedBuyer: true`, `productId: 'ag-rot-7ft'`, `rating: 5`, `status: 'approved'`.
- Storage key: `vels_agro_reviews_v1`; `getStoredReviews()` falls back to `[...INITIAL_REVIEWS]`.

#### H. Permissions / Roles visible in UI
- No role guard in `all-reviews-subtab.ts`; all moderation buttons are rendered for every page viewer.
- `verifiedBuyer`, `verifiedFarmer` and `Authorized Dealer` are customer-credential badges, not staff roles.
- `adminReply.role` is free-text and can be set by any user of this page through the reply modal; default roles are `Customer Experience & Agronomy Team` and, in mock data, `Chief Agronomist & Service Lead`, `Implements Technical Team`, `Vels Quality Division`.
- The FAQ article `roles` describes admin/owner permissions elsewhere but does not gate approve/reject/flag/reply/delete here.

---

### Page: Reviews Product Ratings (alias /ratings)

- Route: `/reviews/products`; alias `/ratings` is parsed in `src/core/router.ts` to `{ name: 'reviews', params: ['products', ...rest] }`. Page title from `reviews.ts` is `Product Ratings & Scorecard`.
- File: `src/features/reviews/subtabs/product-ratings-subtab.ts`; shell: `src/features/reviews/reviews.ts`; mock scorecards are inline in the subtab; styles: `src/features/reviews/reviews.css`.
- Purpose: Show Section 22 machinery rating scorecards with distribution bars, farmer recommendation rates, highlights and a CSV export.
- Entity / Module: `ProductScorecard` / `reviews → products`; alias `/ratings`.
- Page type: Dashboard.

#### A. Content Sections
- Header `🚜 Machinery Ratings & Performance Scorecard` with badge `Section 22` and text about star distributions, recommendation percentages and customer sentiment per implement model.
- Header action `Export Scorecard CSV` (`#btn-export-ratings-summary`).
- Four KPI cards:
  - `Overall Farmer CSAT`: hardcoded `94.6`%, meta `Positive field satisfaction index`; animated from 50.
  - `Highest Rated Model`: hardcoded `Vels Bull 45HP`, meta `5.0 ★ average across 42 farmer reviews`.
  - `5-Star Share`: hardcoded `78.2`%, meta `Loved by farmers & estate contractors`.
  - `Implements Cataloged`: `${scorecards.length} Machines`, meta `Tractors, Rotavators & Sprayers`.
- Scorecard grid `.prod-score-grid`; each `.prod-score-card` shows:
  - Image thumbnail `sc.image`, name `sc.name`, category tag `sc.category`, `${sc.reviewsCount} reviews`.
  - `Overall Rating` = `${sc.averageRating} ★`; `Farmer Recommendation` = `${sc.recommendationRate}%`.
  - Five distribution rows for stars `5, 4, 3, 2, 1`, each with a progress bar whose `data-pct` is `sc.distribution[star] || 0` and a right-aligned `${pct}%`.
  - Highlight tags `✓ <highlight>` for each `sc.highlights` item.
  - Footer `Certified Vels QC` and anchor `View Feedbacks →` → `#/reviews/all`.
- `generateProductScorecards(reviews)` receives `reviews` but returns a hardcoded array of 6 scorecards; no computation from `ReviewItem[]` occurs.
- No search, filter, sort, pagination, drawer or modal on this subtab.

#### B. Input Fields

| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Export Scorecard CSV | `#btn-export-ratings-summary` | Button | No | None | — | — | Suggested `GET /reviews/scorecards/export` |
| No search input | — | — | — | — | — | — | — |
| No filter input | — | — | — | — | — | — | — |
| No moderation input | — | — | — | — | — | — | — |

#### C. Tables / Lists
- Not a table: `.prod-score-grid` of six scorecard cards.
- Search fields: none.
- Filters: none.
- Sort options: none; order is hardcoded: `ag-tr-454wd`, `ag-rot-7ft`, `ag-spr-600l`, `ag-lvl-pro`, `ag-spr-orch400`, `ag-sd-2row`.
- Pagination: none.
- Row actions: only the `View Feedbacks →` anchor on each card.
- Bulk actions: none.
- Grid/list toggles: none.

#### D. Buttons & Actions

| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| `Export Scorecard CSV` | Downloads `Vels_Agro_Machinery_Ratings_Scorecard_<YYYY-MM-DD>.csv`; headers `Product ID, Machinery Name, Category, Reviews Count, Average Rating, Recommendation Rate (%), 5-Star %, 4-Star %, 3-Star %, 2-Star %, 1-Star %` | None observed; client-side Blob. Suggested `GET /reviews/scorecards/export` |
| `View Feedbacks →` | Navigates to `#/reviews/all` | None observed; suggested `GET /reviews?productId={id}` |
| Star distribution bars | Visual-only animated width from `data-pct` | None |

#### E. Navigation / Links
- Links TO: `#/reviews/all` from every scorecard footer.
- Reached FROM: sidebar `Reviews → Product Ratings`; alias `/ratings`; `reviews.enter()` with `params[0] = 'products'`.
- Params passed: only `params[0] = 'products'`. The `productId` on each scorecard is not put into the outgoing URL; `View Feedbacks` does not pass a product filter.

#### F. Relations
- `ProductScorecard.id` values match `ReviewItem.productId` strings (`ag-tr-454wd`, `ag-rot-7ft`, `ag-spr-600l`, `ag-lvl-pro`, `ag-spr-orch400`, `ag-sd-2row`) but no join is executed.
- `distribution` keys are numeric `1` through `5`; bars iterate `[5, 4, 3, 2, 1]`.
- `reviewsCount`, `averageRating`, `recommendationRate`, `highlights` and the three global KPIs are hardcoded, not derived from `reviews-data.ts`.
- No relation to team members, customers or tickets.

#### G. Mock Data Found
- No separate data file for scorecards; the literal array is inside `src/features/reviews/subtabs/product-ratings-subtab.ts` in `generateProductScorecards()`. Representative sample:

```json
{
  "id": "ag-tr-454wd",
  "name": "Vels Bull 45HP 4WD Agro Tractor",
  "category": "Tractor 4WD",
  "image": "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=200&auto=format&fit=crop&q=80",
  "reviewsCount": 42,
  "averageRating": 5.0,
  "recommendationRate": 98,
  "distribution": { "5": 90, "4": 8, "3": 2, "2": 0, "1": 0 },
  "highlights": ["Wet soil grip", "3.2L/hr fuel burn", "PACB subsidy approved"]
}
```

- Second representative sample: `id: 'ag-sd-2row'`, `name: 'Vels 2-Row Seed Drill (Manual/Tractor)'`, `category: 'Planters & Drills'`, `reviewsCount: 12`, `averageRating: 3.9`, `recommendationRate: 80`, `distribution: {5:45,4:30,3:15,2:8,1:2}`, `highlights: ['Cotton & millet sowing','Adjustable furrow openers','Service support ready']`.
- Related review records are in `src/features/reviews/reviews-data.ts` as documented on the All Reviews page.

#### H. Permissions / Roles visible in UI
- No role checks or gated controls in `product-ratings-subtab.ts`.
- Text `Certified Vels QC` is a display label; no QC role id or author field exists.
- FAQ `roles` article text does not gate this dashboard.

---

### Page: Reviews Customer Feedback
- Route: `/reviews/feedback`.
- File: `src/features/reviews/subtabs/feedback-subtab.ts`; shell: `src/features/reviews/reviews.ts`; data: `src/features/reviews/reviews-data.ts`; styles: `src/features/reviews/reviews.css`.
- Purpose: Log and manage Section 22 field service complaints/grievances: assign service engineers, update status to resolved or in progress, record resolution notes and contact customers by phone/WhatsApp.
- Entity / Module: `FeedbackTicket` / `reviews → feedback`.
- Page type: List (with Create and Edit modals).

#### A. Content Sections
- Header `🛠️ Customer Feedback & Service Management` with badge `Section 22` and text about field service requests, technician vans and resolution history.
- Header action `+ Log Service Feedback` (`#btn-create-feedback-ticket`).
- Four KPI cards from `calculateFeedbackKPIs()`:
  - `Open Service Tickets`: `${openCount} Open`; meta `Requires field engineer callback`.
  - `In Progress / Assigned`: `${inProgressCount} Tickets`; meta `Technician dispatched / parts ordered`.
  - `Resolution Rate`: `${Math.round(resolvedCount / total * 100)}%` (or `100` when total is 0); meta `<resolvedCount> issues successfully addressed`.
  - `Mean Response Time`: hardcoded `2.4 Hours`; meta `Direct phone/WhatsApp turnaround`.
- Toolbar with filter pills `#feedback-filter-pills`: `All Feedback`, `🔴 Open Tickets`, `🔵 In Progress`, `🟢 Resolved`; search `#feedback-search-input` placeholder `Search farmer, VIN, village...`.
- Ticket list `#feedback-tickets-container` of `.feedback-ticket-card` cards showing:
  - Priority tag from `urgency`: `high` → `ticket-priority--high`, `medium` → `ticket-priority--medium`, otherwise `ticket-priority--standard`.
  - `subject`, monospace `id`, status pill `✓ Resolved` / `⚙️ In Progress` / `🔴 Open`.
  - `description`.
  - Customer box: `customerName`, `${village}, ${district}`, `tel:` link for `phone`, machine tag `🚜 ${machineModel} (${serialOrVin})`.
  - When `resolutionNotes` exists: green box `Resolution Action: <notes>` and `Assigned Field Engineer: <assignedTechnician>` when present.
  - Footer `Logged: <formatTimestamp(createdDate)>` (`en-IN`, date plus hour/minute), `💬 WhatsApp` anchor to `https://wa.me/<digits>` with `target="_blank"`, and `Resolve & Update` button when not resolved or `Reopen` when resolved.
- `Resolve Ticket <id> — <customerName>` modal `#resolve-ticket-form` with inputs in section B.
- `Log Customer Feedback / Service Ticket` modal `#create-ticket-form` with 10 inputs in section B.
- Empty state `No service tickets in this category` / `Everything is up to date or matching filters.`
- Persistence: `getStoredFeedback()` / `saveStoredFeedback()` using `localStorage['vels_agro_feedback_v1']`.

#### B. Input Fields

| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Search farmer, VIN, village... | `#feedback-search-input` → `searchQuery` | `input type="text"` | No | None; lowercase substring over `customerName`, `phone`, `village`, `district`, `machineModel`, `serialOrVin`, `subject` | `feedbackTickets[]` | `''` | No DB column; suggested `GET /feedback/tickets?q=` |
| Status filter pill | `#feedback-filter-pills .reviews-filter-pill[data-filter]` → `activeFilter` | Button group; `all`, `open`, `in_progress`, `resolved` | No | Client-side `status` equality | Hardcoded | `'all'` | `feedback_tickets.status VARCHAR(20)` |
| Assigned Service Engineer * | `#res-tech` | `input type="text"` | Yes (`required`) | Native required; `.trim()` | User input | `ticket.assignedTechnician` or `'M. Sakthivel (Chief Technical Officer)'` | `feedback_tickets.assigned_technician VARCHAR(255)` |
| Update Status | `#res-status` | `select.promo-select` | No | Values `resolved`, `in_progress` | Hardcoded | `'resolved'` selected | `feedback_tickets.status VARCHAR(20)` |
| Resolution Action / Technician Notes * | `#res-notes` | `textarea rows="4"` | Yes (`required`) | Native required; `.trim()` | User input | `ticket.resolutionNotes` or `''` | `feedback_tickets.resolution_notes TEXT` |
| Customer Full Name * | `#nt-name` | `input type="text"` | Yes (`required`) | Native required | User input | Placeholder `Rangasamy G.` | `feedback_tickets.customer_name VARCHAR(255)` |
| Phone / WhatsApp Number * | `#nt-phone` | `input type="tel"` | Yes (`required`) | Native required; no format validation | User input | Placeholder `+91 94432 00000` | `feedback_tickets.phone VARCHAR(40)` |
| Village & Revenue Block * | `#nt-village` | `input type="text"` | Yes (`required`) | Native required | User input | Placeholder `Avinashi` | `feedback_tickets.village VARCHAR(255)` |
| District & State * | `#nt-district` | `input type="text"` | Yes (`required`) | Native required | User input | Placeholder `Tiruppur, Tamil Nadu` | `feedback_tickets.district VARCHAR(255)` |
| Machinery Model * | `#nt-model` | `input type="text"` | Yes (`required`) | Native required | User input | Placeholder `Vels Bull 45HP 4WD Tractor` | `feedback_tickets.machine_model VARCHAR(255)` |
| Serial / VIN Number * | `#nt-vin` | `input type="text"` | Yes (`required`) | Native required | User input | Placeholder `TR-45-TPR-8821` | `feedback_tickets.serial_or_vin VARCHAR(120)` |
| Category * | `#nt-cat` | `select.promo-select` | Label says `*`; no `required` attribute | Reads `.value` directly | Hardcoded options: `service_request` → `On-farm Service Request`, `part_performance` → `Implement Part Performance`, `mileage_fuel` → `Fuel & Mileage Clarification`, `hydraulic_issue` → `Hydraulic / PTO Issue`, `delivery_feedback` → `Delivery / Driver Logistics` | First option `service_request` | `feedback_tickets.category VARCHAR(40)` |
| Urgency Level * | `#nt-urgency` | `select.promo-select` | Label says `*`; no `required` attribute | Reads `.value` directly | Hardcoded options: `high` → `High (Farm Harvest Blocked)`, `medium` → `Medium (Need Technician Visit)`, `standard` → `Standard (General Query)` | `medium` selected | `feedback_tickets.urgency VARCHAR(20)` |
| Subject / Grievance Summary * | `#nt-subject` | `input type="text"` | Yes (`required`) | Native required | User input | Placeholder `e.g. First 50-hr Service / Rotavator blade alignment` | `feedback_tickets.subject VARCHAR(255)` |
| Detailed Description * | `#nt-desc` | `textarea rows="3"` | Yes (`required`) | Native required | User input | Placeholder `Explain the customer's observation or service request...` | `feedback_tickets.description TEXT` |

#### C. Tables / Lists
- Not a table: vertical list `.feedback-ticket-grid` of ticket cards.
- Search fields: `customerName`, `phone`, `village`, `district`, `machineModel`, `serialOrVin`, `subject`.
- Filters: `all`, `open`, `in_progress`, `resolved`.
- Sort options: none.
- Pagination: none.
- Row actions: `Resolve & Update` or `Reopen`; WhatsApp anchor; `tel:` anchor.
- Bulk actions: none.
- Grid/list toggles: none.

#### D. Buttons & Actions

| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| `+ Log Service Feedback` | Opens `#create-ticket-form` | `POST /feedback/tickets` |
| `Create Service Ticket` | Builds `FeedbackTicket` with `id: FB-<100..999 random>`, `status: 'open'`, `createdDate: Date.now()`, unshifts and saves | `POST /feedback/tickets` |
| Filter pill | Sets `activeFilter`, re-renders with fade | None observed; suggested `GET /feedback/tickets?status=` |
| Search input | Re-renders ticket list and rebinds actions | None observed; suggested `GET /feedback/tickets?q=` |
| `Resolve & Update` | Opens resolve modal | `GET /feedback/tickets/{id}` suggested |
| `Save Resolution & Close` | Sets `assignedTechnician`, `status`, `resolutionNotes`; sets `resolvedAt = Date.now()` only when status is `resolved`; saves, toast | `PATCH /feedback/tickets/{id}` with `{ assigned_technician, status, resolution_notes, resolved_at }` |
| `Reopen` | Sets `status = 'open'`, saves, toast `Ticket <id> reopened.` | `PATCH /feedback/tickets/{id}` with `{ status: 'open' }` |
| `💬 WhatsApp` | Opens `https://wa.me/<digits>` in a new tab | None |
| `tel:` phone link | Opens phone dialer | None |

#### E. Navigation / Links
- Links TO: `tel:${phone}` and `https://wa.me/${phone.replace(/[^0-9]/g, '')}` from each ticket card; no internal page anchors in this subtab.
- Reached FROM: sidebar `Reviews → Customer Feedback`; `reviews.enter()` with `params[0] = 'feedback'`.
- Params passed: only `params[0] = 'feedback'`; no ticket-id deep link on this page.

#### F. Relations
- `machineModel` and `serialOrVin` are free-text machine references; no `productId` or asset table id exists in `FeedbackTicket`.
- `customerName`, `phone`, `village`, `district` are copied text; no `customerId` field.
- `category` and `urgency` are enums hardcoded in both `reviews-data.ts` and `#nt-cat` / `#nt-urgency` selects.
- `assignedTechnician` is free text, not a team-member id.
- `resolvedAt` is written only through the resolve modal; initial mock records include it only for `FB-902`.
- No relation to Help tickets in `store.tickets`; these are two separate ticket systems.

#### G. Mock Data Found
- `src/features/reviews/reviews-data.ts`: `INITIAL_FEEDBACK: FeedbackTicket[]`, 4 records. Representative literal sample:

```json
{
  "id": "FB-901",
  "customerName": "Arumugam Karuppan",
  "phone": "+91 97860 12345",
  "village": "Kariyapatti",
  "district": "Virudhunagar",
  "machineModel": "Vels 2-Row Seed Drill (Manual/Tractor)",
  "serialOrVin": "SD-2026-VIR-091",
  "category": "part_performance",
  "subject": "Seed Meter Roller Calibration & Roller Tension",
  "description": "Cotton seeds spacing had minor unevenness in dry soil. Need technical assistance on seed disc selector plate replacement.",
  "urgency": "high",
  "status": "open",
  "createdDate": "Date.now() - 1 * 24 * 3600 * 1000"
}
```

- Second representative sample with resolution data: `id: 'FB-902'`, `category: 'service_request'`, `urgency: 'medium'`, `status: 'resolved'`, `resolutionNotes: 'Tamil agricultural spray guide PDF and laminated chart dispatched via courier + WhatsApp copy sent.'`, `assignedTechnician: 'R. Veeramani (Delta Field Service)'`, `resolvedAt: Date.now() - 4 * 24 * 3600 * 1000`.
- Third representative sample in progress: `id: 'FB-903'`, `category: 'hydraulic_issue'`, `status: 'in_progress'`, `assignedTechnician: 'K. Balaji (Mobile Service Van 3)'`, no `resolutionNotes` and no `resolvedAt`.
- Storage key: `vels_agro_feedback_v1`; fallback `[...INITIAL_FEEDBACK]`.

#### H. Permissions / Roles visible in UI
- No role guard in `feedback-subtab.ts`; create, resolve, reopen and WhatsApp actions are shown to every page viewer.
- `Assigned Service Engineer` is a free-text input with default `M. Sakthivel (Chief Technical Officer)`; no team roster lookup or role validation.
- FAQ `roles` article text describes staff/manager/admin capabilities elsewhere but does not gate this page.

---

### Page: Help Help center

- Route: `/help/center`.
- File: `src/features/help/subtabs/center.ts`; shell: `src/features/help/help.ts`; data: `src/features/help/data/faq-data.ts`; additional types: `src/types/help.ts`; styles: `src/features/help/help.css`.
- Purpose: Search and browse Section help FAQ articles by topic, expand answers, vote whether an answer helped, and route users to ticket creation.
- Entity / Module: `ExtendedFaqArticle` and `TopicDefinition` / `help → center`; status from `store.tickets`.
- Page type: View (FAQ list with search).

#### A. Content Sections
- Hero `.hp-hero` with eyebrow `Help center`, `<h1>How can we help?</h1>`, subtitle `Answers about batches, stock, orders and the team — written by the people who run Vels.`
- Search label `.hp-search` containing `[data-k="hp-q"]` input with placeholder `Search the help center…`, aria-label `Search the help center`, `aria-controls="hp-faq"`, `autocomplete="off"`, plus `[data-k="hp-n"]` `<kbd>` showing result count when searching or `/` otherwise.
- Popular chips `[data-pop]`: exact terms `expiry`, `transfer`, `count`, `return`, `shortcuts`. Clicking one writes the term into the search input, resets `activeTopic = 'all'`, re-renders and focuses the input.
- Topic category grid `[data-k="hp-cats"]` built from `FAQ_TOPICS` keys: `batches` (`Batches & QA`, icon `flask`, tone `ocean`, text `Making lots, release, holds, expiry`), `stock` (`Stock & counts`, `boxes`, `pine`, `Transfers, counts, reorder points`), `orders` (`Orders & returns`, `orders`, `sky`, `Wholesale, online, the board, returns`), `buying` (`Purchasing`, `cart`, `ochre`, `Suppliers, POs, receiving`), `team` (`Team & data`, `users`, `teal`, `Roles, exports, settings`), `keys` (`Shortcuts`, `command`, `slate`, `Get around without the mouse`). Each button `[data-cat]` shows name, text and article count `<em class="num">`.
- FAQ card `Questions and answers`: subtitle `[data-k="hp-sub"]` showing `<n> answers across 6 topics` or `<n> answer(s) in <Topic name> matching “<query>”`; `[data-k="hp-all"]` `Clear` button is hidden until a search or topic filter is active; list `#hp-faq` / `[data-k="hp-list"]`.
- FAQ item `.hp-item[data-key][data-faq]` structure:
  - Button `.hp-q` with thumbnail icon via `renderTag(topic.icon, topic.tone, 'sm')`, question text with `highlightSearchMatch`, chevron.
  - Region `#ans-<article.id>` containing highlighted answer paragraph, optional shortcut `<dl>` from `keys`, footer with optional link button from `link: [href, label]`, category name, and `Did this help?` yes/no buttons `[data-vote="yes:<id>"]` / `[data-vote="no:<id>"]`.
  - Auto-open rule: `expandedFaqIds.has(id)` or (`query.length >= 3` and answer text contains query but question text does not).
  - Clicking a question toggles expansion, updates `aria-expanded`, tracks expanded ids in module-level `expandedFaqIds`, animates with Flip/GSAP and rewrites hash to `#/help/center/<faqId>` when opened or back to `#/help/center` when closed.
- Sidebar card `Still stuck?`: text `Write to the Vels team. A person — not a bot — replies, usually within three working hours.`; facts `Mon–Fri, 8 am–6 pm Eastern` and `[data-k="hp-open"]`; anchor `Open a ticket` (`[data-k="hp-ask"]`) → `#/help/tickets`.
- Sidebar card `Quick keys`: `⌘ K` Search, `g d` Dashboard, `n` New order, `?` All shortcuts.
- `[data-k="hp-open"]` is updated by `updateOpenTicketsStatus()` from `store.tickets`: if open count > 0, `<a href="#/help/tickets">n ticket(s) waiting on the team</a>`; else if answered count > 0, `<a href="#/help/tickets">n reply/replies to read in your tickets</a>`; else `You have no open tickets`.
- Empty states: `Nothing about “<query>” yet` / `Try another word — “lot”, “stock”, “ship” — or ask the team, who reply within a working day.` with `Clear search` and `Ask the team`; or `No answers here` / `This topic has no answers yet.`
- Vote feedback replaces the vote widget with `✓ Thanks — glad it helped` for yes or `Sorry about that. Ask the team` with `[data-ask-about="<articleId>"]` for no. No persistence is performed.
- `help.ts` subscribes to store key `tickets`; when the Help center is visible it calls `updateOpenTicketsStatus()`.
- Deep link handling `openFaqItemById(articleId)`: if article is not currently rendered because of filters, clears `searchQuery`, resets `activeTopic='all'`, clears the input, re-renders, then opens and scrolls the article.

#### B. Input Fields

| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Search the help center… | `[data-k="hp-q"]` → `searchQuery` | `input type="search"`, `autocomplete="off"` | No | None; `.trim().toLowerCase()` substring over `${q} ${a} ${topic.name} ${keys descriptions}` | Static `FAQ_ARTICLES` | `''` | No DB column; suggested `GET /help/faq?q=` |
| Popular term chip | `[data-pop]` | Button group; values `expiry`, `transfer`, `count`, `return`, `shortcuts` | No | Writes term into search input | Hardcoded | — | No DB action |
| Topic category button | `[data-cat]` → `activeTopic` | Button group; keys `batches`, `stock`, `orders`, `buying`, `team`, `keys` plus toggle back to `all` | No | Clicking active topic resets to `all` | `FAQ_TOPICS` | `'all'` | `faq_articles.category VARCHAR(40)` |
| Clear search | `[data-k="hp-clear"]`, `[data-k="hp-all"]` | Button | No | Resets query, input value and `activeTopic` | — | — | No DB action |
| FAQ expand/collapse | `.hp-q` / `.hp-item[data-faq]` | Button with `aria-expanded` | No | Tracks `expandedFaqIds`; no server state | Rendered articles | Collapsed unless search auto-opens | `faq_article_expansions` if server-side; none observed |
| Answer vote | `[data-vote="yes:<id>"]`, `[data-vote="no:<id>"]` | Buttons | No | Only replaces widget HTML locally; no validation | — | — | Suggested `POST /help/faq/{id}/votes` with `{ vote: 'yes'|'no' }` |
| Ask the team after “No” vote | `[data-ask-about="<articleId>"]` | Anchor → `#/help/tickets` | No | Sets module-level `prefilledTicketSubject` to `art?.q ?? ''` | `FAQ_ARTICLES` | — | No DB action; subject prefill only |
| Ask the team from empty state | `[data-k="hp-ask2"]` | Anchor → `#/help/tickets` | No | Sets `prefilledTicketSubject = searchQuery.trim()` | — | — | No DB action |

#### C. Tables / Lists
- No table; FAQ list `#hp-faq` contains one `.hp-item` per matched article.
- Search fields: `q`, `a`, `FAQ_TOPICS[cat].name`, and each `keys` tuple description; not key combinations.
- Filters: six topic categories plus `all`; the clear control resets both.
- Sort options: none; article order is `FAQ_ARTICLES` array order.
- Pagination: none; all matches rendered.
- Row actions: expand/collapse, link inside expanded answer, Yes/No vote.
- Bulk actions: none.
- Grid/list toggles: none; category cards are a six-column grid that collapses to 3 columns at `<=1279px` and 2 columns at `<=760px`.

#### D. Buttons & Actions

| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Search input | Filters FAQ list and updates count badge `[data-k="hp-n"]` | None observed; suggested `GET /help/faq?q=` |
| Popular chip | Sets a predefined search term | None |
| Topic card `[data-cat]` | Filters by topic or toggles back to all | None observed; suggested `GET /help/faq?category=` |
| Clear (`[data-k="hp-clear"]`, `[data-k="hp-all"]`) | Resets query and topic | None |
| Question `.hp-q` | Expands/collapses answer and updates hash | None observed; `GET /help/faq/{id}` if article content is server-side |
| Article link button from `link` tuple | Anchor to the embedded path, e.g. `/products/batches` | `GET <embedded path>` suggested |
| `Yes` / `No` vote | Replaces vote widget with acknowledgment | None observed; suggested `POST /help/faq/{id}/votes` |
| `Open a ticket` / `Ask the team` | Navigates to `#/help/tickets`, optionally with prefilled subject | None observed; `GET /help/tickets` suggested |
| `Ask the team` after “No” | Navigates with prefilled FAQ question as subject | None |

#### E. Navigation / Links
- Links TO from FAQ article `link` tuples: `/products/batches` (`Open batches`), `/settings/company` (`Change the window`), `/warehouses/transfers` (`Open transfers`), `/warehouses/counts` (`Open counts`), `/analytics/stock` (`See days of cover`), `/orders/board` (`Open the board`), `/orders/returns` (`Open returns`), `/analytics/overview` (`Open reports`), `/purchasing/orders` (`Purchase orders`), `/settings/team` (`Team & roles`), `/analytics/sales` (`Open the heatmap`).
- Links TO from page chrome: `#/help/tickets` from `Open a ticket`, empty-state `Ask the team`, “No” vote follow-up, and open-ticket status link.
- Reached FROM: sidebar `Help → Help center`; `help.enter()` with `params[0] = 'center'`; deep link `#/help/center/<faqId>`; navigation back from `#/help/tickets` via `Help center` button on the tickets page.
- Params passed: `params[0] = 'center'`; `params[1] = articleId` opens and scrolls to that FAQ. Invalid article id causes `history.replaceState(null, '', '#/help/center')`.
- Hash rewriting happens locally via `history.replaceState`; no server-side article route is loaded.

#### F. Relations
- `ExtendedFaqArticle.cat` → `FAQ_TOPICS[cat].id` for icon, tone, name and text.
- `Article.keys` tuples `[keys, description]` drive shortcut rendering; keys are display strings (`⌘`, `K`, `g`, `d`, `n`, `c`, `[`, `?`) with no action handlers on this page.
- `Article.link` is a two-item tuple `[href, label]`.
- `TopicDefinition` extends `TopicMeta` with `tone` and `text`; `TopicMeta.count?` exists in `src/types/help.ts` but is not set in `FAQ_TOPICS`; displayed counts are computed from `FAQ_ARTICLES`.
- `store.tickets[].status` values `open` and `answered` drive the sidebar status text.
- `getPrefilledTicketSubject()` / `setPrefilledTicketSubject()` are the only bridge to the ticket form; the value is consumed once by `animateTicketsEntry()`.

#### G. Mock Data Found
- `src/features/help/data/faq-data.ts`: `FAQ_TOPICS` map with 6 `TopicDefinition` objects. Representative sample:

```json
{
  "batches": {
    "id": "batches",
    "name": "Batches & QA",
    "icon": "flask",
    "tone": "ocean",
    "text": "Making lots, release, holds, expiry"
  }
}
```

- `FAQ_ARTICLES: ExtendedFaqArticle[]`, 15 records. Representative sample with link:

```json
{
  "id": "expiry",
  "cat": "stock",
  "q": "When does Vels warn me that a lot is about to expire?",
  "a": "A lot’s expiry date is its make date plus the product’s shelf life. Once a released lot with stock left is inside the warning window — 90 days unless you change it — it raises an “Expiring soon” alert. Set the window to 30, 60, 90 or 120 days in Settings › Company › Stock preferences; the alerts, the dashboard and Stock health all follow at once.",
  "link": ["/settings/company", "Change the window"]
}
```

- Representative sample with shortcut keys:

```json
{
  "id": "keys",
  "cat": "keys",
  "q": "What keyboard shortcuts are there?",
  "a": "Most of Vels works from the keyboard. Press ? anywhere to see this list.",
  "keys": [
    [["⌘", "K"], "Search everything"],
    [["g", "d"], "Go to the dashboard (g then p, o, u, w, a, c, s or h for the others)"],
    [["n"], "New sales order"],
    [["c"], "The create menu"],
    [["["], "Collapse or expand the sidebar"],
    [["?"], "Every shortcut"]
  ]
}
```

- `TICKET_TOPICS: string[]`, exact values: `Batches & QA`, `Stock & counts`, `Orders & returns`, `Purchasing`, `Printing & labels`, `Billing`, `Something else`.
- `TICKET_STATUS_CONFIG`, exact values: `open: ['sky','Open']`, `answered: ['sage','Answered']`, `closed: ['faint','Closed']`.
- Base interface keys from `src/types/help.ts` for `FaqArticle`: `id`, `cat`, `q`, `a`, `href?`, `link?: string`, `key?`; `ExtendedFaqArticle` adds `link?: [string,string]` and `keys?: [[string,string]|[string],string][]`.

#### H. Permissions / Roles visible in UI
- No role guard on the Help center; search, topic filters, article expansion and voting are available to every viewer.
- FAQ article `roles` explicitly describes: viewers can see stock, orders and reports; staff can process, pack, ship, adjust stock and run counts; managers can release batches and send purchase orders; admins can change prices/costs and invite people; only the owner sees billing. This is informational text, not enforced by `center.ts`.
- FAQ article `batch-to-shelf` states release is done by “someone allowed to release batches”; no actor or role field is stored in FAQ data.
- Vote results are not attributed to a user or role.

---

### Page: Help My tickets

- Route: `/help/tickets`.
- File: `src/features/help/subtabs/tickets.ts`; shell: `src/features/help/help.ts`; data/config: `src/features/help/data/faq-data.ts`; add helper: `src/main.ts` (`createHelpTicket`); styles: `src/features/help/help.css`.
- Purpose: Create support tickets from the signed-in user and view/open/reopen/close them, with status counts and support replies.
- Entity / Module: runtime `Ticket` / `help → tickets`; stored in `store.tickets`.
- Page type: Create + List.

#### A. Content Sections
- Page header from `renderPageHeader`: eyebrow `Questions you’ve sent the Vels team`, title `My tickets`, action `Help center` anchor with book icon → `#/help/center`.
- Four header stats:
  - `Open`: count of `store.tickets.filter(status === 'open')`.
  - `Answered`: count of `status === 'answered'`.
  - `Closed`: count of `status === 'closed'`.
  - `Typical first reply`: hardcoded `3 hours`.
- Left card `Ask the team`: subtitle `From <store.settings.me.name ?? 'Admin'> · <store.settings.me.email ?? 'team@vels.agro'>`; form `[data-k="tk-form"]` with exact inputs in section B; footer note `Replies within three working hours` and `Send ticket` button.
- Right card `Your tickets`: subtitle `[data-k="tk-sub"]` = `<n> ticket(s) · <open> waiting on the team`; search `[data-k="tk-q"]` placeholder `Search tickets…`; chips `[data-k="tk-filter"]` with `data-tf` values `all`, `open`, `answered`, `closed`, labels `All`, `Open`, `Answered`, `Closed`, each with `<b data-tn="<key>">` count; list `[data-k="tk-list"]`.
- Ticket item `.hp-ticket[data-key][data-tk]`:
  - Header button `.hp-ticket__head` with highlighted `subject`, small text `<ticket.number> · <ticket.topic> · <formatRelativeTime(ticket.at)>`, status pill from `TICKET_STATUS_CONFIG`, chevron.
  - Expanded body: user message `You · <formatDate(ticket.at, true)>` with highlighted `body`; if `ticket.reply` exists, team message `Vels support` with reply text; otherwise `Waiting for the team — usually within three working hours.`
  - Actions: `That solved it` (`[data-solve]`) when status is `answered`; `Reopen` (`[data-reopen]`) when status is `closed`.
  - Newly submitted ticket receives class `is-fresh` for 2400 ms.
- Empty states: `No ticket mentions “<query>”` / `Search by subject, number or what you wrote.` with `Show every ticket`; `No open/answered/closed tickets` / `Nothing is in this state right now.`; `No tickets yet` / `When something in Vels doesn’t work the way you expect, ask here — the answer lands in this list.`
- Form validation: subject trimmed length must be at least 6 → `Give it a subject of a few words.`; body trimmed length at least 20 → `Tell us a little more — at least a sentence.`; errors rendered in `.hp-err` with `aria-invalid`; `[data-k="tk-count"]` shows `<body.length> / 1200`.
- `createHelpTicket(subject, body, topic)` in `src/main.ts` unshifts `{ id: <generated>, number: 'HLP-' + (209 + store.tickets.length), subject, body, topic, status: 'open', at: Date.now() }`, notifies store key `tickets`, returns the number.
- `help.ts` subscribes to store key `tickets`; on change it re-renders the ticket list (or updates the Help center open-ticket count when that subtab is visible).
- Deep link `openTicketItemById(ticketId)`: if the ticket is hidden by filters/search, resets `filterStatus='all'`, `searchQuery=''`, chip `aria-pressed`, re-renders, then expands and scrolls to it.

#### B. Input Fields

| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Subject | `name="subject"` in `[data-k="tk-form"]` | `input`, `maxlength="90"`, `autocomplete="off"` | Yes via custom validation | Trimmed length >= 6; error text `Give it a subject of a few words.`; `aria-invalid` set | User input; may be prefilled from Help center | `''` | `help_tickets.subject VARCHAR(90)` |
| Topic | `name="topic"` | `select` | No | `.value` read directly | `TICKET_TOPICS` from `faq-data.ts` | First option `Batches & QA` | `help_tickets.topic VARCHAR(80)` |
| What happened? | `name="body"` | `textarea rows="6"`, `maxlength="1200"` | Yes via custom validation | Trimmed length >= 20; counter `0 / 1200` updates on input | User input | `''` | `help_tickets.body VARCHAR(1200)` / `TEXT` |
| Search tickets… | `[data-k="tk-q"]` → `searchQuery` | `input type="search"` | No | None; lowercase substring over `subject`, `body`, `number`, `topic` | `store.tickets` | `''` | No DB column; suggested `GET /help/tickets?q=` |
| Status chip | `[data-tf]` → `filterStatus` | Button group; `all`, `open`, `answered`, `closed` | No | `aria-pressed`, local filter | Hardcoded + `TICKET_STATUS_CONFIG` | `'all'` | `help_tickets.status VARCHAR(20)` |
| That solved it | `[data-solve="<id>"]` | Button | No | Sets `status='closed'` and notifies store | — | — | `PATCH /help/tickets/{id}` with `{ status: 'closed' }` |
| Reopen | `[data-reopen="<id>"]` | Button | No | Sets `status` to `answered` if `ticket.reply` exists, else `open`; notifies store | — | — | `PATCH /help/tickets/{id}` with `{ status }` |
| Show every ticket | `[data-k="tk-clear"]` | Button | No | Clears query, sets `filterStatus='all'` | — | — | None |

#### C. Tables / Lists
- No `<table>`; ticket list `[data-k="tk-list"]` is a grid of `.hp-ticket` accordion items.
- Search fields: `subject`, `body`, `number`, `topic`.
- Filters: `all`, `open`, `answered`, `closed` with live counts in `[data-tn]`.
- Sort options: none; `store.tickets` order is used, with newly created tickets unshifted to index 0.
- Pagination: none.
- Row actions: expand/collapse, `That solved it`, `Reopen`.
- Bulk actions: none.
- Grid/list toggles: none; layout is two columns until `<=999px`.

#### D. Buttons & Actions

| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| `Send ticket` | Validates, calls `createHelpTicket()`, resets form and counter, toast `<HLP-number> sent — we'll reply within three working hours` | `POST /help/tickets` |
| Status chip `[data-tf]` | Filters list and updates counts/header stats | None observed; suggested `GET /help/tickets?status=` |
| Search input | Filters list locally | None observed; suggested `GET /help/tickets?q=` |
| Ticket header `.hp-ticket__head` | Expands/collapses and rewrites hash to `#/help/tickets/<id>` or back to `#/help/tickets` | `GET /help/tickets/{id}` suggested |
| `That solved it` | Sets `status='closed'`, toast `<number> closed — glad it's sorted` | `PATCH /help/tickets/{id}` with `{ status: 'closed' }` |
| `Reopen` | Sets `status` to `answered` when a reply exists, otherwise `open`; toast `<number> reopened` | `PATCH /help/tickets/{id}` with `{ status }` |
| `Show every ticket` | Clears search and status filter | None |
| `Help center` header anchor | Navigates to `#/help/center` | None |

#### E. Navigation / Links
- Links TO: `#/help/center` from the header `Help center` button.
- Reached FROM: sidebar `Help → My tickets`; Help center `Open a ticket`, `Ask the team`, open-ticket status link and “No” vote follow-up; deep link `#/help/tickets/<ticketId>`.
- Params passed: `params[0] = 'tickets'`; `params[1] = ticketId` triggers `openTicketItemById()` after `motionDuration(450)` when entering from another subtab, or immediately on same-subtab navigation.
- Subject prefill: `getPrefilledTicketSubject()` reads a value set by `center.ts` from either the current search query or the FAQ question; it is truncated to 90 chars and applied in `animateTicketsEntry()`.
- Hash updates use `history.replaceState`; no server route change.

#### F. Relations
- Runtime ticket shape used by `tickets.ts` and `src/main.ts`: `id`, `number`, `subject`, `body`, `topic`, `status`, `at`, `reply?`.
- `ticket.topic` options come from `TICKET_TOPICS`; seeded ticket `t-2` has topic `Counts`, which is not one of those seven options (⚠️ UNCLEAR: not specified in source).
- `ticket.status` uses `open`, `answered`, `closed`; labels and tones from `TICKET_STATUS_CONFIG`.
- `store.settings.me.name` and `store.settings.me.email` supply the form subtitle with fallbacks `Admin` and `team@vels.agro`; no user id is stored on the ticket.
- `reply` is written by support outside these files; this page only reads it.
- `number` is generated from `209 + store.tickets.length`, so it is not a persisted sequence in this code.

#### G. Mock Data Found
- No data file under `src/features/help/data/` for help tickets; seed array `oe` is in `src/main.ts` (outside requested list). Representative literal sample:

```json
{
  "id": "t-1",
  "number": "HLP-208",
  "subject": "Barcode labels print off-centre on the Zebra",
  "body": "Labels from the batch page are shifted 3 mm to the right.",
  "topic": "Printing & labels",
  "status": "answered",
  "at": "Date.now() - 5 * ONE_DAY_MS",
  "reply": "Set the label size to 50 × 25 mm in Settings › Company › Printing; the default is 2 × 1 in."
}
```

- Second representative sample: `id: 't-2'`, `number: 'HLP-201'`, `subject: 'Can a count be split across two people?'`, `body: 'We want Kwame on aisle A and Tomás on aisle B at the same time.'`, `topic: 'Counts'`, `status: 'closed'`, `at: Date.now() - 19 * ONE_DAY_MS`, `reply: 'Yes — create one count per zone; each gets its own counter.'`
- Type declaration in `src/types/help.ts` uses the same keys but declares `number: number`, whereas the runtime sample and generator use a string such as `HLP-208` (⚠️ UNCLEAR: not specified in source).
- Type declaration in `src/types/store.ts` declares `HelpTicket` with different keys `id`, `title`, `sub`, `createdAt`, `status: 'open' | 'resolved'`, which do not match the runtime object (⚠️ UNCLEAR: not specified in source).

#### H. Permissions / Roles visible in UI
- No role guard in `tickets.ts`; any viewer of the page can create, close and reopen tickets.
- Form subtitle identifies the current `store.settings.me` by name/email but no role is displayed and no permission is checked.
- Ticket status `answered` implies a support reply, but no responder role or team id is stored.
- FAQ `roles` article text does not gate this page.

---



## Module: Orders

### Page: All Orders
- **Exact route:** `/orders/all` (default orders subroute; also `/orders` resolves to first orders subtab via router; detail drawer deep-link `/orders/all/:orderId`)
- **File(s):** `src/features/orders/orders.ts`, `src/features/orders/agro-orders-data.ts`, `src/features/orders/invoice-modal.ts`, `src/features/orders/order-actions-modal.ts`, `src/features/orders/orders.css`, `src/features/orders/invoice.css`, router/config in `src/core/router.ts`, constants in `src/data/constants.ts`
- **Purpose:** View/filter/search/export machinery and spares orders; open new order flow; open order detail drawer; quick actions from drawer.
- **Entity/module:** Orders (`SalesOrder` / agro-extended order), Customers/Farmers, Dealers, Products, Returns (indirect), Payments/Logistics fields on order.
- **Page type:** List/report page with filters, table, stats, drawer detail, modals.

#### A. Content Sections
- Page header (`renderPageHeader`): eyebrow `Agricultural machinery sales — Authorized dealers & direct farmer bookings`; title `All Machinery & Spares Orders`.
- Header actions: `Export CSV` button (`data-act="export"`), `New order` button (`data-act="new"`).
- Stat cards (`ht()`): `open` Open orders (count, units badge), `today` To ship today (count, late/on-time badge, tone), `month` Revenue this month (`fmt: money`, value from `getMaterialInventoryValue()`), `unpaid` Unpaid wholesale (money, invoice count, warn/good tone).
- Main card `section.card.oa-card` aria-label `Orders`.
- Toolbar: status chips group (`data-k="o-st"`), segmented channel control (`oa-seg`), search input (`data-k="o-q"`), date range menu button (`data-k="o-range"`).
- Orders table: `table.table.table--stack.oa-table` with thead `data-k="o-head"` and tbody `data-k="o-body"`.
- Footer/pagination area: `data-k="o-foot"` shows count/total and `Show N more`.
- Empty states: filtered empty (`No orders match` + Clear filters) and no-data empty (`No orders yet` + New order).
- Order detail drawer (opened by row click / deep link): header, pills, progress steps, error slot, cancellation banner, customer section, facts, logistics box, items section, payment toggle, audit/dispatch history, action footer.
- Modals from drawer: GST Tax Invoice modal, Change Status modal, Edit Logistics modal, Return/Replacement modal, Cancel Order modal. New order modal opened via `openNewOrderModal` from main/shared.

#### B. Input Fields
| Field label | Code key / name attribute | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Search orders | `data-k="o-q"` (no `name`) | `search` input | No | Trim/lowercase used for filtering; no submit validation | N/A | empty | N/A (UI filter state) |
| Channel segmented control | `oa-seg` via `initSegmentedControl` (no `name`) | segmented control/buttons | No | Value constrained to options | `all`, `wholesale` (`dY?� Dealers`), `online` (`dY`"�??dYO_ Farmers`) | `H = 'all'` | N/A (UI filter state) |
| Date range menu selection | `data-k="o-range"` menu items (no `name`) | menu button/popover selection | No | Constrained to predefined ranges | `ft = [[7,'Last 7 days'],[30,'Last 30 days'],[90,'Last 90 days'],[0,'All time']]` | `U = 30` | N/A (UI filter state) |
| Status chips | `data-k="o-st"`, `data-st` (no `name`) | chip button group | No | Constrained to known statuses | `all`, `new`, `picking`, `packed`, `shipped`, `delivered`, `cancelled` | `V = 'all'` | N/A (UI filter state) |

#### C. Tables / Lists
- **Stats cards list:** source `ht()`. Fields displayed: `key`, `icon`, `ico`, `label`, `value`, `badge`, `tone`, optional `fmt`.
- **Orders table:** columns defined by `pt = [['number','Order','a-h'],['date','Date','a-h'],['customer','Customer','a-t'],['channel','Channel','a-h'],['items','Items','a-s'],['total','Total','a-r r'],['paid','Paid','a-h'],['status','Status','a-p']]`.
- **Row data:** `n.number`, `n.createdAt`, `resolveCustomerOrDealer(n.customerId)`, `n.channel/orderType/customerId` for dealer/farmer tag, item thumbnails/qty from `n.lines`, `getOrderTotal(n)`, `n.tracking` conditional, paid/unpaid/cancelled, `renderOrderStatusBadge(n.status)`, late indicator `R(n)`.
- **Sort:** clicking `th button[data-sort]` toggles `W/G`; sortable keys `number,date,customer,channel,items,total,paid,status` via `mt` comparator map.
- **Filter/search:** status chips `V`, channel `H`, search `dt`, date range `U`, pagination limit `K` (20 initial, `+20` on Show more).
- **Row actions:** clicking row (`tr[data-open]`) navigates to `/orders/all/:id`; drawer has actions (see Buttons & Actions). No inline row action buttons in table body.
- **Order detail items list:** `.rows` with each line showing product thumb, `n.name`, `n.size`, `n.sku`, qty x price, subtotal.
- **Audit/Dispatch history list:** `ol.od-hist` from `e.history` reversed; each item shows status transition label, actor `n.by/getPendingReturnsCount(n.by)` fallback, relative time.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Export CSV (`[data-act="export"]`) | Calls `exportOrdersCsv()` | ⚠️ UNCLEAR: `exportOrdersCsv` implementation in main.ts not inspected; likely client-side export. Suggested if server-side: `GET /api/orders/export?format=csv&...filters` (inferred/suggested). |
| New order (`[data-act="new"]`) | Opens `openNewOrderModal(...)`; on success navigates to `/orders/all/:id` | ⚠️ UNCLEAR: `openNewOrderModal` implementation not inspected. Suggested: `POST /api/orders` (inferred/suggested). |
| Status chips (`[data-st]`) | Sets status filter `V`, resets `K=20`, rerenders | No backend call; client filter. Suggested persisted filter state: none. |
| Channel segment (`oa-seg`) | Sets channel filter `H`, resets `K`, rerenders | No backend call. |
| Date range (`[data-k="o-range"]`) | Opens menu; selects range `U` | No backend call. |
| Table sort headers (`[data-sort]`) | Changes sort key/direction | No backend call. |
| Show more (`[data-do="more"]`) | Increments `K += 20` and rerenders | No backend call; suggested server pagination: `GET /api/orders?limit=&offset=&status=&channel=&q=&from=` (inferred/suggested). |
| Clear filters (`[data-act="clear"]`) | Resets `V,H,dt,U,K`, search input, segment UI | No backend call. |
| Row click / order ref link | Navigates to `/orders/all/:orderId`, opens drawer | Suggested: `GET /api/orders/:id` (inferred/suggested; current uses store). |
| GST Invoice (`[data-do="gst-invoice"]` or header `GST Invoice`) | Opens GST invoice modal for order | Suggested: `GET /api/orders/:id/invoice` or `GET /api/invoices/:invoiceNumber` (inferred/suggested; modal generated client-side from order data). |
| Change Status (`[data-do="change-status"]`) | Opens Update Status modal | Suggested on submit: `PATCH /api/orders/:id/status` (inferred/suggested; current mutates in-memory order). |
| Edit Logistics (`[data-do="edit-logistics"]`) | Opens Edit Logistics modal | Suggested on submit: `PATCH /api/orders/:id/logistics` (inferred/suggested). |
| Request Return / Replace (`[data-do="req-return"]`) | Opens return/replacement modal; only when `e.status === 'delivered'` | Suggested on submit: `POST /api/returns` (inferred/suggested). |
| Advance (`[data-do="advance"]`) | Calls `advanceOrderStatus(id)`; on error shows toast/error | Suggested: `POST /api/orders/:id/advance` or `PATCH /api/orders/:id/status` (inferred/suggested). |
| Cancel order (`[data-do="cancel"]`) | Opens Cancel Order modal for eligible statuses | Suggested on submit: `POST /api/orders/:id/cancel` (inferred/suggested). |
| Payment received toggle (`[data-do="paid"]`, `role="switch"`) | If unpaid, calls `markOrderPaid(id)`; if paid shows info toast "Paid is final..." | Suggested: `PATCH /api/orders/:id/payment` with `{paid:true}` (inferred/suggested). |
| Copy tracking/LR (`[data-do="copy"]`) | Copies `r.tracking || r.lrNumber` via `renderStockStatusBadge(..., 'Tracking / LR number copied')` | No backend call; clipboard/UI utility. |
| Drawer close | `openDrawer` onClose updates URL to `/orders/all` and clears `B` | No backend call. |

#### E. Navigation / Links
- Row click navigates to `/orders/all/${n.id}`.
- Order number link: `/orders/all/${n.id}`.
- Customer row in drawer: `href=We(n)` returns `#/dealers` for dealer ids or `#/customers/stockists/:id` / `#/customers/shoppers/:id`.
- Product links in drawer/items: `⚠️ UNCLEAR: product rows in order drawer are `.row.od-line` without `<a>` in inspected snippet; no explicit product route link seen.`
- Empty-state "New order" button triggers modal, not route.
- Drawer deep-linking: mount subscribes to store and checks route params; `cn()` opens `st()` for `/orders/all/:orderId`.

#### F. Relations
- `SalesOrder.customerId` -> `Customer` (`findCustomerById`) or agro farmer (`AGRO_FARMER_CUSTOMERS`) or dealer (`DEALERS` via `resolveCustomerOrDealer`).
- `SalesOrder.locId` -> location via `exportDataBackup(r.locId)` / `findLocationById` (⚠️ UNCLEAR: exact location shape in inspected scope).
- `OrderLine.productId` -> Product (`findProductById`).
- `SalesOrder.history[].by` -> team/member name/id resolved by `getPendingReturnsCount(n.by)` fallback (⚠️ UNCLEAR: exact resolver behavior).
- Returns created from delivered orders link by `orderId`, `customerId`, `productId`.
- Invoice modal resolves dealer/farmer/customer and product details from `DEALERS`, `AGRO_FARMER_CUSTOMERS`, `INITIAL_AGRO_PRODUCTS`.
- Payments/Shipments subtabs reference `orderNumber`/`orderId` strings; no enforced FK in UI code.

#### G. Mock Data Found
- `INITIAL_AGRO_ORDERS: AgroSalesOrder[]` in `src/features/orders/agro-orders-data.ts`. Exact fields observed: `id, number, customerId, channel, status, createdAt, shipBy, locId, carrier, paid, orderType, customerTypeLabel, invoiceNumber, invoiceDate, gstin?, transporterName?, lrNumber?, ewayBillNumber?, vehicleNumber?, driverPhone?, paymentMode, paymentTxnId?, advancePaid, balanceDue, cancellationReason?, chassisNumbers?, engineNumbers?, acreage?, cropDetails?, lines[{productId,qty,price}], history[{at,to,by}]`.
- `AGRO_FARMER_CUSTOMERS: Customer[]` in `src/features/orders/agro-orders-data.ts`. Fields: `id,name,kind,contact,email,phone,city,region,tags,note,discountPct,ordersCount,totalSpent`.
- `INITIAL_AGRO_RETURNS: any[]` in `src/features/orders/agro-orders-data.ts`. Fields observed: `id,number,orderId,customerId,productId,qty,refund,status,createdAt,reason`.
- `store.orders`, `store.returns`, `store.customers` seeded/mutated in `src/main.ts` and feature code; `ensureAgroOrders()` injects agro orders/returns if missing.
- UI constants in `orders.ts`: `Le`, `Be`, `Ve`, `ft`, `pt`, `mt`, `KANBAN_STAGES`/`ACTIVE_ORDER_STAGES`/`ORDER_STATUS_META` imported from main/constants.

#### H. Permissions / Roles visible in UI
- No explicit permission/role checks in inspected Orders pages. `⚠️ UNCLEAR: Access control may be enforced by router/auth/main shell outside inspected order components.`

---

### Page: Order Detail Drawer (All Orders / Board / deep-link)
- **Exact route:** Opened from `/orders/all/:orderId`, `/orders/board/:orderId`; also programmatic. URL normalized to `/orders/:subtab` on close.
- **File(s):** `src/features/orders/orders.ts` (`st`, `ct`, `at`, `et`, `tt`, `nt`, `rt`, `it`, `ot`, `ut`), `src/features/orders/order-actions-modal.ts`, `src/features/orders/invoice-modal.ts`
- **Purpose:** Inspect order details, progress, customer, logistics, items, payment, history; perform order lifecycle actions.
- **Entity/module:** SalesOrder/AgroSalesOrder, Customer/Dealer, Product, Location, OrderHistory, Return.
- **Page type:** Detail drawer overlay.

#### A. Content Sections
- Drawer shell via `openDrawer(at(t), {label: Order ${t.number}, wide:true, onClose...})`.
- Header: status tile, order number, channel tag, placed date/time, channel label; `GST Invoice` button.
- Pills: status, paid/awaiting payment (if not cancelled), channel, late pill.
- Progress steps (`od-steps`) across `KANBAN_STAGES`; cancelled styling.
- Error slot `[data-ds="err"]`.
- Cancellation reason banner when cancelled and `cancellationReason` present.
- Customer section with avatar, name, contact/city/region, link.
- Facts grid: ships from, ship by, transporter/LR, E-way bill/vehicle.
- Logistics box: transporter, LR bilty, vehicle, driver phone, e-way bill, payment mode; Edit button.
- Agricultural Items section: line rows, unit count, order total inc GST.
- Payment received switch section.
- Audit & Dispatch History timeline.
- Footer actions depending on status.

#### B. Input Fields
| Field label | Code key / name attribute | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Payment received | `data-do="paid"`, `role="switch"`, `aria-checked` | switch button | No | If already paid, blocks with toast; if unpaid calls `markOrderPaid` | boolean | `e.paid` | `sales_orders.paid boolean` |

#### C. Tables / Lists
- **Items rows:** per line from `e.lines`; displays product thumb/name/size/sku/qty/price/subtotal. No sorting/filtering/pagination.
- **History timeline:** from `e.history` reversed; displays transition text, actor, relative time.
- **Progress steps:** `KANBAN_STAGES` mapped with done/current classes.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| GST Invoice (header and footer) | Opens GST invoice modal | Suggested: `GET /api/orders/:id/invoice` (inferred/suggested). |
| Advance/status CTA (`data-do="advance"`) | Advances order via `advanceOrderStatus`; shows error in drawer | Suggested: `PATCH /api/orders/:id/status` (inferred/suggested). |
| Change Status (`data-do="change-status"`) | Opens status modal | Suggested: `PATCH /api/orders/:id/status` (inferred/suggested). |
| Edit Logistics (`data-do="edit-logistics"`) | Opens logistics modal | Suggested: `PATCH /api/orders/:id/logistics` (inferred/suggested). |
| Request Return / Replace (`data-do="req-return"`) | Opens return modal, creates return, navigates to returns | Suggested: `POST /api/returns` (inferred/suggested). |
| Cancel order (`data-do="cancel"`) | Opens cancellation modal | Suggested: `POST /api/orders/:id/cancel` (inferred/suggested). |
| Payment received switch (`data-do="paid"`) | Marks paid once | Suggested: `PATCH /api/orders/:id/payment` (inferred/suggested). |
| Copy tracking/LR (`data-do="copy"`) | Copies tracking/LR | No backend call. |

#### E. Navigation / Links
- Customer link: `We(n)` to dealer/customers route.
- Drawer close returns to `/orders/${Re}`.
- Return modal submit navigates to `/orders/returns`.

#### F. Relations
- Order -> Customer/Dealer, Location, Products, History actors, Returns.
- History `by` can be name string (e.g. admin/PDI names) not only member ID.

#### G. Mock Data Found
- Uses live/mocked store order object; agro seed from `INITIAL_AGRO_ORDERS`.
- History entries contain agro-specific actor strings.

#### H. Permissions / Roles visible in UI
- No explicit role/permission checks. `⚠️ UNCLEAR: `.

---

### Page: Order Board
- **Exact route:** `/orders/board` (detail deep-link `/orders/board/:orderId` opens order drawer)
- **File(s):** `src/features/orders/orders.ts` (`kt`, `Mt`, `Nt`, drag/keyboard handlers `Ft/Lt/Rt/Ut/...`), `src/features/orders/orders.css`
- **Purpose:** Kanban/board view to pick, pack, ship, deliver orders by dragging cards or keyboard.
- **Entity/module:** SalesOrder, Customer/Dealer, Product/order lines.
- **Page type:** Kanban board/interactive list page.

#### A. Content Sections
- Header: eyebrow `Pick, pack and ship — drag a card to move it on`; title `Order board`.
- Header actions: channel segmented control (`ob-seg`, All/Wholesale/Online/Studio), New order button.
- SR help text `#ob-help`: "Press Enter to open. Arrow Left and Right move the order back or on a stage."
- Note area `data-k="b-note"` for empty floor/channel states.
- Board wrapper `section.card.ob-wrap` with lanes for `Ct=['new','picking','packed','shipped']` and `delivered` column.
- Each lane: icon, stage name (`ORDER_STATUS_META`), subtitle (`wt` map), count `data-n`, sum `data-sum`, list `data-list`.
- Delivered column shows delivered-today count and link to `/orders/all`.
- Cards: order no, channel tag, customer avatar/name, thumbnails/items/total, ship status/late/unpaid indicator.

#### B. Input Fields
| Field label | Code key / name attribute | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Channel segmented control | `ob-seg` via `initSegmentedControl` (no `name`) | segmented control | No | Constrained to options | `all, wholesale, online, studio` | `J = 'all'` | N/A (UI filter state) |

#### C. Tables / Lists
- **Kanban lanes:** lane keys from `Ct` plus `delivered`. Lane metadata: `wt = {new:'Waiting to pack', picking:'On the floor', packed:'Boxed, label printed', shipped:'With the carrier'}`.
- **Cards:** per order from `Dt()`/`Et()`. Fields: `id, number, customerId, channel, status, shipBy, carrier, paid, lines, history`. Card attributes: `data-key`, `data-id`, `tabindex="0"`, aria labels.
- **Sort:** `new/picking/packed` sorted by `shipBy, createdAt`; `shipped` sorted by last shipped history timestamp desc; delivered shows today.
- **Filter:** channel `J`.
- **Pagination:** none; all matching lane orders rendered.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| New order (`[data-act="new"]`) | Opens `openNewOrderModal`; on success navigates to `/orders/board/:id` | Suggested: `POST /api/orders` (inferred/suggested). |
| Channel segment (`ob-seg`) | Filters lanes by channel | No backend call. |
| Show all (`[data-k="b-all"]`) | Resets channel filter to all | No backend call. |
| Card click / Enter/Space | Navigates to `/orders/board/:id` opening drawer | Suggested: `GET /api/orders/:id` (inferred/suggested). |
| ArrowLeft/ArrowRight on focused card | Moves order to previous/next stage via `advanceOrderStatus` | Suggested: `PATCH /api/orders/:id/status` (inferred/suggested). |
| Drag-and-drop card | Moves order to target lane; on invalid move animates reject/toast | Suggested: `PATCH /api/orders/:id/status` (inferred/suggested). |
| All orders link in delivered lane | Navigates `/orders/all` | No backend call. |

#### E. Navigation / Links
- Card to `/orders/board/${id}`.
- Delivered lane link to `/orders/all`.
- Deep-link param opens order drawer.

#### F. Relations
- Order -> customer/dealer (`resolveCustomerOrDealer`), product lines, history.
- Status transitions constrained by `KANBAN_STAGES` / `advanceOrderStatus`.

#### G. Mock Data Found
- Uses `store.orders` seeded by `INITIAL_AGRO_ORDERS` and main seed data.
- Stage names from `ORDER_STATUS_META` in `src/data/constants.ts`.

#### H. Permissions / Roles visible in UI
- No explicit role/permission checks in board. `⚠️ UNCLEAR: `.

---

### Page: Returns & RMA
- **Exact route:** `/orders/returns` (detail deep-link `/orders/returns/:returnId`)
- **File(s):** `src/features/orders/orders.ts` (`$t`, `$`, `Qt`, `Xt`, `Yt`, `Zt`, `rn`, `an`, `on`), `src/features/orders/agro-orders-data.ts`
- **Purpose:** Manage return/RMA lifecycle: review, receive, restock/refund/reject, view return rate and reasons.
- **Entity/module:** ReturnOrder/agro return records, SalesOrder, Customer/Dealer, Product.
- **Page type:** List/detail page with side analytics card and detail drawer.

#### A. Content Sections
- Header: eyebrow `Back from customers — check it, then restock or refund`; title `Returns`; stats via `Xt()`.
- Main card `rt-card`: status chips `data-k="r-st"`, search `data-k="r-q"`, returns list `data-k="r-list"`.
- Side card `rt-side`: Return rate (90 days), meter, target legend, "Why things come back" reasons bars.
- Return detail drawer: header with product thumb/number/name, pills, path steps, rejection note, facts, customer section, product section, action footer.

#### B. Input Fields
| Field label | Code key / name attribute | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Search returns | `data-k="r-q"` (no `name`) | `search` input | No | Trim/lowercase filter over RMA/order/product/reason/customer | N/A | `Kt = ''` | N/A (UI filter state) |
| Status chips | `data-k="r-st"`, `data-rs` (no `name`) | chip button group | No | Constrained to statuses | `qt = ['all','requested','received','restocked','refunded','rejected']` | `Q = 'all'` | N/A (UI filter state) |

#### C. Tables / Lists
- **Returns list (`rt-list`):** rows/cards from filtered `store.returns`. Fields displayed: product, `e.number`, `order.number`, customer name, reason, qty/refund, status pill, relative time, action buttons or done/closed.
- **Sort:** `requested:0, received:1, restocked/refunded:2, rejected:3` then `createdAt desc`.
- **Filter/search:** status `Q`, search `Kt`.
- **Row actions:** `data-ret="${e.id}:${action}"` for receive/reject/restock/refund. Clicking row link opens return drawer route.
- **Reasons chart/list:** aggregated by `e.reason` over 90-day filtered returns; meter widths by max count.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Status chips (`[data-rs]`) | Filters returns list | No backend call. |
| Clear filters (`[data-act="rclear"]`) | Resets status/search | No backend call. |
| Mark received (`[data-ret=":received"]`) | Calls `updateReturnStatus` | Suggested: `PATCH /api/returns/:id/status` body `{status:'received'}` (inferred/suggested). |
| Reject (`[data-ret=":rejected"]`) | Calls `updateReturnStatus` | Suggested: `PATCH /api/returns/:id/status` (inferred/suggested). |
| Restock (`[data-ret=":restocked"]`) | Calls `updateReturnStatus` | Suggested: `PATCH /api/returns/:id/status` and inventory adjustment `POST /api/inventory/adjustments` (inferred/suggested). |
| Refund (`[data-ret=":refunded"]`) | Calls `updateReturnStatus` with refund amount in label | Suggested: `PATCH /api/returns/:id/status` and `POST /api/refunds` (inferred/suggested). |
| Return detail link | Opens `/orders/returns/:id` drawer | Suggested: `GET /api/returns/:id` (inferred/suggested). |

#### E. Navigation / Links
- Return name links to `/orders/returns/${e.id}`.
- Order ref links to `/orders/all/${i.id}`.
- Drawer customer link `We(i)` to customers/dealers.
- Drawer product link to `/products/item/${n.id}`.
- Deep-link opens return drawer.

#### F. Relations
- Return -> Order (`orderId`), Customer/Dealer (`customerId`/order customer), Product (`productId`).
- Return status affects metrics/rate/reasons.

#### G. Mock Data Found
- `INITIAL_AGRO_RETURNS` in `src/features/orders/agro-orders-data.ts`. Observed fields: `id, number, orderId, customerId, productId, qty, refund, status, createdAt, reason`.
- `store.returns` used/mutated; also created by `openReturnReplacementModal`.

#### H. Permissions / Roles visible in UI
- No explicit role/permission checks. `⚠️ UNCLEAR: `.

---

### Page: Payment Management & Audit (Payments Subtab)
- **Exact route:** `/orders/payments`
- **File(s):** `src/features/orders/subtabs/payments-subtab.ts`, `src/features/orders/payments-data.ts`, `src/features/orders/payments-shipments.css`
- **Purpose:** Reconcile transactions, view/refund records, export ledger CSV, record manual commercial receipts.
- **Entity/module:** PaymentTransaction, RefundRecord, Order references, Customer/Dealer type labels.
- **Page type:** Dashboard/list/report page with modals.

#### A. Content Sections
- Header: title `dY'3 Payment Management & Audit` + tag `Section 15`; description.
- Header actions: `Reconcile All Accounts`, `Export Ledger CSV`, `Record Manual Receipt`.
- KPI cards: Total Collected Revenue, Settlement Success Rate, Pending Bank Clearance, Active Refunds & Credit Notes.
- Toolbar: filter pills and search box.
- Main ledger table card.
- Refunds section/table below: "Warranty Refunds & Dealer Credit Notes".
- Modals: Transaction details modal, Record Manual Commercial Receipt modal.

#### B. Input Fields
| Field label | Code key / name attribute | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Search transactions | `#ps-search-input` (no `name`) | text | No | Lowercase trim filter on txn/order/customer/bankRef/gateway | N/A | `searchQuery` | N/A (UI filter state) |
| Filter pills | `.ps-filter-pill[data-filter]` | button group | No | Constrained values | `all, successful, pending, failed, refunds` | `activeFilter='all'` | N/A (UI filter state) |
| Order Number (manual receipt modal) | `#mf-order` | text | Yes (`required`) | Form submit required; normalized to `#` prefix | N/A | empty | `payment_transactions.order_number varchar` |
| Remittance Amount (�,1) (modal) | `#mf-amount` | number | Yes | `required`, parsed float | N/A | empty | `payment_transactions.amount_inr numeric(14,2)` |
| Payer Name (modal) | `#mf-payer` | text | Yes | required | N/A | empty | `payment_transactions.customer_name varchar` |
| Payer Type (modal) | `#mf-type` | select | No explicit required | constrained options | `farmer`, `dealer` | `farmer` | `payment_transactions.customer_type varchar` |
| Payment Mode (modal) | `#mf-mode` | select | Yes (`*` label) | required by form presence? select has options; not `required` attr shown but implied | `NEFT/RTGS, UPI, Demand Draft, Dealer 30-Day Credit, Cash` | first option | `payment_transactions.payment_mode varchar` |
| Gateway / Bank Account (modal) | `#mf-gateway` | select | Yes (`*` label) | select options | SBI/HDFC/ICICI/Razorpay/Direct Cash | first option | `payment_transactions.gateway varchar` |
| Bank UTR / Cheque / DD Reference No (modal) | `#mf-ref` | text | Yes | required | N/A | empty | `payment_transactions.bank_ref varchar` |
| Commercial Remarks / Purpose (modal) | `#mf-notes` | textarea | No | none | N/A | empty | `payment_transactions.notes text` |

#### C. Tables / Lists
- **KPI cards:** computed by `calculateKPIs()` over `transactions` and `refunds`.
- **Ledger table:** columns Transaction ID, Order Ref, Customer & Channel, Amount, Mode & Gateway, Bank UTR/Ref, Status, Reconciliation, Actions. Rows filtered by status/search.
- **Row actions:** `Details` (`.ps-btn-view-txn`), `Reconcile` for unreconciled successful txns (`.ps-btn-recon-single`).
- **Refunds table:** columns Refund Ref, Order Ref, Customer, Refund Amount, Reason, Mode & Voucher, Status, Action. Action `Approve Refund` for pending approvals.
- **No pagination/sort controls visible.** `⚠️ UNCLEAR: Table sorting/pagination not implemented in inspected code.`

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Reconcile All Accounts (`#ps-reconcile-all-btn`) | Marks all successful unreconciled txns reconciled in-memory; toast | Suggested: `POST /api/payments/reconcile` (inferred/suggested). |
| Export Ledger CSV (`#ps-export-csv-btn`) | Generates/downloads CSV client-side | Suggested: `GET /api/payments/export?format=csv` (inferred/suggested alternative). |
| Record Manual Receipt (`#ps-new-payment-btn`) | Opens manual receipt modal | Suggested submit: `POST /api/payments/receipts` (inferred/suggested). |
| Filter pills (`.ps-filter-pill`) | Filters table | No backend call. |
| Details (`.ps-btn-view-txn`) | Opens transaction details modal | Suggested: `GET /api/payments/transactions/:id` (inferred/suggested). |
| Reconcile (`.ps-btn-recon-single`) | Marks single txn reconciled in-memory | Suggested: `PATCH /api/payments/transactions/:id/reconcile` (inferred/suggested). |
| Approve Refund (`.ps-btn-approve-refund`) | Sets refund processed, generates UTR, sets processedAt | Suggested: `POST /api/refunds/:id/approve` (inferred/suggested). |
| Print Commercial Voucher (`#ps-print-voucher-btn`) | `window.print()` | No backend call. |
| Save & Issue Voucher (modal submit) | Creates txn in-memory, closes modal, toast, rerenders | Suggested: `POST /api/payments/receipts` (inferred/suggested). |
| Modal close (`[data-close]`) | Closes dialog | No backend call. |

#### E. Navigation / Links
- Order refs in tables link to `#/orders/all` (not specific order id).
- No deep-linking into payment detail route; modal is in-page.

#### F. Relations
- `PaymentTransaction.orderId/orderNumber` -> Order reference (string only in UI).
- `PaymentTransaction.customerId/customerName/customerType` -> Customer/Dealer identity (manual can be `dlr-manual/farmer-manual`).
- `RefundRecord.orderNumber/customerId/customerName` -> Order/Customer references.
- Refund approval generates `utrNumber`.

#### G. Mock Data Found
- `INITIAL_TRANSACTIONS: PaymentTransaction[]` in `src/features/orders/payments-data.ts`. Fields: `id, txnNumber, orderId, orderNumber, customerId, customerName, customerType, amount, paymentMode, status, gateway, bankRef, createdAt, settledAt?, failureReason?, isReconciled, notes?`.
- `INITIAL_REFUNDS: RefundRecord[]` in same file. Fields: `id, refundNumber, orderNumber, customerId, customerName, amount, reason, status, mode, utrNumber?, createdAt, processedAt?`.
- Component state: `transactions`, `refunds`, `activeFilter`, `searchQuery`, `activeContainer`.

#### H. Permissions / Roles visible in UI
- No explicit role/permission checks. `⚠️ UNCLEAR: Reconciliation/refund approval likely should be restricted but no UI guard in code.`

---

### Page: Courier & Shipment Logistics (Shipments Subtab)
- **Exact route:** `/orders/shipments`
- **File(s):** `src/features/orders/subtabs/shipments-subtab.ts`, `src/features/orders/shipments-data.ts`, `src/features/orders/payments-shipments.css`
- **Purpose:** Manage shipment dispatches, transporter fleet, GPS tracking, status updates, challan/gate pass creation.
- **Entity/module:** ShipmentRecord, TrackingCheckpoint, CourierPartner, Order/Customer references.
- **Page type:** Dashboard/list/report page with modals.

#### A. Content Sections
- Header: `dYss Courier & Shipment Logistics` tag `Section 16`; description.
- Actions: `Sync Courier APIs`, `Create Dispatch Challan`.
- KPI cards: Active Highway Dispatches, On-Time Delivery SLA, Heavy Machinery Freight, RTO & Cargo On-Hold.
- Transporter fleet partner strip/cards.
- Toolbar filters and search.
- Main shipments table.
- Modals: Track GPS/Live Freight Telemetry, Update Shipment Status, Generate Heavy Dispatch Challan & Gate Pass.

#### B. Input Fields
| Field label | Code key / name attribute | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Search shipments | `#ps-shipment-search-input` | text | No | lowercase trim filter across shipment/AWB/order/customer/partner/vehicle/destination | N/A | `searchQuery` | N/A (UI filter state) |
| Filter pills | `#ps-shipment-filter-pills .ps-filter-pill[data-filter]` | button group | No | constrained | `all,in_transit,out_for_delivery,delivered,rto_delay` | `activeFilter='all'` | N/A |
| Consignment Stage / Status (update modal) | `#us-status` | select | Yes | required | `manifested,in_transit,out_for_delivery,delivered,rto_delay` | current `shp.status` | `shipments.status varchar` |
| Current Location / Hub (update modal) | `#us-location` | text | Yes | required | N/A | `shp.currentLocation` | `shipments.current_location varchar` |
| Add Progress Checkpoint Log Note (update modal) | `#us-note` | text | No | trimmed; added only if non-empty | N/A | empty | `shipment_checkpoints.notes text` |
| Order Number (create modal) | `#cs-order` | text | Yes | required; normalized to `#` | N/A | empty | `shipments.order_number varchar` |
| Customer Name (create modal) | `#cs-customer` | text | Yes | required | N/A | empty | `shipments.customer_name varchar` |
| Customer Type (create modal) | `#cs-cust-type` | select | No explicit | constrained | `farmer,dealer` | farmer | `shipments.customer_type varchar` |
| Transporter Partner (create modal) | `#cs-partner` | select | Yes | required | VRL/ARC/ABT/Vels Factory/KPN | first | `shipments.courier_partner varchar` |
| AWB / LR / Bilty Number (create modal) | `#cs-awb` | text | Yes | required | N/A | empty | `shipments.awb_number varchar` |
| Trailer / Truck Registration No (create modal) | `#cs-vehicle` | text | Yes | required | N/A | empty | `shipments.vehicle_number varchar` |
| Driver Full Name (create modal) | `#cs-driver-name` | text | Yes | required | N/A | empty | `shipments.driver_name varchar` |
| Driver Phone No (create modal) | `#cs-driver-phone` | tel | Yes | required; no format validation beyond HTML | N/A | empty | `shipments.driver_phone varchar` |
| GST E-Way Bill Number (create modal) | `#cs-ewb` | text | Yes | required | N/A | empty | `shipments.eway_bill_number varchar` |
| Machinery Weight (kg) (create modal) | `#cs-weight` | number | Yes | required; parseFloat | N/A | empty | `shipments.weight_kg numeric(12,2)` |
| Delivery Destination / Farm Yard (create modal) | `#cs-dest` | text | Yes | required | N/A | empty | `shipments.destination varchar` |
| Consignment Items Summary (create modal) | `#cs-items` | text | Yes | required | N/A | empty | `shipments.items_summary text` |

#### C. Tables / Lists
- **Fleet strip:** cards for `COURIER_PARTNERS`; shows name, API indicator, type, SLA, active hauls, phone.
- **Shipments table:** columns AWB/LR Number, Order Ref, Customer & Destination, Transporter Partner, Vehicle & Driver, Machinery Weight, Live Status, Logistics Actions.
- **Row actions:** `Track GPS` (`.ps-btn-track-gps`), `Update` (`.ps-btn-update-status`).
- **Tracking modal timeline:** `shp.checkpoints` rendered in order with completed/active styling, title/location/notes/timestamp.
- **No sort/pagination visible.** `⚠️ UNCLEAR: `.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Sync Courier APIs (`#ps-sync-courier-api-btn`) | Updates `lastApiSync` for supported shipments; toast | Suggested: `POST /api/shipments/sync` (inferred/suggested). |
| Create Dispatch Challan (`#ps-create-shipment-btn`) | Opens create shipment modal | Suggested submit: `POST /api/shipments` (inferred/suggested). |
| Filter pills | Filter shipment list | No backend call. |
| Track GPS (`.ps-btn-track-gps`) | Opens tracking modal | Suggested: `GET /api/shipments/:id/tracking` (inferred/suggested). |
| Update (`.ps-btn-update-status`) | Opens status update modal | Suggested submit: `PATCH /api/shipments/:id/status` (inferred/suggested). |
| Copy Tracking Link (`#ps-copy-tracking-btn`) | Copies `https://tracking.velsagro.com/track/${awbNumber}` | No backend call. |
| Save & Broadcast Update (status modal submit) | Updates shipment in-memory, adds checkpoint if note | Suggested: `PATCH /api/shipments/:id` / `POST /api/shipments/:id/checkpoints` (inferred/suggested). |
| Generate Challan & Authorize Gate-Out (create modal submit) | Creates shipment in-memory, prepends to list | Suggested: `POST /api/shipments` (inferred/suggested). |
| Modal close (`[data-close]`) | Closes dialog | No backend call. |

#### E. Navigation / Links
- Order refs link to `#/orders/all`.
- Tracking copy link uses external-style URL format in clipboard (`https://tracking.velsagro.com/track/...`) but not rendered as anchor.
- No deep-link route for individual shipment.

#### F. Relations
- `ShipmentRecord.orderId/orderNumber` -> Order reference.
- `ShipmentRecord.customerId/customerName/customerType` -> Customer/Dealer reference.
- `ShipmentRecord.partnerCode/courierPartner` -> CourierPartner.
- `ShipmentRecord.checkpoints[]` embedded timeline.

#### G. Mock Data Found
- `COURIER_PARTNERS: CourierPartner[]` in `src/features/orders/shipments-data.ts`. Fields: `id,name,code,type,phone,headquarters,activeShipments,slaRate,apiConnected`.
- `INITIAL_SHIPMENTS: ShipmentRecord[]` in same file. Fields: `id,shipmentNumber,orderId,orderNumber,customerId,customerName,customerType,destination,state,courierPartner,partnerCode,awbNumber,vehicleNumber,driverName,driverPhone,ewayBillNumber,status,itemsSummary,weightKg,dispatchedAt,estimatedDelivery,deliveredAt?,currentLocation,checkpoints[],apiSyncSupported,lastApiSync?`.
- `TrackingCheckpoint`: `title,location,timestamp,completed,notes?`.

#### H. Permissions / Roles visible in UI
- No explicit role/permission checks. `⚠️ UNCLEAR: `.

---

### Page: GST Tax Invoice / Advance Payment Receipt / Delivery Challan (Invoice Modal)
- **Exact route:** No dedicated route; modal opened from Order Detail drawer (`GST Invoice` / receipt action) in `/orders/all/:id` or `/orders/board/:id`.
- **File(s):** `src/features/orders/invoice-modal.ts`, `src/features/orders/invoice.css`, data from `agro-orders-data.ts`, dealers/products from main/dealer/products modules.
- **Purpose:** Generate printable/downloadable GST-compliant invoice, receipt, and gate pass/challan views for an order.
- **Entity/module:** AgroSalesOrder/SalesOrder, Customer/Farmer, Dealer, Product, Tax/GST, logistics.
- **Page type:** Modal/document viewer overlay.

#### A. Content Sections
- Top toolbar (no-print): tabs `Tax Invoice (GST INV-1)`, `Advance Payment Receipt`, `Delivery Challan & Gate Pass`; actions Print, Download HTML/PDF, Close.
- Printable sheet: company header/brand, document type/subtitle/copy, meta grid (invoice/order/place of supply/reverse charge + transporter/LR/vehicle/e-way/payment terms), billed-to and shipped-to party boxes, line items table with HSN/GST, totals/amount in words, tax summary, bank details and terms, signatory footer.
- Tab switching currently changes document title text only. `⚠️ UNCLEAR: Receipt and Gate Pass tabs do not materially change body layout/content in inspected code, only `#sheet-doc-title` text.`

#### B. Input Fields
| Field label | Code key / name attribute | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| N/A (no user-editable form fields) | N/A | N/A | N/A | N/A | N/A | N/A | N/A |

#### C. Tables / Lists
- **Line items table:** columns S.No, Description of Agricultural Machinery & Equipment, HSN/SAC, Qty, Unit Rate (�,1), Taxable Value (�,1), CGST, SGST, Total (�,1).
- **Tax summary table:** HSN/SAC grouped rows (8701 tractors, 8432/8433 implements/spares), taxable, CGST rate/amount, SGST rate/amount, total tax.
- No filter/sort/pagination; data derived from order lines.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Tab buttons (`.gst-inv-tab[data-tab]`) | Sets active tab and document title | No backend call. |
| Print Document (`.btn-inv-print`) | `window.print()` | No backend call; suggested server PDF: `GET /api/orders/:id/invoice.pdf` (inferred/suggested). |
| Download HTML / PDF (`.btn-inv-download`) | Builds HTML blob and downloads `${invoiceNo}.html` | Suggested: `GET /api/orders/:id/invoice` (inferred/suggested). |
| Close (`.btn-inv-close`) | Closes dialog with GSAP fade | No backend call. |
| Overlay click | Closes when clicking backdrop | No backend call. |

#### E. Navigation / Links
- No route navigation; modal overlay only.

#### F. Relations
- Order -> dealer/farmer/customer, product catalog (`INITIAL_AGRO_PRODUCTS`), chassis/engine numbers, logistics/payment fields.
- Company/seller details hardcoded in template (Vels Agro Enterprise Pvt Ltd, GSTIN/PAN/CIN/bank). `⚠️ UNCLEAR: Company/bank details should likely come from settings/company profile entity.`

#### G. Mock Data Found
- Hardcoded company/legal/bank/terms strings in template.
- Uses order mock fields and product catalog for HSN/GST inference.

#### H. Permissions / Roles visible in UI
- No explicit role/permission checks. `⚠️ UNCLEAR: `.

---

### Page: Cancel Order Modal
- **Exact route:** No dedicated route; opened from Order Detail drawer action `Cancel order` on `/orders/all/:id` or `/orders/board/:id`.
- **File(s):** `src/features/orders/order-actions-modal.ts`
- **Purpose:** Capture cancellation reason/notes and cancel order.
- **Entity/module:** SalesOrder/AgroSalesOrder history/cancellation fields.
- **Page type:** Modal form overlay.

#### A. Content Sections
- Modal header: icon, `Cancel Order ${order.number}`, subtitle "Inventory will be restored to Central Yard / DC".
- Form: cancellation reason select, admin remarks textarea, warning box, footer buttons.

#### B. Input Fields
| Field label | Code key / name attribute | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Cancellation Reason * | `#cancel-reason-select` | select | Yes (`required`) | HTML required | `Farmer Agriculture Loan / Subsidy Delayed`, `Implement / HP Rating Mismatch`, `Customer / Farmer Changed Mind`, `Duplicate Order Placed`, `Stock Out of Stock / Unacceptable Lead Time`, `Other Commercial Reason` | first option | `sales_orders.cancellation_reason_code varchar` / `cancellation_reason text` |
| Admin Remarks / Field Notes | `#cancel-notes` | textarea | No | trimmed; appended to reason if present | N/A | empty | `sales_orders.cancellation_notes text` |

#### C. Tables / Lists
- None.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Close (`.btn-close-action`) | Closes modal | No backend call. |
| Keep Order (`.btn-cancel-dismiss`) | Closes modal | No backend call. |
| Confirm Cancellation (submit) | Sets `order.status='cancelled'`, sets `cancellationReason`, pushes history entry, sets `paid=false` if paid, toasts, closes, calls `onDone` | Suggested: `POST /api/orders/:id/cancel` body `{reason, notes}` (inferred/suggested). Current implementation is in-memory only. |
| Overlay click | Closes modal | No backend call. |

#### E. Navigation / Links
- None.

#### F. Relations
- Updates Order status/history/cancellationReason/paid. Should restore inventory allocations. `⚠️ UNCLEAR: Code comment says inventory restored but no explicit inventory-restoration logic in inspected submit handler.`

#### G. Mock Data Found
- Reason options hardcoded in modal.

#### H. Permissions / Roles visible in UI
- No explicit permission check. `⚠️ UNCLEAR: `.

---

### Page: Edit Logistics Modal
- **Exact route:** No dedicated route; opened from Order Detail drawer `Edit Logistics`.
- **File(s):** `src/features/orders/order-actions-modal.ts`
- **Purpose:** Edit transporter/LR/vehicle/e-way/driver/dispatch yard details for order.
- **Entity/module:** SalesOrder/AgroSalesOrder logistics fields.
- **Page type:** Modal form overlay.

#### A. Content Sections
- Header with truck icon, title `Update Shipment & Logistics`, subtitle with order number.
- Form fields for transporter, LR, vehicle, e-way, driver, dispatch yard; footer actions.

#### B. Input Fields
| Field label | Code key / name attribute | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Transporter Partner * | `#log-transporter` | select | Yes | required | `VRL Logistics (Flatbed Fleet)`, `ARC Transporters (Tractor Low-Bed)`, `ABT Parcel Express`, `KPN Heavy Haulers`, `Direct Farm Delivery (Vels Yard Truck)`, `Customer / Dealer Self-Pick` | selected from `order.transporterName`/includes | `sales_orders.transporter_name varchar` |
| Lorry Bilty / LR Number * | `#log-lr` | text | Yes | required, trimmed | N/A | `order.lrNumber || order.tracking || ''` | `sales_orders.lr_number varchar` |
| Vehicle Number | `#log-vehicle` | text | No | trimmed | N/A | `order.vehicleNumber || 'TN-38-BZ-4921'` | `sales_orders.vehicle_number varchar` |
| E-Way Bill Number | `#log-eway` | text | No | trimmed | N/A | `order.ewayBillNumber || ''` | `sales_orders.eway_bill_number varchar` |
| Driver Mobile Number | `#log-driver` | text | No | trimmed | N/A | `order.driverPhone || ''` | `sales_orders.driver_phone varchar` |
| Dispatch Yard / Hub | `#log-yard` | select | No | none | `dc` Coimbatore Central Machinery Depot & Yard (HQ), `madurai` Madurai Regional Spares Hub, `trichy` Trichy Delta Haulage Yard | `dc` (static default in markup) | `sales_orders.dispatch_yard_id varchar` / `loc_id` |

#### C. Tables / Lists
- None.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Close (`.btn-close-action`) | Closes modal | No backend call. |
| Cancel (`.btn-log-dismiss`) | Closes modal | No backend call. |
| Save Logistics Details (submit) | Updates `transporterName/carrier/lrNumber/tracking/vehicleNumber/ewayBillNumber/driverPhone`; toast; close; `onDone` | Suggested: `PATCH /api/orders/:id/logistics` (inferred/suggested). |
| Overlay click | Closes modal | No backend call. |

#### E. Navigation / Links
- None.

#### F. Relations
- Order logistics fields; dispatch yard selection is not persisted in submit handler. `⚠️ UNCLEAR: `#log-yard` value is not read/saved on submit in inspected code.`

#### G. Mock Data Found
- Default vehicle `TN-38-BZ-4921` used when missing.

#### H. Permissions / Roles visible in UI
- No explicit permission check. `⚠️ UNCLEAR: `.

---

### Page: Warranty Return / Replacement Modal
- **Exact route:** No dedicated route; opened from Order Detail drawer `Request Return / Replace` (delivered orders).
- **File(s):** `src/features/orders/order-actions-modal.ts`
- **Purpose:** Create warranty return/replacement ticket from an order line.
- **Entity/module:** ReturnOrder, Order, Product, Customer.
- **Page type:** Modal form overlay.

#### A. Content Sections
- Header: "Warranty Return or Replacement", order number and "Farm Machine Service Protocol".
- Form: product line select, request type, quantity, reason, field engineer notes, actions.

#### B. Input Fields
| Field label | Code key / name attribute | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Select Machinery / Part Item * | `#ret-product` | select | Yes | required | built from `order.lines` with product lookup in `INITIAL_AGRO_PRODUCTS`; option data `data-price`, `data-max` | first option | `returns.product_id varchar` |
| Request Type * | `#ret-kind` | select | Yes (label `*`) | none explicit beyond select | `replace` Warranty Exchange / Replacement, `refund` Commercial Return & Refund | `replace` | `returns.request_type varchar` |
| Quantity to Return | `#ret-qty` | number | Yes | required, `min=1`, `max=50`; not capped to line qty in JS | N/A | `1` | `returns.qty integer` |
| Reason for Claim * | `#ret-reason-select` | select | Yes | required | 5 hardcoded agro reasons | first | `returns.reason text` |
| Field Engineer Notes | `#ret-notes` | textarea | No | trimmed, appended to reason | N/A | empty | `returns.notes text` |

#### C. Tables / Lists
- Product option list derived from order lines.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Close (`.btn-close-action`) | Closes modal | No backend call. |
| Cancel (`.btn-ret-dismiss`) | Closes modal | No backend call. |
| Create Warranty Return Ticket (submit) | Creates in-memory return in `store.returns`, toasts, closes, `onDone`, navigates to `/orders/returns` | Suggested: `POST /api/returns` (inferred/suggested). |
| Overlay click | Closes modal | No backend call. |

#### E. Navigation / Links
- On submit navigates to `/orders/returns`.

#### F. Relations
- Return created with `orderId`, `customerId`, `productId`, qty, refund = price*qty, status requested.
- Uses `INITIAL_AGRO_PRODUCTS` for display name; may miss non-agro products. `⚠️ UNCLEAR: Product name lookup only checks INITIAL_AGRO_PRODUCTS; other catalog products may display as fallback line name.`

#### G. Mock Data Found
- Reason select options hardcoded.
- New return ID/number generated client-side.

#### H. Permissions / Roles visible in UI
- No explicit permission check. `⚠️ UNCLEAR: `.

---

### Page: Change Machinery Dispatch Status Modal
- **Exact route:** No dedicated route; opened from Order Detail drawer `Change Status`.
- **File(s):** `src/features/orders/order-actions-modal.ts`
- **Purpose:** Manually set order status and actor name.
- **Entity/module:** SalesOrder status/history.
- **Page type:** Modal form overlay.

#### A. Content Sections
- Header with current status.
- Form: target stage select, inspector/supervisor name, actions.

#### B. Input Fields
| Field label | Code key / name attribute | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Target Stage * | `#target-status-select` | select | Yes | required | `new,picking,packed,shipped,delivered,cancelled` with agro labels | current `order.status` | `sales_orders.status varchar` |
| Inspector / Supervisor Name | `#status-by` | text | No | trimmed; defaults to `Admin` | N/A | `Chief PDI Inspector` | `sales_order_history.actor_name varchar` |

#### C. Tables / Lists
- None.

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Close (`.btn-close-action`) | Closes modal | No backend call. |
| Cancel (`.btn-status-dismiss`) | Closes modal | No backend call. |
| Update Status (submit) | Sets `order.status`, pushes history `{at,to,by}`, toasts, closes, `onDone` | Suggested: `PATCH /api/orders/:id/status` (inferred/suggested). |
| Overlay click | Closes modal | No backend call. |

#### E. Navigation / Links
- None.

#### F. Relations
- Updates order status and history; does not go through `advanceOrderStatus` validation rules. `⚠️ UNCLEAR: Manual status change may bypass business rules present in advanceOrderStatus implementation (not inspected in main.ts).`

#### G. Mock Data Found
- Status option labels hardcoded with agro wording.

#### H. Permissions / Roles visible in UI
- No explicit permission check. `⚠️ UNCLEAR: `.

---

## Module: Promotions

### Page: Coupon Codes Management
- **Exact route:** `/promotions/coupons` (default promotions subtab)
- **File(s):** `src/features/promotions/promotions.ts`, `src/features/promotions/subtabs/coupons-subtab.ts`, `src/features/promotions/promotions-data.ts`, `src/features/promotions/promotions.css`
- **Purpose:** Create/edit/toggle/search/filter coupon codes and track redemption/validity.
- **Entity/module:** CouponCode.
- **Page type:** List/report page with modal form.

#### A. Content Sections
- Header: `dYZY�,? Coupon Codes Management`, tag `Section 17.1`, description.
- Action: `Create Coupon Code`.
- KPI cards: Active Promotional Coupons, Total Redemptions, Total Farmer / Dealer Savings.
- Toolbar: filter pills and search input.
- Coupons table card.
- Modal: Create/Edit Agricultural Coupon Code.

#### B. Input Fields
| Field label | Code key / name attribute | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Search Coupon Code, Description... | `#promo-coupon-search-input` | text | No | lowercase trim filter on code/title/description | N/A | `searchQuery` | N/A (UI filter state) |
| Filter pills | `#promo-coupon-filter-pills .promo-filter-pill[data-filter]` | button group | No | constrained | `all,active,inactive,farmers,dealers` | `activeFilter='all'` | N/A |
| Coupon Code * | `#cf-code` | text | Yes | required, uppercase+trim | N/A | existing code or empty | `coupons.code varchar unique` |
| Discount Type * | `#cf-type` | select | Yes | required | `flat`, `percentage` | existing or `flat` | `coupons.discount_type varchar` |
| Discount Value * | `#cf-val` | number | Yes | required, parseFloat | N/A | existing or empty | `coupons.discount_value numeric(12,2)` |
| Min Order Value (�,1) * | `#cf-min` | number | Yes | required, parseFloat | N/A | existing or `50000` | `coupons.min_order_value numeric(12,2)` |
| Audience / Target * | `#cf-target` | select | Yes | required | `all, farmers_only, dealers_only` | existing or `all` | `coupons.applicable_to varchar` |
| Total Usage Limit * | `#cf-limit` | number | Yes | required, parseInt | N/A | existing or `100` | `coupons.usage_limit integer` |
| Campaign Title * | `#cf-title` | text | Yes | required, trim | N/A | existing or empty | `coupons.title varchar` |
| Terms & Description | `#cf-desc` | textarea | No | trim | N/A | existing or empty | `coupons.description text` |

#### C. Tables / Lists
- **Coupons table:** columns Coupon Code, Discount Value, Eligibility / Target, Min Order Value, Redemption Usage, Validity Period, Active Status, Action.
- **Row data:** code, title, description, discount type/value/maxDiscount, applicability badge, minOrderValue, usedCount/usageLimit progress bar, start/end/expired-active label, toggle, Edit.
- **Filter:** active/inactive/farmers/dealers. **Search:** code/title/description. **No sort/pagination visible.**

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Create Coupon Code (`#promo-new-coupon-btn`) | Opens create modal | Suggested submit: `POST /api/promotions/coupons` (inferred/suggested). |
| Filter pills | Filters list | No backend call. |
| Copy code (`.promo-btn-copy-code[data-code]`) | Copies code to clipboard, toast | No backend call. |
| Active toggle (`.promo-toggle-active`) | Updates `isActive`, saves localStorage, toast | Suggested: `PATCH /api/promotions/coupons/:id` (inferred/suggested). |
| Edit (`.promo-btn-edit-coupon`) | Opens edit modal | Suggested submit: `PUT/PATCH /api/promotions/coupons/:id` (inferred/suggested). |
| Publish Coupon Code / Save Changes (modal submit) | Creates or updates in-memory/localStorage | Suggested: `POST/PATCH /api/promotions/coupons` (inferred/suggested). |
| Modal close (`[data-close]`) | Closes dialog | No backend call. |

#### E. Navigation / Links
- No route navigation; in-page table and modals.

#### F. Relations
- `CouponCode.categoryTarget` exists in data model but create/edit modal has no field for it. `⚠️ UNCLEAR: categoryTarget cannot be edited in current modal; only present in seed/data type.`
- Applicability targets farmers/dealers/category/all.

#### G. Mock Data Found
- `INITIAL_COUPONS` in `src/features/promotions/promotions-data.ts`. Fields: `id, code, title, description, discountType, discountValue, minOrderValue, maxDiscount?, applicableTo, categoryTarget?, startDate, endDate, usageLimit, usedCount, isActive`.
- Persisted in `localStorage` key `Vels:coupons` via `getStoredCoupons/saveStoredCoupons`.

#### H. Permissions / Roles visible in UI
- No explicit permission check. `⚠️ UNCLEAR: `.

---

### Page: Product & Category Offers (Discounts Subtab)
- **Exact route:** `/promotions/discounts`
- **File(s):** `src/features/promotions/promotions.ts`, `src/features/promotions/subtabs/discounts-subtab.ts`, `src/features/promotions/promotions-data.ts`, `src/features/promotions/promotions.css`
- **Purpose:** Configure product/category discount schemes and optional government subsidy linkage.
- **Entity/module:** ProductCategoryDiscount.
- **Page type:** List/report page with modal form.

#### A. Content Sections
- Header: `dYso Product & Category Discount Schemes`, tag `Section 17.2`, description.
- Action: `Create Discount Scheme`.
- KPI cards: Active Discount Rules, Linked Govt Subsidies (hardcoded "3 Schemes"), Highest Tractor Price Slash (hardcoded "�,11.20 L").
- Toolbar filters and search.
- Discounts table.
- Create/Edit modal.

#### B. Input Fields
| Field label | Code key / name attribute | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Search Campaign, Machinery, Scheme... | `#promo-discount-search-input` | text | No | lowercase trim filter on title/targetName/subsidyScheme | N/A | `searchQuery` | N/A |
| Filter pills | `#promo-discount-filter-pills .promo-filter-pill[data-filter]` | button group | No | constrained | `all,products,categories,subsidy` | `activeFilter='all'` | N/A |
| Campaign / Scheme Title * | `#df-title` | text | Yes | required, trim | N/A | existing/empty | `discount_schemes.title varchar` |
| Discount Target Level * | `#df-target-type` | select | Yes | required | `product`, `category` | existing/`product` | `discount_schemes.target_type varchar` |
| Target Machinery / Category Name * | `#df-target-name` | text | Yes | required, trim | N/A | existing/empty | `discount_schemes.target_name varchar` |
| Flat Cash Discount (�,1) * | `#df-flat` | number | Yes | required, parseFloat | N/A | existing/empty | `discount_schemes.flat_discount_inr numeric(12,2)` |
| Estimated Percentage (%) * | `#df-pct` | number | Yes | required, parseFloat, step 0.1 | N/A | existing/empty | `discount_schemes.discount_pct numeric(5,2)` |
| Storefront Badge Text * | `#df-badge` | text | Yes | required, trim | N/A | existing/empty | `discount_schemes.badge_text varchar` |
| Associated Govt Subsidy Yojna (Optional) | `#df-subsidy` | text | No | trim; empty becomes undefined | N/A | existing/empty | `discount_schemes.subsidy_scheme varchar` |

#### C. Tables / Lists
- **Table columns:** Scheme Title & Badge, Target Machinery / Category, Discount Rebate, Govt Subsidy Linkage, Validity Window, Active, Action.
- **Filter/search:** by type/subsidy and text query. **No sort/pagination visible.**

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Create Discount Scheme (`#promo-new-discount-btn`) | Opens create modal | Suggested: `POST /api/promotions/discounts` (inferred/suggested). |
| Filter pills | Filters table | No backend call. |
| Active toggle (`.promo-toggle-discount-active`) | Updates isActive, saves localStorage | Suggested: `PATCH /api/promotions/discounts/:id` (inferred/suggested). |
| Edit (`.promo-btn-edit-discount`) | Opens edit modal | Suggested: `PATCH /api/promotions/discounts/:id` (inferred/suggested). |
| Activate Discount Rule / Save Changes (submit) | Creates/updates in-memory and localStorage | Suggested: `POST/PATCH /api/promotions/discounts` (inferred/suggested). |
| Modal close | Closes dialog | No backend call. |

#### E. Navigation / Links
- None.

#### F. Relations
- `ProductCategoryDiscount.targetId/targetName/targetType` -> Product or Category (by name/id reference; no lookup UI). `⚠️ UNCLEAR: targetId is generated as `target-${Date.now()}` for new entries and modal does not select real product/category IDs.`
- Subsidy scheme is free text.

#### G. Mock Data Found
- `INITIAL_DISCOUNTS` in `src/features/promotions/promotions-data.ts`. Fields: `id,title,targetType,targetId,targetName,discountPct,flatDiscountINR,subsidyScheme?,badgeText,validFrom,validUntil,isActive,minQty`.
- localStorage key `Vels:discounts`.

#### H. Permissions / Roles visible in UI
- No explicit permission check. `⚠️ UNCLEAR: `.

---

### Page: Dealer Special Schemes
- **Exact route:** `/promotions/dealers`
- **File(s):** `src/features/promotions/promotions.ts`, `src/features/promotions/subtabs/dealers-scheme-subtab.ts`, `src/features/promotions/promotions-data.ts`, `src/features/promotions/promotions.css`
- **Purpose:** Manage tiered dealer incentive schemes (rebate, credit extension, free freight, eligibility).
- **Entity/module:** DealerSpecialScheme.
- **Page type:** Card grid/list page with modal form.

#### A. Content Sections
- Header: `dY?� Dealer-Specific Special Schemes`, tag `Section 17.3`.
- Action: `Create Dealer Scheme`.
- KPI cards: Active Dealership Schemes, Max Additional Margin Rebate (hardcoded +4.5%), Credit Extension Privilege (hardcoded 45 Days).
- Tier filter pills.
- Schemes card grid.
- Create/Edit modal.

#### B. Input Fields
| Field label | Code key / name attribute | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Tier filters | `#promo-scheme-filter-pills .promo-filter-pill[data-tier]` | button group | No | constrained | `all,platinum,gold,silver` | `activeTier='all'` | N/A |
| Scheme Title * | `#sf-title` | text | Yes | required, trim | N/A | existing/empty | `dealer_schemes.title varchar` |
| Target Dealership Tier * | `#sf-tier` | select | Yes | required | `platinum,gold,silver,all` | existing/`platinum` | `dealer_schemes.tier varchar` |
| Minimum Order Volume (Units) * | `#sf-units` | number | Yes | required, parseInt | N/A | existing/`5` | `dealer_schemes.min_units integer` |
| Additional Margin Rebate (%) * | `#sf-rebate` | number | Yes | required, parseFloat, step 0.1 | N/A | existing/`4.0` | `dealer_schemes.additional_discount_pct numeric(5,2)` |
| Credit Extension Days * | `#sf-credit` | number | Yes | required, parseInt | N/A | existing/`15` | `dealer_schemes.credit_period_extension_days integer` |
| Free Heavy Freight Incurred by Factory? | `#sf-freight` | select | No explicit | constrained | `yes`,`no` | existing/yes | `dealer_schemes.free_freight_included boolean` |
| Eligible Network Dealers | `#sf-count` | number | Yes | required, parseInt | N/A | existing/`6` | `dealer_schemes.eligible_dealers_count integer` |
| Commercial Terms & Notes | `#sf-terms` | textarea | No | trim | N/A | existing/empty | `dealer_schemes.terms_note text` |

#### C. Tables / Lists
- **Card grid:** each scheme card shows tier, status, title, perks (min units, rebate, credit days+30 display, freight), terms, eligible count, validity, Edit button.
- **Filter:** tier. **No search/sort/pagination visible.**

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Create Dealer Scheme (`#promo-new-scheme-btn`) | Opens modal | Suggested: `POST /api/promotions/dealer-schemes` (inferred/suggested). |
| Tier filter pills | Filters cards | No backend call. |
| Edit Scheme (`.promo-btn-edit-scheme`) | Opens edit modal | Suggested: `PATCH /api/promotions/dealer-schemes/:id` (inferred/suggested). |
| Publish Scheme / Save Changes (submit) | Creates/updates in-memory/localStorage | Suggested: `POST/PATCH /api/promotions/dealer-schemes` (inferred/suggested). |
| Modal close | Closes dialog | No backend call. |

#### E. Navigation / Links
- None.

#### F. Relations
- `DealerSpecialScheme.tier` relates to dealer pricing/tier concept (`all/platinum/gold/silver`); no direct dealer ID linkage. `⚠️ UNCLEAR: eligibleDealersCount is manual number, not derived from dealer records.`

#### G. Mock Data Found
- `INITIAL_DEALER_SCHEMES` in `src/features/promotions/promotions-data.ts`. Fields: `id,title,tier,minUnits,additionalDiscountPct,creditPeriodExtensionDays,freeFreightIncluded,eligibleDealersCount,validUntil,status,termsNote`.
- localStorage key `Vels:dealer_schemes`.

#### H. Permissions / Roles visible in UI
- No explicit permission check. `⚠️ UNCLEAR: `.

---

### Page: Banners & Featured Machinery
- **Exact route:** `/promotions/banners`
- **File(s):** `src/features/promotions/promotions.ts`, `src/features/promotions/subtabs/banners-subtab.ts`, `src/features/promotions/promotions-data.ts`, `src/features/promotions/promotions.css`
- **Purpose:** Manage promotional banners across storefront placements, preview mobile rendering, toggle/edit/publish.
- **Entity/module:** PromotionalBanner.
- **Page type:** Card grid/list page with modal forms/preview.

#### A. Content Sections
- Header: `dYZ" Promotional Banners & Featured Products`, tag `Section 17.4 & 19`.
- Action: `Add New Banner`.
- KPI cards: Active Storefront Banners, Total Banner Impressions/Clicks, Attributed Tractor Bookings.
- Placement filter pills.
- Banner cards grid: image, badge tag, placement tag, title, subtitle, target URL, CTA, clicks/conversions, active toggle, Preview, Edit.
- Modals: Add/Edit banner modal, Mobile storefront preview modal.

#### B. Input Fields
| Field label | Code key / name attribute | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Placement filters | `#promo-banner-filter-pills .promo-filter-pill[data-placement]` | button group | No | constrained | `all,homepage_hero,mobile_app_carousel,category_header` (note data also supports `checkout_popup`) | `activePlacement='all'` | N/A |
| Banner Main Headline * | `#bf-title` | text | Yes | required, trim | N/A | existing/empty | `promotional_banners.title varchar` |
| Sub-heading / Offer Detail * | `#bf-sub` | textarea | Yes | required, trim | N/A | existing/empty | `promotional_banners.subtitle text` |
| Storefront Placement * | `#bf-placement` | select | Yes | required | `homepage_hero,mobile_app_carousel,category_header,checkout_popup` | existing/homepage_hero | `promotional_banners.placement varchar` |
| Badge Ribbon Tag * | `#bf-badge` | text | Yes | required, trim | N/A | existing/empty | `promotional_banners.badge_text varchar` |
| Call to Action (CTA) Button Text * | `#bf-cta` | text | Yes | required, trim | N/A | existing/empty | `promotional_banners.cta_text varchar` |
| Destination Target URL * | `#bf-url` | text | Yes | required, trim | N/A | existing/empty | `promotional_banners.target_url varchar` |
| High-Resolution Banner Image URL * | `#bf-img` | url | Yes | required by HTML/url type, trim | N/A | existing/empty | `promotional_banners.image_url text` |

#### C. Tables / Lists
- **Banner card grid:** no table. Each card shows image/metadata/stats/actions.
- **Filter:** placement (all/homepage_hero/mobile_app_carousel/category_header). `⚠️ UNCLEAR: `checkout_popup` exists in data and modal options but not in filter pill options.`
- **No search/sort/pagination visible.**

#### D. Buttons & Actions
| Button | What it does in UI | Required backend action (REST verb + endpoint) |
|---|---|---|
| Add New Banner (`#promo-new-banner-btn`) | Opens create modal | Suggested: `POST /api/promotions/banners` (inferred/suggested). |
| Placement filter pills | Filters grid | No backend call. |
| Active toggle (`.promo-toggle-banner-active`) | Updates isActive, saves localStorage | Suggested: `PATCH /api/promotions/banners/:id` (inferred/suggested). |
| Preview (`.promo-btn-preview-banner`) | Opens mobile preview modal | No backend call. |
| Edit (`.promo-btn-edit-banner`) | Opens edit modal | Suggested: `PATCH /api/promotions/banners/:id` (inferred/suggested). |
| Publish Banner to Storefront / Save Changes (submit) | Creates/updates in-memory/localStorage | Suggested: `POST/PATCH /api/promotions/banners` (inferred/suggested). |
| Done Previewing / modal close | Closes preview/dialog | No backend call. |

#### E. Navigation / Links
- Banner target URL displayed as code text; no click navigation in admin card. Preview modal CTA is visual only.

#### F. Relations
- `PromotionalBanner.featuredMachineryIds[]` -> Product IDs (not editable in modal). `⚠️ UNCLEAR: featuredMachineryIds are present in seed but no UI to manage them.`
- `placement` and `targetUrl` connect banner to storefront surfaces/routes.

#### G. Mock Data Found
- `INITIAL_BANNERS` in `src/features/promotions/promotions-data.ts`. Fields: `id,title,subtitle,placement,targetUrl,imageUrl,badgeText,ctaText,featuredMachineryIds,displayOrder,isActive,clicksCount,conversionsCount`.
- localStorage key `Vels:banners`.
- Preview modal contains hardcoded sample featured machinery cards/prices.

#### H. Permissions / Roles visible in UI
- No explicit permission check. `⚠️ UNCLEAR: `.

---


# PHASE 3 – BACKEND HANDOFF

### Orders & Promotions entity field inventory

### Orders Module

| Entity | Exact code field name | Runtime type observed | Suggested DB column | Suggested DB type | Notes / source |
|---|---|---|---:|---|---|
| SalesOrder (`src/types/order.ts`) | `id` | string | `id` | `varchar(64) PK` |  |
| SalesOrder | `number` | string | `order_number` | `varchar(32) UNIQUE` | e.g. `#AG-1081` |
| SalesOrder | `customerId` | string | `customer_id` | `varchar(64) FK` | may reference farmer/dealer/customer |
| SalesOrder | `channel` | `'wholesale'|'online'|'studio'` | `channel` | `varchar(16)` |  |
| SalesOrder | `status` | `OrderStatus` | `status` | `varchar(16)` | constants in `data/constants.ts` |
| SalesOrder | `createdAt` | number (epoch ms) | `created_at` | `timestamptz` |  |
| SalesOrder | `shipBy` | number (epoch ms) | `ship_by_at` | `timestamptz` |  |
| SalesOrder | `locId` | string | `location_id` | `varchar(64) FK` |  |
| SalesOrder | `lines` | `OrderLine[]` | - | separate `sales_order_lines` table |  |
| SalesOrder | `carrier` | string | `carrier` | `varchar(128)` |  |
| SalesOrder | `paid` | boolean | `paid` | `boolean` |  |
| SalesOrder | `history` | `OrderHistoryEntry[]` | - | separate `sales_order_history` table |  |
| SalesOrder | `trackingNumber?` | string | `tracking_number` | `varchar(128)` | optional in type |
| SalesOrder | `tracking?` | string | `tracking` | `varchar(128)` | legacy/alias used in UI |
| OrderLine | `productId` | string | `product_id` | `varchar(64) FK` |  |
| OrderLine | `qty` | number | `qty` | `integer` |  |
| OrderLine | `price` | number | `unit_price_inr` | `numeric(12,2)` |  |
| OrderHistoryEntry | `at` | number (epoch ms) | `occurred_at` | `timestamptz` |  |
| OrderHistoryEntry | `to` | `OrderStatus` | `to_status` | `varchar(16)` |  |
| OrderHistoryEntry | `by` | string | `actor` | `varchar(128)` | name or member id |
| ReturnOrder (`src/types/order.ts`) | `id` | string | `id` | `varchar(64) PK` |  |
| ReturnOrder | `orderId` | string | `order_id` | `varchar(64) FK` |  |
| ReturnOrder | `customerId` | string | `customer_id` | `varchar(64) FK` |  |
| ReturnOrder | `status` | `ReturnStatus` | `status` | `varchar(16)` |  |
| ReturnOrder | `createdAt` | number | `created_at` | `timestamptz` |  |
| ReturnOrder | `reason` | string | `reason` | `text` |  |
| ReturnOrder | `lines` | `{productId:string;qty:number}[]` | - | separate `return_lines` table | type differs from agro mock |
| ReturnOrder | `refundAmount` | number | `refund_amount_inr` | `numeric(12,2)` |  |
| AgroSalesOrder extension (`agro-orders-data.ts`) | `orderType` | `'retail_farmer'|'dealer_wholesale'` | `order_type` | `varchar(32)` | extends SalesOrder |
| AgroSalesOrder | `invoiceNumber` | string | `invoice_number` | `varchar(64)` |  |
| AgroSalesOrder | `invoiceDate` | number | `invoice_date` | `timestamptz` |  |
| AgroSalesOrder | `gstin?` | string | `gstin` | `varchar(32)` |  |
| AgroSalesOrder | `customerTypeLabel` | string | `customer_type_label` | `varchar(128)` | UI label; denormalized |
| AgroSalesOrder | `transporterName?` | string | `transporter_name` | `varchar(128)` |  |
| AgroSalesOrder | `lrNumber?` | string | `lr_number` | `varchar(64)` |  |
| AgroSalesOrder | `ewayBillNumber?` | string | `eway_bill_number` | `varchar(64)` |  |
| AgroSalesOrder | `vehicleNumber?` | string | `vehicle_number` | `varchar(32)` |  |
| AgroSalesOrder | `driverPhone?` | string | `driver_phone` | `varchar(32)` |  |
| AgroSalesOrder | `paymentMode` | union string | `payment_mode` | `varchar(32)` | `NEFT/RTGS|UPI|Demand Draft|Dealer 30-Day Credit|Cash` |
| AgroSalesOrder | `paymentTxnId?` | string | `payment_txn_ref` | `varchar(64)` |  |
| AgroSalesOrder | `advancePaid` | number | `advance_paid_inr` | `numeric(12,2)` |  |
| AgroSalesOrder | `balanceDue` | number | `balance_due_inr` | `numeric(12,2)` |  |
| AgroSalesOrder | `cancellationReason?` | string | `cancellation_reason` | `text` |  |
| AgroSalesOrder | `chassisNumbers?` | `Record<string,string>` | - | `order_line_assets`/JSONB | keyed by productId |
| AgroSalesOrder | `engineNumbers?` | `Record<string,string>` | - | `order_line_assets`/JSONB | keyed by productId |
| AgroSalesOrder | `cropDetails?` | string | `crop_details` | `varchar(255)` | farmer orders |
| AgroSalesOrder | `acreage?` | string | `acreage` | `varchar(64)` | farmer orders |
| Agro return mock (`INITIAL_AGRO_RETURNS`) | `id` | string | `id` | `varchar(64) PK` | shape differs from `ReturnOrder` type |
| Agro return mock | `number` | string | `rma_number` | `varchar(32)` |  |
| Agro return mock | `orderId` | string | `order_id` | `varchar(64) FK` |  |
| Agro return mock | `customerId` | string | `customer_id` | `varchar(64) FK` |  |
| Agro return mock | `productId` | string | `product_id` | `varchar(64) FK` | single product in mock |
| Agro return mock | `qty` | number | `qty` | `integer` |  |
| Agro return mock | `refund` | number | `refund_amount_inr` | `numeric(12,2)` |  |
| Agro return mock | `status` | string | `status` | `varchar(16)` |  |
| Agro return mock | `createdAt` | number | `created_at` | `timestamptz` |  |
| Agro return mock | `reason` | string | `reason` | `text` |  |
| PaymentTransaction (`payments-data.ts`) | `id` | string | `id` | `varchar(64) PK` |  |
| PaymentTransaction | `txnNumber` | string | `txn_number` | `varchar(64) UNIQUE` |  |
| PaymentTransaction | `orderId` | string | `order_id` | `varchar(64) FK` |  |
| PaymentTransaction | `orderNumber` | string | `order_number` | `varchar(32)` | denormalized |
| PaymentTransaction | `customerId` | string | `customer_id` | `varchar(64)` |  |
| PaymentTransaction | `customerName` | string | `customer_name` | `varchar(255)` | denormalized |
| PaymentTransaction | `customerType` | `'dealer'|'farmer'` | `customer_type` | `varchar(16)` |  |
| PaymentTransaction | `amount` | number | `amount_inr` | `numeric(14,2)` |  |
| PaymentTransaction | `paymentMode` | union string | `payment_mode` | `varchar(32)` |  |
| PaymentTransaction | `status` | `'successful'|'pending'|'failed'|'refunded'` | `status` | `varchar(16)` |  |
| PaymentTransaction | `gateway` | union string | `gateway` | `varchar(64)` |  |
| PaymentTransaction | `bankRef` | string | `bank_ref` | `varchar(64)` |  |
| PaymentTransaction | `createdAt` | number | `created_at` | `timestamptz` |  |
| PaymentTransaction | `settledAt?` | number | `settled_at` | `timestamptz` |  |
| PaymentTransaction | `failureReason?` | string | `failure_reason` | `text` |  |
| PaymentTransaction | `isReconciled` | boolean | `is_reconciled` | `boolean` |  |
| PaymentTransaction | `notes?` | string | `notes` | `text` |  |
| RefundRecord (`payments-data.ts`) | `id` | string | `id` | `varchar(64) PK` |  |
| RefundRecord | `refundNumber` | string | `refund_number` | `varchar(64) UNIQUE` |  |
| RefundRecord | `orderNumber` | string | `order_number` | `varchar(32)` |  |
| RefundRecord | `customerId` | string | `customer_id` | `varchar(64)` |  |
| RefundRecord | `customerName` | string | `customer_name` | `varchar(255)` |  |
| RefundRecord | `amount` | number | `amount_inr` | `numeric(12,2)` |  |
| RefundRecord | `reason` | string | `reason` | `text` |  |
| RefundRecord | `status` | `'processed'|'pending_approval'|'rejected'` | `status` | `varchar(32)` |  |
| RefundRecord | `mode` | `'Bank Account Transfer'|'Dealer Credit Note'` | `refund_mode` | `varchar(32)` |  |
| RefundRecord | `utrNumber?` | string | `utr_number` | `varchar(64)` |  |
| RefundRecord | `createdAt` | number | `created_at` | `timestamptz` |  |
| RefundRecord | `processedAt?` | number | `processed_at` | `timestamptz` |  |
| ShipmentRecord (`shipments-data.ts`) | `id` | string | `id` | `varchar(64) PK` |  |
| ShipmentRecord | `shipmentNumber` | string | `shipment_number` | `varchar(64) UNIQUE` |  |
| ShipmentRecord | `orderId` | string | `order_id` | `varchar(64) FK` |  |
| ShipmentRecord | `orderNumber` | string | `order_number` | `varchar(32)` |  |
| ShipmentRecord | `customerId` | string | `customer_id` | `varchar(64)` |  |
| ShipmentRecord | `customerName` | string | `customer_name` | `varchar(255)` |  |
| ShipmentRecord | `customerType` | `'dealer'|'farmer'` | `customer_type` | `varchar(16)` |  |
| ShipmentRecord | `destination` | string | `destination` | `text` |  |
| ShipmentRecord | `state` | string | `state` | `varchar(64)` |  |
| ShipmentRecord | `courierPartner` | string | `courier_partner` | `varchar(128)` |  |
| ShipmentRecord | `partnerCode` | `'VRL'|'ARC'|'ABT'|'KPN'|'FACTORY_FLEET'` | `partner_code` | `varchar(32)` |  |
| ShipmentRecord | `awbNumber` | string | `awb_number` | `varchar(64)` |  |
| ShipmentRecord | `vehicleNumber` | string | `vehicle_number` | `varchar(32)` |  |
| ShipmentRecord | `driverName` | string | `driver_name` | `varchar(128)` |  |
| ShipmentRecord | `driverPhone` | string | `driver_phone` | `varchar(32)` |  |
| ShipmentRecord | `ewayBillNumber` | string | `eway_bill_number` | `varchar(64)` |  |
| ShipmentRecord | `status` | union string | `status` | `varchar(32)` |  |
| ShipmentRecord | `itemsSummary` | string | `items_summary` | `text` |  |
| ShipmentRecord | `weightKg` | number | `weight_kg` | `numeric(12,2)` |  |
| ShipmentRecord | `dispatchedAt` | number | `dispatched_at` | `timestamptz` |  |
| ShipmentRecord | `estimatedDelivery` | number | `estimated_delivery_at` | `timestamptz` |  |
| ShipmentRecord | `deliveredAt?` | number | `delivered_at` | `timestamptz` |  |
| ShipmentRecord | `currentLocation` | string | `current_location` | `varchar(255)` |  |
| ShipmentRecord | `checkpoints` | `TrackingCheckpoint[]` | - | `shipment_checkpoints` table |  |
| ShipmentRecord | `apiSyncSupported` | boolean | `api_sync_supported` | `boolean` |  |
| ShipmentRecord | `lastApiSync?` | number | `last_api_sync_at` | `timestamptz` |  |
| TrackingCheckpoint | `title` | string | `title` | `varchar(255)` |  |
| TrackingCheckpoint | `location` | string | `location` | `varchar(255)` |  |
| TrackingCheckpoint | `timestamp` | number | `timestamp_at` | `timestamptz` |  |
| TrackingCheckpoint | `completed` | boolean | `completed` | `boolean` |  |
| TrackingCheckpoint | `notes?` | string | `notes` | `text` |  |
| CourierPartner (`shipments-data.ts`) | `id` | string | `id` | `varchar(64) PK` |  |
| CourierPartner | `name` | string | `name` | `varchar(128)` |  |
| CourierPartner | `code` | union | `code` | `varchar(32)` |  |
| CourierPartner | `type` | union | `type` | `varchar(64)` |  |
| CourierPartner | `phone` | string | `phone` | `varchar(32)` |  |
| CourierPartner | `headquarters` | string | `headquarters` | `varchar(255)` |  |
| CourierPartner | `activeShipments` | number | `active_shipments` | `integer` | denormalized/stat |
| CourierPartner | `slaRate` | number | `sla_rate_pct` | `numeric(5,2)` |  |
| CourierPartner | `apiConnected` | boolean | `api_connected` | `boolean` |  |

### Promotions Module

| Entity | Exact code field name | Runtime type observed | Suggested DB column | Suggested DB type | Notes / source |
|---|---|---|---:|---|---|
| CouponCode (`promotions-data.ts`) | `id` | string | `id` | `varchar(64) PK` |  |
| CouponCode | `code` | string | `code` | `varchar(64) UNIQUE` |  |
| CouponCode | `title` | string | `title` | `varchar(255)` |  |
| CouponCode | `description` | string | `description` | `text` |  |
| CouponCode | `discountType` | `'flat'|'percentage'` | `discount_type` | `varchar(16)` |  |
| CouponCode | `discountValue` | number | `discount_value` | `numeric(12,2)` |  |
| CouponCode | `minOrderValue` | number | `min_order_value_inr` | `numeric(12,2)` |  |
| CouponCode | `maxDiscount?` | number | `max_discount_inr` | `numeric(12,2)` |  |
| CouponCode | `applicableTo` | union | `applicable_to` | `varchar(32)` |  |
| CouponCode | `categoryTarget?` | string | `category_target` | `varchar(64)` |  |
| CouponCode | `startDate` | number | `start_at` | `timestamptz` |  |
| CouponCode | `endDate` | number | `end_at` | `timestamptz` |  |
| CouponCode | `usageLimit` | number | `usage_limit` | `integer` |  |
| CouponCode | `usedCount` | number | `used_count` | `integer` |  |
| CouponCode | `isActive` | boolean | `is_active` | `boolean` |  |
| ProductCategoryDiscount | `id` | string | `id` | `varchar(64) PK` |  |
| ProductCategoryDiscount | `title` | string | `title` | `varchar(255)` |  |
| ProductCategoryDiscount | `targetType` | `'product'|'category'` | `target_type` | `varchar(16)` |  |
| ProductCategoryDiscount | `targetId` | string | `target_id` | `varchar(64)` |  |
| ProductCategoryDiscount | `targetName` | string | `target_name` | `varchar(255)` |  |
| ProductCategoryDiscount | `discountPct` | number | `discount_pct` | `numeric(5,2)` |  |
| ProductCategoryDiscount | `flatDiscountINR` | number | `flat_discount_inr` | `numeric(12,2)` |  |
| ProductCategoryDiscount | `subsidyScheme?` | string | `subsidy_scheme` | `varchar(255)` |  |
| ProductCategoryDiscount | `badgeText` | string | `badge_text` | `varchar(128)` |  |
| ProductCategoryDiscount | `validFrom` | number | `valid_from` | `timestamptz` |  |
| ProductCategoryDiscount | `validUntil` | number | `valid_until` | `timestamptz` |  |
| ProductCategoryDiscount | `isActive` | boolean | `is_active` | `boolean` |  |
| ProductCategoryDiscount | `minQty` | number | `min_qty` | `integer` |  |
| DealerSpecialScheme | `id` | string | `id` | `varchar(64) PK` |  |
| DealerSpecialScheme | `title` | string | `title` | `varchar(255)` |  |
| DealerSpecialScheme | `tier` | `'all'|'platinum'|'gold'|'silver'` | `tier` | `varchar(16)` |  |
| DealerSpecialScheme | `minUnits` | number | `min_units` | `integer` |  |
| DealerSpecialScheme | `additionalDiscountPct` | number | `additional_discount_pct` | `numeric(5,2)` |  |
| DealerSpecialScheme | `creditPeriodExtensionDays` | number | `credit_period_extension_days` | `integer` |  |
| DealerSpecialScheme | `freeFreightIncluded` | boolean | `free_freight_included` | `boolean` |  |
| DealerSpecialScheme | `eligibleDealersCount` | number | `eligible_dealers_count` | `integer` | manual/stat |
| DealerSpecialScheme | `validUntil` | number | `valid_until` | `timestamptz` |  |
| DealerSpecialScheme | `status` | `'active'|'upcoming'|'expired'` | `status` | `varchar(16)` |  |
| DealerSpecialScheme | `termsNote` | string | `terms_note` | `text` |  |
| PromotionalBanner | `id` | string | `id` | `varchar(64) PK` |  |
| PromotionalBanner | `title` | string | `title` | `varchar(255)` |  |
| PromotionalBanner | `subtitle` | string | `subtitle` | `text` |  |
| PromotionalBanner | `placement` | union | `placement` | `varchar(32)` |  |
| PromotionalBanner | `targetUrl` | string | `target_url` | `text` |  |
| PromotionalBanner | `imageUrl` | string | `image_url` | `text` |  |
| PromotionalBanner | `badgeText` | string | `badge_text` | `varchar(128)` |  |
| PromotionalBanner | `ctaText` | string | `cta_text` | `varchar(64)` |  |
| PromotionalBanner | `featuredMachineryIds` | `string[]` | - | `promotional_banner_products` join table or JSONB |  |
| PromotionalBanner | `displayOrder` | number | `display_order` | `integer` |  |
| PromotionalBanner | `isActive` | boolean | `is_active` | `boolean` |  |
| PromotionalBanner | `clicksCount` | number | `clicks_count` | `integer` |  |
| PromotionalBanner | `conversionsCount` | number | `conversions_count` | `integer` |  |

---

### Orders & Promotions aggregate queries

- **All Orders stats (`ht()`):** open orders count = orders where `ACTIVE_ORDER_STAGES` includes status; open units = sum of line qty; to ship today = open orders with `shipBy < startOfToday()+ONE_DAY_MS`; late count = `R()`; revenue this month = `getMaterialInventoryValue()` (`⚠️ UNCLEAR: label says Revenue this month but code uses `getMaterialInventoryValue()`; possible mismatch/legacy naming`); unpaid wholesale = non-cancelled wholesale unpaid orders sum total.
- **Orders table footer:** showing count of `K`, filtered total count, filtered total money excluding cancelled.
- **Board lane metrics:** per-lane count and sum of `getOrderTotal`; delivered today count from recent delivered history.
- **Returns KPIs (`Xt/Yt`):** open returns requested/received; refunded last 30 days sum; units restocked last 30 days; return rate 90 days = unique returned orders / shipped+delivered orders in 90 days.
- **Return reasons:** grouped by `reason` count over `store.returns`.
- **Payments KPIs:** total collected successful amount, settlement rate, pending amount/count, refunds total/count; failed count.
- **Shipments KPIs:** active highway shipments (in_transit/out_for_delivery), SLA rate delivered/(delivered+rto or 1), total weight tonnes, RTO count.
- **Coupons KPIs:** active non-expired count, total redeemed uses, estimated savings = sum(usedCount * flat or 8000 for percentage).
- **Discounts KPIs:** active rules count; "Linked Govt Subsidies 3 Schemes" and "Highest Tractor Price Slash �,11.20 L" are hardcoded in UI. `⚠️ UNCLEAR: not computed from data.`
- **Dealer schemes KPIs:** active schemes count; max rebate `+4.5% Extra` and credit `45 Days` hardcoded.
- **Banners KPIs:** active count, total clicks, total conversions.

---

### Orders & Promotions unclear / missing items

- `⚠️ UNCLEAR: main.ts is the source for many imported helpers (renderPageHeader, openDrawer, renderPill, renderIcon, formatMoney, showToast, store mutations like advanceOrderStatus/markOrderPaid/updateReturnStatus/openNewOrderModal/exportOrdersCsv). Their internal implementations and any hidden validation/permission logic were not fully inspected.`
- `⚠️ UNCLEAR: No explicit role/permission gating found in Orders/Promotions components; ROLE_PERMISSIONS exist in src/data/constants.ts but no direct usage in these modules was observed.`
- `⚠️ UNCLEAR: All "REST verb + endpoint" entries are required backend actions inferred from UI behavior because inspected frontend code mostly mutates in-memory store/localStorage and does not call real HTTP APIs.`
- `⚠️ UNCLEAR: Order detail drawer "Ships from" uses exportDataBackup(r.locId) in inspected code; naming suggests export/backup utility, not location lookup. Actual behavior needs confirmation in main.ts.`
- `⚠️ UNCLEAR: Invoice modal tabs "Advance Payment Receipt" and "Delivery Challan & Gate Pass" only change title text in inspected code; body content remains tax invoice layout.`
- `⚠️ UNCLEAR: Edit Logistics modal includes Dispatch Yard/Hub select (#log-yard) but submit handler does not read/persist it.`
- `⚠️ UNCLEAR: Cancel order modal comments "Inventory will be restored..." but submit handler does not show explicit stock restoration logic.`
- `⚠️ UNCLEAR: Change Status modal allows direct status set including cancelled; may bypass state machine rules in advanceOrderStatus.`
- `⚠️ UNCLEAR: Return modal looks up product names only in INITIAL_AGRO_PRODUCTS; non-agro product names may fallback.`
- `⚠️ UNCLEAR: Payments and Shipments subtabs use in-memory module arrays; data resets on reload except promotions which use localStorage.`
- `⚠️ UNCLEAR: Payments/Shipments order refs link to #/orders/all (not specific order).`
- `⚠️ UNCLEAR: Discounts KPI cards include hardcoded values (3 Schemes, �,11.20 L) not computed from data.`
- `⚠️ UNCLEAR: Coupon modal cannot edit categoryTarget/maxDiscount/startDate/endDate though fields exist in data model.`
- `⚠️ UNCLEAR: Discount modal cannot edit targetId properly, validFrom/validUntil/minQty; new targetId is generated as target-${Date.now()}.`
- `⚠️ UNCLEAR: Dealer scheme modal cannot edit validUntil/status; new schemes default active with validUntil now+60 days.`
- `⚠️ UNCLEAR: Banner modal cannot edit featuredMachineryIds/displayOrder/clicksCount/conversionsCount; checkout_popup placement not present in filter pills but present in data/modal.`
- `⚠️ UNCLEAR: Orders table "Revenue this month" stat uses getMaterialInventoryValue() while label indicates revenue - needs confirmation.`
- `⚠️ UNCLEAR: Agro return mock shape differs from src/types/order.ts ReturnOrder (mock has number/productId/qty/refund; type has lines/refundAmount and no number).`
- `⚠️ UNCLEAR: Router supports legacy paths /payments, /shipments, /offers; promotions subtabs are coupons/discounts/dealers/banners. Ensure backend route naming aligns with canonical frontend routes.`

Scope: consolidated read-only synthesis from `src/types/*`, `src/core/api/*`, `src/features/*` scans, `src/main.ts`, `src/core/router.ts`, `src/features/dashboard/services/dashboard-metrics.ts`, and the page audits and consolidated artifacts folded into this document. No source files were modified. This document is for backend/API/data-model handoff; inferred backend actions are suggestions only and are marked `INFERRED`.

## Entity field tables

| Canonical entity/table (UI/domain name) | Code/type/model evidence | Detailed field table / source of truth | Notes |
|---|---|---|---|
| Product | `Product` in `src/types/product.ts`; feature `AgroProduct` in products audit | `PHASE 2 → Products, Categories and Dealers pages` → "Entity: Product"; `src/types/product.ts` | Runtime/product feature model is richer than base type. |
| ProductStock / per-location stock map | `ProductStock` in `src/types/product.ts`; `stock[locId]` usage | `PHASE 2 → Products, Categories and Dealers pages` → Product `stock`; `src/types/product.ts` | Location-keyed stock map. |
| BillOfMaterialItem / Product BOM line | `BillOfMaterialItem` in `src/types/product.ts`; `Product.bom` | `PHASE 2 → Products, Categories and Dealers pages` → Product/BOM references; `src/types/product.ts` | Per-product material consumption. |
| Material / Ingredient / Packaging | `Material` in `src/types/product.ts`; `store.materials` | `PHASE 2 → Purchasing and Warehouses pages` → Materials pages/entities; `src/types/product.ts` | Used by purchasing, stock health, BOM. |
| Batch / Lot | `Batch`, `BatchStatus` in `src/types/batch.ts`; batch pages | `PHASE 2 → Products, Categories and Dealers pages` → Batches; `PHASE 2 → Dashboard and Analytics pages`; `src/types/batch.ts` | Expiry/QA/release/remaining qty. |
| MainCategory | `MainCategory` in categories feature/data | `PHASE 2 → Products, Categories and Dealers pages` → "Entity: MainCategory" | Categories module. |
| SubCategory | `SubCategory` in categories feature/data | `PHASE 2 → Products, Categories and Dealers pages` → "Entity: SubCategory" | Child of MainCategory. |
| BrandCompatibilityRule | `BrandCompatibilityRule` in categories feature/data | `PHASE 2 → Products, Categories and Dealers pages` → "Entity: BrandCompatibilityRule" | Brand/implement compatibility. |
| MachineryModel | `MachineryModel` in categories feature/data | `PHASE 2 → Products, Categories and Dealers pages` → "Entity: MachineryModel" | Compatibility support model. |
| Dealer | Dealer entity in dealers feature/data | `PHASE 2 → Products, Categories and Dealers pages` → Dealers pages/entities | Dealer locations/network. |
| DealerTransfer | Dealer transfer entity in dealers feature/data | `PHASE 2 → Products, Categories and Dealers pages` → Dealer Transfers | Dealer inventory movement. |
| DealerCount | Dealer count entity in dealers feature/data | `PHASE 2 → Products, Categories and Dealers pages` → Dealer Counts | Dealer stock count. |
| SalesOrder | `SalesOrder`, `OrderLine`, `OrderHistoryEntry` in `src/types/order.ts` | `PHASE 2 → Dashboard and Analytics pages` → orders references; `src/types/order.ts`; `PHASE 1 → Tech stack, Full route map and Sidebar / menu structure` store model | Order lifecycle, lines, history. |
| ReturnOrder | `ReturnOrder`, `ReturnStatus` in `src/types/order.ts` | `PHASE 1 → Tech stack, Full route map and Sidebar / menu structure` / store model; `src/types/order.ts` | Returns/refunds workflow. |
| PurchaseOrder (PO) | `PurchaseOrder`, `PoLine`, `PoStatus` in `src/types/purchasing.ts` | `PHASE 2 → Purchasing and Warehouses pages` → Purchasing Purchase orders; `src/types/purchasing.ts` | Supplier inbound PO. |
| Supplier | `Supplier` in `src/types/purchasing.ts` | `PHASE 2 → Purchasing and Warehouses pages` → Suppliers; `src/types/purchasing.ts` | Supplier master. |
| Location / Warehouse | `Location`, `LocationZone`, `LocationKind` in `src/types/warehouse.ts` | `PHASE 2 → Purchasing and Warehouses pages` → Warehouses Locations; `src/types/warehouse.ts` | DC/lab/shop/warehouse locations. |
| StockMovement | `StockMovement` in `src/types/warehouse.ts` | `PHASE 2 → Purchasing and Warehouses pages`; `PHASE 2 → Dashboard and Analytics pages`; `src/types/warehouse.ts` | Inventory movement ledger. |
| Transfer | `Transfer`, `TransferStatus` in `src/types/warehouse.ts` | `PHASE 2 → Purchasing and Warehouses pages` → Transfers; `src/types/warehouse.ts` | Inter-location transfer. |
| CycleCount | `CycleCount`, `CycleCountLine`, `CycleCountStatus` in `src/types/warehouse.ts` | `PHASE 2 → Purchasing and Warehouses pages` → Counts; `src/types/warehouse.ts` | Physical count/reconciliation. |
| Customer | `Customer`, `CustomerRfm`, `CustomerMetrics`, `TopProductItem` in `src/types/customer.ts` | `PHASE 2 → Customers, Reviews and Help pages` → Customers; `src/types/customer.ts` | Stockists/shoppers/farmers UI maps into customer domain. |
| FarmerCustomer / farmer records | Farmers subtab/data (`farmers-data.ts`, `Vels:farmers`) | `PHASE 2 → Customers, Reviews and Help pages` → "Customers Farmers" | Feature-specific farmer shape persisted locally. |
| Review / Product Review | Reviews feature data/types; `vels_agro_reviews_v1` | `PHASE 2 → Customers, Reviews and Help pages` → Reviews; `src/features/reviews/*` | Review moderation/rating domain. |
| Customer Feedback | Reviews feedback subtab; `vels_agro_feedback_v1` | `PHASE 2 → Customers, Reviews and Help pages` → Feedback | Separate local feedback records. |
| Help Ticket | `HelpTicket` in `src/types/store.ts`; help tickets subtab | `PHASE 2 → Customers, Reviews and Help pages` → Help tickets; `src/types/store.ts` | Support ticket list/detail. |
| Help/FAQ content | Help center feature content | `PHASE 2 → Customers, Reviews and Help pages` → Help center | ⚠️ UNCLEAR: whether FAQ/ticket content is CMS-backed. |
| TeamMember / User | `TeamMember`, `UserRole`, `UserTeam` in `src/types/user.ts`; auth/team services | `PHASE 2 → Settings pages` → Team; `src/types/user.ts`; `src/core/api/teamService.ts` | UI member model and RBAC user records differ. |
| Role / Permission (RBAC) | `RoleDetail`, `PermissionItem` in `src/core/api/teamService.ts` | `PHASE 2 → Settings pages` → Team & roles; `src/core/api/teamService.ts` | Backend-observed RBAC endpoints exist. |
| DashboardUser | `DashboardUserItem` in `src/core/api/teamService.ts` | `PHASE 2 → Settings pages` → Team; `src/core/api/teamService.ts` | Backend-observed admin dashboard user endpoints. |
| UserProfile / Auth session user | `UserProfile`, `AuthLoginResponse` in `src/core/api/authService.ts` | `PHASE 2 → Login`; `PHASE 2 → Settings pages` Account; `src/core/api/authService.ts` | Login/session/profile domain. |
| Session record | `getActiveSessions()`/revoke in `authService.ts` | `PHASE 2 → Settings pages` → Account sessions; `src/core/api/authService.ts` | Shape returned by `/auth/sessions` is ⚠️ UNCLEAR: beyond usage. |
| AppSettings / Settings domain | `AppSettings` in `src/types/settings.ts`; settings subtabs | `PHASE 2 → Settings pages`; `src/types/settings.ts` | Company/account/billing/notification settings. |
| Notice / Notification | `Notice` in `src/types/store.ts`; notification UI in `main.ts` | `PHASE 1 → Tech stack, Full route map and Sidebar / menu structure`; `src/types/store.ts`; `src/main.ts` | In-app notices/bell. |
| ActivityItem / Activity log | `ActivityItem` in `src/types/store.ts`; activity page | `PHASE 2 → Dashboard and Analytics pages`; `src/types/store.ts` | Audit/activity feed. |
| Promotion entities (Coupon, Discount, Dealer Scheme, Banner) | Promotions feature/data and persisted keys `Vels:coupons/discounts/dealer_schemes/banners` | `PHASE 1 → Tech stack, Full route map and Sidebar / menu structure` promotions/routes; `src/features/promotions/*` | Feature-specific shapes; full field tables are in the Orders & Promotions entity field inventory above and in the Promotions Phase 2 page sections. |
| Analytics/reporting aggregates | `src/types/analytics.ts`, dashboard-metrics, analytics subtabs | `PHASE 2 → Dashboard and Analytics pages`; `src/features/dashboard/services/dashboard-metrics.ts`; `src/types/analytics.ts` | Mostly derived/read models. |
| AppState (global store root) | `AppState` in `src/types/store.ts` | `src/types/store.ts`; `PHASE 1 → Tech stack, Full route map and Sidebar / menu structure` | Canonical client-side aggregate root. |

## Relationship summary

```mermaid
erDiagram
    MAIN_CATEGORY ||--o{ SUB_CATEGORY : contains
    MAIN_CATEGORY ||--o{ PRODUCT : categorizes
    SUB_CATEGORY ||--o{ PRODUCT : categorizes
    PRODUCT ||--o{ BATCH : has_lots
    PRODUCT ||--o{ ORDER_LINE : ordered_as
    PRODUCT ||--o{ RETURN_LINE : returned_as
    PRODUCT ||--o{ TRANSFER_LINE : moved_as
    PRODUCT ||--o{ CYCLE_COUNT_LINE : counted_as
    PRODUCT ||--o{ PRODUCT_BOM_LINE : has_bom
    MATERIAL ||--o{ PRODUCT_BOM_LINE : consumed_by
    SUPPLIER ||--o{ MATERIAL : supplies
    SUPPLIER ||--o{ PURCHASE_ORDER : receives_po
    PURCHASE_ORDER ||--o{ PO_LINE : contains
    MATERIAL ||--o{ PO_LINE : purchased_as
    LOCATION ||--o{ LOCATION_ZONE : has_zones
    LOCATION ||--o{ STOCK_MOVEMENT : records
    LOCATION ||--o{ TRANSFER : from_or_to
    LOCATION ||--o{ CYCLE_COUNT : counted_at
    LOCATION ||--o{ SALES_ORDER : fulfills_from
    TRANSFER ||--o{ TRANSFER_LINE : contains
    CYCLE_COUNT ||--o{ CYCLE_COUNT_LINE : contains
    CUSTOMER ||--o{ SALES_ORDER : places
    CUSTOMER ||--o{ RETURN_ORDER : requests
    SALES_ORDER ||--o{ ORDER_LINE : contains
    SALES_ORDER ||--o{ ORDER_HISTORY_ENTRY : has_history
    SALES_ORDER ||--o{ RETURN_ORDER : may_have_return
    RETURN_ORDER ||--o{ RETURN_LINE : contains
    PRODUCT ||--o{ REVIEW : reviewed_in
    CUSTOMER ||--o{ REVIEW : writes
    CUSTOMER ||--o{ HELP_TICKET : submits
    TEAM_MEMBER ||--o{ HELP_TICKET : handles_optional
    TEAM_MEMBER ||--o{ ACTIVITY_ITEM : performs
    TEAM_MEMBER }o--|| LOCATION : assigned_to
    DASHBOARD_USER }o--|| ROLE : assigned_role
    ROLE ||--o{ ROLE_PERMISSION : grants
    PERMISSION ||--o{ ROLE_PERMISSION : included_in
    USER_PROFILE ||--o{ SESSION : has_sessions
    APP_SETTINGS ||--o{ USER_PROFILE : configures_account
    DEALER ||--o{ DEALER_TRANSFER : sends_or_receives
    DEALER ||--o{ DEALER_COUNT : counted_for
    PRODUCT ||--o{ DEALER_TRANSFER_LINE : transferred_as
    DEALER_TRANSFER ||--o{ DEALER_TRANSFER_LINE : contains
    BRAND_COMPATIBILITY_RULE }o--|| MAIN_CATEGORY : applies_to
    BRAND_COMPATIBILITY_RULE }o--o{ PRODUCT : constrains_optional
```

Notes: This ER diagram is a consolidated handoff view. Some relationships are inferred from UI/store/type behavior and are marked by naming/context where direct FK constraints are not explicit in frontend code. `⚠️ UNCLEAR: ` exact backend cardinalities/constraints for dealers, reviews, help tickets, settings objects, and promotions.

## Mermaid page-flow chart

```mermaid
flowchart TD
    ROOT["/ or unknown path"] --> DASH_OV["/dashboard/overview"]

    LOGIN["/login"] --> DASH_OV

    subgraph ROUTES["14 parent routes + subtabs"]
      DASH["/dashboard"] --> DASH_OV
      DASH --> DASH_ACT["/dashboard/activity"]
      DASH --> DASH_AL["/dashboard/alerts"]

      CAT["/categories"] --> CAT_LIST["/categories/list"]
      CAT --> CAT_SUB["/categories/sub"]
      CAT --> CAT_BR["/categories/brands"]

      PROD["/products"] --> PROD_CAT["/products/catalog"]
      PROD --> PROD_BATCH["/products/batches"]

      ORD["/orders"] --> ORD_ALL["/orders/all"]
      ORD --> ORD_BOARD["/orders/board"]
      ORD --> ORD_RET["/orders/returns"]
      ORD --> ORD_PAY["/orders/payments"]
      ORD --> ORD_SHIP["/orders/shipments"]

      PUR["/purchasing"] --> PUR_ORD["/purchasing/orders"]
      PUR --> PUR_SUP["/purchasing/suppliers"]
      PUR --> PUR_MAT["/purchasing/materials"]

      WH["/warehouses"] --> WH_LOC["/warehouses/locations"]
      WH --> WH_TR["/warehouses/transfers"]
      WH --> WH_CNT["/warehouses/counts"]

      DLR["/dealers"] --> DLR_LOC["/dealers/locations"]
      DLR --> DLR_TR["/dealers/transfers"]
      DLR --> DLR_CNT["/dealers/counts"]

      PROMO["/promotions"] --> PROMO_CPN["/promotions/coupons"]
      PROMO --> PROMO_DISC["/promotions/discounts"]
      PROMO --> PROMO_DLR["/promotions/dealers"]
      PROMO --> PROMO_BAN["/promotions/banners"]

      REV["/reviews"] --> REV_ALL["/reviews/all"]
      REV --> REV_PROD["/reviews/products"]
      REV --> REV_FB["/reviews/feedback"]

      ANA["/analytics"] --> ANA_OV["/analytics/overview"]
      ANA --> ANA_SALES["/analytics/sales"]
      ANA --> ANA_STOCK["/analytics/stock"]

      CUST["/customers"] --> CUST_FARM["/customers/farmers"]
      CUST --> CUST_STOCK["/customers/stockists"]
      CUST --> CUST_SHOP["/customers/shoppers"]

      SET["/settings"] --> SET_ACC["/settings/account"]
      SET --> SET_CO["/settings/company"]
      SET --> SET_TEAM["/settings/team"]
      SET --> SET_NOTIF["/settings/notifications"]

      HELP["/help"] --> HELP_CTR["/help/center"]
      HELP --> HELP_TIX["/help/tickets"]
    end

    subgraph ALIASES["Aliases"]
      A_PAY["/payments/*"] --> ORD_PAY
      A_SHIP["/shipments/*"] --> ORD_SHIP
      A_OFF["/offers/*"] --> PROMO_CPN
      A_FARM["/farmers/*"] --> CUST_FARM
      A_RAT["/ratings/*"] --> REV_PROD
    end

    subgraph DYNAMIC["Dynamic/detail routes observed"]
      PROD_ITEM["/products/item/:id"] --> PROD_CAT
      PROD_BATCH_D["/products/batches/:id"] --> PROD_BATCH
      ORD_ALL_D["/orders/all/:id"] --> ORD_ALL
      PUR_ORD_D["/purchasing/orders/:id"] --> PUR_ORD
      PUR_SUP_D["/purchasing/suppliers/:id"] --> PUR_SUP
      PUR_MAT_D["/purchasing/materials/:id"] --> PUR_MAT
      WH_LOC_D["/warehouses/locations/:id"] --> WH_LOC
      WH_CNT_D["/warehouses/counts/:id"] --> WH_CNT
      CUST_STOCK_D["/customers/stockists/:id"] --> CUST_STOCK
      CUST_SHOP_D["/customers/shoppers/:id"] --> CUST_SHOP
      HELP_CTR_D["/help/center/:faqId"] --> HELP_CTR
      HELP_TIX_D["/help/tickets/:ticketId"] --> HELP_TIX
      SET_TEAM_D["/settings/team/:id"] --> SET_TEAM
      SET_BILL_D["/settings/billing/:id (⚠️ UNCLEAR: reachability from ROUTES_CONFIG)"] --> SET_BILL["Settings billing detail handler in settings feature"]
    end
```

Notes: `src/core/router.ts` `ROUTES_CONFIG` defines 14 route entries including `login`; settings subtabs in `ROUTES_CONFIG` are `account/company/team/notifications`, while `src/features/settings/settings.ts` and `PHASE 2 → Settings pages` also include `billing` and `openInvoiceDrawer` deep-link handling. `⚠️ UNCLEAR: ` canonical billing route exposure.

## Master API requirement list

### Observed real endpoints (code-observed)

| Method | Suggested endpoint | Purpose | UI source |
|---|---|---|---|
| POST | `/auth/admin/login` | Superadmin login. | `src/core/api/authService.ts` `adminLogin()`; login flow per `PHASE 2 → Login`. |
| POST | `/auth/dashboard/login` | Dashboard staff login. | `src/core/api/authService.ts` `dashboardLogin()`; login flow per `PHASE 2 → Login`. |
| POST | `/auth/login` | Unified login gateway for superadmin/staff. | `src/core/api/authService.ts` `unifiedLogin()`; login flow per `PHASE 2 → Login`. |
| POST | `/auth/logout` | Logout current session via auth service. | `src/core/api/authService.ts` `logout()`. |
| GET | `/auth/me` | Fetch current user profile. | `src/core/api/authService.ts` `getMe()`; settings account/profile usage per `PHASE 2 → Settings pages`. |
| PUT | `/auth/me` | Update current user profile. | `src/core/api/authService.ts` `updateProfile()`; settings account/profile usage per `PHASE 2 → Settings pages`. |
| GET | `/auth/sessions` | List active sessions. | `src/core/api/authService.ts` `getActiveSessions()`; settings account sessions per `PHASE 2 → Settings pages`. |
| POST | `/auth/sessions/revoke-others` | Revoke other active sessions. | `src/core/api/authService.ts` `revokeOtherSessions()`; settings account sessions per `PHASE 2 → Settings pages`. |
| GET | `/admin/roles` | List RBAC roles with permissions. | `src/core/api/teamService.ts` `getRoles()`; settings team/roles per `PHASE 2 → Settings pages`. |
| GET | `/admin/roles/permissions` | List permission catalog. | `src/core/api/teamService.ts` `getAllPermissions()`; settings team/roles per `PHASE 2 → Settings pages`. |
| POST | `/admin/roles` | Create custom role. | `src/core/api/teamService.ts` `createRole()`; settings team/roles per `PHASE 2 → Settings pages`. |
| PUT | `/admin/roles/:id` | Update role and permission assignments. | `src/core/api/teamService.ts` `updateRole()`; settings team/roles per `PHASE 2 → Settings pages`. |
| DELETE | `/admin/roles/:id` | Delete custom role. | `src/core/api/teamService.ts` `deleteRole()`; settings team/roles per `PHASE 2 → Settings pages`. |
| GET | `/admin/dashboard-users` | List/search dashboard users. | `src/core/api/teamService.ts` `getDashboardUsers(search?)`; settings team per `PHASE 2 → Settings pages`. |
| POST | `/admin/dashboard-users` | Create/invite dashboard user; defaults password `Staff@123456` if omitted. | `src/core/api/teamService.ts` `createDashboardUser()`; settings team per `PHASE 2 → Settings pages`. |
| PUT | `/admin/dashboard-users/:id` | Update dashboard user details/role. | `src/core/api/teamService.ts` `updateDashboardUser()`; settings team per `PHASE 2 → Settings pages`. |
| PATCH | `/admin/dashboard-users/:id/status` | Activate/deactivate dashboard user. | `src/core/api/teamService.ts` `toggleDashboardUserStatus()`; settings team per `PHASE 2 → Settings pages`. |
| POST | `/api/v1/auth/logout` | Hardcoded sign-out fetch (separate from authService). | `src/main.ts` `Nd()` around line 5341; sign-out flow. |
| GET/POST/PUT/PATCH/DELETE (client behavior) | `${VITE_API_URL}{endpoint}` | Generic HTTP client: adds Bearer `Vels:token` when present; sets `Content-Type: application/json` unless body is `FormData`; parses JSON/text; treats non-ok/`success===false` as `ApiError`; on 401 (except `/auth/login`, `/auth/admin/login`) clears session keys and redirects to `/login`. | `src/core/api/apiClient.ts`; env `VITE_API_URL` required. |

### Suggested/inferred endpoints (UI-action derived; not observed as real backend calls)

| Method | Suggested endpoint | Purpose | UI source |
|---|---|---|---|
| GET | `/api/dashboard/overview` | INFERRED: fetch dashboard overview cards, alerts summary, activity, shipping/orders widgets. | `PHASE 2 → Dashboard and Analytics pages` Dashboard Overview; `src/features/dashboard/*`. |
| GET | `/api/dashboard/activity` | INFERRED: fetch paginated/filterable activity feed. | `PHASE 2 → Dashboard and Analytics pages` Dashboard Activity. |
| GET | `/api/dashboard/alerts` | INFERRED: fetch dashboard alerts (out/low/expiring/QA/pending). | `PHASE 2 → Dashboard and Analytics pages` Dashboard Alerts; `dashboard-metrics.ts`. |
| GET | `/api/analytics/overview` | INFERRED: fetch analytics overview aggregates/charts. | `PHASE 2 → Dashboard and Analytics pages` Analytics Overview. |
| GET | `/api/analytics/sales` | INFERRED: fetch sales analytics series/top products/customers. | `PHASE 2 → Dashboard and Analytics pages` Analytics Sales. |
| GET | `/api/analytics/stock` | INFERRED: fetch stock health analytics/valuation/movements. | `PHASE 2 → Dashboard and Analytics pages` Analytics Stock. |
| GET | `/api/products` | INFERRED: list/search/filter products/catalog. | `PHASE 2 → Products, Categories and Dealers pages` Products Catalog. |
| GET | `/api/products/:id` | INFERRED: product detail by id for `/products/item/:id`. | `PHASE 2 → Products, Categories and Dealers pages`; router dynamic route. |
| POST | `/api/products` | INFERRED: create product. | `PHASE 2 → Products, Categories and Dealers pages` create actions. |
| PUT/PATCH | `/api/products/:id` | INFERRED: update product. | `PHASE 2 → Products, Categories and Dealers pages` edit actions. |
| DELETE | `/api/products/:id` | INFERRED: delete/archive product. | `PHASE 2 → Products, Categories and Dealers pages` delete actions. |
| GET | `/api/batches` | INFERRED: list batches/lots. | `PHASE 2 → Products, Categories and Dealers pages` Batches. |
| GET | `/api/batches/:id` | INFERRED: batch detail `/products/batches/:id`. | Router/main.ts references. |
| POST | `/api/batches` | INFERRED: create batch. | `PHASE 2 → Products, Categories and Dealers pages` Batches. |
| PATCH | `/api/batches/:id/status` | INFERRED: release/hold/quarantine/expire batch. | `PHASE 2 → Products, Categories and Dealers pages` Batches. |
| GET | `/api/categories` | INFERRED: list main categories. | `PHASE 2 → Products, Categories and Dealers pages` Categories. |
| POST/PUT/DELETE | `/api/categories/:id?` | INFERRED: manage main categories. | `PHASE 2 → Products, Categories and Dealers pages`. |
| GET | `/api/categories/subcategories` | INFERRED: list subcategories. | `PHASE 2 → Products, Categories and Dealers pages`. |
| POST/PUT/DELETE | `/api/categories/subcategories/:id?` | INFERRED: manage subcategories. | `PHASE 2 → Products, Categories and Dealers pages`. |
| GET | `/api/categories/brand-compatibility` | INFERRED: list compatibility rules/models. | `PHASE 2 → Products, Categories and Dealers pages` Brand Compatibility. |
| POST/PUT/DELETE | `/api/categories/brand-compatibility/:id?` | INFERRED: manage compatibility rules. | `PHASE 2 → Products, Categories and Dealers pages`. |
| GET | `/api/orders` | INFERRED: list orders/board/returns/payments/shipments views. | `PHASE 2 → Dashboard and Analytics pages`, `src/main.ts` orders routes. |
| GET | `/api/orders/:id` | INFERRED: order detail `/orders/all/:id`. | Router/main.ts dynamic route references. |
| POST | `/api/orders` | INFERRED: create order. | `src/main.ts` quick-create/order actions. |
| PATCH | `/api/orders/:id/status` | INFERRED: move order through kanban/shipping/cancel states. | `PHASE 2 → Dashboard and Analytics pages`, `src/main.ts` order actions. |
| GET | `/api/returns` | INFERRED: list returns. | Orders returns subtab. |
| POST/PATCH | `/api/returns/:id?` | INFERRED: create/update return/refund status. | Orders returns subtab; `src/types/order.ts`. |
| GET | `/api/purchase-orders` | INFERRED: list purchase orders. | `PHASE 2 → Purchasing and Warehouses pages` Purchasing orders. |
| GET | `/api/purchase-orders/:id` | INFERRED: PO detail `/purchasing/orders/:id`. | Router/main.ts references. |
| POST | `/api/purchase-orders` | INFERRED: create PO. | `PHASE 2 → Purchasing and Warehouses pages`. |
| PATCH | `/api/purchase-orders/:id` | INFERRED: send/receive/partial/cancel PO. | `PHASE 2 → Purchasing and Warehouses pages`. |
| GET | `/api/suppliers` | INFERRED: list suppliers. | `PHASE 2 → Purchasing and Warehouses pages`. |
| GET | `/api/suppliers/:id` | INFERRED: supplier detail `/purchasing/suppliers/:id`. | Router/main.ts references. |
| POST/PUT/DELETE | `/api/suppliers/:id?` | INFERRED: manage suppliers. | `PHASE 2 → Purchasing and Warehouses pages`. |
| GET | `/api/materials` | INFERRED: list materials. | `PHASE 2 → Purchasing and Warehouses pages`. |
| GET | `/api/materials/:id` | INFERRED: material detail `/purchasing/materials/:id`. | Router/main.ts references. |
| POST/PUT/DELETE | `/api/materials/:id?` | INFERRED: manage materials. | `PHASE 2 → Purchasing and Warehouses pages`. |
| GET | `/api/warehouses/locations` | INFERRED: list locations. | `PHASE 2 → Purchasing and Warehouses pages`. |
| GET | `/api/warehouses/locations/:id` | INFERRED: location detail `/warehouses/locations/:id`. | Router dynamic route. |
| POST/PUT/DELETE | `/api/warehouses/locations/:id?` | INFERRED: manage locations. | `PHASE 2 → Purchasing and Warehouses pages`. |
| GET | `/api/warehouses/transfers` | INFERRED: list transfers. | `PHASE 2 → Purchasing and Warehouses pages`. |
| POST/PATCH | `/api/warehouses/transfers/:id?` | INFERRED: create/update transfer status. | `PHASE 2 → Purchasing and Warehouses pages`. |
| GET | `/api/warehouses/counts` | INFERRED: list cycle counts. | `PHASE 2 → Purchasing and Warehouses pages`. |
| GET | `/api/warehouses/counts/:id` | INFERRED: count detail `/warehouses/counts/:id`. | Router dynamic route. |
| POST/PATCH | `/api/warehouses/counts/:id?` | INFERRED: schedule/start/complete/cancel counts. | `PHASE 2 → Purchasing and Warehouses pages`. |
| GET | `/api/customers/farmers` | INFERRED: list farmer customers. | `PHASE 2 → Customers, Reviews and Help pages` Farmers. |
| POST/PUT/DELETE | `/api/customers/farmers/:id?` | INFERRED: manage farmer customers. | `PHASE 2 → Customers, Reviews and Help pages`. |
| GET | `/api/customers/stockists` | INFERRED: list stockists. | `PHASE 2 → Customers, Reviews and Help pages`. |
| GET | `/api/customers/stockists/:id` | INFERRED: stockist detail. | Router dynamic route. |
| GET | `/api/customers/shoppers` | INFERRED: list shoppers. | `PHASE 2 → Customers, Reviews and Help pages`. |
| GET | `/api/customers/shoppers/:id` | INFERRED: shopper detail. | Router dynamic route. |
| GET | `/api/reviews` | INFERRED: list/moderate reviews. | `PHASE 2 → Customers, Reviews and Help pages` Reviews. |
| PATCH/DELETE | `/api/reviews/:id` | INFERRED: moderate/reply/delete review. | `PHASE 2 → Customers, Reviews and Help pages`. |
| GET | `/api/feedback` | INFERRED: list customer feedback. | `PHASE 2 → Customers, Reviews and Help pages` Feedback. |
| GET | `/api/help/articles` | INFERRED: help center/FAQ content. | `PHASE 2 → Customers, Reviews and Help pages` Help center. |
| GET | `/api/help/articles/:faqId` | INFERRED: FAQ/article detail `/help/center/:faqId`. | Router dynamic route. |
| GET | `/api/help/tickets` | INFERRED: list support tickets. | `PHASE 2 → Customers, Reviews and Help pages` Help tickets. |
| GET | `/api/help/tickets/:ticketId` | INFERRED: ticket detail `/help/tickets/:ticketId`. | Router dynamic route. |
| POST/PATCH | `/api/help/tickets/:id?` | INFERRED: create/update ticket status/reply. | `PHASE 2 → Customers, Reviews and Help pages`. |
| GET | `/api/settings/company` | INFERRED: load company settings. | `PHASE 2 → Settings pages` Company. |
| PUT/PATCH | `/api/settings/company` | INFERRED: save company settings. | `PHASE 2 → Settings pages`. |
| GET | `/api/settings/notifications` | INFERRED: load notification preferences. | `PHASE 2 → Settings pages` Notifications. |
| PUT/PATCH | `/api/settings/notifications` | INFERRED: save notification preferences. | `PHASE 2 → Settings pages`. |
| GET | `/api/settings/billing` | INFERRED: load billing/invoice/subscription data. | `PHASE 2 → Settings pages` Billing; billing deep-link handling. |
| GET | `/api/settings/billing/:id` | INFERRED: invoice/detail deep link. | `src/features/settings/settings.ts` `openInvoiceDrawer`. |
| POST | `/api/exports/:domain/csv` | INFERRED: server-side export alternative; current UI exports CSV client-side only. | `src/main.ts` `Pu/Fu/Iu` use local `hl()`/Blob download. |


#### Orders, returns, payments, shipments and promotions API requirements (from Phase 2 UI actions)

All rows below are **INFERRED** backend requirements derived from UI actions. No real HTTP call was observed for these modules; the frontend mutates in-memory store state or `localStorage`.

| Method | Suggested endpoint | Purpose | UI source |
|---|---|---|---|
| `GET` | `/api/orders/export?format=csv` | INFERRED: server-side order CSV export alternative to client `exportOrdersCsv()` | All Orders → Export CSV |
| `GET` | `/api/orders/:id` | INFERRED: load order detail for `/orders/all/:id`, `/orders/board/:id`, finder and drawer deep links | All Orders, Order Detail Drawer, Order Board |
| `GET` | `/api/orders/:id/invoice` | INFERRED: load GST tax invoice data | All Orders, Order Detail Drawer, Invoice modal |
| `GET` | `/api/orders/:id/invoice.pdf` | INFERRED: server-rendered invoice PDF alternative to client HTML blob download | Invoice modal → Download HTML / PDF |
| `PATCH` | `/api/orders/:id/status` | INFERRED: change order status from status modal, board drag-and-drop, arrow keys and advance action | All Orders, Order Detail Drawer, Order Board, Change Status modal |
| `POST` | `/api/orders/:id/advance` | INFERRED: advance order to next valid kanban stage | All Orders, Order Detail Drawer |
| `PATCH` | `/api/orders/:id/logistics` | INFERRED: persist transporter, carrier, LR, tracking, vehicle, e-way bill and driver phone | All Orders, Edit Logistics modal |
| `PATCH` | `/api/orders/:id/payment` | INFERRED: persist one-way `paid = true` state | All Orders, Order Detail Drawer |
| `POST` | `/api/orders/:id/cancel` | INFERRED: cancel order with reason and notes | All Orders, Order Detail Drawer, Cancel Order modal |
| `POST` | `/api/returns` | INFERRED: create return/replacement or warranty return ticket | All Orders, Order Detail Drawer, Returns & RMA, Warranty Return modal |
| `GET` | `/api/returns/:id` | INFERRED: load return detail for `/orders/returns/:id` | Returns & RMA |
| `PATCH` | `/api/returns/:id/status` | INFERRED: mark return received, rejected, restocked or refunded | Returns & RMA |
| `POST` | `/api/inventory/adjustments` | INFERRED: restock inventory when a return is marked restocked | Returns & RMA |
| `POST` | `/api/refunds` | INFERRED: create refund record when a return is marked refunded | Returns & RMA |
| `POST` | `/api/refunds/:id/approve` | INFERRED: approve refund and generate UTR | Payment Management & Audit |
| `POST` | `/api/payments/reconcile` | INFERRED: reconcile all successful unreconciled transactions | Payment Management & Audit |
| `GET` | `/api/payments/export?format=csv` | INFERRED: server-side payment ledger CSV export | Payment Management & Audit |
| `POST` | `/api/payments/receipts` | INFERRED: create manual receipt or issue voucher | Payment Management & Audit |
| `GET` | `/api/payments/transactions/:id` | INFERRED: load transaction detail modal | Payment Management & Audit |
| `PATCH` | `/api/payments/transactions/:id/reconcile` | INFERRED: reconcile a single transaction | Payment Management & Audit |
| `POST` | `/api/shipments/sync` | INFERRED: sync courier APIs and update `lastApiSync` | Courier & Shipment Logistics |
| `POST` | `/api/shipments` | INFERRED: create dispatch challan or shipment | Courier & Shipment Logistics |
| `GET` | `/api/shipments/:id/tracking` | INFERRED: load GPS tracking data | Courier & Shipment Logistics |
| `PATCH` | `/api/shipments/:id/status` | INFERRED: update shipment status | Courier & Shipment Logistics |
| `PATCH` | `/api/shipments/:id` | INFERRED: persist shipment edits with checkpoint note | Courier & Shipment Logistics |
| `POST` | `/api/shipments/:id/checkpoints` | INFERRED: append shipment checkpoint | Courier & Shipment Logistics |
| `POST` | `/api/promotions/coupons` | INFERRED: create or publish coupon code | Coupon Codes Management |
| `PATCH` | `/api/promotions/coupons/:id` | INFERRED: toggle active or update coupon | Coupon Codes Management |
| `POST` | `/api/promotions/discounts` | INFERRED: create or activate discount rule | Product & Category Offers |
| `PATCH` | `/api/promotions/discounts/:id` | INFERRED: toggle active or update discount rule | Product & Category Offers |
| `POST` | `/api/promotions/dealer-schemes` | INFERRED: create or publish dealer scheme | Dealer Special Schemes |
| `PATCH` | `/api/promotions/dealer-schemes/:id` | INFERRED: update dealer scheme | Dealer Special Schemes |
| `POST` | `/api/promotions/banners` | INFERRED: create or publish promotional banner | Banners & Featured Machinery |
| `PATCH` | `/api/promotions/banners/:id` | INFERRED: toggle active or update banner | Banners & Featured Machinery |
## Dashboard aggregate queries

| Metric | Exact calculation | Source fields |
|---|---|---|
| Total stock units | `store.products.reduce((sum,p) => sum + getProductStock(p), 0)` | `store.products[*].stock[*]` via `getProductStock` (`src/features/dashboard/services/dashboard-metrics.ts`). |
| Location stock units | `store.products.reduce((sum,p) => sum + (p.stock?.[locId] ?? 0), 0)` | `store.products[*].stock[locId]`. |
| Stock history (N days) | Start at `units = getTotalStockUnits()`; for each day from today backward: `history.unshift(units); dayStart=today-i*ONE_DAY_MS; units -= store.moves.filter(m.at in [dayStart,dayStart+ONE_DAY_MS) && findProductById(m.itemId)).reduce(qty)` | `store.products.stock`, `store.moves[*].at,itemId,qty`, `ONE_DAY_MS`. |
| Month-start stock | `getTotalStockUnits() - store.moves.filter(m.at >= startOfMonth(Date.now()) && findProductById(m.itemId)).reduce(qty)` | `store.moves[*].at,itemId,qty`, products stock. |
| Total inventory value | `productVal = products.reduce(sum + getProductStock(p)*(p.cost??0)) + matVal = materials.reduce(sum + (m.onHand??0)*(m.cost??0))` | `products[*].stock,cost`, `materials[*].onHand,cost`. |
| Last month inventory value | `store.months?.[store.months.length - 2]?.value ?? getTotalInventoryValue()` | `store.months[*].value`, fallback current inventory value. |
| Inventory stats groups (weekly/monthly) | `data = range==='weekly'?store.weeks:store.months; map to {label, values:[stockIn,stockOut,value]}` | `store.weeks/months[*].label,stockIn,stockOut,value`. |
| Inventory stats groups (quarterly) | For each month `q=Math.floor(idx/3)` accumulate `values[0]+=stockIn, values[1]+=stockOut, values[2]=value` into `Q${q+1}` | `store.months[*].stockIn,stockOut,value`. |
| Order revenue | `order.lines.reduce((acc,l)=>acc + l.qty*l.price, 0)` | `orders[*].lines[*].qty,price`. |
| Current month sales stats (mode month) | Orders where `createdAt >= startOfMonth(now) && createdAt <= now+ONE_DAY_MS && status !== 'cancelled'`; `rev=sum(getOrderRevenue)`, `n=count`, label `Sales goal` | `orders[*].createdAt,status,lines`. |
| Current month sales stats (mode last) | Orders where `createdAt >= startOfMonth(monthStart-ONE_DAY_MS) && createdAt < monthStart && status !== 'cancelled'`; `rev=sum(getOrderRevenue)`, `n=count`, label `Last month` | `orders[*].createdAt,status,lines`. |
| Shipping orders today | Active non-cancelled orders where before shipped stage and `shipBy < startOfToday()+ONE_DAY_MS`, or shipped today (`history.to==='shipped' at >= startOfToday()`); sorted by kanban stage then `shipBy`. | `orders[*].status,shipBy,history[*].to,at`, `KANBAN_STAGES`. |
| Expiring batches | `days = withinDays ?? store.settings?.prefs?.expiryWarnDays ?? 90`; filter `b.expiresAt <= Date.now()+days*ONE_DAY_MS && b.left > 0` | `batches[*].expiresAt,left`, `settings.prefs.expiryWarnDays`. |
| Active orders | `orders.filter(o.status!=='delivered' && o.status!=='cancelled')` | `orders[*].status`. |
| Active orders for location/product | Sum qty of matching product lines in active orders for `o.locId===locId`. | `orders[*].status,locId,lines[*].productId,qty`. |
| Dashboard alerts - out of stock | `n = getOutOfStockProducts().length`; text uses `pluralize(n,'product') out at Riverside DC` when >0. | `products[*].active,stock.dc/reorder logic`, `getOutOfStockProducts()`. |
| Dashboard alerts - low stock | `lowProducts = getLowStockProducts() excluding outOfStock`; `n = lowProducts.length + getLowStockMaterials().length`. | `products`, `materials[*].onHand,reorderAt`. |
| Dashboard alerts - expiring soon | `n = getExpiringBatches().length`; horizon uses `expiryWarnDays ?? 90`. | `batches[*].expiresAt,left`, settings pref. |
| Dashboard alerts - pending orders | `n = getActiveOrders().length`. | `orders[*].status`. |
| Dashboard alerts - batches in QA | `n = store.batches.filter(b.status==='quarantine').length`. | `batches[*].status`. |
| Top selling products | Over last `days` (default 30), non-cancelled orders since `now-days*ONE_DAY_MS`; aggregate by `productId`: `units+=l.qty`, `revenue+=l.qty*l.price`, `orders+=1`; filter missing products; sort by revenue desc; slice limit. | `orders[*].createdAt,status,lines[*].productId,qty,price`, `products`. |
| Material on order | For POs with `status==='sent'||'partial'`, sum `(l.qty - l.received)` for matching `materialId`. | `pos[*].status,lines[*].materialId,qty,received`. |

## File uploads

- No `<input type="file">`, `type="file"`, drag-drop upload, multipart upload UI, or file-picker workflow was found in `src/` by scan.
- `src/core/api/apiClient.ts` omits `Content-Type` when `options.body instanceof FormData`, indicating FormData transport support in the client wrapper, but no active upload feature was observed using it.
- `src/ui/prompt-dialog.ts` builds `FormData` from prompt form fields for dialog values; this is not file upload.
- Review UI references image URLs as external/display fields (`review-photo-thumb`, full preview) in `src/features/reviews/subtabs/all-reviews-subtab.ts`; no upload control was observed. ⚠️ UNCLEAR: backend contract for review photo/attachment upload, storage, validation, moderation, and CDN/URL format.
- `upload` icon strings exist in `src/main.ts` and `src/utils/icons.ts`; icon presence alone is not an upload flow. ⚠️ UNCLEAR: whether any future/hidden upload action is intended.
- Help tickets, product images, category assets, documents, invoices, and CSV import are UI/content areas where uploads are commonly expected, but no file input/handler was observed. ⚠️ UNCLEAR: backend contracts for attachments/imports/media upload if these features become backend-backed.

## Global features

| Global feature | Observed behavior | Evidence |
|---|---|---|
| Auth/session gate | Router/bootstrap checks `Vels:token` length > 20; unauthenticated routes rewrite to `/login`; authenticated `/login` rewrites to `/dashboard/overview`. API client sends Bearer token and handles 401 by clearing session keys and redirecting to `/login`, except `/auth/login` and `/auth/admin/login`. | `src/core/router.ts`, `src/main.ts`, `src/core/api/apiClient.ts`, `PHASE 2 → Login`, `PHASE 1 → Tech stack, Full route map and Sidebar / menu structure`. |
| Login/auth API | Unified login plus admin/dashboard login endpoints; profile/session endpoints; local session persistence. | `src/core/api/authService.ts`. |
| Sign-out | `Nd()` attempts `fetch('/api/v1/auth/logout', ...)` with Bearer token when present, then clears local session keys and navigates to `/login`. Separate from `authService.logout()` which calls `/auth/logout`. | `src/main.ts` `Nd()`; `src/core/api/authService.ts`. |
| Finder / command search | Finder UI (`#finder`, `#finder-q`, `#finder-list`) exists; keyboard shortcuts include Cmd/Ctrl+K and `/` behavior in audited/main UI; search indexes routes/entities and navigates. | `src/main.ts` finder/shortcut sections; `PHASE 1 → Tech stack, Full route map and Sidebar / menu structure`. |
| Notifications / bell | In-app notices/alerts/bell UI and notice store model; dashboard alerts summary and notifications surfaces. | `src/main.ts`, `src/types/store.ts`, `src/types/common.ts`, dashboard audits. |
| Theme/accent/sidebar | Theme persisted in `Vels:theme` (light/dark/system behavior in main), accent in `Vels:accent`, sidebar state in `Vels:side`; theme bootstrapped pre-paint in `index.html` per core audit. | `src/main.ts`, `PHASE 1 → Tech stack, Full route map and Sidebar / menu structure`. |
| CSV exports | Client-side CSV export via `hl()` Blob download: stock `Pu()`, orders `Fu()`, movements `Iu()`; toasts "exported as CSV". No backend export endpoint observed. | `src/main.ts` `hl/Pu/Fu/Iu`. |
| Shortcuts / quick actions | Keyboard shortcuts modal, command-like quick actions, quick-create flows (order/PO/batch/move/count/customer/invite teammate), navigation shortcuts. | `src/main.ts` shortcut/quick-create sections. |
| Global store | Proxy store in `src/core/store.ts` with `Vels:data:v2` persistence, 250ms debounced save, slice subscriptions. `src/main.ts` also contains parallel/legacy store logic. ⚠️ UNCLEAR: canonical runtime source of truth due to duplication. | `src/core/store.ts`, `src/main.ts`, `PHASE 1 → Tech stack, Full route map and Sidebar / menu structure`. |
| Persisted keys (observed) | `Vels:data:v2`, `Vels:token`, `Vels:active_user`, `Vels:user_type`, `Vels:signedout`, `Vels:theme`, `Vels:side`, `Vels:accent`, `Vels:lockout` (sessionStorage), `Vels:coupons`, `Vels:discounts`, `Vels:dealer_schemes`, `Vels:banners`, `vels_agro_reviews_v1`, `vels_agro_feedback_v1`; additional feature keys observed: `Vels:stockist-view`, `Vels:categories`, `Vels:subcategories`, `Vels:compatibility`, `Vels:machinery_models`, `Vels:dealers`, `Vels:dealer_transfers`, `Vels:dealer_counts`, `Vels:farmers`. | grep across `src/`; `main.ts`, feature data files, auth/login/store files. |

## ⚠️ Unclear / missing items

- ⚠️ UNCLEAR: Canonical backend contracts for most UI actions: feature audits and scans show local/mock/store-driven behavior; except observed auth/team endpoints and hardcoded logout, endpoints in the Master API "Suggested/inferred" section are suggestions only.
- ⚠️ UNCLEAR: `src/main.ts` contains a parallel running router/store/UI implementation alongside `src/core/router.ts`/`src/core/store.ts`; canonical runtime source of truth for routing, persistence, and global behavior is ambiguous.
- ⚠️ UNCLEAR: `src/core/api/apiClient.ts` 401 redirect excludes `/auth/login` and `/auth/admin/login` but not `/auth/dashboard/login`; confirm intended 401 handling for dashboard login.
- ⚠️ UNCLEAR: Sign-out contract is duplicated/inconsistent: `authService.logout()` calls `POST /auth/logout`, while `main.ts` `Nd()` hardcodes `POST /api/v1/auth/logout`.
- ⚠️ UNCLEAR: Settings billing route exposure: `ROUTES_CONFIG` in `src/core/router.ts` has no `billing` subtab, but `src/features/settings/settings.ts` supports `billing`, `openInvoiceDrawer`, and `/settings/billing/:id` deep-link behavior.
- ⚠️ UNCLEAR: `exportDataBackup` is aliased to `bs` in `src/main.ts` (location lookup/helper behavior observed), while name suggests backup export; no confirmed data-backup export contract.
- ⚠️ UNCLEAR: File upload/media contracts: no file inputs found; backend needs for review photos/attachments, product/category images, help-ticket attachments, documents/imports, and storage/validation are unknown.
- ⚠️ UNCLEAR: RBAC enforcement boundary: backend RBAC endpoints exist for roles/users, but UI-side permission gating coverage across routes/actions is incomplete/unclear.
- ⚠️ UNCLEAR: Entity identity/field mapping between frontend models and backend DB (snake_case/casing, IDs, enums, timestamps, money units, nullable fields) requires backend confirmation before implementation.
- ⚠️ UNCLEAR: Dynamic detail routes may be client-only deep links in places; backend detail endpoints, authorization, and 404/empty-state contracts are not observed.
- ⚠️ UNCLEAR: Promotions, dealers, categories, reviews, farmers, and some settings data are persisted in localStorage/feature-local stores; backend ownership, migration, and source-of-truth contracts are missing.
- ⚠️ UNCLEAR: CSV exports are client-side Blob downloads only; if server-side audit/export is required, endpoint/auth/format contracts are needed.
- ⚠️ UNCLEAR: Notification/read-state persistence and delivery model (local only vs backend-synced) is not confirmed.
- ⚠️ UNCLEAR: Help center content source (static/local vs CMS/API) and ticket lifecycle backend contract are not confirmed.
- ⚠️ UNCLEAR: Dashboard/analytics aggregate APIs should be server-authoritative for production; current metric calculations are client-side over store data and may not match backend definitions.

---

## Completeness Checklist

| Check | Result |
|---|---|
| Total routes found in `src/core/router.ts` `ROUTES_CONFIG` | 42 canonical parent/sub route entries across 14 parent routes, including `/login` |
| Parent routes found | 14: `dashboard`, `categories`, `products`, `orders`, `purchasing`, `warehouses`, `dealers`, `promotions`, `reviews`, `analytics`, `customers`, `settings`, `help`, `login` |
| Alias routes found | 5 alias families: `/payments`, `/shipments`, `/offers`, `/farmers`, `/ratings`; each also accepts `/<alias>/<rest>` and is canonicalized by `parseRoute` and the local `Gu()` parser |
| Dynamic detail/drawer route patterns found | 15: `/products/item/:id`, `/products/batches/:id`, `/orders/all/:id`, `/orders/board/:id`, `/orders/returns/:id`, `/warehouses/locations/:id`, `/warehouses/counts/:id`, `/customers/farmers/:id`, `/customers/stockists/:id`, `/customers/shoppers/:id`, `/purchasing/orders/:id`, `/purchasing/suppliers/:id`, `/purchasing/materials/:id`, `/settings/billing/:id`, `/settings/team/:id` |
| Total pages documented | 50: Login; Dashboard Overview, Activity, Alerts; Analytics Overview, Sales, Stock; Products Catalog, Product Item Detail, Products Batches; Categories Main, Sub-categories, Brand Compatibility; Dealers Locations, Transfers, Counts; Purchasing Purchase orders, Suppliers, Materials; Warehouses Locations, Transfers, Cycle counts; Settings Account, Company, Team & roles, Billing, Notifications; Customers Farmers, Stockists, Shoppers; Reviews All Reviews, Product Ratings, Customer Feedback; Help Help center, My tickets; Orders All Orders, Order Detail Drawer, Order Board, Returns & RMA, Payment Management & Audit, Courier & Shipment Logistics; Promotions Coupon Codes, Product & Category Offers, Dealer Special Schemes, Banners & Featured; plus Order Invoice, Cancel Order, Edit Logistics, Warranty Return / Replacement, and Change Dispatch Status modals |
| Canonical routes without a documented page | 0 |
| Pages documented beyond canonical `ROUTES_CONFIG` entries | 8: `/products/item/:id` dynamic product-detail page; `/settings/billing` and `/settings/billing/:id` feature-declared billing subtab (⚠️ UNCLEAR: not declared in `ROUTES_CONFIG`); Order Detail Drawer; GST Invoice / Advance Payment Receipt / Delivery Challan modal; Cancel Order modal; Edit Logistics modal; Warranty Return / Replacement modal; Change Machinery Dispatch Status modal |
| Aliases documented | 5 of 5: `/payments` → `/orders/payments`, `/shipments` → `/orders/shipments`, `/offers` → `/promotions/coupons`, `/farmers` → `/customers/farmers`, `/ratings` → `/reviews/products` |
| Dynamic detail/drawer routes documented | 15 of 15, either as dedicated page sections or as drawers/details inside their parent page sections |
| Orders subtabs documented | 5 of 5: `all`, `board`, `returns`, `payments`, `shipments` |
| Orders modals / drawers documented | 6 of 6: Order Detail Drawer, GST Invoice / Advance Payment Receipt / Delivery Challan, Cancel Order, Edit Logistics, Warranty Return / Replacement, Change Machinery Dispatch Status |
| Promotions subtabs documented | 4 of 4: `coupons`, `discounts`, `dealers`, `banners` |
| Settings subtabs documented | 5 of 5 implemented in `src/features/settings/settings.ts`: `account`, `company`, `team`, `billing`, `notifications`; `ROUTES_CONFIG` declares 4 and omits `billing` |
| Phase 2 page sections | 50 of 50 pages contain sections A through H |
| Phase 1 headings completed | Tech stack; folder structure tree (`src/` only); full route map; sidebar / menu structure |
| Phase 3 headings completed | Entity field tables; relationship summary; Mermaid page-flow chart; master API requirement list; dashboard aggregate queries; file uploads; global features; unclear / missing items |

No page, route, tab, modal, drawer, form, table, mock-data source, store key, or permission catalog item in `frontend/src` was skipped, abbreviated, or collapsed into a shorthand reference. All field names, state keys, `name` attributes, and suggested snake_case database columns are recorded verbatim where present; absent or ambiguous behaviour is marked with `⚠️ UNCLEAR: <reason>`.

