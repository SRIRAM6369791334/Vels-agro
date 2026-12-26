# Vels Agro Mobile App (Flutter) — Issues & Action Items for Mobile Developer

> Prepared from codebase audit of `moblie app related files/current/lib/` and live Render logs (`https://vels-agro.onrender.com`).  
> Backend-side compatibility fixes for order status mapping are already handled separately; the items below require **Flutter app changes** and a new app build.

---

## Summary

| # | Priority | Area | Issue |
|---|----------|------|-------|
| 1 | **High** | Push → Order Tracking | Foreground FCM push only reloads notifications bell, not orders/tracking |
| 2 | **High** | Push → Navigation | Tapping an order push notification does not refresh `ordersProvider` / `orderTrackingProvider` |
| 3 | **High** | Tracking State | `orderTrackingProvider` uses `Order` object identity (no `==`/`hashCode`), causing unnecessary API refetches every 15s |
| 4 | **High** | Status Mapping | App reads raw `status` / `orderStatus` instead of backend `appStatus` |
| 5 | **Medium** | Device Token Registration | Concurrent `PUT /customer/devices` calls on login lack an in-flight guard (causes `customer_devices_push_token_key` duplicate-key races in logs) |
| 6 | **Medium** | Tracking Timeline | `ApiMappers.withTracking()` appends duplicate scan events on every merge without deduplication |
| 7 | **Low** | Return Window | `Order.canReturn` hardcodes `< 7` days instead of reading server `canReturn` / `returnWindowEndsAt` |
| 8 | **Low** | Config / Release Check | Verify `ApiConfig.baseUrl` and `FCM_SERVICE_ACCOUNT_JSON` alignment with backend |
| 9 | **High** | Banners | Uploaded banner `imageUrl`, `badgeText`, and `deepLink` are ignored (`PromoBanner` renders hardcoded gradients) |
| 10 | **High** | Banners | Banner tap handler only handles `CATEGORY` links; `COUPON`, `DISCOUNT`, `OFFER`, `PRODUCT`, `DEALER`, `CUSTOM` are ignored |
| 11 | **Low** | Home UI Polish | Banner title peeks/clips, search placeholder wraps to 2 lines, 4 categories leave an orphan tile in 3-col grid |
| 12 | **Medium** | Session / UX | Hardcoded 15-minute `SessionGuard` auto-logout logs customers out on idle or background |
| 13 | **High** | Performance / Checkout | Update `ApiConfig.baseUrl` to Singapore API (`https://vels-agro-sg.onrender.com`) to fix slowness & `503 SERVICE_BUSY` |

---

## 1. [HIGH] Foreground push notification does not refresh orders / tracking

- **File:** `lib/core/push/push_notifications.dart` (lines `258–273`)
- **Current behavior:**
  ```dart
  Future<void> _onForeground(RemoteMessage m) async {
    if (!_signedIn) return;
    unawaited(ref.read(notificationProvider.notifier).reload());
    ...
  ```
  When an order/payment/shipment FCM push arrives while the app is open, only the bell notification list reloads. The Order Details screen and green ticks wait up to **15 seconds** for `liveOrdersProvider` to poll.
- **What to fix:**
  When `m.data['type']` is `ORDER`, `PAYMENT`, or `SHIPMENT` (or `orderId` / `orderNumber` / `referenceType == 'ORDER'` is present), immediately refresh orders and invalidate tracking:
  ```dart
  final String type = '${m.data['type'] ?? ''}'.toUpperCase();
  if (type == 'ORDER' || type == 'PAYMENT' || type == 'SHIPMENT' || PushTarget.fromData(m.data).orderId != null) {
    unawaited(ref.read(ordersProvider.notifier).silentRefresh());
    // Also invalidate orderTrackingProvider for that order if open.
  }
  ```
  *(Note: add a `silentRefresh()` method on `OrdersController` that updates `state = AsyncData(rows)` without flashing `AsyncLoading()` spinner.)*

---

## 2. [HIGH] Tapping a push notification does not force-refresh the target order

- **Files:** `lib/core/push/push_notifications.dart` (lines `292–301`), `lib/app/nav.dart` (lines `58–63`)
- **Current behavior:**
  `_open(PushTarget target)` calls `notificationProvider.notifier.reload()` and pushes `OrderDetailsScreen(orderId: target.orderId!)`. If the order list was cached before the status change (or the app was resumed from background), the screen briefly shows stale ticks until the 15s poll fires.
- **What to fix:**
  Trigger a silent order refresh inside `_open()` (and on `AppLifecycleState.resumed` when on `OrdersScreen` / `OrderDetailsScreen`) so the green tick updates immediately when the user taps the notification or returns to the app.

---

## 3. [HIGH] `orderTrackingProvider` family keyed by full `Order` object (no `==`/`hashCode`)

- **Files:**
  - `lib/api/future_provider/account_future_providers.dart` (line `39`)
  - `lib/features/orders/order_details_screen.dart` (line `66`)
  - `lib/data/models/models.dart` (`class Order`, lines `537–642`)
  - `lib/state/shop_providers.dart` (`liveOrdersProvider`, lines `161–179`)
- **Current behavior:**
  ```dart
  final orderTrackingProvider = FutureProvider.autoDispose.family<Order, Order>((ref, order) {
    return ref.watch(orderRepositoryProvider).track(order);
  });
  ```
  Because `Order` does **not** override `==` / `hashCode`, every 15-second poll in `liveOrdersProvider` creates new `Order` instances, spawning a brand-new `orderTrackingProvider` key and re-calling `GET /customer/orders/{id}/tracking` even when nothing changed.
- **What to fix:**
  Key the tracking provider by `String orderApiId` (e.g., `FutureProvider.autoDispose.family<OrderTrackingModel, String>`), merge it inside the widget/selector with the latest `Order`, and only re-fetch tracking when:
  - the screen opens,
  - pull-to-refresh runs,
  - an order/shipment push arrives, or
  - the order's `status` / `shipment.awb` actually changes.

---

## 4. [HIGH] App reads raw `status` / `orderStatus` instead of `appStatus`

- **Files:**
  - `lib/api/models/order_models.dart` (lines `257–262`, `400–415`)
  - `lib/api/domain_service/api_mappers.dart` (`orderStatus`, `withTracking`, lines `238–257`, `499–518`)
- **Current behavior:**
  The backend stores fulfilment states (`PAYMENT_PENDING`, `PLACED`, `CONFIRMED`, `PACKED`, `SHIPPED`, `DELIVERED`, `CANCELLED`) and computes the exact mobile 11-state enum in `appStatus` (`placed`, `paymentConfirmed`, `processing`, `packed`, `shipped`, `outForDelivery`, `delivered`, `cancelled`, `returnRequested`, `returned`, `deliveryFailed`).
  Currently:
  - `OrderModel.fromJson` reads `status` and ignores `appStatus`.
  - `OrderTrackingModel.fromJson` reads `orderStatus` and ignores `appStatus`.
  - `ApiMappers.withTracking()` overwrites `order.status` using `t.orderStatus`.
- **Temporary backend workaround already in place:**
  For `User-Agent: Dart/*`, the backend remaps `status` (on `/orders`, `/orders/:id`, `/verify-payment`) and `orderStatus` (on `/orders/:id/tracking`) to match `ApiMappers.orderStatus()`.
- **Permanent Flutter fix:**
  Prefer `appStatus` when present in both `OrderModel.fromJson` and `OrderTrackingModel.fromJson`, and fall back to `status`/`orderStatus` only if `appStatus` is missing.

---

## 5. [MEDIUM] Concurrent `PUT /customer/devices` calls without an in-flight lock

- **File:** `lib/core/push/push_notifications.dart` (lines `207–218`, `232–250`)
- **Root cause:**
  In `initState()`, `onTokenRefresh`, and `ref.listen<AuthState>(authProvider)`, `_register()` can be invoked multiple times simultaneously. `_registeredToken` is only assigned **after** `await registerDevice(t)` resolves (line `247`), so 2–3 duplicate `PUT /customer/devices` requests hit the backend concurrently with the same `pushToken`.
  In Render production logs, this produced repeated Prisma errors:
  `Unique constraint failed on the constraint: customer_devices_push_token_key`.
- **What to fix:**
  Add a `_registering` guard (or track `_pendingToken`) before calling `registerDevice(t)`:
  ```dart
  bool _registering = false;

  Future<void> _register({String? token}) async {
    if (!_signedIn || _registering) return;
    _registering = true;
    try {
      ...
    } finally {
      _registering = false;
    }
  }
  ```

---

## 6. [MEDIUM] Duplicate tracking events when merging courier scans

- **File:** `lib/api/domain_service/api_mappers.dart` (lines `485–505`)
- **Current behavior:**
  ```dart
  final List<TrackingEvent> events = [...o.events, ...scans]..sort((a, b) => a.time.compareTo(b.time));
  ```
  There is no deduplication between `o.events` (order status history / timeline) and `scans` (shipment events). Repeated refreshes or overlapping timestamps can produce duplicate entries in `order.events`.
- **What to fix:**
  Deduplicate by `(status, time.millisecondsSinceEpoch, note, location)` before sorting.

---

## 7. [LOW] Return window is hardcoded to 7 days

- **File:** `lib/data/models/models.dart` (`Order.canReturn`, lines `607–612`)
- **Current behavior:**
  ```dart
  return DateTime.now().difference(d).inDays < 7;
  ```
  The backend already sends `canReturn` (boolean) and `returnWindowEndsAt` (ISO timestamp) on order responses (`orderAppView.js`), which can vary per product.
- **What to fix:**
  Map and respect the server's `canReturn` and `returnWindowEndsAt` fields (falling back to 7 days only in mock mode).

---

## 8. [LOW] API & Push Environment Checklist

- `lib/api/api_client/api_config.dart`: Default `baseUrl` is `https://vels-agro.onrender.com` (confirmed live).
- Verify that the app registers with `User-Agent: Dart/...` (default for Dart `http`/`dio` clients) so backend mobile compatibility mapping applies cleanly until fix #4 ships.
- Verify on a real device after backend FCM config (`FCM_SERVICE_ACCOUNT_JSON`) is finalized that:
  - Foreground notification displays via `LocalAlerts` (`vels_alerts` channel),
  - Background/killed notification opens the exact order screen on tap.

---

## 9. [HIGH] Banner images, `badgeText`, and `deepLink` are ignored

- **Files:**
  - `lib/api/domain_service/api_mappers.dart` (`banner`, lines `136–153`)
  - `lib/features/home/home_screen.dart` (`_BannerCarousel`, lines `395–455`)
- **Current behavior:**
  The admin panel enforces exact `1200×400 px` uploaded images and optional `badgeText` + `deepLink`, and `/api/v1/banners` / `/api/v1/storefront/home` return all of them. However, `ApiMappers.banner()` drops `imageUrl`, `badgeText`, and `deepLink`, so the Home carousel renders hardcoded green/magenta gradients and icons instead.
- **What to fix:**
  Pass `imageUrl` (via `ApiConfig.absolute`), `badgeText`, `linkType`, `linkTargetId`, and `deepLink` onto `PromoBanner`, and render the network image with a gradient fallback when loading or unavailable.

---

## 10. [HIGH] Banner tap handler ignores non-`CATEGORY` deep links

- **Files:**
  - `lib/api/domain_service/api_mappers.dart` (lines `136–153`)
  - `lib/features/home/home_screen.dart` (lines `414–418`)
- **Current behavior:**
  ```dart
  onTap: () => Nav.openListing(
    context,
    title: b.title,
    query: ProductQuery(categoryId: b.categoryId),
  ),
  ```
  Tapping `COUPON`, `DISCOUNT`, `OFFER`, `PRODUCT`, `DEALER`, or `CUSTOM` banners always opens the generic product listing instead of routing to the target coupon, product detail, deals screen, or URL.
- **What to fix:**
  Route by `linkType` / `deepLink`:
  - `CATEGORY` → `Nav.openListing(categoryId: resolvedId)` *(Admin quick-pick now sends category `slug` so `categoryIdBySlug` matches cleanly)*
  - `PRODUCT` → `Nav.openProduct(context, targetId)`
  - `COUPON` → open Coupons sheet/screen (or copy/apply code)
  - `DISCOUNT` / `OFFER` → open Deals / Offers listing
  - `CUSTOM` → handle safe `velsagro://` route or `https://` external link

---

## 11. [LOW] Home screen minor UI polish (observed on `vivo_1901` 720×1544)

- **File:** `lib/features/home/home_screen.dart`
- **Observed issues:**
  - Banner title (`Extra ₹500 Off on Bulk Spares`) clips slightly at the right edge when adjacent carousel card peeks in (`viewportFraction: 0.92`).
  - Rotating search hint (`Search part no. e.g. SHM-VP51310-R`) wraps onto 2 lines inside the 46 px search box (`maxLines: 1, overflow: TextOverflow.ellipsis` recommended).
  - *Shop by Category* 3-column grid shows 4 items, leaving `Push Mechanism` alone on row 2 (2×2 grid or horizontal strip looks cleaner when count is 4).

---

## 12. [MEDIUM] Hardcoded 15-minute `SessionGuard` auto-logout

- **File:** `lib/app/app.dart` (`SessionGuard`, lines `56–114`)
- **Current behavior:**
  ```dart
  static const Duration idleTimeout = Duration(minutes: 15);
  ```
  If the customer leaves the app untouched for 15 minutes **or** returns after >15 minutes in the background, `SessionGuard._expire()` calls `signOut(reason: 'You were signed out after 15 minutes of inactivity.')` and resets navigation to `LoginScreen`.
- **Why this hurts UX:**
  The backend refresh token session is already long-lived and revocable server-side. For a consumer/farmer e-commerce app, forcing an OTP re-login every 15 minutes creates heavy friction.
- **What to fix:**
  Remove the 15-minute `SessionGuard` auto-logout (rely on manual logout + server refresh token expiry/revocation), or make it opt-in / significantly longer (e.g., 7–30 days) if shared-device locking is still desired.

---

## 13. [HIGH] Switch `ApiConfig.baseUrl` to Singapore backend (`https://vels-agro-sg.onrender.com`)

- **File:** `lib/api/api_client/api_config.dart` (lines `13–16`)
- **Current value:**
  ```dart
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'https://vels-agro.onrender.com',
  );
  ```
- **Why this matters:**
  `https://vels-agro.onrender.com` runs in **Virginia (US East)** while TiDB Cloud runs in **Singapore (`ap-southeast-1`)**.
  That cross-ocean hop caused:
  - `/api/v1/storefront/home`: `7.3s` (Virginia) vs **`143 ms`** (Singapore — **51x faster**)
  - `/api/v1/products?limit=20`: `2.9s` (Virginia) vs **`84–169 ms`** (Singapore — **17x–34x faster**)
  - `POST /api/v1/customer/orders` (11-item cart): `20–32s` + **`P2028` → `503 SERVICE_BUSY`** (`"The store is busy right now. Please try again in a moment."`)
- **What to fix:**
  Update `defaultValue` to **`'https://vels-agro-sg.onrender.com'`** in the next mobile app release. (Admin Panel `https://vels-agro-1.onrender.com` is already switched over.)

---

## Backend API Notes (Already Available for Mobile Dev)

- `GET /api/v1/customer/orders` & `GET /api/v1/customer/orders/:id` now include:
  - `appStatus` (`placed` | `paymentConfirmed` | `processing` | `packed` | `shipped` | `outForDelivery` | `delivered` | `cancelled` | `returnRequested` | `returned` | `deliveryFailed`)
  - `appStatusLabel`
  - `timeline[]` (7-step flow with `done`, `current`, `at`)
  - `canCancel`, `canReturn`, `returnWindowEndsAt`
  - For `Dart/*` clients, `status` is also mapped to `PAYMENT_CONFIRMED`, `PROCESSING`, `PACKED`, `SHIPPED`, `OUT_FOR_DELIVERY`, `DELIVERED`, `DELIVERY_FAILED`, `RETURN_REQUESTED`, `RETURNED`, `CANCELLED` (original DB status is in `fulfillmentStatus`).
- `GET /api/v1/customer/orders/:id/tracking` now also includes `appStatus`, and for `Dart/*` clients `orderStatus` is mapped identically (original DB status is in `fulfillmentOrderStatus`).
- **Note on Shiprocket:** Courier live tracking / serviceability is currently waiting on valid unblocked Shiprocket API credentials + `SHIPROCKET_WEBHOOK_TOKEN` on local & Render.
