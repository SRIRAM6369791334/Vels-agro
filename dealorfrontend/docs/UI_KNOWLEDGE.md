# PHASE 1 – AUDIT

## Tech stack

| Item | Exact finding |
|---|---|
| React | Installed `react` **19.3.1**; `react-dom` **19.3.1**. `package.json` declares `^19.3.1`. |
| Router | `react-router-dom` **7.18.5** (`package.json` `^7.18.5`). `BrowserRouter` in `src/main.jsx`; `Routes`, `Route`, `Navigate`, `NavLink`, `Outlet`, `useLocation`, `useNavigate` used. |
| State management | **No external state library**. No Context, Redux, Zustand, MobX, `useReducer`, or server cache. Only React hooks `useState`, `useEffect`, `useRef`. Client persistence only through `localStorage` keys `Vels:theme`, `Vels:accent`, `Vels:side`. |
| UI library | **Absent**. Custom design system in `src/index.css` with CSS variables, `.bento-*`, `.vels-table`, `.modal-*`, `.kpi`, `.db-*`, `.st-*` classes. `src/App.css` is unused Vite template CSS. |
| Icon library | `lucide-react` **1.72.0** (`package.json` `^1.72.0`). |
| Charts | `recharts` **3.10.1** (`package.json` `^3.10.1`): `BarChart`, `Bar`, `AreaChart`, `Area`, `PieChart`, `Pie`, `Cell`, `XAxis`, `YAxis`, `CartesianGrid`, `Tooltip`, `Legend`, `ResponsiveContainer`. |
| Animation | `gsap` **3.15.1** (`package.json` `^3.15.1`) plus `gsap/Flip` registered in `src/motion.js`. Utilities: `transitionTheme`, `slidePill`, `bindMagnetic`, `initLiftAnimations`, `animateCards`, `animateRows`, `animateCounter`, `Counter`, `animateSplitTitle`, `playHaptic`, `animatePulse`, `animatePop`, `animateTitle`, `flashElement`, `splitText`. |
| Form library | **Absent**. Native `<form>`, `<input>`, `<select>`, `required`, `min`, `defaultValue`, `type="email"`, `type="number"`, `type="color"`. No `name` attributes on form controls. |
| HTTP library | **Absent**. No `fetch`, `axios`, `XMLHttpRequest`, WebSocket, or API base URL anywhere in `src/`. `vite.config.js` has no proxy. All data is hardcoded in component state. |
| Build tooling | Vite **8.3.8** installed (`package.json` `^8.3.6`), `@vitejs/plugin-react` **6.3.0** installed (`package.json` `^6.1.2`), `oxlint` **1.93.0** installed (`package.json` `^1.90.0`). |
| Font | Google Fonts Urbanist weights 400, 500, 600, 700, 800 loaded in `index.html`. |
| Entry HTML | `index.html` sets `<html lang="en" data-theme="light">`, title `Vels — Dealer & Mechanic Portal`, theme-color `#eef0ec`, and an inline pre-paint script restoring `Vels:theme` and `Vels:side` from `localStorage`. |

## Folder structure tree (`src/` only)

```text
src/
├── App.css
├── App.jsx
├── index.css
├── main.jsx
├── motion.js
├── assets/
│   ├── hero.png
│   ├── react.svg
│   └── vite.svg
├── layouts/
│   └── DashboardLayout.jsx
└── pages/
    ├── Customers.jsx
    ├── Dashboard.jsx
    ├── Login.jsx
    ├── Orders.jsx
    ├── Referrals.jsx
    ├── Reports.jsx
    └── Settings.jsx
```

Static public assets referenced by the UI, outside `src/`: `/brand/vels_logo_512.png`, `/brand/tractor_bg.jpg`, `/brand/cat_spares.jpg`, `/brand/cat_tractor.jpg`, `/brand/cat_harvester.jpg`, `/favicon.svg`, `/icons.svg`.

## Full route map

| # | Route path | Page component | Layout | Auth required? | Role |
|---|---|---|---|---|---|
| 1 | `/login` | `Login` | None | No | UI role selector only: `dealer` or `mechanic`. No authorization check; submit navigates to `/`. |
| 2 | `/` | `Dashboard` (index route) | `DashboardLayout` | No | No route role gating. Dashboard has local `roleMode` = `dealer` or `mechanic`. |
| 3 | `/customers` | `Customers` | `DashboardLayout` | No | No route role gating. Data includes KYC/status labels, not roles. |
| 4 | `/orders` | `Orders` | `DashboardLayout` | No | No route role gating. |
| 5 | `/reports` | `Reports` | `DashboardLayout` | No | No route role gating. |
| 6 | `/referrals` | `Referrals` | `DashboardLayout` | No | No route role gating. Referral code holder roles are display strings only. |
| 7 | `/settings` | `Settings` | `DashboardLayout` | No | No route role gating. UI displays `Admin`, `Tier 1`, `Principal Dealer & Super Administrator` as labels only. |
| 8 | `*` | `<Navigate to="/" replace />` | None | No | None. |

## Sidebar / menu structure

### Top header rail (`navItems`, `src/layouts/DashboardLayout.jsx`)

Parent → child, exact labels and icons:

- Top header brand `Vels / Dealer & Mechanic Hub` → `/`, icon image `/brand/vels_logo_512.png`
- Top header tabs:
  - `Dashboard` → `/`, icon `LayoutDashboard`, count none
  - `Customers` → `/customers`, icon `Users`, count `7`
  - `Orders` → `/orders`, icon `ShoppingCart`, count `4`
  - `Reports` → `/reports`, icon `BarChart3`, count none
  - `Referrals` → `/referrals`, icon `Gift`, count none
- Left navigation rail:
  - Theme switcher:
    - `Light` / `aria-label="Light mode"`, icon `Sun`
    - `Dark` / `aria-label="Dark mode"`, icon `Moon`
  - Same five `navItems` as top tabs with icons `LayoutDashboard`, `Users`, `ShoppingCart`, `BarChart3`, `Gift`; counts `7` and `4` on Customers and Orders
  - `Settings` → `/settings`, icon `Settings`
  - Rail footer:
    - `Collapse` when expanded, icon `PanelLeftClose`
    - `Expand` when collapsed, icon `PanelLeftOpen`
    - `Sign Out` → `/login`, icon `LogOut`, styled `var(--rose)`
- Mobile navigation drawer:
  - Drawer header: `Vels / Dealer & Mechanic Hub`, close button icon `X`
  - `Theme Mode`: `Light` icon `Sun`, `Dark` icon `Moon`
  - `Accent Color`: swatches `pine`, `ochre`, `cobalt`, `ocean`, `graphite`
  - Navigation: `Dashboard`, `Customers` count `7`, `Orders` count `4`, `Reports`, `Referrals`, `Settings`
  - Footer: `Sign Out`, icon `LogOut`

### Topbar / header actions

- `New` → `/orders`, icon `Plus`, class `magnetic`, title `Create New Order`
- `Search` → opens quick search modal, icon `Search`, keyboard hint `⌘K`; global handler also accepts `Ctrl+K`
- Settings gear → `/settings`, icon `Settings`, title `Settings & Dealership Configuration`
- Notifications bell, icon `Bell`, `dot-badge`; click calls `alert('All shipments & mechanic payouts are up to date.')`
- User pill `VP / Vels Partner / Dealer & Mech. Hub`, icon `ChevronDown`; dropdown contains:
  - Header `Vels Agro Partner`, `dealer.hub@velsagro.com`
  - `Settings & Preferences` → `/settings`, icon `Settings`
  - `Switch to Light Mode` or `Switch to Dark Mode`, icons `Moon` or `Sun`
  - `Accent Theme`, label `Accent Theme`, swatches `pine`, `ochre`, `cobalt`, `ocean`, `graphite`, icon `Check`
  - `Sign Out` → `/login`, icon `LogOut`

### Quick search modal

Opened by `Search` button or `⌘K` / `Ctrl+K`; closed by `Escape`, overlay click, or choosing a row. Input placeholder exactly `Jump to customers, orders, reports or referrals...`; ⚠️ UNCLEAR: the input has `autoFocus` but no `value`, `onChange`, or filtering state, so typing does not filter results.

Static jump rows:

- `Search Onboarded Customers & Fleets`, icon `Users` → `/customers`
- `Track Orders & Spare Parts Dispatches`, icon `ShoppingCart` → `/orders`
- `Mechanic Referral Codes & Payouts`, icon `Gift` → `/referrals`
- `Dealership & Workshop Settings`, icon `Settings` → `/settings`

---

# PHASE 2 – PAGE-WISE DETAIL

### Page: Login

- Route: `/login`
- File: `src/pages/Login.jsx`
- Purpose: role-selector sign-in screen; submitting the form prevents default and navigates to `/` without checking credentials.
- Entity / Module: Auth / partner account.
- Page type: Auth

#### A. Content Sections

1. `.vels-login-page` full-viewport auth shell.
2. `.vels-login-bg` Ken-Burns photographic background using `/brand/tractor_bg.jpg`; CSS animation `loginKenBurns` 30s infinite alternate.
3. `.vels-login-scrim` ambient dual scrim layer with gradients and blur.
4. `.vels-login-card` glass card, max width 440px.
5. Brand mark: `/brand/vels_logo_512.png`, title `Vels Agro Machinery`; subtitle `Authorized Dealer Portal` when `role === 'dealer'`, `Certified Mechanic Partner Hub` when `role === 'mechanic'`.
6. Dual role selector:
   - `Dealer Sign In`, icon `Store`
   - `Mechanic Hub`, icon `Wrench`
7. Sign-in form:
   - `Partner Registered Email`, icon `Mail`, placeholder `dealer.operations@velsagro.com` for dealer and `mechanic.partner@velsagro.com` for mechanic
   - `Security Password`, icon `Lock`, placeholder `Enter your security password`, show/hide icon `Eye` / `EyeOff`
   - `Remember on this terminal` checkbox, `defaultChecked`
   - `Forgot Code?` link
   - Submit `Access Dealer Portal` or `Access Mechanic Network`, icon `ArrowRight`
8. Security badge: icon `ShieldCheck`, text `Protected by Vels Enterprise Security Core`.

#### B. Input Fields

| Field label | Code key | Type | Required? | Validation seen (min/max/regex/email) | Options source (static list / another entity) | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Role selector `Dealer Sign In` / `Mechanic Hub` | `role` via `setRole` | Button toggle state, values `'dealer' \| 'mechanic'` | No | None | Static list in file | `'dealer'` | `users.role` ENUM('dealer','mechanic') |
| Partner Registered Email | `email` via `setEmail` | `<input type="email">`; no `name` attribute | Yes, `required` | Native email format only; no regex, no min/max | Static placeholder only | `''` | `users.email` VARCHAR(255) |
| Security Password | `password` via `setPassword` | `<input type={showPassword ? 'text' : 'password'}>`; no `name` attribute | Yes, `required` | None | Static placeholder only | `''` | `users.password_hash` VARCHAR(255) |
| Password visibility toggle | `showPassword` via `setShowPassword` | Button toggle | No | None | Static | `false` | Not persisted |
| Remember on this terminal | no React state; `<input type="checkbox" defaultChecked>` | Checkbox | No | None | Static | Checked | `user_sessions.remember_me` BOOLEAN |
| Forgot Code? | no input | Anchor with `preventDefault` + `alert` | No | None | Static helpdesk number | Not applicable | `password_reset_requests.id` UUID if implemented |

#### C. Tables / Lists

No tables or lists on this page. No search fields, filters, sort options, pagination, row actions, or bulk actions.

#### D. Buttons & Actions

| Button | What it does in UI | Required backend action |
|---|---|---|
| `Dealer Sign In` | `setRole('dealer')`; changes subtitle, email placeholder, and submit label | None |
| `Mechanic Hub` | `setRole('mechanic')`; changes subtitle, email placeholder, and submit label | None |
| `Eye` / `EyeOff` inside password field | `setShowPassword(!showPassword)` | None |
| `Forgot Code?` | `alert('Please reach out to Vels Agro Central Helpdesk: +91 422 2490000')` | `POST /auth/forgot-password` if implemented |
| `Access Dealer Portal` / `Access Mechanic Network` | `e.preventDefault()` then `navigate('/')` | `POST /auth/login` with `email`, `password`, `role`; return token/session |
| `Remember on this terminal` | Native checkbox only; ⚠️ UNCLEAR: no state read anywhere | Persist `remember_me` server-side or in secure storage if implemented |

#### E. Navigation / Links

| Direction | Detail |
|---|---|
| Links TO | Submit navigates to `/` only. |
| Reached FROM | `Sign Out` in user dropdown, rail footer, and mobile drawer of `DashboardLayout`; also direct URL `/login`. |
| Params passed | None. No query string. No state passed through `navigate('/')`. |

#### F. Relations

- `role` affects only display strings in this page. It is not forwarded to `Dashboard`, `DashboardLayout`, or any backend.
- `email` and `password` are not linked to any user entity in code.

#### G. Mock Data Found

No mock array exists. Literal state shape in `Login.jsx`:

```json
{ "role": "dealer", "email": "", "password": "", "showPassword": false }
```

Literal representative static strings:

```json
{
  "dealerPlaceholder": "dealer.operations@velsagro.com",
  "mechanicPlaceholder": "mechanic.partner@velsagro.com",
  "passwordPlaceholder": "Enter your security password",
  "helpdeskAlert": "Please reach out to Vels Agro Central Helpdesk: +91 422 2490000"
}
```

#### H. Permissions / Roles visible in UI

- Role labels: `Dealer Sign In`, `Mechanic Hub`, `Authorized Dealer Portal`, `Certified Mechanic Partner Hub`.
- ⚠️ UNCLEAR: no permission check exists. Both roles navigate to the same `/` route and see identical pages.

---

### Page: Dashboard

- Route: `/`
- File: `src/pages/Dashboard.jsx`
- Purpose: operational snapshot with KPIs, inventory chart, sales gauge, activity feed, alerts, and top-moving spares.
- Entity / Module: Dashboard aggregation across customers, orders, referrals, inventory, and spares.
- Page type: Dashboard

#### A. Content Sections

1. Welcome banner `.db-hello`:
   - Live clock `currentTime`, initial fallback `Wed, 14 Nov • 11:05 AM`, updated every 1000ms via `toLocaleDateString('en-IN', { weekday, day, month, hour, minute })`
   - Title `Welcome back, Vels Partner!`
   - Subtitle `Here is your live operations snapshot across authorized dealerships and certified mechanic networks.`
   - Role perspective switcher: `Dealer Hub` icon `Store`, `Mechanic Network` icon `Wrench`
   - Actions: `New Order` → `/orders`, icon `Plus`; `Onboard Farmer` → `/customers`, icon `Users`
2. KPI 1 `Total Farm Fleets`, icon `Users`, value `318`, badge `+12 this week`, note `94% active KYC verified`, SVG sparkline class `chart__line--teal`, link → `/customers`.
3. KPI 2 `Gross Turnover (MTD)`, icon `TrendingUp`, value `842950` for dealer and `124680` for mechanic, delta `+24.8%` icon `TrendingUp`, note `vs preceding 30-day billing cycle`, SVG sparkline class `chart__line--pine`, link → `/reports`.
4. KPI 3 `Mechanic Rewards Pool`, icon `Gift`, value `42140`, badge `42 Partners`, note `5.0% flat tier auto-reconciled`, SVG sparkline class `chart__line--ochre`, link → `/referrals`.
5. Chart card `Spares Inventory & Fulfillment Statistics`, tag `Fiscal H2 2026`:
   - Legend toggle buttons `Stock In`, `Dispatched`, `Turnover (₹k)`
   - Recharts `BarChart` using `monthlyInventoryData` with `month`, `stockIn`, `stockOut`, `turnover`
   - `CustomBarTooltip` header `${label} 2026 • Performance`; `turnover` shown as `₹${value}k`, other series as `${value} units`
   - Footer text `Net spare parts dispatch velocity is up by +15.4% across all 6 Tamil Nadu agro corridors.`
6. Card `Sales Target & Realization`:
   - `On Track` link → `/reports`
   - Semi-circular gauge `84.3%`, label `Monthly Quota`, tag `₹8.43L / ₹10L Goal`
   - Figures `Number of Sales` = `168`, `Total Revenue` = `₹842,950`
   - Goal strip `<b>84.3%</b> of ₹10,00,000 monthly sales quota achieved.` icon `Sparkles`
7. Card `Recent Activities`, header link `View All` → `/reports` is not correct: exact code links to `/orders`:
   - `Order ORD-98214 Dispatched` / `Front Brake Disc (x4) to Raja Transports` / `12m ago` / icon `Truck`
   - `Farmer Customer Onboarded` / `Selvam Agro Farms • Salem Corridor` / `45m ago` / icon `Users`
   - `Mechanic Reward Credited` / `₹710 paid to Mech. Ramesh via UPI` / `2h ago` / icon `Gift`
   - `New Bulk Order Placed` / `Annamalai Logistics • 50L Engine Oil` / `4h ago` / icon `ShoppingCart`
8. Card `Alerts & Action Required`, tag `3 Pending`, each row has `onClick={() => navigate(al.link)}`:
   - `Pending KYC Verification` / `Murugan Transport • Needs RC document review` / tag `Review` / link `/customers` / icon `ShieldCheck`
   - `9 Orders Awaiting Packing` / `SIDCO Warehouse Depot • Stage 1 Dispatch` / tag `Pack` / link `/orders` / icon `Package`
   - `Low Stock: Harvester Belts` / `Stock count: 4 units left in inventory` / tag `Reorder` / link `/orders` / icon `AlertCircle`
9. Card `Top Moving Spares`, subtitle `Last 30 days by gross revenue`, header link `Analytics` → `/reports`:
   - `Front Brake Disc Assembly 4WD` / `Tractor Spares` / `42 units` / `₹1,76,400` / `/brand/cat_spares.jpg`
   - `Ceramic Clutch Plate 310mm` / `Transmission` / `18 units` / `₹3,33,000` / `/brand/cat_tractor.jpg`
   - `Tractor Engine Oil 15W40 (50L)` / `Fluids & Lubricants` / `29 units` / `₹2,87,100` / `/brand/cat_harvester.jpg`

#### B. Input Fields

| Field label | Code key | Type | Required? | Validation seen (min/max/regex/email) | Options source (static list / another entity) | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Perspective switcher `Dealer Hub` / `Mechanic Network` | `roleMode` via `setRoleMode` | Button toggle state, `'dealer' \| 'mechanic'` | No | None | Static list | `'dealer'` | `user_preferences.dashboard_role_mode` VARCHAR(16) |
| Chart legend `Stock In` | `activeSeries.in` via `setActiveSeries` | Boolean button toggle | No | None | Static | `true` | `user_preferences.show_stock_in` BOOLEAN |
| Chart legend `Dispatched` | `activeSeries.out` via `setActiveSeries` | Boolean button toggle | No | None | Static | `true` | `user_preferences.show_stock_out` BOOLEAN |
| Chart legend `Turnover (₹k)` | `activeSeries.value` via `setActiveSeries` | Boolean button toggle | No | None | Static | `true` | `user_preferences.show_turnover` BOOLEAN |

No text inputs, selects, modals, or forms on this page.

#### C. Tables / Lists

| List | Exact column / field keys shown | Search | Filters | Sort | Pagination | Row actions |
|---|---|---|---|---|---|---|
| `monthlyInventoryData` chart rows | `month`, `stockIn`, `stockOut`, `turnover` | None | Legend toggles `activeSeries.in`, `activeSeries.out`, `activeSeries.value` | None | None | Tooltip on hover |
| Recent Activities rows | `title`, `sub`, `time`, `icon`, `tone` | None | None | None | None | None; rows are not clickable |
| Alerts rows | `title`, `sub`, `tag`, `link`, `icon`, `tone` | None | None | None | None | Whole row navigates via `navigate(al.link)` |
| Top Moving Spares rows | `name`, `category`, `sales`, `revenue`, `thumb` | None | None | None | None | None |

#### D. Buttons & Actions

| Button | What it does in UI | Required backend action |
|---|---|---|
| `Dealer Hub` | `setRoleMode('dealer')`; sets turnover KPI to `842950` | `GET /dashboard/kpis?role=dealer` |
| `Mechanic Network` | `setRoleMode('mechanic')`; sets turnover KPI to `124680` | `GET /dashboard/kpis?role=mechanic` |
| `New Order` | `<Link to="/orders">` | `GET /orders` |
| `Onboard Farmer` | `<Link to="/customers">` | `GET /customers` |
| KPI `Total Farm Fleets` card | `<Link to="/customers">` | `GET /customers` |
| KPI `Gross Turnover (MTD)` card | `<Link to="/reports">` | `GET /reports` |
| KPI `Mechanic Rewards Pool` card | `<Link to="/referrals">` | `GET /referrals` |
| `Stock In` legend | Toggles `activeSeries.in` | `GET /dashboard/inventory-movement?series=stock_in` |
| `Dispatched` legend | Toggles `activeSeries.out` | `GET /dashboard/inventory-movement?series=stock_out` |
| `Turnover (₹k)` legend | Toggles `activeSeries.value` | `GET /dashboard/inventory-movement?series=turnover` |
| `On Track` | `<Link to="/reports">` | `GET /reports` |
| `View All` in Recent Activities | `<Link to="/orders">` | `GET /orders` |
| Alert row `Review` | `navigate('/customers')` | `GET /customers?status=pending` |
| Alert row `Pack` | `navigate('/orders')` | `GET /orders?status=processing` |
| Alert row `Reorder` | `navigate('/orders')` | `GET /spare-parts/low-stock` |
| `Analytics` in Top Moving Spares | `<Link to="/reports">` | `GET /reports?tab=orders` |

#### E. Navigation / Links

| Direction | Detail |
|---|---|
| Links TO | `/orders` from `New Order`, KPI none, `View All`, alert `Pack`, alert `Reorder`; `/customers` from `Onboard Farmer`, KPI `Total Farm Fleets`, alert `Review`; `/reports` from KPI `Gross Turnover`, `On Track`, `Analytics`; `/referrals` from KPI `Mechanic Rewards Pool`. |
| Reached FROM | Top header tab `Dashboard`, rail `Dashboard`, mobile drawer `Dashboard`, brand link `/`, wildcard redirect `*`, and `/login` submit. |
| Params passed | None. All links are plain paths without query strings or route state. |

#### F. Relations

- `Total Farm Fleets` relates to `Customers` entity; value `318` is hardcoded and not derived from the 7-record `Customers` mock list.
- `Gross Turnover (MTD)` relates to `Orders` and `Reports`; `roleMode` selects between dealer and mechanic turnover values.
- `Mechanic Rewards Pool` relates to `Referrals` codes and `Settings` payout balances.
- `monthlyInventoryData` relates to spares inventory and order dispatch data.
- Recent Activities references order id `ORD-98214`, customer names `Raja Transports`, `Selvam Agro Farms`, `Annamalai Logistics`, mechanic `Mech. Ramesh`.
- Alerts reference `Murugan Transport`, `SIDCO Warehouse Depot`, and spare `Harvester Belts`.
- Top Moving Spares images are static paths in `/brand/`.

#### G. Mock Data Found

`src/pages/Dashboard.jsx` constant `monthlyInventoryData`:

```json
[
  { "month": "Jun", "stockIn": 120, "stockOut": 98, "turnover": 420 },
  { "month": "Jul", "stockIn": 145, "stockOut": 110, "turnover": 490 },
  { "month": "Aug", "stockIn": 160, "stockOut": 135, "turnover": 580 },
  { "month": "Sep", "stockIn": 175, "stockOut": 152, "turnover": 640 },
  { "month": "Oct", "stockIn": 195, "stockOut": 178, "turnover": 730 },
  { "month": "Nov", "stockIn": 215, "stockOut": 198, "turnover": 843 }
]
```

Inline Recent Activities array shape. `icon` is a lucide-react component reference, not serializable JSON:

```json
[
  { "title": "Order ORD-98214 Dispatched", "sub": "Front Brake Disc (x4) to Raja Transports", "time": "12m ago", "icon": "Truck", "tone": "var(--teal)" },
  { "title": "Farmer Customer Onboarded", "sub": "Selvam Agro Farms • Salem Corridor", "time": "45m ago", "icon": "Users", "tone": "var(--primary)" },
  { "title": "Mechanic Reward Credited", "sub": "₹710 paid to Mech. Ramesh via UPI", "time": "2h ago", "icon": "Gift", "tone": "var(--ochre)" },
  { "title": "New Bulk Order Placed", "sub": "Annamalai Logistics • 50L Engine Oil", "time": "4h ago", "icon": "ShoppingCart", "tone": "var(--sky)" }
]
```

Inline Alerts array shape:

```json
[
  { "title": "Pending KYC Verification", "sub": "Murugan Transport • Needs RC document review", "tag": "Review", "link": "/customers", "icon": "ShieldCheck", "tone": "var(--warn)" },
  { "title": "9 Orders Awaiting Packing", "sub": "SIDCO Warehouse Depot • Stage 1 Dispatch", "tag": "Pack", "link": "/orders", "icon": "Package", "tone": "var(--primary)" },
  { "title": "Low Stock: Harvester Belts", "sub": "Stock count: 4 units left in inventory", "tag": "Reorder", "link": "/orders", "icon": "AlertCircle", "tone": "var(--bad)" }
]
```

Inline Top Moving Spares array shape:

```json
[
  { "name": "Front Brake Disc Assembly 4WD", "category": "Tractor Spares", "sales": "42 units", "revenue": "₹1,76,400", "thumb": "/brand/cat_spares.jpg" },
  { "name": "Ceramic Clutch Plate 310mm", "category": "Transmission", "sales": "18 units", "revenue": "₹3,33,000", "thumb": "/brand/cat_tractor.jpg" },
  { "name": "Tractor Engine Oil 15W40 (50L)", "category": "Fluids & Lubricants", "sales": "29 units", "revenue": "₹2,87,100", "thumb": "/brand/cat_harvester.jpg" }
]
```

#### H. Permissions / Roles visible in UI

- `roleMode` values `dealer` and `mechanic` are local UI state only. `mechanic` changes only the `Gross Turnover (MTD)` KPI value from `842950` to `124680`.
- No permission checks, no role-based hiding, no route guards.

---

### Page: Customers

- Route: `/customers`
- File: `src/pages/Customers.jsx`
- Purpose: list, search, filter, view, and onboard farmers and machinery fleets.
- Entity / Module: Customer / Fleet directory with mechanic referral attribution.
- Page type: List + Create + View

#### A. Content Sections

1. Header eyebrow `Customers / Fleet Directory`; title `Onboarded Farmers & Fleets Directory`.
2. Header actions `Export CSV`, `Onboard Customer`.
3. Four stat boxes:
   - `Total Onboarded` = `customers.length`
   - `Mechanic Driven` = `mechanicDrivenCount` and `mechanicDrivenPct`
   - `Active Spares Buyers` = `activeCount`
   - `Pending KYC Verification` = `pendingCount`
4. Table toolbar:
   - Search input placeholder `Search by farmer name, vehicle reg, phone...`
   - `statusFilter` select
   - `sourceFilter` select
5. Main table with 8 columns and empty state `No matching customer records found.`
6. Modal `CUSTOMER PROFILE DETAILS`:
   - Avatar initials, `selectedCustomer.name`, `selectedCustomer.id • selectedCustomer.location`, close `X`
   - Four tiles: `Farm / Organization`, `Contact Phone`, `Vehicle / Machinery`, `Attributed Partner`
   - Spend block: `Total Cumulative Spend` = `selectedCustomer.totalSpent`; `Dispatched Spares Orders` = `selectedCustomer.ordersCount completed`
   - Buttons `Dismiss`, `Contact Farmer`
7. Modal `ONBOARD NEW CUSTOMER`:
   - Title `Onboard New Farmer Customer`
   - Subtitle `Enter machinery fleet details & associate mechanic code`
   - Form fields listed in section B
   - Buttons `Cancel`, `Register & Onboard`

#### B. Input Fields

| Field label | Code key | Type | Required? | Validation seen (min/max/regex/email) | Options source (static list / another entity) | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Table search | `searchTerm` via `setSearchTerm` | `<input type="text">`, no `name` attribute | No | None; matches `name`, `company`, `phone`, `vehicleReg` case-insensitively for text fields | Static client-side filtering | `''` | Query param `search`, DB `customers.name/company/phone/vehicle_reg` |
| Verification status filter | `statusFilter` via `setStatusFilter` | `<select>` | No | None | Static options `all`, `active`, `pending`, `inactive` | `'all'` | `customers.status` VARCHAR(20) |
| Referral source filter | `sourceFilter` via `setSourceFilter` | `<select>` | No | None; filters by `referredBy.includes('Mech.')` or `referredBy.includes('Direct')` | Static options `all`, `mechanic`, `direct` | `'all'` | Derived from `customers.referred_by` or `referral_codes.code` |
| Farmer / Customer Name * | `formData.name` | `<input>`, text, no `name` attribute | Yes, `required` | None | Static free text | `''` | `customers.name` VARCHAR(150) |
| Farm / Hauler Company | `formData.company` | `<input>`, text | No | None | Static free text | `''` | `customers.company` VARCHAR(150) |
| Phone Number * | `formData.phone` | `<input>`, text, not `type="tel"` | Yes, `required` | None; no regex, no length | Static free text | `''` | `customers.phone` VARCHAR(30) |
| Email Address | `formData.email` | `<input type="email">` | No | Native email format only | Static free text | `''` | `customers.email` VARCHAR(255) |
| Machinery Registration No. * | `formData.vehicleReg` | `<input>`, text | Yes, `required` | None | Static free text | `''` | `customers.vehicle_reg` VARCHAR(50) |
| Agro Machinery Classification | `formData.vehicleType` | `<select>` | No | None | Static options: `Tractor 4WD / Harvester`, `Combine Harvester 60HP`, `Power Tiller & Sprayer`, `Heavy Tractor Trailer` | `'Tractor 4WD / Harvester'` | `customers.vehicle_type` VARCHAR(80) |
| Attributed Mechanic Referral | `formData.referredBy` | `<select>` | No | None | Static options: `Direct Dealer Onboarding`, `Mech. Ramesh (MECH-102)`, `Mech. Senthil (MECH-105)`, `Mech. Suresh (MECH-108)`, `Mech. Kumar (MECH-110)` | `'Direct Dealer Onboarding'` | `customers.referred_by` VARCHAR(120) or `customers.referral_code_id` UUID |
| Generated id | `id` in `newEntry` | Derived string `` `CUST-00${customers.length + 1}` `` | No | None | Generated locally | Not user input | `customers.id` VARCHAR(30) |
| Onboarded date | `onboardedDate` in `newEntry` | `new Date().toISOString().split('T')[0]` | No | None | Generated locally | Not user input | `customers.onboarded_date` DATE |
| Orders count | `ordersCount` in `newEntry` | Number | No | None | Generated locally | `0` | Derived from `orders` |
| Total spent | `totalSpent` in `newEntry` | Formatted string | No | None | Generated locally | `'₹0'` | Derived from `orders` as DECIMAL(12,2) |
| Status | `status` in `newEntry` | String | No | None | Static | `'active'` | `customers.status` VARCHAR(20) |
| `location` | `formData.location` | State key exists but no rendered input | No | None | None | `''` | `customers.location` VARCHAR(150) |

⚠️ UNCLEAR: `formData.location` is initialized and reset but never editable; newly onboarded customers receive `location: ''`.

#### C. Tables / Lists

| Exact column header | Exact code key / derivation | Search field | Filter | Sort | Pagination | Row actions |
|---|---|---|---|---|---|---|
| `Customer / Farm Name` | `cust.name`, `cust.company`, avatar from `cust.name.substring(0, 2).toUpperCase()` | `name`, `company` | `statusFilter`, `sourceFilter` | None | None | `Eye` button |
| `Contact Coordinates` | `cust.phone`, `cust.email` | `phone` | `statusFilter`, `sourceFilter` | None | None | `Eye` button |
| `Machinery & Registration` | `cust.vehicleReg`, `cust.vehicleType` | `vehicleReg` | `statusFilter`, `sourceFilter` | None | None | `Eye` button |
| `Referred Partner` | `cust.referredBy` | None | `sourceFilter` | None | None | `Eye` button |
| `Onboarded` | `cust.onboardedDate` | None | `statusFilter`, `sourceFilter` | None | None | `Eye` button |
| `Orders / Spend` | `cust.totalSpent`, `cust.ordersCount` | None | `statusFilter`, `sourceFilter` | None | None | `Eye` button |
| `Status` | `cust.status`: `active` → `Active Verified`, `pending` → `Pending KYC`, otherwise `Inactive` | None | `statusFilter` | None | None | `Eye` button |
| `Action` | `Eye` icon button | None | `statusFilter`, `sourceFilter` | None | None | Opens profile modal |

Bulk actions: none. Empty state: `No matching customer records found.` with `colSpan="8"`.

#### D. Buttons & Actions

| Button | What it does in UI | Required backend action |
|---|---|---|
| `Export CSV` | `playHaptic(e)` then `alert('Customer directory exported to CSV!')` | `GET /customers/export?format=csv` |
| `Onboard Customer` | `setShowAddModal(true)` | None until submit |
| Table search input | Updates `searchTerm`; local filter | `GET /customers?search={searchTerm}` |
| `All Verification Status` / `Active Accounts` / `Pending KYC` / `Inactive` select | Updates `statusFilter` | `GET /customers?status={statusFilter}` |
| `All Referral Sources` / `Mechanic Referred` / `Direct Dealer` select | Updates `sourceFilter` | `GET /customers?source={sourceFilter}` |
| `Eye` row button | `setSelectedCustomer(cust)` | `GET /customers/{id}` |
| Modal `X` | `setSelectedCustomer(null)` | None |
| `Dismiss` | `setSelectedCustomer(null)` | None |
| `Contact Farmer` | `alert('Connecting to farmer ' + selectedCustomer.phone)` | `POST /customers/{id}/contact` or telephony handoff |
| Add-modal `X` | `setShowAddModal(false)` | None |
| `Cancel` | `setShowAddModal(false)` | None |
| `Register & Onboard` | Checks `formData.name` and `formData.phone`; creates `newEntry`; prepends to `customers`; resets form | `POST /customers` with all `formData` keys plus generated metadata |

#### E. Navigation / Links

| Direction | Detail |
|---|---|
| Links TO | No `<Link>` or `navigate` out of this page. All navigation is through `DashboardLayout` header, rail, or mobile drawer. |
| Reached FROM | Dashboard KPI `Total Farm Fleets`, Dashboard alert `Review`, top header tab `Customers`, rail `Customers`, mobile drawer `Customers`, quick search row `Search Onboarded Customers & Fleets`. |
| Params passed | None. No route params or query strings. |

#### F. Relations

- `referredBy` references mechanics from `Referrals.jsx`: `MECH-102`, `MECH-105`, `MECH-108`, `MECH-110`; direct value is `Direct Dealer Onboarding`.
- `ordersCount` and `totalSpent` are derived from `Orders.jsx` by matching `customer` and `company`.
- `status: 'pending'` corresponds to Dashboard alert `Pending KYC Verification` for `Murugan Transport`.
- `vehicleType` is a static classification list used only here.

#### G. Mock Data Found

`src/pages/Customers.jsx` constant `initialCustomers`, 7 objects, exact keys:

```json
[
  { "id": "CUST-001", "name": "Karthik Raja", "company": "Raja Agro Transports", "phone": "+91 98402 11029", "email": "karthik.raja@gmail.com", "location": "Coimbatore, TN", "vehicleType": "Tractor 4WD / Harvester", "vehicleReg": "TN 38 CB 4590", "referredBy": "Mech. Ramesh (MECH-102)", "onboardedDate": "2026-11-02", "ordersCount": 8, "totalSpent": "₹1,42,800", "status": "active" },
  { "id": "CUST-002", "name": "Selvam Agro Farms", "company": "Selvam Green Logistics", "phone": "+91 94431 88201", "email": "contact@selvamfarms.in", "location": "Salem, TN", "vehicleType": "Power Tiller & Sprayer", "vehicleReg": "TN 30 BD 1022", "referredBy": "Direct Dealer Onboarding", "onboardedDate": "2026-10-24", "ordersCount": 14, "totalSpent": "₹3,84,500", "status": "active" },
  { "id": "CUST-003", "name": "Murugan Transport", "company": "Murugan Sugarcane Haulers", "phone": "+91 97890 44321", "email": "murugantransport@rediffmail.com", "location": "Madurai, TN", "vehicleType": "Heavy Tractor Trailer", "vehicleReg": "TN 58 AX 7712", "referredBy": "Mech. Senthil (MECH-105)", "onboardedDate": "2026-11-10", "ordersCount": 2, "totalSpent": "₹34,000", "status": "pending" },
  { "id": "CUST-004", "name": "Annamalai Logistics", "company": "Annamalai Agro Express", "phone": "+91 98940 76543", "email": "annamalai.fleet@outlook.com", "location": "Trichy, TN", "vehicleType": "Combine Harvester 60HP", "vehicleReg": "TN 45 CK 9901", "referredBy": "Mech. Ramesh (MECH-102)", "onboardedDate": "2026-09-18", "ordersCount": 26, "totalSpent": "₹6,90,400", "status": "active" },
  { "id": "CUST-005", "name": "Praveen Agro Works", "company": "Praveen Crop Services", "phone": "+91 98842 33410", "email": "praveen.autowork@gmail.com", "location": "Chennai, TN", "vehicleType": "Mini Tractor Rotary Tiller", "vehicleReg": "TN 02 BB 3110", "referredBy": "Mech. Suresh (MECH-108)", "onboardedDate": "2026-10-05", "ordersCount": 5, "totalSpent": "₹78,200", "status": "active" },
  { "id": "CUST-006", "name": "Sri Krishna Dairy Feeds", "company": "Krishna Dairy Farm", "phone": "+91 96551 22987", "email": "support@krishnadairy.com", "location": "Erode, TN", "vehicleType": "Silage Chopper & Loader", "vehicleReg": "TN 33 AF 1245", "referredBy": "Direct Dealer Onboarding", "onboardedDate": "2026-11-12", "ordersCount": 1, "totalSpent": "₹18,500", "status": "active" },
  { "id": "CUST-007", "name": "Velan Plantation Transport", "company": "Velan Infra Agro", "phone": "+91 94862 88711", "email": "velan.quarry@yahoo.com", "location": "Namakkal, TN", "vehicleType": "Heavy Tipper Hauler", "vehicleReg": "TN 28 CZ 8809", "referredBy": "Mech. Kumar (MECH-110)", "onboardedDate": "2026-08-15", "ordersCount": 0, "totalSpent": "₹0", "status": "inactive" }
]
```

#### H. Permissions / Roles visible in UI

- Status labels `Active Verified`, `Pending KYC`, `Inactive` are KYC/account states, not application roles.
- No role gating, no role labels, no permission checks.

---

### Page: Orders

- Route: `/orders`
- File: `src/pages/Orders.jsx`
- Purpose: spare parts order ledger with invoice/dispatch view and new-order creation.
- Entity / Module: Order, Order Item, customer attribution, mechanic commission.
- Page type: List + Create + View

#### A. Content Sections

1. Header eyebrow `Procurement / Spares Fulfillment`; title `Vels Spare Parts Order Ledger`.
2. Header actions `Export Manifest`, `Create Order`.
3. Four stat boxes:
   - `Active Ledger` = `orders.length`
   - `Total Realized Value` = `totalGrossRevenue`, sum of `numericTotal` for non-cancelled orders
   - `In Processing / Packing` = count of `fulfillmentStatus === 'processing'`
   - `Delivered & Cleared` = count of `fulfillmentStatus === 'delivered'`
4. Table toolbar:
   - Search placeholder `Search by Order ID, farmer, or spare part...`
   - `statusFilter` select
   - `monthFilter` select
5. Main table with 8 columns and empty state `No order records found matching your filters.`
6. Modal `ORDER INVOICE & DISPATCH TRACKER`:
   - Header `Vels Spares Invoice #{selectedOrder.id}`, `Booked on {selectedOrder.date}`, close `X`
   - Stepper: `RECEIVED / Verified`, `PACKED / Warehouse`, `IN TRANSIT / Logistics`, `DELIVERED / Farmer Sign`; colors depend on `fulfillmentStatus`
   - Blocks `Recipient Farmer` with `customer`, `company`, `phone`; `Dispatch Destination` with `deliveryAddress`
   - Items table columns `Agro Spare Description`, `Qty`, `Unit Rate`, `Amount`; amount computed as `it.qty * it.price`
   - Payout block `Mechanic Affiliate Attribution` = `mechanicName: mechanicCommission`; `Total Payable` = `totalAmount`
   - Buttons `Dismiss`, `Print Invoice` icon `Printer`
7. Modal `CREATE NEW ORDER`:
   - Title `Create New Spare Parts Order`
   - Subtitle `Dispatch genuine Vels agro parts to onboarded farmer`
   - Form fields in section B
   - Buttons `Cancel`, `Confirm Dispatch`

#### B. Input Fields

| Field label | Code key | Type | Required? | Validation seen (min/max/regex/email) | Options source (static list / another entity) | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Table search | `searchTerm` via `setSearchTerm` | `<input type="text">`, no `name` attribute | No | None; matches `id`, `customer`, `items[].name` | Static client-side filtering | `''` | Query param `search`, DB `orders.id/customers.name/order_items.name` |
| Dispatch status filter | `statusFilter` via `setStatusFilter` | `<select>` | No | None | Static options `all`, `processing`, `shipped`, `delivered`, `cancelled` | `'all'` | `orders.fulfillment_status` VARCHAR(20) |
| Billing month filter | `monthFilter` via `setMonthFilter` | `<select>` | No | None; hardcoded `date.startsWith('2026-11')` or `'2026-10'` | Static options `all`, `nov`, `oct` | `'all'` | Derived from `orders.date` |
| Select Registered Farmer / Farm * | uncontrolled `<select required>`, no state key, no `name` attribute | Select | Yes, `required` | None | Static options: empty `Select customer...`, `Karthik Raja`, `Selvam Agro Farms`, `Murugan Transport`, `Annamalai Logistics` | Empty first option | `orders.customer_id` UUID or `orders.customer` VARCHAR(150) |
| Spare Component Description * | uncontrolled `<input required>`, no state key, no `name` attribute | Text | Yes, `required` | None | Static free text | Empty | `order_items.name` VARCHAR(200) |
| Quantity | uncontrolled `<input type="number" defaultValue="1" min="1">` | Number | No | `min="1"` | Static | `'1'` | `order_items.qty` INT |
| Estimated Value (₹) | uncontrolled `<input>`, no `type`, no state key | Text | No | None | Static free text | Empty | `order_items.price` DECIMAL(12,2) |
| Payment Settlement Mode | uncontrolled `<select>`, no state key | Select | No | None | Static options with values `Paid`, `Credit`, `COD` | Browser default first option `Paid` | `orders.payment_status` VARCHAR(30) |
| Generated order id | `newOrd.id` | Derived string `` `ORD-98${orders.length + 220}` `` | No | None | Generated locally | Not user input | `orders.id` VARCHAR(30) |
| Generated date | `newOrd.date` | `new Date().toISOString().split('T')[0]` | No | None | Generated locally | Not user input | `orders.date` DATE |
| Generated total fields | `newOrd.totalAmount`, `newOrd.numericTotal` | Hardcoded strings/number | No | None | Static | `'₹14,500'`, `14500` | `orders.total_amount` DECIMAL(12,2) |

⚠️ UNCLEAR: the `onSubmit` handler ignores every form control value and always inserts the same hardcoded `newOrd` object with `customer: 'Karthik Raja'`, one item `Combine Harvester Belt Kit`, and `deliveryAddress: 'Main Agro Terminal, Coimbatore, TN'`.

#### C. Tables / Lists

| Exact column header | Exact code key / derivation | Search field | Filter | Sort | Pagination | Row actions |
|---|---|---|---|---|---|---|
| `Order Ref & Date` | `ord.id`, `ord.date` | `id` | `statusFilter`, `monthFilter` | None | None | `Eye` button |
| `Farmer Customer` | `ord.customer`, `ord.company` | `customer` | `statusFilter`, `monthFilter` | None | None | `Eye` button |
| `Spares Ordered` | `ord.items[0]?.name`, `+{ord.items.length - 1} items`, `ord.items.reduce((s, it) => s + it.qty, 0)` | `items[].name` | `statusFilter`, `monthFilter` | None | None | `Eye` button |
| `Total Value` | `ord.totalAmount` | None | `statusFilter`, `monthFilter` | None | None | `Eye` button |
| `Payment Term` | `ord.paymentStatus` | None | `statusFilter`, `monthFilter` | None | None | `Eye` button |
| `Fulfillment Stage` | `ord.fulfillmentStatus` | None | `statusFilter` | None | None | `Eye` button |
| `Mechanic Incentive` | `ord.mechanicCommission`, `ord.mechanicName` | None | `statusFilter`, `monthFilter` | None | None | `Eye` button |
| `Actions` | `Eye` icon button | None | `statusFilter`, `monthFilter` | None | None | Opens invoice modal |

Invoice modal nested table exact headers: `Agro Spare Description` → `it.name`; `Qty` → `it.qty`; `Unit Rate` → `₹{it.price.toLocaleString('en-IN')}`; `Amount` → `₹{(it.qty * it.price).toLocaleString('en-IN')}`. No search, filter, sort, pagination, or row actions in nested table.

Bulk actions: none.

#### D. Buttons & Actions

| Button | What it does in UI | Required backend action |
|---|---|---|
| `Export Manifest` | `alert('Orders manifest exported successfully!')` | `GET /orders/export?format=csv` |
| `Create Order` | `setShowNewOrderModal(true)` | None until submit |
| Table search input | Updates `searchTerm`; local filter | `GET /orders?search={searchTerm}` |
| Dispatch status select | Updates `statusFilter` | `GET /orders?status={statusFilter}` |
| Billing month select | Updates `monthFilter` | `GET /orders?month={monthFilter}` |
| `Eye` row button | `setSelectedOrder(ord)` | `GET /orders/{id}` for full invoice data |
| Invoice modal `X` | `setSelectedOrder(null)` | None |
| `Dismiss` | `setSelectedOrder(null)` | None |
| `Print Invoice` | `alert('Printing Official Vels Tax Invoice for ' + selectedOrder.id)` | `GET /orders/{id}/invoice?format=pdf` |
| New-order modal `X` | `setShowNewOrderModal(false)` | None |
| `Cancel` | `setShowNewOrderModal(false)` | None |
| `Confirm Dispatch` | Creates hardcoded `newOrd`, prepends to `orders`, closes modal | `POST /orders` with selected farmer, spare item, quantity, value, payment mode |

#### E. Navigation / Links

| Direction | Detail |
|---|---|
| Links TO | No `<Link>` or `navigate` out of this page. |
| Reached FROM | Dashboard `New Order`, Dashboard alert `Pack`, Dashboard alert `Reorder`, top header `New` button, top header tab `Orders`, rail `Orders`, mobile drawer `Orders`, quick search row `Track Orders & Spare Parts Dispatches`. |
| Params passed | None. |

#### F. Relations

- `customer` and `company` match `Customers.jsx` `name` and `company`; no `customerId` key exists on orders.
- `mechanicName` matches short mechanic names used in `Customers.jsx` `referredBy` strings and `Referrals.jsx` holders; no `mechanicId` key exists.
- `items[].name` references spare parts from the inventory/catalog implied by `Dashboard.jsx` and `Reports.jsx`.
- `mechanicCommission` strings such as `₹710 (5%)` correspond to `commissionRate` in `Referrals.jsx` and `pendingCommission` in `Settings.jsx` payout state.
- `fulfillmentStatus` drives the invoice stepper colors.

#### G. Mock Data Found

`src/pages/Orders.jsx` constant `initialOrders`, 7 objects, exact keys including nested `items[]` with `name`, `qty`, `price`:

```json
[
  { "id": "ORD-98214", "date": "2026-11-13", "customer": "Karthik Raja", "company": "Raja Agro Transports", "phone": "+91 98402 11029", "items": [{ "name": "Front Brake Disc Assembly 4WD", "qty": 2, "price": 4200 }, { "name": "Heavy Duty Brake Liners & Pads", "qty": 4, "price": 1450 }], "totalAmount": "₹14,200", "numericTotal": 14200, "paymentStatus": "Paid", "fulfillmentStatus": "processing", "mechanicName": "Mech. Ramesh", "mechanicCommission": "₹710 (5%)", "deliveryAddress": "34, Gandhipuram Bypass, Coimbatore, TN" },
  { "id": "ORD-98210", "date": "2026-11-12", "customer": "Selvam Agro Farms", "company": "Selvam Green Logistics", "phone": "+91 94431 88201", "items": [{ "name": "Ceramic Heavy Clutch Plate 310mm", "qty": 1, "price": 18500 }, { "name": "Flywheel Bearing & Release Fork", "qty": 1, "price": 10000 }], "totalAmount": "₹28,500", "numericTotal": 28500, "paymentStatus": "Credit (15 Days)", "fulfillmentStatus": "shipped", "mechanicName": "Direct Dealer", "mechanicCommission": "₹0", "deliveryAddress": "12/A, Attur Main Road, Salem, TN" },
  { "id": "ORD-98199", "date": "2026-11-10", "customer": "Annamalai Logistics", "company": "Annamalai Agro Express", "phone": "+91 98940 76543", "items": [{ "name": "Synthetic Tractor Engine Oil 15W40 (50L)", "qty": 2, "price": 9900 }], "totalAmount": "₹19,800", "numericTotal": 19800, "paymentStatus": "Paid", "fulfillmentStatus": "delivered", "mechanicName": "Mech. Ramesh", "mechanicCommission": "₹990 (5%)", "deliveryAddress": "Plot 4, SIDCO Industrial Complex, Trichy, TN" },
  { "id": "ORD-98185", "date": "2026-11-08", "customer": "Murugan Transport", "company": "Murugan Sugarcane Haulers", "phone": "+91 97890 44321", "items": [{ "name": "Polyurethane Suspension Bushing Kit", "qty": 2, "price": 2950 }, { "name": "Heavy Shock Absorber (Rear Axle)", "qty": 2, "price": 1500 }], "totalAmount": "₹8,900", "numericTotal": 8900, "paymentStatus": "Paid", "fulfillmentStatus": "delivered", "mechanicName": "Mech. Senthil", "mechanicCommission": "₹445 (5%)", "deliveryAddress": "78, Ring Road, Madurai, TN" },
  { "id": "ORD-98170", "date": "2026-11-04", "customer": "Praveen Agro Works", "company": "Praveen Crop Services", "phone": "+91 98842 33410", "items": [{ "name": "Alternator 12V 90A High Output", "qty": 1, "price": 11200 }, { "name": "Serpentine Drive Belt Set", "qty": 2, "price": 1100 }], "totalAmount": "₹13,400", "numericTotal": 13400, "paymentStatus": "Partial", "fulfillmentStatus": "shipped", "mechanicName": "Mech. Suresh", "mechanicCommission": "₹670 (5%)", "deliveryAddress": "Ambattur Agro Hub, Chennai, TN" },
  { "id": "ORD-98142", "date": "2026-10-29", "customer": "Sri Krishna Dairy Feeds", "company": "Krishna Dairy Farm", "phone": "+91 96551 22987", "items": [{ "name": "Cooling Radiator Assembly with Fan", "qty": 1, "price": 18500 }], "totalAmount": "₹18,500", "numericTotal": 18500, "paymentStatus": "Paid", "fulfillmentStatus": "delivered", "mechanicName": "Direct Dealer", "mechanicCommission": "₹0", "deliveryAddress": "Perundurai Road, Erode, TN" },
  { "id": "ORD-98110", "date": "2026-10-22", "customer": "Velan Plantation Transport", "company": "Velan Infra Agro", "phone": "+91 94862 88711", "items": [{ "name": "Hydraulic Cylinder Seal Repair Kit", "qty": 4, "price": 3200 }], "totalAmount": "₹12,800", "numericTotal": 12800, "paymentStatus": "Cancelled", "fulfillmentStatus": "cancelled", "mechanicName": "Mech. Kumar", "mechanicCommission": "₹0", "deliveryAddress": "Mohanur Road, Namakkal, TN" }
]
```

Hardcoded `newOrd` inserted by `Confirm Dispatch`:

```json
{ "id": "ORD-98227", "date": "2026-11-30", "customer": "Karthik Raja", "company": "Raja Agro Transports", "phone": "+91 98402 11029", "items": [{ "name": "Combine Harvester Belt Kit", "qty": 1, "price": 14500 }], "totalAmount": "₹14,500", "numericTotal": 14500, "paymentStatus": "Paid", "fulfillmentStatus": "processing", "mechanicName": "Direct Dealer", "mechanicCommission": "₹0", "deliveryAddress": "Main Agro Terminal, Coimbatore, TN" }
```

⚠️ UNCLEAR: the id `ORD-98227` and date `2026-11-30` shown above are the computed values for the current 7-record state and today's date; code generates them dynamically with `` `ORD-98${orders.length + 220}` `` and `new Date().toISOString().split('T')[0]`.

#### H. Permissions / Roles visible in UI

No role gating, no role labels, no permission checks. `paymentStatus` values `Paid`, `Credit (15 Days)`, `Partial`, `Cancelled` are business states, not roles.

---

### Page: Reports

- Route: `/reports`
- File: `src/pages/Reports.jsx`
- Purpose: financial and operational analytics with three report tabs and PDF export action.
- Entity / Module: Reporting / sales targets / category mix / ticket sizes / MoM comparison.
- Page type: Dashboard / Report viewer

#### A. Content Sections

1. Header eyebrow `Intelligence / Financial Performance`; title `Vels Agro Analytics & Operations Report`.
2. Header tab group:
   - `Month-Wise Trends`
   - `Order-Wise Analytics`
   - `MoM (Oct vs Nov)`
3. Header action `Download PDF`, icon `Download`.
4. Tab `months`:
   - Stat box `Current Month Turnover` = `842950`, subtext `+15.4% vs Oct Target`
   - Stat box `Total Spare Dispatches` = `98`, subtext `+14 more than last month`
   - Stat box `Mechanic Commission Pool` = `42140`, subtext `42 mechanics rewarded`
   - Bar chart card `Monthly Gross Revenue vs Sales Target (Jun - Nov 2026)`, subtitle `Figures shown in INR (₹) • 100% verified ledger`, tag `112% Target SLA Met`; bars `revenue` and `target`
   - Area chart card `Monthly Order Trajectory`, dataKey `orders`
   - Donut card `Spare Parts Category Distribution`, center label `5 Types`, legend with five category names and percentage values
5. Tab `orders`:
   - Card `Order Ticket Size Distribution`, subtitle `Average Agro Machinery spare parts ticket size: ₹8,600`
   - Four horizontal progress rows with `range`, `count`, `share`
6. Tab `comparison`:
   - Title `Month-over-Month Comparison: October vs November 2026`, subtitle `Direct comparison of verified territory KPIs`
   - Stat box `Spares Revenue`: `₹8.42L` vs `₹7.30L (Oct)`, delta `+₹1,12,950 (+15.4%)`
   - Stat box `Orders Dispatched`: `98 Orders` vs `84 (Oct)`, delta `+14 Units (+16.6%)`
   - Stat box `New Farm Fleets`: `19 Fleets` vs `13 (Oct)`, delta `+6 New Fleets (+46.1%)`
   - MoM comparison table with 5 rows and 5 columns

#### B. Input Fields

| Field label | Code key | Type | Required? | Validation seen (min/max/regex/email) | Options source (static list / another entity) | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Tab `Month-Wise Trends` | `activeTab` via `setActiveTab('months')` | Button tab state | No | None | Static list `'months'`, `'orders'`, `'comparison'` | `'months'` | `user_preferences.reports_active_tab` VARCHAR(20) |
| Tab `Order-Wise Analytics` | `activeTab` via `setActiveTab('orders')` | Button tab state | No | None | Static list | Not initial | `user_preferences.reports_active_tab` VARCHAR(20) |
| Tab `MoM (Oct vs Nov)` | `activeTab` via `setActiveTab('comparison')` | Button tab state | No | None | Static list | Not initial | `user_preferences.reports_active_tab` VARCHAR(20) |

No text inputs, selects, form fields, modals, or search inputs on this page.

#### C. Tables / Lists

| Table / list | Exact columns or keys | Search | Filters | Sort | Pagination | Row actions |
|---|---|---|---|---|---|---|
| Monthly performance chart data | `month`, `revenue`, `target`, `orders`, `mechanicPayout` | None | Tab switch only | None | None | Tooltip via `CustomReportTooltip` |
| Category distribution | `name`, `value`, `color` | None | None | None | None | Pie tooltip formatter `${value}%` / `Volume Share` |
| Order ticket sizes | `range`, `count`, `share` | None | Tab switch only | None | None | None |
| MoM comparison table | Headers `Performance Parameter`, `October 2026`, `November 2026 (MTD)`, `Variance (Delta)`, `Operational Status`; row keys `param`, `oct`, `nov`, `delta`, `status`, `tag` | None | Tab switch only | None | None | None |

MoM table rows:

```json
[
  { "param": "Gross Agro Spares Revenue", "oct": "₹7,30,000", "nov": "₹8,42,950", "delta": "+₹1,12,950 (+15.4%)", "status": "Ahead of Target", "tag": "tag--good" },
  { "param": "Total Spare Orders Dispatched", "oct": "84 Orders", "nov": "98 Orders", "delta": "+14 Orders (+16.7%)", "status": "Surpassed Quota", "tag": "tag--good" },
  { "param": "Mechanic Referral Commission Disbursed", "oct": "₹36,500", "nov": "₹42,140", "delta": "+₹5,640 (+15.4%)", "status": "Auto-Settled", "tag": "tag--info" },
  { "param": "Active Customer Fleets Added", "oct": "13 Fleets", "nov": "19 Fleets", "delta": "+6 Fleets (+46.1%)", "status": "Rapid Growth", "tag": "tag--good" },
  { "param": "Average Order Fulfillment Lead Time", "oct": "18.4 Hours", "nov": "14.2 Hours", "delta": "-4.2 Hours (-22.8%)", "status": "Faster Turnaround", "tag": "tag--good" }
]
```

#### D. Buttons & Actions

| Button | What it does in UI | Required backend action |
|---|---|---|
| `Month-Wise Trends` | `playHaptic(e)` then `setActiveTab('months')` | `GET /reports/monthly-performance`, `GET /reports/category-distribution` |
| `Order-Wise Analytics` | `playHaptic(e)` then `setActiveTab('orders')` | `GET /reports/order-size-distribution` |
| `MoM (Oct vs Nov)` | `playHaptic(e)` then `setActiveTab('comparison')` | `GET /reports/month-over-month` |
| `Download PDF` | `alert('Vels Agro comprehensive report downloaded as PDF!')` | `GET /reports/export?format=pdf` |

#### E. Navigation / Links

| Direction | Detail |
|---|---|
| Links TO | No `<Link>` or `navigate` out of this page. |
| Reached FROM | Dashboard KPI `Gross Turnover (MTD)`, Dashboard `On Track`, Dashboard `Analytics`, top header tab `Reports`, rail `Reports`, mobile drawer `Reports`. |
| Params passed | None. `activeTab` is local state, not in URL. |

#### F. Relations

- `revenue`, `target`, `orders`, `mechanicPayout` relate to Orders and Referrals data.
- `categoryDistribution.name` relates to spare part categories used in Dashboard top-moving spares.
- `orderSizeData` relates to `numericTotal` from Orders.
- `mechanicPayout` and `Mechanic Commission Pool` relate to `Settings.jsx` `payout.pendingCommission` and `payout.totalSettledThisYear`.

#### G. Mock Data Found

`src/pages/Reports.jsx` constant `monthlyPerformanceData`:

```json
[
  { "month": "Jun", "revenue": 420000, "target": 380000, "orders": 48, "mechanicPayout": 21000 },
  { "month": "Jul", "revenue": 490000, "target": 450000, "orders": 54, "mechanicPayout": 24500 },
  { "month": "Aug", "revenue": 580000, "target": 500000, "orders": 62, "mechanicPayout": 29000 },
  { "month": "Sep", "revenue": 640000, "target": 600000, "orders": 71, "mechanicPayout": 32000 },
  { "month": "Oct", "revenue": 730000, "target": 680000, "orders": 84, "mechanicPayout": 36500 },
  { "month": "Nov (MTD)", "revenue": 842950, "target": 750000, "orders": 98, "mechanicPayout": 42140 }
]
```

`categoryDistribution`:

```json
[
  { "name": "Tractor Spares & Hydraulics", "value": 36, "color": "#a8481c" },
  { "name": "Harvester Blades & Belts", "value": 26, "color": "#c88a12" },
  { "name": "Oils & Hydraulic Fluids", "value": 20, "color": "#1d8a7b" },
  { "name": "Sprayer Nozzles & Pumps", "value": 12, "color": "#6d9a2c" },
  { "name": "Electrical & Dynamos", "value": 6, "color": "#3a72c8" }
]
```

`orderSizeData`:

```json
[
  { "range": "< ₹5,000", "count": 28, "share": 20 },
  { "range": "₹5,000 - ₹15,000", "count": 52, "share": 37 },
  { "range": "₹15,000 - ₹30,000", "count": 41, "share": 29 },
  { "range": "> ₹30,000", "count": 19, "share": 14 }
]
```

#### H. Permissions / Roles visible in UI

No role gating, no role labels, no permission checks.

---

### Page: Referrals

- Route: `/referrals`
- File: `src/pages/Referrals.jsx`
- Purpose: manage mechanic referral codes, shareable links, attributed turnover, and commission payouts.
- Entity / Module: Referral code / mechanic partner / commission.
- Page type: List + Create

#### A. Content Sections

1. Header eyebrow `Affiliate & Partner Network`; title `Mechanic Referral Codes & Commissions`; action `Generate Mechanic Code` icon `Plus`.
2. Terracotta hero banner `.bento-card--terracotta`:
   - Badge `Certified Partner Program` icon `Award`
   - Heading `Earn 5.0% Guaranteed Commission on Every Agro Part Ordered`
   - Description text about equipping local mechanics with a referral link
   - Primary code display `VELS-MECH-2026`
   - `Copy Code` / `Copied` icon `Copy` / `Check`
   - `Copy Shareable URL` / `Link Copied!` icon `Share2`
   - `Share on WhatsApp` icon `MessageSquare`
3. Four stat boxes:
   - `Total Referrals Booked` = `107`, unit `Farmers`
   - `Attributed Spares Volume` = `978100`, formatted `₹9,78,100`
   - `Total Commissions Paid` = `48715`, formatted `₹48,715`
   - `Standard Partner Tier` = `5.0% Flat`
4. Table toolbar:
   - Title `Certified Mechanic Partner Codes`
   - Subtitle `Track custom referral codes, orders attributed, and monthly commission disbursements`
   - `New Code` button
5. Codes table with 8 columns; no search, filter, sort, or pagination.
6. Modal `CREATE MECHANIC REFERRAL CODE` with 4 fields and `Cancel`, `Activate Partner Code`.

#### B. Input Fields

| Field label | Code key | Type | Required? | Validation seen (min/max/regex/email) | Options source (static list / another entity) | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Mechanic / Workshop Name * | `newCodeData.holder` | `<input>`, text, no `name` attribute | Yes, `required` | None | Static free text | `''` | `referral_codes.holder_name` VARCHAR(150) |
| Custom Partner Code * | `newCodeData.code` | `<input>`, text, `style={{ textTransform: 'uppercase' }}` | Yes, `required` | No regex; uppercased on submit with `newCodeData.code.toUpperCase()` | Static free text | `''` | `referral_codes.code` VARCHAR(80) UNIQUE |
| Commission Rate | `newCodeData.commissionRate` | `<select>` | No | None | Static options `5.0%`, `6.0%`, `7.5%` | `'5.0%'` | `referral_codes.commission_rate` DECIMAL(4,2) |
| Technical Specialization | `newCodeData.role` | `<input>`, text | No | None | Static free text | `'Certified Agro Mechanic'` | `referral_codes.partner_role` VARCHAR(150) |
| Copied-state code | `copiedCode` | Button state, no input | No | None | Static | `false` | Not persisted |
| Copied-state link | `copiedLink` | Button state, no input | No | None | Static | `false` | Not persisted |

Generated fields on create: `id` = `` `REF-0${codes.length + 1}` ``, `uses` = `0`, `revenue` = `'₹0'`, `payout` = `'₹0'`, `status` = `'active'`, `created` = today's date.

#### C. Tables / Lists

| Exact column header | Exact code key / derivation | Search | Filters | Sort | Pagination | Row actions |
|---|---|---|---|---|---|---|
| `Referral Code` | `item.code`, `Created {item.created}` | None | None | None | None | None |
| `Mechanic / Partner Name` | `item.holder`, `item.role` | None | None | None | None | None |
| `Commission Tier` | `item.commissionRate`, rendered as `tag tag--good` | None | None | None | None | None |
| `Farmers Attributed` | `item.uses`, rendered as `{uses} Fleets` | None | None | None | None | None |
| `Gross Turnover` | `item.revenue` | None | None | None | None | None |
| `Payout Settled` | `item.payout` | None | None | None | None | None |
| `Status` | Hardcoded text `Active Partner`; `item.status` exists but is not rendered | None | None | None | None | None |
| `Action` | `Copy` button | None | None | None | None | `navigator.clipboard.writeText(item.code)` + `alert('Copied ${item.code} to clipboard!')` |

Bulk actions: none.

#### D. Buttons & Actions

| Button | What it does in UI | Required backend action |
|---|---|---|
| `Generate Mechanic Code` | `setShowCreateModal(true)` | None until submit |
| `Copy Code` / `Copied` | `navigator.clipboard.writeText(primaryCode)`; `copiedCode` true for 2000ms | None; optional `GET /referral-codes/{code}` audit |
| `Copy Shareable URL` / `Link Copied!` | `navigator.clipboard.writeText(shareableUrl)`; `copiedLink` true for 2000ms | None; optional share-link generation endpoint |
| `Share on WhatsApp` | `window.open('https://wa.me/?text=' + encoded text, '_blank')` | None |
| `New Code` | `setShowCreateModal(true)` | None until submit |
| Row `Copy` | Copies `item.code` and shows alert | None |
| Modal `X` | `setShowCreateModal(false)` | None |
| `Cancel` | `setShowCreateModal(false)` | None |
| `Activate Partner Code` | Checks `code` and `holder`; uppercases code; creates `newEntry`; prepends to `codes`; resets form | `POST /referral-codes` |

#### E. Navigation / Links

| Direction | Detail |
|---|---|
| Links TO | External `https://wa.me/?text=...` via `window.open`; external share URL string `https://velsagro.com/join?ref=VELS-MECH-2026` is copied to clipboard. No internal `<Link>` or `navigate`. |
| Reached FROM | Dashboard KPI `Mechanic Rewards Pool`, top header tab `Referrals`, rail `Referrals`, mobile drawer `Referrals`, quick search row `Mechanic Referral Codes & Payouts`. |
| Params passed | `ref=VELS-MECH-2026` in the hardcoded `shareableUrl` string only. No route params. |

#### F. Relations

- `holder` and `role` identify mechanic partners used by `Customers.jsx` `referredBy` and `Orders.jsx` `mechanicName`.
- `code` values relate to `Customers.jsx` `referredBy` strings through embedded `MECH-102`, `MECH-105`, `MECH-108`, `MECH-110`.
- `payout` values relate to `Settings.jsx` `payout.pendingCommission` and `payout.totalSettledThisYear`.
- `commissionRate` values relate to `mechanicCommission` strings in Orders such as `₹710 (5%)`.

#### G. Mock Data Found

`src/pages/Referrals.jsx` constant `initialCodes`, 5 objects:

```json
[
  { "id": "REF-01", "code": "VELS-MECH-2026", "holder": "Default Portal Master Code", "role": "Universal Partner Link", "commissionRate": "5.0%", "uses": 64, "revenue": "₹5,40,200", "payout": "₹27,010", "status": "active", "created": "2026-01-15" },
  { "id": "REF-02", "code": "RAMESH-VELS-102", "holder": "Mech. Ramesh Kumar", "role": "Senior Harvester Mechanic", "commissionRate": "5.0%", "uses": 18, "revenue": "₹1,84,300", "payout": "₹9,215", "status": "active", "created": "2026-03-10" },
  { "id": "REF-03", "code": "SENTHIL-VELS-105", "holder": "Mech. Senthil Nathan", "role": "Tractor 4WD Hydraulic Specialist", "commissionRate": "5.0%", "uses": 12, "revenue": "₹1,24,000", "payout": "₹6,200", "status": "active", "created": "2026-05-22" },
  { "id": "REF-04", "code": "SURESH-VELS-108", "holder": "Mech. Suresh Babu", "role": "Power Tiller & Sprayer Tech", "commissionRate": "5.0%", "uses": 9, "revenue": "₹91,600", "payout": "₹4,580", "status": "active", "created": "2026-07-04" },
  { "id": "REF-05", "code": "KUMAR-VELS-110", "holder": "Mech. Kumaravel", "role": "Agro Fleet Overhaul Specialist", "commissionRate": "4.5%", "uses": 4, "revenue": "₹38,000", "payout": "₹1,710", "status": "active", "created": "2026-08-11" }
]
```

Primary constants:

```json
{ "primaryCode": "VELS-MECH-2026", "shareableUrl": "https://velsagro.com/join?ref=VELS-MECH-2026" }
```

#### H. Permissions / Roles visible in UI

- Partner role strings: `Universal Partner Link`, `Senior Harvester Mechanic`, `Tractor 4WD Hydraulic Specialist`, `Power Tiller & Sprayer Tech`, `Agro Fleet Overhaul Specialist`, and form default `Certified Agro Mechanic`.
- `status` value `'active'` exists in every mock code object, but UI always renders `Active Partner` without checking `item.status`.
- No permission checks or role-based access control.

---

### Page: Settings

- Route: `/settings`
- File: `src/pages/Settings.jsx`
- Purpose: configure account profile, security, appearance, dealership details, payout bank account, and notification preferences.
- Entity / Module: User account, session, dealership, payout account, notification preference, UI appearance.
- Page type: Settings

#### A. Content Sections

##### Global Settings shell

- Header eyebrow changes by tab:
  - `account`: `User Account — Your live profile, appearance and security credentials`
  - `dealership`: `Dealership Details — Commercial workshop registration & geographical footprint`
  - `payout`: `Settlements & Mechanics Disbursal — Bank clearance and referral commissions`
  - `notifications`: `Alert Preferences — Dispatch notifications, mechanic commissions & customer delivery alerts`
- Header title: `Portal <em>Settings & Configuration</em>`
- Subtabs:
  - `Account Profile`, icon `User`, badge none
  - `Dealership & Workshop`, icon `Building2`, badge `Verified`
  - `Payout & Bank Account`, icon `Landmark`, badge `Active`
  - `Notifications`, icon `Bell`, badge `6 Live`
- Floating toast with `success` and `error` variants; auto-dismisses after 3600ms and has a manual `X` dismiss button.

##### Tab: `account`

Left column:

- `Profile Details` card:
  - Badge `Admin`
  - Subtitle `How teammates, mechanics and Vels HQ identify your hub`
  - Avatar initials from `profile.initials`, name from `profile.name`, line `profile.jobTitle · profile.role`
  - Form status line: `Unsaved changes` or `All changes saved`
  - Footer buttons `Discard` and `Save Profile`
- `Security & Password Change` card:
  - Subtitle `Update your dealer master access passphrase`
  - Inputs `Current Password`, `New Password`, `Confirm Password`
  - Strength meter labels `Weak`, `Fair`, `Good`, `Strong (Recommended)`
  - Criteria line: `✓ 8+ chars`, `✓ Uppercase`, `✓ Numbers`, `✓ Symbols`
  - Button `Update Password`
- `Where You’re Signed In` card:
  - Header `Where You’re Signed In`
  - Subtitle `{sessions.length} active sessions registered across devices`
  - Button `Sign out other sessions` when `sessions.length > 1`
  - Session rows showing device icon `Smartphone` for Android, `Laptop` otherwise, `This device` badge, `IP: {ip} · {location} · {created}`, and either `Active Now` or `Revoke`

Right column:

- `Privileges & Security` card:
  - `Account Tier`, text `Tier 1 Super Admin Portal`, badge `Tier 1`
  - `Two-Factor Authentication`, text `Verified via SMS & WhatsApp`, badge `Enabled`
  - `Session Protocol`, text `JWT Bearer + AES-256 Bit`, icon `ShieldCheck`
- `Appearance & Theme` card:
  - Theme buttons `Light` icon `Sun`, `Dark` icon `Moon`, `System` icon `Laptop`
  - Accent label `Accent Color` with current `accent.toUpperCase()`
  - Helper text `Buttons, highlights, active tabs, and chart telemetry`
  - Preset swatches: `Pine`, `Terracotta`, `Ochre`, `Cobalt`, `Ocean`, `Graphite`, `Teal`
  - Custom color swatch with native `<input type="color">`

##### Tab: `dealership`

Left column:

- `Dealership & Legal Entity` card:
  - Badge `3S Facility`
  - Subtitle `Official commercial credentials printed on invoices & spares dispatches`
  - Fields `Dealer Code (Assigned by HQ)` with copy button, `GSTIN (Goods & Services Tax)` with `✓ Verified`, `Dealership Trade Name`, `Registered Legal Entity`
  - Section `Workshop & Spares Depot Location`
  - Section subtitle `Address used for lorry transport dispatches, mechanic walk-ins, and parts pickup`
  - Fields `Workshop / Stockroom Street Address`, `City`, `State`, `Postal PIN`
  - Footer status `● Unsaved changes pending` or `✓ Dealership profile current`
  - Footer buttons `Discard` and `Save Dealership Profile`

Right column:

- `Facility & Bay Infrastructure` card:
  - `Service Bays Capacity` → `dealership.serviceBays`
  - `Parts Depot & Stockroom` → `dealership.sparesArea`
  - `Service Territory Assigned` → `dealership.territory`
- `Working Hours & Breakdown Desk` card:
  - `dealership.workingHours` with icon `Clock`
  - `Toll-Free Hotline: {dealership.emergencyHotline}` with icon `Phone`
  - Note `Harvest Season Emergency Overnight Dispatch Active` with icon `Sparkles`

##### Tab: `payout`

Left column:

- `Dealership Clearing Bank Account` card:
  - Badge `Auto-Settlement Ready`
  - Subtitle `Primary settlement account for customer payments, tractor subsidies & rebates`
  - Fields `Payout Account Number` with reveal toggle, `Bank IFSC Code` with `✓ Verified`, `Account Holder Name`, `Bank Name`, `Account Classification`
  - Section `Mechanic Commission Disbursal Channel (UPI / IMPS)`
  - Section subtitle `Auto-releases loyalty cash and referral commissions directly to mechanic UPI IDs`
  - Fields `Hub Disbursal UPI ID`, `Settlement Frequency`
  - Footer status `● Unsaved payout updates` or `✓ Bank verified via NPCI penny drop`
  - Footer buttons `Discard` and `Save Bank Settings`

Right column:

- Virtual metallic settlement card:
  - Text `VELS CLEARING`
  - Chip graphic
  - Masked account format `9824 •••• •••• {last 4 digits}`
  - `Cardholder / Dealer Hub` → `payout.holderName.slice(0, 26)`
  - `Valid Thru` → `12/29`
- `Settlement Balances` card:
  - `Settlement Available` → `payout.settlementBalance`, button `Transfer`
  - `Pending Mechanic Claims` → `payout.pendingCommission`, text `Across {payout.mechanicsCount} certified mechanics`, button `Disburse`
  - `Total Mechanic Referrals Settled (FY26):` → `payout.totalSettledThisYear`

##### Tab: `notifications`

Left column:

- `Alert Events & Channels` card:
  - Subtitle `Granular toggle controls for WhatsApp, SMS and Email alerts`
  - Filter pills `all`, `active`, `muted`
  - `WhatsApp Updates`: `Direct instant WhatsApp updates to customers with lorry dispatch number, driver contact & tracking`
  - `SMS Alerts`: `High-priority SMS alerts for OTP authorizations, stockout warnings and emergency breakdown requests`
  - `Email Invoices & GST Bills`: `Automated PDF tax invoices, delivery challans and monthly balance statements dispatched to accounts`
  - `Mechanic Referral Disbursal Alerts`: `Notify registered mechanics instantly on WhatsApp & SMS the moment referral commission is credited`
  - `Low Spares Inventory Warning`: `Immediate alert when tractor oil filters, hydraulic hoses or fan belts breach critical minimum stock`

Right column:

- `Alert Destinations` card:
  - Subtitle `Verified communication handles for dealer management`
  - `WhatsApp Business` → `notifications.destinationWhatsapp`, badge `Verified`
  - `SMS Gateway` → `notifications.destinationSms`, badge `Active`
  - `Billing Desk Email` → `notifications.destinationEmail`, badge `Primary`
  - Button `Dispatch Test Verification Alert`
- `Morning Operations Digest` card:
  - Subtitle `One consolidated summary before workshop bay opening`
  - Toggle `Deliver Daily Digest`
  - Select `Delivery Time` with options `06:30`, `07:00`, `07:30`, `08:00`
  - Preview header `Preview: Tomorrow {notifications.digestTime} AM`
  - Preview text `☀️ Good morning, Vels Partner!`
  - Preview body `8 Spares Orders to Dispatch · 3 Mechanic Payouts · 2 Tractor Maintenance Appointments Scheduled.`

#### B. Input Fields

| Field label | Code key | Type | Required? | Validation seen | Options source | Default value | Suggested DB column + type |
|---|---|---|---|---|---|---|---|
| Settings tab | `activeTab` via `setActiveTab` | Button state | No | None | Static `'account'`, `'dealership'`, `'payout'`, `'notifications'` | `'account'` | `user_preferences.settings_active_tab` VARCHAR(20) |
| Notification filter | `notifFilter` via `setNotifFilter` | Button state | No | Filters rendered rows by boolean state | Static `'all'`, `'active'`, `'muted'` | `'all'` | UI-only query param `notif_filter` |
| Full Name | `profile.name` | `<input type="text">` | No | No native `required`; initials are recomputed on save | Free text | `'Vels Partner'` | `users.full_name` VARCHAR(150) |
| Work Email (Identity) | `profile.email` | `<input type="email" readOnly>` | No | Read-only; title `Permanent login identity cannot be modified` | Fixed profile state | `'dealer.hub@velsagro.com'` | `users.email` VARCHAR(255) UNIQUE |
| Job Title | `profile.jobTitle` | `<input type="text">` | No | None | Free text | `'Regional Dealer & Service Hub Principal'` | `users.job_title` VARCHAR(150) |
| Phone Number | `profile.phone` | `<input type="tel">` | No | None | Free text | `'+91 98402 33411'` | `users.phone` VARCHAR(30) |
| Derived initials | `profile.initials` | Derived string on save | No | First character of each name word, first 2 characters, uppercase | Derived from `profile.name` | `'VP'` | `users.initials` VARCHAR(2) |
| Role display value | `profile.role` | Display only | No | None; no role selector rendered | Fixed profile state | `'Principal Dealer & Super Administrator'` | `users.role_label` VARCHAR(100) |
| Account tier display value | `profile.accountTier` | State only, not rendered | No | None | Fixed profile state | `'Tier 1 Dealer Hub (Full Spares, Orders & Commission Access)'` | `users.account_tier` VARCHAR(150) |
| Security protocol display value | `profile.securityProtocol` | State only, not rendered | No | None | Fixed profile state | `'JWT Bearer + SHA-256 Auth Shield'` | `users.security_protocol` VARCHAR(100) |
| Current Password | `passwordData.currentPassword` | `<input type="password">` with show toggle | Checked in submit handler, not native `required` | Must be non-empty | User input | `''` | `users.password_hash`, verified server-side |
| New Password | `passwordData.newPassword` | `<input type="password">` with show toggle | Checked in submit handler, not native `required` | Minimum 8 characters; strength score checks length at least 8, uppercase, number, symbol | User input | `''` | `users.password_hash` |
| Confirm Password | `passwordData.confirmPassword` | `<input type="password">` with show toggle | Checked in submit handler, not native `required` | Must equal `passwordData.newPassword` | User input | `''` | Not persisted |
| Password strength | `passwordStrength` | Derived score 0 to 4 | No | Labels `Weak`, `Fair`, `Good`, `Strong (Recommended)` | Derived from `newPassword` | `0` | Not persisted |
| Password visibility: current | `showPasswords.current` | Button toggle | No | None | Static | `false` | Not persisted |
| Password visibility: new | `showPasswords.new` | Button toggle | No | None | Static | `false` | Not persisted |
| Password visibility: confirm | `showPasswords.confirm` | Button toggle | No | None | Static | `false` | Not persisted |
| Theme | `theme` | Button state | No | `system` resolves through `window.matchMedia('(prefers-color-scheme: dark)')` | Static `light`, `dark`, `system` | `dataset.theme` or `Vels:theme` or `'light'` | `user_preferences.theme_mode` VARCHAR(10) |
| Accent | `accent` | Swatch state | No | None | `ACCENT_PRESETS` plus `custom` | `dataset.accent` or `Vels:accent` or `'terracotta'` | `user_preferences.accent_id` VARCHAR(20) |
| Custom accent | `customAccentColor` | `<input type="color">` | No | None | Native color picker | `'#b9531f'` | `user_preferences.custom_accent_hex` CHAR(7) |
| Dealer Code | `dealership.dealerCode` | `<input type="text" readOnly>` | No | Read-only; copy button available | Fixed dealership state | `'VELS-DLR-TN-042'` | `dealerships.dealer_code` VARCHAR(50) UNIQUE |
| GSTIN | `dealership.gstin` | `<input type="text">` | No | Uppercased on change; static `✓ Verified` label | Free text | `'33AAAAA0000A1Z5'` | `dealerships.gstin` VARCHAR(20) |
| Dealership Trade Name | `dealership.tradeName` | `<input type="text">` | No | None | Free text | `'Vels Agro Machinery & Equipment Hub'` | `dealerships.trade_name` VARCHAR(180) |
| Registered Legal Entity | `dealership.legalName` | `<input type="text">` | No | None | Free text | `'Vels Agro Equipments Private Limited'` | `dealerships.legal_name` VARCHAR(180) |
| Workshop / Stockroom Street Address | `dealership.address` | `<input type="text">` | No | None | Free text | `'SF No. 402/1A, Pollachi Main Road, Kinathukadavu'` | `dealerships.address` VARCHAR(255) |
| City | `dealership.city` | `<input type="text">` | No | None | Free text | `'Coimbatore'` | `dealerships.city` VARCHAR(100) |
| State | `dealership.state` | `<select>` | No | None | Static `Tamil Nadu`, `Karnataka`, `Kerala`, `Andhra Pradesh`, `Telangana`, `Maharashtra` | `'Tamil Nadu'` | `dealerships.state` VARCHAR(80) |
| Postal PIN | `dealership.pin` | `<input type="text">` | No | None | Free text | `'642109'` | `dealerships.postal_pin` VARCHAR(10) |
| Service Bays Capacity | `dealership.serviceBays` | Display only | No | None | Fixed dealership state | `'6 Heavy Tractor Bays + 2 Harvester Lifts'` | `dealerships.service_bays` VARCHAR(150) |
| Parts Depot & Stockroom | `dealership.sparesArea` | Display only | No | None | Fixed dealership state | `'4,500 sq.ft High-Density Spare Parts Depot'` | `dealerships.spares_area` VARCHAR(150) |
| Service Territory Assigned | `dealership.territory` | Display only | No | None | Fixed dealership state | `'Coimbatore, Tiruppur, Erode & Nilgiris Agri Belts'` | `dealerships.territory` VARCHAR(255) |
| Working Hours | `dealership.workingHours` | Display only | No | None | Fixed dealership state | `'Mon - Sat: 8:00 AM - 7:30 PM (Sun: Emergency breakdown)'` | `dealerships.working_hours` VARCHAR(180) |
| Emergency Hotline | `dealership.emergencyHotline` | Display only | No | None | Fixed dealership state | `'1800 425 9090'` | `dealerships.emergency_hotline` VARCHAR(30) |
| Dealership category | `dealership.category` | State only, not rendered | No | None | Fixed dealership state | `'Grade-A 3S Facility (Sales, Service & Spares)'` | `dealerships.category` VARCHAR(100) |
| Hub phone | `dealership.hubPhone` | State only, not rendered | No | None | Fixed dealership state | `'+91 422 261 9000'` | `dealerships.hub_phone` VARCHAR(30) |
| Hub email | `dealership.hubEmail` | State only, not rendered | No | None | Fixed dealership state | `'dealership@velsagrohub.in'` | `dealerships.hub_email` VARCHAR(255) |
| Certification | `dealership.certification` | State only, not rendered | No | None | Fixed dealership state | `'Vels Gold Partner 2026-2027'` | `dealerships.certification` VARCHAR(100) |
| Payout Account Number | `payout.accountNumber` | `<input>` toggled between `password` and `text` | No | None | Free text | `'982400192830114'` | `settlement_accounts.account_number` VARCHAR(50) ENCRYPTED |
| Account reveal toggle | `payout.showFullNumber` | Button toggle | No | None | Static | `false` | Not persisted |
| Bank IFSC Code | `payout.ifsc` | `<input type="text">` | No | Uppercased on change; static `✓ Verified` label | Free text | `'HDFC0001842'` | `settlement_accounts.ifsc` VARCHAR(20) |
| Account Holder Name | `payout.holderName` | `<input type="text">` | No | None | Free text | `'Vels Agro Equipments Pvt Ltd - Dealer Clearing'` | `settlement_accounts.holder_name` VARCHAR(180) |
| Bank Name | `payout.bankName` | `<input type="text">` | No | None | Free text | `'HDFC Bank Ltd'` | `settlement_accounts.bank_name` VARCHAR(120) |
| Account Classification | `payout.accountType` | `<select>` | No | None | Static values `Current Account (Overdraft & Auto-Sweep Active)`, `Escrow Settlement Account`, `Cash Credit / Overdraft Facility` | `'Current Account (Overdraft & Auto-Sweep Active)'` | `settlement_accounts.account_type` VARCHAR(80) |
| Hub Disbursal UPI ID | `payout.upiId` | `<input type="text">` | No | None | Free text | `'velshub@hdfcbank'` | `settlement_accounts.upi_id` VARCHAR(120) |
| Settlement Frequency | `payout.autoSchedule` | `<select>` | No | None | Static values `Daily Instant Settlement (7:00 PM)`, `Weekly Every Monday`, `Bi-Weekly (1st & 16th)`, `Manual Approval Only` | `'Daily Instant Settlement (7:00 PM)'` | `settlement_accounts.auto_schedule` VARCHAR(80) |
| Minimum threshold | `payout.minThreshold` | State only, not rendered | No | None | Fixed payout state | `'₹500'` | `settlement_accounts.min_threshold` DECIMAL(12,2) |
| Settlement balance | `payout.settlementBalance` | Display only | No | None | Fixed payout state | `'₹1,84,520'` | Derived from settled transactions |
| Pending commission | `payout.pendingCommission` | Display only | No | None | Fixed payout state | `'₹14,250'` | Derived from referral payouts |
| Mechanics count | `payout.mechanicsCount` | Display only | No | None | Fixed payout state | `14` | Derived from `referral_codes` |
| Total settled this year | `payout.totalSettledThisYear` | Display only | No | None | Fixed payout state | `'₹4,28,900'` | Derived from settled transactions in FY26 |
| WhatsApp Updates | `notifications.whatsappUpdates` | Toggle button | No | None | Static boolean | `true` | `notification_preferences.whatsapp_updates` BOOLEAN |
| SMS Alerts | `notifications.smsAlerts` | Toggle button | No | None | Static boolean | `true` | `notification_preferences.sms_alerts` BOOLEAN |
| Email Invoices | `notifications.emailInvoices` | Toggle button | No | None | Static boolean | `true` | `notification_preferences.email_invoices` BOOLEAN |
| Mechanic Commissions | `notifications.mechanicCommissions` | Toggle button | No | None | Static boolean | `true` | `notification_preferences.mechanic_commissions` BOOLEAN |
| Low Stock Warnings | `notifications.lowStockWarnings` | Toggle button | No | None | Static boolean | `true` | `notification_preferences.low_stock_warnings` BOOLEAN |
| Harvest Promotions | `notifications.harvestPromotions` | State only, not rendered | No | None | Static boolean | `false` | `notification_preferences.harvest_promotions` BOOLEAN |
| WhatsApp destination | `notifications.destinationWhatsapp` | Display only | No | None | Fixed notifications state | `'+91 98402 33411'` | `notification_preferences.whatsapp_destination` VARCHAR(30) |
| SMS destination | `notifications.destinationSms` | Display only | No | None | Fixed notifications state | `'+91 98402 33411'` | `notification_preferences.sms_destination` VARCHAR(30) |
| Email destination | `notifications.destinationEmail` | Display only | No | None | Fixed notifications state | `'billing@velsagrohub.in'` | `notification_preferences.email_destination` VARCHAR(255) |
| Deliver Daily Digest | `notifications.digestEnabled` | Toggle button | No | None | Static boolean | `true` | `notification_preferences.digest_enabled` BOOLEAN |
| Delivery Time | `notifications.digestTime` | `<select>` | No | Rendered only when `digestEnabled` is true | Static `06:30`, `07:00`, `07:30`, `08:00` | `'07:00'` | `notification_preferences.digest_time` TIME |
| Toast message | `toast` | Object `{ msg, type }` | No | Auto-clears after 3600ms | Internal | `null` | Not persisted |

#### C. Tables / Lists

| List | Exact fields or labels shown | Search | Filters | Sort | Pagination | Row actions |
|---|---|---|---|---|---|---|
| Settings subtabs | `label`, `icon`, `badge` | None | None | None | None | Click switches `activeTab` |
| Active sessions | `id`, `device`, `ip`, `location`, `created`, `isCurrent` | None | None | None | None | `Revoke` for non-current sessions; `Active Now` badge for current session |
| Privileges & Security | Account Tier, Two-Factor Authentication, Session Protocol | None | None | None | None | None |
| Accent swatches | `id`, `name`, `light`, `dark`, `rgb`, plus custom color | None | None | None | None | Click applies accent |
| Workshop capacity | `serviceBays`, `sparesArea`, `territory` | None | None | None | None | None |
| Settlement Balances | `settlementBalance`, `pendingCommission`, `mechanicsCount`, `totalSettledThisYear` | None | None | None | None | `Transfer`, `Disburse` |
| Alert Events & Channels | `whatsappUpdates`, `smsAlerts`, `emailInvoices`, `mechanicCommissions`, `lowStockWarnings` with labels and descriptions | None | Filter pills `all`, `active`, `muted` | None | None | Toggle button per row |
| Alert Destinations | `destinationWhatsapp`, `destinationSms`, `destinationEmail` | None | None | None | None | `Dispatch Test Verification Alert` |
| Morning digest preview | `digestTime`, preview title, preview summary text | None | None | None | None | Toggle and delivery-time select |

#### D. Buttons & Actions

| Button | What it does in UI | Required backend action |
|---|---|---|
| `Account Profile` subtab | `setActiveTab('account')` | `GET /settings/account` |
| `Dealership & Workshop` subtab | `setActiveTab('dealership')` | `GET /settings/dealership` |
| `Payout & Bank Account` subtab | `setActiveTab('payout')` | `GET /settings/payout` |
| `Notifications` subtab | `setActiveTab('notifications')` | `GET /settings/notifications` |
| Header `Save Profile` | Shows only when `isProfileDirty`; calls `handleSaveProfile` | `PATCH /users/me` with `name`, `jobTitle`, `phone`, derived `initials` |
| `Discard` in profile | `setProfile({ ...originalProfile })` | None |
| `Save Profile` in profile form | Recomputes initials, updates state, clears dirty state, shows toast | `PATCH /users/me` |
| Password visibility buttons | Toggle `showPasswords.current`, `showPasswords.new`, `showPasswords.confirm` | None |
| `Update Password` | Checks current password presence, minimum length 8, and confirmation match; clears fields and shows toast | `POST /auth/change-password` |
| `Sign out other sessions` | Keeps only sessions where `isCurrent` is true | `DELETE /sessions/others` |
| `Revoke` on a session | Removes that session from local state | `DELETE /sessions/{sessionId}` |
| Theme `Light`, `Dark`, `System` | Sets `document.documentElement.dataset.theme`, writes `Vels:theme`, shows toast | `PATCH /users/me/preferences` if preferences are server-side |
| Accent swatch | Sets `dataset.accent`, writes `Vels:accent`, sets `--primary` and `--pine`, shows toast | `PATCH /users/me/preferences` if preferences are server-side |
| Custom accent color | Calls `handleAccentChange('custom', e.target.value)` | `PATCH /users/me/preferences` if preferences are server-side |
| Dealership copy button | `navigator.clipboard.writeText(dealership.dealerCode)` and toast | None |
| `Discard` in dealership | `setDealership({ ...originalDealership })` | None |
| `Save Dealership Profile` | Updates original state and shows toast | `PATCH /dealerships/{dealerCode}` |
| Header `Instant Settlement` | Calls `handleInstantSettlement` | `POST /settlements/instant` |
| Account reveal toggle | Toggles `payout.showFullNumber` | None |
| `Discard` in payout | `setPayout({ ...originalPayout })` | None |
| `Save Bank Settings` | Updates original payout state and shows toast | `PATCH /settlement-accounts/{id}` |
| `Transfer` | Calls `handleInstantSettlement` | `POST /settlements/instant` |
| `Disburse` | Calls `handleDisburseMechanicCommissions` | `POST /settlements/mechanic-commissions/disburse` |
| Notification filter pills | `setNotifFilter(f)` for `all`, `active`, `muted` | None |
| Notification toggles | Calls `toggleNotif(key)` | `PATCH /notification-preferences` |
| Header `Send Test Alert` | Calls `handleSendTestNotification` | `POST /notifications/test` |
| `Dispatch Test Verification Alert` | Calls `handleSendTestNotification` | `POST /notifications/test` |
| Digest toggle | Calls `toggleNotif('digestEnabled')` | `PATCH /notification-preferences` |
| Delivery time select | `setNotifications({ ...notifications, digestTime: e.target.value })` | `PATCH /notification-preferences` |
| Toast `X` | `setToast(null)` | None |

#### E. Navigation / Links

| Direction | Detail |
|---|---|
| Links TO | No `<Link>` or `navigate` call exists inside `Settings.jsx`. |
| Reached FROM | Rail `Settings`, topbar gear, profile dropdown `Settings & Preferences`, mobile drawer `Settings`, quick-search row `Dealership & Workshop Settings`. |
| Params passed | None. Tabs are local `activeTab` state and are not expressed in the URL. |

#### F. Relations

- `profile` relates to the authenticated user and the topbar user pill.
- `sessions` relates to login sessions and the `Remember on this terminal` concept from `Login.jsx`.
- `theme` and `accent` relate to `DashboardLayout.jsx`, `index.html`, and CSS custom properties in `src/index.css`.
- `dealership` relates to invoice header data, worksheet configuration, and `Dealer Code`.
- `payout` relates to `Referrals.jsx` mechanic commissions and `Reports.jsx` `mechanicPayout`.
- `notifications` relates to dispatch alerts, GST invoices, low-stock warnings, and mechanic payout messages.

#### G. Mock Data Found

```json
{
  "profile": {
    "name": "Vels Partner",
    "email": "dealer.hub@velsagro.com",
    "jobTitle": "Regional Dealer & Service Hub Principal",
    "phone": "+91 98402 33411",
    "role": "Principal Dealer & Super Administrator",
    "initials": "VP",
    "accountTier": "Tier 1 Dealer Hub (Full Spares, Orders & Commission Access)",
    "securityProtocol": "JWT Bearer + SHA-256 Auth Shield"
  }
}
```

```json
[
  { "id": "sess-1", "device": "Windows 11 Workstation · Chrome 130", "ip": "192.168.1.42 (Coimbatore Hub)", "location": "Coimbatore, Tamil Nadu", "created": "2 hours ago", "isCurrent": true },
  { "id": "sess-2", "device": "Android 14 · Vels Hub Mobile App", "ip": "106.198.44.12 (Salem Road Depot)", "location": "Salem, Tamil Nadu", "created": "Yesterday at 6:30 PM", "isCurrent": false },
  { "id": "sess-3", "device": "macOS Sonoma · Safari 18", "ip": "157.48.21.90 (Chennai HQ)", "location": "Chennai, Tamil Nadu", "created": "3 days ago", "isCurrent": false }
]
```

```json
{
  "dealership": {
    "dealerCode": "VELS-DLR-TN-042",
    "tradeName": "Vels Agro Machinery & Equipment Hub",
    "legalName": "Vels Agro Equipments Private Limited",
    "gstin": "33AAAAA0000A1Z5",
    "category": "Grade-A 3S Facility (Sales, Service & Spares)",
    "address": "SF No. 402/1A, Pollachi Main Road, Kinathukadavu",
    "city": "Coimbatore",
    "state": "Tamil Nadu",
    "pin": "642109",
    "hubPhone": "+91 422 261 9000",
    "hubEmail": "dealership@velsagrohub.in",
    "territory": "Coimbatore, Tiruppur, Erode & Nilgiris Agri Belts",
    "serviceBays": "6 Heavy Tractor Bays + 2 Harvester Lifts",
    "sparesArea": "4,500 sq.ft High-Density Spare Parts Depot",
    "certification": "Vels Gold Partner 2026-2027",
    "workingHours": "Mon - Sat: 8:00 AM - 7:30 PM (Sun: Emergency breakdown)",
    "emergencyHotline": "1800 425 9090"
  }
}
```

```json
{
  "payout": {
    "accountNumber": "982400192830114",
    "showFullNumber": false,
    "holderName": "Vels Agro Equipments Pvt Ltd - Dealer Clearing",
    "bankName": "HDFC Bank Ltd",
    "branch": "Pollachi Main Road Branch, Coimbatore",
    "ifsc": "HDFC0001842",
    "accountType": "Current Account (Overdraft & Auto-Sweep Active)",
    "upiId": "velshub@hdfcbank",
    "autoSchedule": "Daily Instant Settlement (7:00 PM)",
    "minThreshold": "₹500",
    "settlementBalance": "₹1,84,520",
    "pendingCommission": "₹14,250",
    "mechanicsCount": 14,
    "totalSettledThisYear": "₹4,28,900"
  }
}
```

```json
{
  "notifications": {
    "whatsappUpdates": true,
    "smsAlerts": true,
    "emailInvoices": true,
    "mechanicCommissions": true,
    "lowStockWarnings": true,
    "harvestPromotions": false,
    "destinationWhatsapp": "+91 98402 33411",
    "destinationSms": "+91 98402 33411",
    "destinationEmail": "billing@velsagrohub.in",
    "digestEnabled": true,
    "digestTime": "07:00"
  }
}
```

```json
[
  { "id": "pine", "name": "Pine", "light": "#1f8a5c", "dark": "#6fd6a1", "rgb": "31 138 92" },
  { "id": "terracotta", "name": "Terracotta", "light": "#b9531f", "dark": "#ffa77a", "rgb": "185 83 31" },
  { "id": "ochre", "name": "Ochre", "light": "#d97706", "dark": "#fbbf24", "rgb": "217 119 6" },
  { "id": "cobalt", "name": "Cobalt", "light": "#3b5bdb", "dark": "#9bb1ff", "rgb": "59 91 219" },
  { "id": "ocean", "name": "Ocean", "light": "#1f7f99", "dark": "#7fd0e6", "rgb": "31 127 153" },
  { "id": "graphite", "name": "Graphite", "light": "#50505c", "dark": "#c9c9d3", "rgb": "80 80 92" },
  { "id": "teal", "name": "Teal", "light": "#0d9488", "dark": "#2dd4bf", "rgb": "13 148 136" }
]
```

#### H. Permissions / Roles visible in UI

- Display labels: `Admin`, `Tier 1`, `Tier 1 Super Admin Portal`, `Principal Dealer & Super Administrator`.
- Display states: `Enabled` for Two-Factor Authentication, `Verified` for GSTIN and IFSC, `Auto-Settlement Ready`.
- ⚠️ UNCLEAR: these labels do not control rendering. No permission map, role check, or route guard exists.
- ⚠️ UNCLEAR: `profile.accountTier`, `profile.securityProtocol`, `dealership.category`, `dealership.hubPhone`, `dealership.hubEmail`, `dealership.certification`, `payout.branch`, `payout.minThreshold`, and `notifications.harvestPromotions` are initialized but not rendered or used in handlers.

---

# PHASE 3 – BACKEND HANDOFF

## Entity field tables

### `users` / partner account

| UI source | Exact code field | Suggested column | Suggested type | Notes |
|---|---|---|---|---|
| Login | `role` | `users.role` | `ENUM('dealer','mechanic')` | Local role selector only |
| Login | `email` | `users.email` | `VARCHAR(255) UNIQUE` | Login form |
| Login | `password` | `users.password_hash` | `VARCHAR(255)` | Never store plaintext |
| Settings | `profile.name` | `users.full_name` | `VARCHAR(150)` | Editable |
| Settings | `profile.email` | `users.email` | `VARCHAR(255) UNIQUE` | Read-only identity |
| Settings | `profile.jobTitle` | `users.job_title` | `VARCHAR(150)` | Editable |
| Settings | `profile.phone` | `users.phone` | `VARCHAR(30)` | Editable |
| Settings | `profile.role` | `users.role_label` | `VARCHAR(100)` | Display label |
| Settings | `profile.initials` | `users.initials` | `VARCHAR(2)` | Derived on save |
| Settings | `profile.accountTier` | `users.account_tier` | `VARCHAR(150)` | Initialized but not rendered |
| Settings | `profile.securityProtocol` | `users.security_protocol` | `VARCHAR(100)` | Initialized but not rendered |
| Settings | `passwordData.currentPassword` | `users.password_hash` | `VARCHAR(255)` | Server verification required |
| Settings | `passwordData.newPassword` | `users.password_hash` | `VARCHAR(255)` | Minimum 8 characters in UI |

### `user_sessions`

| UI source | Exact code field | Suggested column | Suggested type | Notes |
|---|---|---|---|---|
| Settings | `id` | `user_sessions.id` | `UUID` | Example values are `sess-1`, `sess-2`, `sess-3` |
| Settings | `device` | `user_sessions.device_label` | `VARCHAR(180)` | Drives icon choice |
| Settings | `ip` | `user_sessions.ip_address` | `VARCHAR(64)` | Includes location text in mock value |
| Settings | `location` | `user_sessions.location` | `VARCHAR(150)` | Display only |
| Settings | `created` | `user_sessions.created_label` | `VARCHAR(80)` | Human-readable relative time |
| Settings | `isCurrent` | `user_sessions.is_current` | `BOOLEAN` | Drives `Revoke` versus `Active Now` |

### `user_preferences`

| UI source | Exact code field | Suggested column | Suggested type | Notes |
|---|---|---|---|---|
| Dashboard | `roleMode` | `user_preferences.dashboard_role_mode` | `VARCHAR(16)` | `dealer` or `mechanic` |
| Dashboard | `activeSeries.in` | `user_preferences.show_stock_in` | `BOOLEAN` | Chart legend |
| Dashboard | `activeSeries.out` | `user_preferences.show_stock_out` | `BOOLEAN` | Chart legend |
| Dashboard | `activeSeries.value` | `user_preferences.show_turnover` | `BOOLEAN` | Chart legend |
| Reports | `activeTab` | `user_preferences.reports_active_tab` | `VARCHAR(20)` | `months`, `orders`, `comparison` |
| Settings | `activeTab` | `user_preferences.settings_active_tab` | `VARCHAR(20)` | `account`, `dealership`, `payout`, `notifications` |
| Settings and layout | `theme` | `user_preferences.theme_mode` | `VARCHAR(10)` | Also stored in `Vels:theme` |
| Settings and layout | `accent` | `user_preferences.accent_id` | `VARCHAR(20)` | Also stored in `Vels:accent` |
| Settings | `customAccentColor` | `user_preferences.custom_accent_hex` | `CHAR(7)` | Native color input |

### `dealerships`

| UI source | Exact code field | Suggested column | Suggested type | Notes |
|---|---|---|---|---|
| Settings | `dealerCode` | `dealerships.dealer_code` | `VARCHAR(50) UNIQUE` | Read-only in UI |
| Settings | `tradeName` | `dealerships.trade_name` | `VARCHAR(180)` | Editable |
| Settings | `legalName` | `dealerships.legal_name` | `VARCHAR(180)` | Editable |
| Settings | `gstin` | `dealerships.gstin` | `VARCHAR(20)` | Uppercased in UI |
| Settings | `category` | `dealerships.category` | `VARCHAR(100)` | Not rendered |
| Settings | `address` | `dealerships.address` | `VARCHAR(255)` | Editable |
| Settings | `city` | `dealerships.city` | `VARCHAR(100)` | Editable |
| Settings | `state` | `dealerships.state` | `VARCHAR(80)` | Editable select |
| Settings | `pin` | `dealerships.postal_pin` | `VARCHAR(10)` | Editable |
| Settings | `hubPhone` | `dealerships.hub_phone` | `VARCHAR(30)` | Not rendered |
| Settings | `hubEmail` | `dealerships.hub_email` | `VARCHAR(255)` | Not rendered |
| Settings | `territory` | `dealerships.territory` | `VARCHAR(255)` | Display only |
| Settings | `serviceBays` | `dealerships.service_bays` | `VARCHAR(150)` | Display only |
| Settings | `sparesArea` | `dealerships.spares_area` | `VARCHAR(150)` | Display only |
| Settings | `certification` | `dealerships.certification` | `VARCHAR(100)` | Not rendered |
| Settings | `workingHours` | `dealerships.working_hours` | `VARCHAR(180)` | Display only |
| Settings | `emergencyHotline` | `dealerships.emergency_hotline` | `VARCHAR(30)` | Display only |

### `settlement_accounts`

| UI source | Exact code field | Suggested column | Suggested type | Notes |
|---|---|---|---|---|
| Settings | `accountNumber` | `settlement_accounts.account_number` | `VARCHAR(50) ENCRYPTED` | Masked by `type="password"` |
| Settings | `holderName` | `settlement_accounts.holder_name` | `VARCHAR(180)` | Editable |
| Settings | `bankName` | `settlement_accounts.bank_name` | `VARCHAR(120)` | Editable |
| Settings | `branch` | `settlement_accounts.branch` | `VARCHAR(180)` | Not rendered |
| Settings | `ifsc` | `settlement_accounts.ifsc` | `VARCHAR(20)` | Uppercased in UI |
| Settings | `accountType` | `settlement_accounts.account_type` | `VARCHAR(80)` | Select |
| Settings | `upiId` | `settlement_accounts.upi_id` | `VARCHAR(120)` | Editable |
| Settings | `autoSchedule` | `settlement_accounts.auto_schedule` | `VARCHAR(80)` | Select |
| Settings | `minThreshold` | `settlement_accounts.min_threshold` | `DECIMAL(12,2)` | Not rendered |
| Settings | `settlementBalance` | Derived from `settlements.amount` | `DECIMAL(12,2)` | Display only |
| Settings | `pendingCommission` | Derived from `referral_payouts.amount` | `DECIMAL(12,2)` | Display only |
| Settings | `mechanicsCount` | Derived from `referral_codes.id` | `INT` | Display only |
| Settings | `totalSettledThisYear` | Derived from `referral_payouts.settled_at` | `DECIMAL(12,2)` | Display only |

### `notification_preferences`

| UI source | Exact code field | Suggested column | Suggested type | Notes |
|---|---|---|---|---|
| Settings | `whatsappUpdates` | `notification_preferences.whatsapp_updates` | `BOOLEAN` | Toggle |
| Settings | `smsAlerts` | `notification_preferences.sms_alerts` | `BOOLEAN` | Toggle |
| Settings | `emailInvoices` | `notification_preferences.email_invoices` | `BOOLEAN` | Toggle |
| Settings | `mechanicCommissions` | `notification_preferences.mechanic_commissions` | `BOOLEAN` | Toggle |
| Settings | `lowStockWarnings` | `notification_preferences.low_stock_warnings` | `BOOLEAN` | Toggle |
| Settings | `harvestPromotions` | `notification_preferences.harvest_promotions` | `BOOLEAN` | Not rendered |
| Settings | `destinationWhatsapp` | `notification_preferences.whatsapp_destination` | `VARCHAR(30)` | Display only |
| Settings | `destinationSms` | `notification_preferences.sms_destination` | `VARCHAR(30)` | Display only |
| Settings | `destinationEmail` | `notification_preferences.email_destination` | `VARCHAR(255)` | Display only |
| Settings | `digestEnabled` | `notification_preferences.digest_enabled` | `BOOLEAN` | Toggle |
| Settings | `digestTime` | `notification_preferences.digest_time` | `TIME` | Select |

### `customers`

| UI source | Exact code field | Suggested column | Suggested type |
|---|---|---|---|
| Customers | `id` | `customers.id` | `VARCHAR(30) PRIMARY KEY` |
| Customers | `name` | `customers.name` | `VARCHAR(150)` |
| Customers | `company` | `customers.company` | `VARCHAR(150)` |
| Customers | `phone` | `customers.phone` | `VARCHAR(30)` |
| Customers | `email` | `customers.email` | `VARCHAR(255)` |
| Customers | `location` | `customers.location` | `VARCHAR(150)` |
| Customers | `vehicleType` | `customers.vehicle_type` | `VARCHAR(80)` |
| Customers | `vehicleReg` | `customers.vehicle_reg` | `VARCHAR(50)` |
| Customers | `referredBy` | `customers.referred_by` | `VARCHAR(120)` |
| Customers | `onboardedDate` | `customers.onboarded_date` | `DATE` |
| Customers | `ordersCount` | Derived from `orders.customer_id` | `INT` |
| Customers | `totalSpent` | Derived from `orders.total_amount` | `DECIMAL(12,2)` |
| Customers | `status` | `customers.status` | `VARCHAR(20)` |

### `orders` and `order_items`

| UI source | Exact code field | Suggested column | Suggested type |
|---|---|---|---|
| Orders | `id` | `orders.id` | `VARCHAR(30) PRIMARY KEY` |
| Orders | `date` | `orders.order_date` | `DATE` |
| Orders | `customer` | `customers.name` | `VARCHAR(150)` |
| Orders | `company` | `customers.company` | `VARCHAR(150)` |
| Orders | `phone` | `customers.phone` | `VARCHAR(30)` |
| Orders | `items[].name` | `order_items.name` | `VARCHAR(200)` |
| Orders | `items[].qty` | `order_items.qty` | `INT` |
| Orders | `items[].price` | `order_items.unit_price` | `DECIMAL(12,2)` |
| Orders | `totalAmount` | `orders.total_amount_display` | `VARCHAR(30)` |
| Orders | `numericTotal` | `orders.total_amount` | `DECIMAL(12,2)` |
| Orders | `paymentStatus` | `orders.payment_status` | `VARCHAR(30)` |
| Orders | `fulfillmentStatus` | `orders.fulfillment_status` | `VARCHAR(30)` |
| Orders | `mechanicName` | `referral_codes.holder_name` | `VARCHAR(150)` |
| Orders | `mechanicCommission` | `referral_payouts.display_amount` | `VARCHAR(50)` |
| Orders | `deliveryAddress` | `orders.delivery_address` | `VARCHAR(255)` |

### `spare_parts_inventory`

| UI source | Exact code field | Suggested column | Suggested type |
|---|---|---|---|
| Dashboard | `month` | `inventory_movement.month` | `VARCHAR(20)` |
| Dashboard | `stockIn` | `inventory_movement.stock_in_units` | `INT` |
| Dashboard | `stockOut` | `inventory_movement.stock_out_units` | `INT` |
| Dashboard | `turnover` | `inventory_movement.turnover_thousands` | `DECIMAL(12,2)` |
| Dashboard | `name` | `spare_parts.name` | `VARCHAR(200)` |
| Dashboard | `category` | `spare_parts.category` | `VARCHAR(100)` |
| Dashboard | `sales` | Derived from `order_items.qty` | `INT` |
| Dashboard | `revenue` | Derived from `order_items.qty * order_items.unit_price` | `DECIMAL(12,2)` |
| Dashboard | `thumb` | `spare_parts.image_url` | `VARCHAR(255)` |
| Reports | `name` | `spare_part_categories.name` | `VARCHAR(120)` |
| Reports | `value` | `spare_part_categories.revenue_share_pct` | `DECIMAL(5,2)` |

### `referral_codes` and `referral_payouts`

| UI source | Exact code field | Suggested column | Suggested type |
|---|---|---|---|
| Referrals | `id` | `referral_codes.id` | `VARCHAR(30) PRIMARY KEY` |
| Referrals | `code` | `referral_codes.code` | `VARCHAR(80) UNIQUE` |
| Referrals | `holder` | `referral_codes.holder_name` | `VARCHAR(150)` |
| Referrals | `role` | `referral_codes.partner_role` | `VARCHAR(150)` |
| Referrals | `commissionRate` | `referral_codes.commission_rate` | `DECIMAL(4,2)` |
| Referrals | `uses` | Derived from `customers.referral_code_id` | `INT` |
| Referrals | `revenue` | Derived from attributed `orders.total_amount` | `DECIMAL(12,2)` |
| Referrals | `payout` | Derived from `referral_payouts.amount` | `DECIMAL(12,2)` |
| Referrals | `status` | `referral_codes.status` | `VARCHAR(20)` |
| Referrals | `created` | `referral_codes.created_date` | `DATE` |

### `activity_feed` and `alerts`

| UI source | Exact code field | Suggested column | Suggested type |
|---|---|---|---|
| Dashboard | `title` | `activity_feed.title` | `VARCHAR(180)` |
| Dashboard | `sub` | `activity_feed.description` | `VARCHAR(255)` |
| Dashboard | `time` | `activity_feed.created_label` | `VARCHAR(40)` |
| Dashboard | `icon` | `activity_feed.icon_key` | `VARCHAR(40)` |
| Dashboard | `tone` | `activity_feed.tone` | `VARCHAR(40)` |
| Dashboard alert | `title` | `alerts.title` | `VARCHAR(180)` |
| Dashboard alert | `sub` | `alerts.description` | `VARCHAR(255)` |
| Dashboard alert | `tag` | `alerts.action_label` | `VARCHAR(40)` |
| Dashboard alert | `link` | `alerts.target_route` | `VARCHAR(80)` |
| Dashboard alert | `icon` | `alerts.icon_key` | `VARCHAR(40)` |
| Dashboard alert | `tone` | `alerts.tone` | `VARCHAR(40)` |

## Relationship summary

```mermaid
erDiagram
  USERS ||--o{ USER_SESSIONS : has
  USERS ||--o| USER_PREFERENCES : owns
  USERS ||--o| NOTIFICATION_PREFERENCES : configures
  USERS ||--o| SETTLEMENT_ACCOUNTS : manages
  DEALERSHIPS ||--o{ USERS : employs
  DEALERSHIPS ||--o| SETTLEMENT_ACCOUNTS : uses
  REFERRAL_CODES ||--o{ CUSTOMERS : attributes
  REFERRAL_CODES ||--o{ REFERRAL_PAYOUTS : earns
  CUSTOMERS ||--o{ ORDERS : places
  ORDERS ||--|{ ORDER_ITEMS : contains
  SPARE_PARTS ||--o{ ORDER_ITEMS : sold_as
  SPARE_PARTS ||--o{ INVENTORY_MOVEMENT : tracked_by
  SPARE_PART_CATEGORIES ||--o{ SPARE_PARTS : groups
  ORDERS ||--o{ ACTIVITY_FEED : generates
  CUSTOMERS ||--o{ ALERTS : triggers
  ORDERS ||--o{ ALERTS : triggers
  SPARE_PARTS ||--o{ ALERTS : triggers_low_stock
  REFERRAL_PAYOUTS ||--o| SETTLEMENT_ACCOUNTS : settled_to
```

- `users` drive Login, Settings profile, sessions, preferences, and notification destinations.
- `dealerships` provide dealer code, GSTIN, legal entity, address, territory, service capacity, and hotline data.
- `settlement_accounts` provide bank and UPI payout configuration and balances.
- `referral_codes` attribute `customers` and produce `referral_payouts`.
- `orders` link a customer to one or more `order_items` and to a mechanic commission.
- `spare_parts` connect order items, dashboard inventory movement, top-moving spares, and report category distribution.
- `activity_feed` and `alerts` are read models derived from customers, orders, mechanics, and inventory levels.

## Mermaid page-flow chart

```mermaid
flowchart TD
  A["/login<br/>Login"] -->|submit| B["/<br/>Dashboard"]
  B -->|Onboard Farmer| C["/customers<br/>Customers"]
  B -->|New Order, Pack alert, Reorder alert| D["/orders<br/>Orders"]
  B -->|Gross Turnover, On Track, Analytics| E["/reports<br/>Reports"]
  B -->|Mechanic Rewards Pool| F["/referrals<br/>Referrals"]
  G["DashboardLayout topbar, rail, mobile drawer"] --> B
  G --> C
  G --> D
  G --> E
  G --> F
  G -->|Settings gear, profile dropdown| H["/settings<br/>Settings"]
  H -->|Sign Out| A
  G -->|Sign Out| A
  C -->|layout navigation only| D
  D -->|layout navigation only| E
  E -->|layout navigation only| F
  F -->|layout navigation only| H
  I["*<br/>wildcard"] -->|Navigate to="/" replace| B
```

## Master API requirement list

All endpoints below are recommendations. The frontend contains no API client, no base URL, and no request calls.

| Method | Suggested endpoint | Purpose | UI source |
|---|---|---|---|
| `POST` | `/auth/login` | Validate `email`, `password`, and `role`; issue session token | Login submit |
| `POST` | `/auth/forgot-password` | Start password recovery workflow | Login `Forgot Code?` |
| `POST` | `/auth/change-password` | Verify current password and update `password_hash` | Settings `Update Password` |
| `GET` | `/users/me` | Load current profile, role labels, preferences | Settings Account tab |
| `PATCH` | `/users/me` | Update name, job title, phone, initials | Settings profile save |
| `GET` | `/users/me/preferences` | Load theme, accent, dashboard mode, chart legends, active tabs | Settings and layout |
| `PATCH` | `/users/me/preferences` | Persist theme, accent, dashboard mode, chart legends, active tabs | Settings and layout |
| `GET` | `/sessions` | List active sessions | Settings session list |
| `DELETE` | `/sessions/{sessionId}` | Revoke one session | Settings `Revoke` |
| `DELETE` | `/sessions/others` | Revoke all non-current sessions | Settings `Sign out other sessions` |
| `GET` | `/dealerships/{dealerCode}` | Load dealership registration and workshop details | Settings Dealership tab |
| `PATCH` | `/dealerships/{dealerCode}` | Save dealership registration and workshop details | Settings dealership save |
| `GET` | `/settlement-accounts/{id}` | Load bank, branch, IFSC, UPI, and settlement settings | Settings Payout tab |
| `PATCH` | `/settlement-accounts/{id}` | Save bank, branch, IFSC, UPI, and settlement settings | Settings payout save |
| `POST` | `/settlements/instant` | Transfer available settlement balance | Settings `Instant Settlement` and `Transfer` |
| `POST` | `/settlements/mechanic-commissions/disburse` | Disburse pending mechanic claims | Settings `Disburse` |
| `GET` | `/notification-preferences` | Load notification channels and digest configuration | Settings Notifications tab |
| `PATCH` | `/notification-preferences` | Update channels, destinations, and digest configuration | Settings toggles and select |
| `POST` | `/notifications/test` | Send test alert through configured channels | Settings test alert buttons |
| `GET` | `/customers` | List customers with search, status, and source filters | Customers table |
| `GET` | `/customers/{id}` | Load customer profile details | Customers profile modal |
| `POST` | `/customers` | Onboard a customer | Customers onboarding submit |
| `GET` | `/customers/export?format=csv` | Export customer directory | Customers `Export CSV` |
| `POST` | `/customers/{id}/contact` | Record or initiate farmer contact | Customers `Contact Farmer` |
| `GET` | `/orders` | List orders with search, status, and month filters | Orders table |
| `GET` | `/orders/{id}` | Load full invoice and dispatch tracker data | Orders invoice modal |
| `POST` | `/orders` | Create an order with items and attribution | Orders create modal |
| `GET` | `/orders/{id}/invoice?format=pdf` | Generate printable invoice | Orders `Print Invoice` |
| `GET` | `/orders/export?format=csv` | Export order manifest | Orders `Export Manifest` |
| `GET` | `/spare-parts` | List spare parts and category data | Dashboard, Orders, Reports |
| `GET` | `/spare-parts/low-stock` | List low-stock spares | Dashboard `Reorder` alert |
| `GET` | `/referral-codes` | List mechanic referral codes | Referrals table |
| `GET` | `/referral-codes/{code}` | Validate and fetch a code for copy or share audit | Referrals copy actions |
| `POST` | `/referral-codes` | Create and activate a mechanic code | Referrals create modal |
| `GET` | `/reports/monthly-performance` | Revenue versus target by month | Reports months tab |
| `GET` | `/reports/category-distribution` | Spare parts category volume share | Reports donut chart |
| `GET` | `/reports/order-size-distribution` | Ticket size buckets | Reports orders tab |
| `GET` | `/reports/month-over-month` | October versus November comparison rows | Reports comparison tab |
| `GET` | `/reports/export?format=pdf` | Generate comprehensive PDF report | Reports `Download PDF` |
| `GET` | `/dashboard/summary` | KPI values by role | Dashboard KPI cards |
| `GET` | `/dashboard/inventory-movement` | Monthly stock in, dispatched, and turnover | Dashboard bar chart |
| `GET` | `/dashboard/sales-target` | Monthly quota, sales count, and realization percentage | Dashboard sales gauge |
| `GET` | `/dashboard/activities` | Recent activities feed | Dashboard activity list |
| `GET` | `/dashboard/alerts` | Pending KYC, packing, and low-stock alerts | Dashboard alert list |
| `GET` | `/dashboard/top-moving-spares` | Top spares by units and revenue | Dashboard top-moving list |

## Dashboard aggregate queries

The current frontend hardcodes every dashboard value. Backend queries should return the following shapes.

### KPI summary

```sql
SELECT
  (SELECT COUNT(*) FROM customers WHERE status IN ('active', 'pending')) AS total_farm_fleets,
  (SELECT COALESCE(SUM(total_amount), 0)
     FROM orders
    WHERE order_date >= DATE_TRUNC('month', CURRENT_DATE)
      AND fulfilment_status <> 'cancelled') AS dealer_gross_turnover_mtd,
  (SELECT COALESCE(SUM(rp.amount), 0)
     FROM referral_payouts rp
    WHERE rp.created_at >= DATE_TRUNC('month', CURRENT_DATE)) AS mechanic_rewards_pool;
```

Current hardcoded values: `318`, `842950`, `124680`, `42140`. Mechanic turnover is a separate role-specific value in `Dashboard.jsx`; ⚠️ UNCLEAR: how it is calculated.

### Monthly inventory movement

```sql
SELECT
  TO_CHAR(movement_date, 'Mon') AS month,
  SUM(stock_in_units) AS stockIn,
  SUM(stock_out_units) AS stockOut,
  SUM(turnover_thousands) AS turnover
FROM inventory_movement
WHERE movement_date >= DATE '2026-06-01'
GROUP BY DATE_TRUNC('month', movement_date), TO_CHAR(movement_date, 'Mon')
ORDER BY DATE_TRUNC('month', movement_date);
```

Current hardcoded rows:

```json
[
  { "month": "Jun", "stockIn": 120, "stockOut": 98, "turnover": 420 },
  { "month": "Jul", "stockIn": 145, "stockOut": 110, "turnover": 490 },
  { "month": "Aug", "stockIn": 160, "stockOut": 135, "turnover": 580 },
  { "month": "Sep", "stockIn": 175, "stockOut": 152, "turnover": 640 },
  { "month": "Oct", "stockIn": 195, "stockOut": 178, "turnover": 730 },
  { "month": "Nov", "stockIn": 215, "stockOut": 198, "turnover": 843 }
]
```

### Sales target and realization

```sql
SELECT
  COALESCE(SUM(o.total_amount), 0) AS total_revenue,
  COUNT(*) AS number_of_sales,
  t.target_amount,
  ROUND(100 * COALESCE(SUM(o.total_amount), 0) / NULLIF(t.target_amount, 0), 1) AS realization_pct
FROM orders o
CROSS JOIN sales_targets t
WHERE o.order_date >= DATE_TRUNC('month', CURRENT_DATE)
  AND t.period_month = DATE_TRUNC('month', CURRENT_DATE)
  AND o.fulfilment_status <> 'cancelled'
GROUP BY t.target_amount;
```

Current hardcoded values: `842950`, `168`, `1000000`, `84.3%`, display `₹8.43L / ₹10L Goal`.

### Recent activities

```sql
SELECT
  activity_key,
  title,
  description,
  created_at,
  icon_key,
  tone
FROM activity_feed
ORDER BY created_at DESC
LIMIT 4;
```

Current activity types: order dispatched, farmer customer onboarded, mechanic reward credited, bulk order placed.

### Alerts

```sql
SELECT
  'Pending KYC Verification' AS title,
  COUNT(*) AS pending_count
FROM customers
WHERE status = 'pending'

UNION ALL

SELECT
  'Orders Awaiting Packing' AS title,
  COUNT(*) AS processing_count
FROM orders
WHERE fulfilment_status = 'processing'

UNION ALL

SELECT
  'Low Stock: Harvester Belts' AS title,
  SUM(CASE WHEN stock_units < 4 THEN 1 ELSE 0 END) AS low_stock_count
FROM spare_parts
WHERE category = 'Harvester Belts';
```

Current hardcoded values: `3 Pending`, `Needs RC document review`, `9 Orders Awaiting Packing`, `Stock count: 4 units left in inventory`.

### Top moving spares

```sql
SELECT
  sp.name,
  sp.category,
  SUM(oi.qty) AS units_sold,
  SUM(oi.qty * oi.unit_price) AS gross_revenue,
  sp.image_url
FROM order_items oi
JOIN spare_parts sp ON sp.id = oi.spare_part_id
JOIN orders o ON o.id = oi.order_id
WHERE o.order_date >= CURRENT_DATE - INTERVAL '30 days'
  AND o.fulfilment_status <> 'cancelled'
GROUP BY sp.id, sp.name, sp.category, sp.image_url
ORDER BY gross_revenue DESC
LIMIT 3;
```

Current hardcoded rows: `Front Brake Disc Assembly 4WD` with `42 units` and `₹1,76,400`; `Ceramic Clutch Plate 310mm` with `18 units` and `₹3,33,000`; `Tractor Engine Oil 15W40 (50L)` with `29 units` and `₹2,87,100`.

### Reports monthly performance

```sql
SELECT
  TO_CHAR(period_month, 'Mon') AS month,
  SUM(revenue_amount) AS revenue,
  SUM(target_amount) AS target,
  SUM(order_count) AS orders,
  SUM(mechanic_payout_amount) AS mechanicPayout
FROM report_monthly_performance
GROUP BY period_month
ORDER BY period_month;
```

Current hardcoded final month row: `{ "month": "Nov (MTD)", "revenue": 842950, "target": 750000, "orders": 98, "mechanicPayout": 42140 }`.

### Category distribution

```sql
SELECT
  category_name AS name,
  ROUND(100 * SUM(revenue_amount) / SUM(SUM(revenue_amount)) OVER (), 0) AS value
FROM order_items
JOIN spare_parts ON spare_parts.id = order_items.spare_part_id
GROUP BY category_name;
```

Current hardcoded values: `36`, `26`, `20`, `12`, `6`.

### Order ticket size distribution

```sql
SELECT
  CASE
    WHEN total_amount < 5000 THEN '< ₹5,000'
    WHEN total_amount BETWEEN 5000 AND 15000 THEN '₹5,000 - ₹15,000'
    WHEN total_amount BETWEEN 15001 AND 30000 THEN '₹15,000 - ₹30,000'
    ELSE '> ₹30,000'
  END AS range,
  COUNT(*) AS count
FROM orders
WHERE fulfilment_status <> 'cancelled'
GROUP BY range;
```

Current hardcoded counts: `28`, `52`, `41`, `19` with shares `20`, `37`, `29`, `14`.

## File uploads

- No `<input type="file">` exists anywhere in `src/`.
- No `FormData`, multipart request, file preview, upload progress, or document manager exists.
- Dashboard alert `Pending KYC Verification` mentions `Needs RC document review`, but ⚠️ UNCLEAR: whether RC documents are uploaded elsewhere because no upload control is present.
- Customer onboarding has no KYC document fields.
- Profile avatar uses derived initials only; no avatar upload exists.
- Brand images are static public URLs: `/brand/vels_logo_512.png`, `/brand/tractor_bg.jpg`, `/brand/cat_spares.jpg`, `/brand/cat_tractor.jpg`, `/brand/cat_harvester.jpg`.
- CSV and PDF actions are alerts only; no file generation request exists.
- If backend file upload is added, suggested tables are `customer_documents`, `user_avatars`, and `generated_reports`, with storage URLs, MIME type, file size, uploaded by, and uploaded at fields.

## Global features

- Browser routing through `BrowserRouter`, nested layout route, and wildcard redirect to `/`.
- Custom design system in `src/index.css` using CSS variables and classes `.app`, `.rail`, `.top`, `.bento-grid`, `.bento-card`, `.vels-table`, `.modal-overlay`, `.kpi`, `.db-*`, `.st-grid--*`, and responsive media queries.
- Theme engine with `data-theme`, `data-accent`, CSS custom properties, View Transitions ripple support, and localStorage keys `Vels:theme`, `Vels:accent`, `Vels:side`.
- Sidebar collapse state stored in `Vels:side`.
- GSAP motion utilities in `src/motion.js`: `transitionTheme`, `slidePill`, `bindMagnetic`, `initLiftAnimations`, `animateCards`, `animateRows`, `animateCounter`, `Counter`, `animateSplitTitle`, `playHaptic`, `animatePulse`, `animatePop`, `animateTitle`, `flashElement`, `splitText`.
- Global quick search modal with `⌘K` and `Ctrl+K`, static jump rows, `Escape` close, and overlay close.
- Notification bell alert: `All shipments & mechanic payouts are up to date.`
- Clipboard actions for referral codes, share URL, and dealer code.
- External WhatsApp share using `window.open('https://wa.me/?text=' + encodedText, '_blank')`.
- Native browser alerts for exports, invoice printing, support contact, helpdesk, and action confirmations.
- Toast notifications in Settings with success and error styles.
- Responsive layout: rail hidden at `max-width: 900px`, mobile menu shown, Settings grids become single column, dashboard grids collapse at `1100px` and `640px`.
- Live dashboard clock using `toLocaleDateString('en-IN', ...)` every 1000ms.
- Counters and chart animations driven by local motion utilities.
- No global error boundary, loading state, empty API state, server cache, auth context, request interceptor, or persistent business data layer.

## ⚠️ Unclear / missing items

1. ⚠️ UNCLEAR: authentication behavior. Login navigates to `/` without credential verification. No token, cookie, session storage, or auth context exists.
2. ⚠️ UNCLEAR: authorization behavior. All routes are accessible without guards, and role values do not hide or allow actions.
3. ⚠️ UNCLEAR: `Login.jsx` role is not propagated. Both dealer and mechanic land on the same dashboard.
4. ⚠️ UNCLEAR: `Dashboard.jsx` `roleMode` changes only the gross turnover KPI. The source of `124680` for mechanic mode is not shown.
5. ⚠️ UNCLEAR: `318` total farm fleets does not match the 7 customer records in `Customers.jsx`.
6. ⚠️ UNCLEAR: KPI deltas `+12 this week`, `+24.8%`, `42 Partners`, and `+15.4%` are literal strings without source calculations.
7. ⚠️ UNCLEAR: `84.3%` sales realization and `₹8.43L / ₹10L Goal` are hardcoded and do not match the hardcoded `₹842,950` value exactly enough to infer a live formula.
8. ⚠️ UNCLEAR: the quick-search input is uncontrolled and does not filter the four static jump rows.
9. ⚠️ UNCLEAR: Customers `formData.location` has no rendered input, so newly onboarded customers receive `location: ''`.
10. ⚠️ UNCLEAR: Customers `Register & Onboard` creates an ID with `` `CUST-00${customers.length + 1}` ``, which can collide after deletes or concurrent creation.
11. ⚠️ UNCLEAR: Customers `Export CSV` and `Contact Farmer` are alerts with no data export or telephony call.
12. ⚠️ UNCLEAR: Orders create form controls are uncontrolled and their values are ignored by `onSubmit`; the inserted order is always a hardcoded Karthik Raja order with `Combine Harvester Belt Kit`.
13. ⚠️ UNCLEAR: Orders `ORD-98${orders.length + 220}` can collide and does not use backend sequencing.
14. ⚠️ UNCLEAR: Orders month filter only checks `2026-11` and `2026-10`; no other months are supported.
15. ⚠️ UNCLEAR: Orders invoice stepper derives from `fulfillmentStatus`, but no API updates fulfillment state.
16. ⚠️ UNCLEAR: Reports `activeTab` is local state and is not reflected in URL or backend request.
17. ⚠️ UNCLEAR: Reports `Download PDF` is an alert with no generated file.
18. ⚠️ UNCLEAR: Referrals `status` is stored as `'active'` but the table always renders `Active Partner`.
19. ⚠️ UNCLEAR: Referrals share URL `https://velsagro.com/join?ref=VELS-MECH-2026` is hardcoded; routing or backend validation for `ref` is absent.
20. ⚠️ UNCLEAR: Referrals commission rates `5.0%`, `6.0%`, and `7.5%` are selectable, but mock data includes `4.5%` for `KUMAR-VELS-110`.
21. ⚠️ UNCLEAR: Settings role labels `Admin`, `Tier 1`, and `Principal Dealer & Super Administrator` are display only and do not affect permissions.
22. ⚠️ UNCLEAR: Settings password change validates locally and clears the form, but no password is changed.
23. ⚠️ UNCLEAR: Settings `Update Password` is disabled only when current and new password are empty; confirmation mismatch is checked only after submit.
24. ⚠️ UNCLEAR: Settings `Sign out other sessions`, `Revoke`, `Transfer`, `Disburse`, and test alerts only mutate local state or show toasts.
25. ⚠️ UNCLEAR: Settings notification subtab badge says `6 Live`, but only five notification event rows are rendered. `harvestPromotions` exists in state but has no row.
26. ⚠️ UNCLEAR: Settings destination phone and email values are display only; there are no inputs for editing them.
27. ⚠️ UNCLEAR: Settings unused state fields are `profile.accountTier`, `profile.securityProtocol`, `dealership.category`, `dealership.hubPhone`, `dealership.hubEmail`, `dealership.certification`, `payout.branch`, `payout.minThreshold`, and `notifications.harvestPromotions`.
28. ⚠️ UNCLEAR: no API base URL, proxy, environment configuration, request headers, auth headers, or error handling exists.
29. ⚠️ UNCLEAR: no list API supports pagination, sorting, server-side filtering, or row-level permissions.
30. ⚠️ UNCLEAR: no file upload flow exists for RC documents, KYC proof, avatar, invoice attachments, or generated reports.
31. ⚠️ UNCLEAR: no inventory master screen exists even though inventory stock levels, low stock alerts, and spare images are shown.
32. ⚠️ UNCLEAR: no notification log or delivery status exists for WhatsApp, SMS, or email.
33. ⚠️ UNCLEAR: no data model exists for activity timestamps; all times are hardcoded strings such as `12m ago`.
34. ⚠️ UNCLEAR: currency amounts are stored as formatted strings in several places and as numbers in others; backend should standardize on numeric monetary values with display formatting at the UI layer.
35. ⚠️ UNCLEAR: `App.css` is present but not imported by `main.jsx`, `App.jsx`, or any page.
36. ⚠️ UNCLEAR: `src/assets/hero.png`, `src/assets/react.svg`, and `src/assets/vite.svg` are present in the source tree but are not referenced by the audited UI files.
37. ⚠️ UNCLEAR: static brand assets under `/brand/` are referenced but their presence and dimensions are outside `src/`.
38. ⚠️ UNCLEAR: wildcard route sends every unknown path to `/` without showing a not-found page.
39. ⚠️ UNCLEAR: theme persistence differs by default: layout accent fallback is `'pine'`, Settings accent fallback is `'terracotta'`, and `index.html` pre-paint script handles `Vels:theme` and `Vels:side` but not `Vels:accent`.
40. ⚠️ UNCLEAR: no backend schema is visible for sales targets, inventory movement, activity feed, alerts, or report snapshots; those tables are proposed from UI needs.


---

## Completeness Checklist

| Check | Result |
|---|---|
| Total routes found in `src/App.jsx` | 8 route entries: `/login`, `/`, `/customers`, `/orders`, `/reports`, `/referrals`, `/settings`, `*` |
| Total pages documented | 7 real pages: Login, Dashboard, Customers, Orders, Reports, Referrals, Settings |
| Wildcard route | `*` documented as `<Navigate to="/" replace />`; it renders no page of its own |
| Routes without a documented page | 0 |
| Pages without a documented route | 0 |
| Settings tabs found | 4: Account Profile, Dealership & Workshop, Payout & Bank Account, Notifications |
| Settings tabs documented | 4 of 4 |
| Settings Account sub-sections documented | Profile, Security & Password Change, Active Sessions, Privileges & Security, Appearance & Theme |
| Settings modals / drawers documented | Password change, session revoke confirmation, instant settlement, commission disbursement, test-alert actions |
| Customers modals documented | Customer profile modal, Onboard customer modal |
| Orders modals documented | Invoice modal, New order modal |
| Reports tabs documented | 3 of 3: Month-Wise Trends, Order-Wise Analytics, MoM (Oct vs Nov) |
| Layout / global features documented | DashboardLayout header tabs, left rail, mobile drawer, topbar actions, quick-search modal, theme and accent controls, sign-out |
| Phase 1 headings completed | Tech stack; folder structure tree; full route map; sidebar/menu structure |
| Phase 2 pages completed | All 7 pages, each with sections A–H |
| Phase 3 headings completed | Entity field tables; relationship summary; Mermaid page-flow chart; master API requirement list; dashboard aggregate queries; file uploads; global features; unclear/missing items |

No page, route, tab, modal, or form in `dealorfrontend/src` was skipped, abbreviated, or collapsed into a shorthand reference. All field names, state keys, and suggested database columns are recorded verbatim where present; absent or ambiguous behaviour is marked with `⚠️ UNCLEAR: <reason>`.
