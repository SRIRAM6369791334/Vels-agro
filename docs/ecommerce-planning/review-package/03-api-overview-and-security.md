# API overview and security

Part of the review package. Source documents are copied unchanged except one neutralised example code.


---

<!-- Source: 15-api-inventory.md -->

# 15. API Inventory

Status: **Phase 5 approved by the owner (P5-01). Independent review pending. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

No controllers, routes or other code are part of this phase.

## 1. Summary
| Audience | APIs | Of which existing (reuse or move) |
|---|---|---|
| Customer (Android app) | 57 | 0 |
| Admin web | 183 | 20 |
| Dealer and mechanic web | 34 | 15 |
| Webhooks | 2 | 0 |
| **Total** | **276** | **35** |

## 2. Inventory

### Auth
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-C001 | GET | `/api/v1/customer/app-config` | App configuration | public | New |
| API-C002 | POST | `/api/v1/customer/auth/otp/request` | Request OTP | public | New |
| API-C003 | POST | `/api/v1/customer/auth/otp/verify` | Verify OTP | public | New |
| API-C004 | GET | `/api/v1/customer/auth/referral/{code}` | Check referral code | public | New |
| API-C005 | POST | `/api/v1/customer/auth/register` | Register customer | public | New |
| API-C006 | POST | `/api/v1/customer/auth/refresh` | Refresh tokens | public | New |
| API-C007 | POST | `/api/v1/customer/auth/logout` | Logout | customer | New |

### Profile
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-C008 | GET | `/api/v1/customer/me` | Get profile | customer | New |
| API-C009 | PATCH | `/api/v1/customer/me` | Update profile | customer | New |
| API-C010 | POST | `/api/v1/customer/me/deletion` | Delete account | customer | New |
| API-C011 | PUT | `/api/v1/customer/devices` | Register push token | customer | New |

### Address
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-C012 | GET | `/api/v1/customer/addresses` | List addresses | customer | New |
| API-C013 | POST | `/api/v1/customer/addresses` | Add address | customer | New |
| API-C014 | PUT | `/api/v1/customer/addresses/{id}` | Update address | customer | New |
| API-C015 | DELETE | `/api/v1/customer/addresses/{id}` | Delete address | customer | New |
| API-C016 | POST | `/api/v1/customer/addresses/{id}/default` | Set default address | customer | New |

### Catalogue
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-C017 | GET | `/api/v1/customer/home` | Home screen | customer | New |
| API-C018 | GET | `/api/v1/customer/categories` | List categories | customer | New |
| API-C019 | GET | `/api/v1/customer/brands` | List brands | customer | New |
| API-C020 | GET | `/api/v1/customer/products` | Search and list products | customer | New |
| API-C021 | GET | `/api/v1/customer/products/{id}` | Product detail | customer | New |
| API-C022 | GET | `/api/v1/customer/products/{id}/delivery` | Delivery check | customer | New |

### Reviews
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-C023 | GET | `/api/v1/customer/products/{id}/reviews` | Product reviews | customer | New |
| API-C024 | GET | `/api/v1/customer/reviews/mine` | My reviews and pending items | customer | New |
| API-C025 | POST | `/api/v1/customer/reviews` | Add review | customer | New |
| API-C026 | PUT | `/api/v1/customer/reviews/{id}` | Edit review | customer | New |
| API-C027 | DELETE | `/api/v1/customer/reviews/{id}` | Delete review | customer | New |

### Cart and wishlist
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-C028 | GET | `/api/v1/customer/cart` | Get cart | customer | New |
| API-C029 | POST | `/api/v1/customer/cart/items` | Add to cart | customer | New |
| API-C030 | PATCH | `/api/v1/customer/cart/items/{id}` | Change quantity | customer | New |
| API-C031 | DELETE | `/api/v1/customer/cart/items/{id}` | Remove line | customer | New |
| API-C032 | DELETE | `/api/v1/customer/cart` | Clear cart | customer | New |
| API-C033 | GET | `/api/v1/customer/wishlist` | Get wishlist | customer | New |
| API-C034 | PUT | `/api/v1/customer/wishlist/{productId}` | Add to wishlist | customer | New |
| API-C035 | DELETE | `/api/v1/customer/wishlist/{productId}` | Remove from wishlist | customer | New |

### Offers and checkout
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-C036 | GET | `/api/v1/customer/coupons` | Available coupons | customer | New |
| API-C037 | GET | `/api/v1/customer/offers` | Active offers | customer | New |
| API-C038 | POST | `/api/v1/customer/checkout/quote` | Checkout quote | customer | New |

### Orders and payments
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-C039 | POST | `/api/v1/customer/orders` | Place order | customer | New |
| API-C040 | POST | `/api/v1/customer/orders/{id}/payment` | Retry payment | customer | New |
| API-C041 | POST | `/api/v1/customer/orders/{id}/payment/verify` | Verify payment | customer | New |
| API-C042 | GET | `/api/v1/customer/orders` | My orders | customer | New |
| API-C043 | GET | `/api/v1/customer/orders/{id}` | Order detail | customer | New |
| API-C044 | GET | `/api/v1/customer/orders/{id}/tracking` | Track order | customer | New |
| API-C045 | POST | `/api/v1/customer/orders/{id}/cancellations` | Cancel items | customer | New |
| API-C046 | GET | `/api/v1/customer/orders/{id}/documents` | List documents | customer | New |
| API-C047 | GET | `/api/v1/customer/orders/{id}/documents/{documentId}` | Download document | customer | New |

### Returns
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-C048 | POST | `/api/v1/customer/uploads` | Upload return photo | customer | New |
| API-C049 | POST | `/api/v1/customer/returns` | Request return | customer | New |
| API-C050 | GET | `/api/v1/customer/returns` | My returns | customer | New |
| API-C051 | GET | `/api/v1/customer/returns/{id}` | Return detail | customer | New |
| API-C052 | PUT | `/api/v1/customer/refunds/{id}/payee` | Give refund account | customer | New |

### Notifications and content
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-C053 | GET | `/api/v1/customer/notifications` | Alerts | customer | New |
| API-C054 | GET | `/api/v1/customer/notifications/unread-count` | Unread count | customer | New |
| API-C055 | POST | `/api/v1/customer/notifications/{id}/read` | Mark read | customer | New |
| API-C056 | POST | `/api/v1/customer/notifications/read-all` | Mark all read | customer | New |
| API-C057 | GET | `/api/v1/customer/pages/{slug}` | Content page | public | New |

### Admin auth and team (existing)
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-A001 | POST | `/api/v1/admin/auth/login` | Staff login | public | Existing |
| API-A002 | POST | `/api/v1/admin/auth/logout` | Staff logout | self | Existing |
| API-A003 | GET | `/api/v1/admin/auth/me` | Own profile | self | Existing |
| API-A004 | PUT | `/api/v1/admin/auth/me` | Update own profile | self | Existing |
| API-A005 | GET | `/api/v1/admin/auth/sessions` | Own sessions | self | Existing |
| API-A006 | POST | `/api/v1/admin/auth/sessions/revoke-others` | Revoke other sessions | self | Existing |
| API-A007 | GET | `/api/v1/admin/dashboard-users` | List staff | super_admin | Existing |
| API-A008 | GET | `/api/v1/admin/dashboard-users/{id}` | Get staff | super_admin | Existing |
| API-A009 | POST | `/api/v1/admin/dashboard-users` | Create staff | super_admin | Existing |
| API-A010 | PUT | `/api/v1/admin/dashboard-users/{id}` | Update staff | super_admin | Existing |
| API-A011 | PATCH | `/api/v1/admin/dashboard-users/{id}/reset-password` | Reset staff password | super_admin | Existing |
| API-A012 | PATCH | `/api/v1/admin/dashboard-users/{id}/status` | Activate or deactivate staff | super_admin | Existing |
| API-A013 | GET | `/api/v1/admin/roles` | List roles | super_admin | Existing |
| API-A014 | GET | `/api/v1/admin/roles/permissions` | List permissions | super_admin | Existing |
| API-A015 | GET | `/api/v1/admin/roles/{id}` | Get role | super_admin | Existing |
| API-A016 | POST | `/api/v1/admin/roles` | Create role | super_admin | Existing |
| API-A017 | PUT | `/api/v1/admin/roles/{id}` | Update role | super_admin | Existing |
| API-A018 | DELETE | `/api/v1/admin/roles/{id}` | Delete role | super_admin | Existing |
| API-A019 | GET | `/api/v1/admin/audit-logs` | Audit logs | super_admin | Existing |
| API-A020 | GET | `/api/v1/admin/login-attempts` | Login attempts | super_admin | Existing |

### Admin dashboard and uploads
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-A021 | GET | `/api/v1/admin/dashboard/summary` | Dashboard summary | reports.read | New |
| API-A022 | POST | `/api/v1/admin/uploads` | Upload file | self | New |

### Admin catalogue
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-A023 | GET | `/api/v1/admin/categories` | List categorys | products.read | New |
| API-A024 | GET | `/api/v1/admin/categories/{id}` | Get category | products.read | New |
| API-A025 | POST | `/api/v1/admin/categories` | Create category | products.create | New |
| API-A026 | PATCH | `/api/v1/admin/categories/{id}` | Update category | products.update | New |
| API-A027 | DELETE | `/api/v1/admin/categories/{id}` | Delete category | products.delete | New |
| API-A028 | GET | `/api/v1/admin/subcategories` | List subcategorys | products.read | New |
| API-A029 | GET | `/api/v1/admin/subcategories/{id}` | Get subcategory | products.read | New |
| API-A030 | POST | `/api/v1/admin/subcategories` | Create subcategory | products.create | New |
| API-A031 | PATCH | `/api/v1/admin/subcategories/{id}` | Update subcategory | products.update | New |
| API-A032 | DELETE | `/api/v1/admin/subcategories/{id}` | Delete subcategory | products.delete | New |
| API-A033 | GET | `/api/v1/admin/brands` | List brands | products.read | New |
| API-A034 | GET | `/api/v1/admin/brands/{id}` | Get brand | products.read | New |
| API-A035 | POST | `/api/v1/admin/brands` | Create brand | products.create | New |
| API-A036 | PATCH | `/api/v1/admin/brands/{id}` | Update brand | products.update | New |
| API-A037 | DELETE | `/api/v1/admin/brands/{id}` | Delete brand | products.delete | New |
| API-A038 | GET | `/api/v1/admin/products` | List products | products.read | New |
| API-A039 | GET | `/api/v1/admin/products/{id}` | Get product | products.read | New |
| API-A040 | POST | `/api/v1/admin/products` | Create product | products.create | New |
| API-A041 | PATCH | `/api/v1/admin/products/{id}` | Update product | products.update | New |
| API-A042 | DELETE | `/api/v1/admin/products/{id}` | Delete product | products.delete | New |
| API-A043 | PUT | `/api/v1/admin/products/{id}/images` | Set product images | products.update | New |
| API-A044 | PUT | `/api/v1/admin/products/{id}/related` | Set related products | products.update | New |

### Admin inventory and warehouses
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-A045 | GET | `/api/v1/admin/warehouses` | List warehouses | warehouses.read | New |
| API-A046 | GET | `/api/v1/admin/warehouses/{id}` | Get warehouse | warehouses.read | New |
| API-A047 | POST | `/api/v1/admin/warehouses` | Create warehouse | warehouses.create | New |
| API-A048 | PATCH | `/api/v1/admin/warehouses/{id}` | Update warehouse | warehouses.update | New |
| API-A049 | DELETE | `/api/v1/admin/warehouses/{id}` | Delete warehouse | warehouses.delete | New |
| API-A050 | POST | `/api/v1/admin/warehouses/{id}/pickup-location` | Register pickup location | warehouses.update | New |
| API-A051 | GET | `/api/v1/admin/inventory` | Inventory overview | inventory.read | New |
| API-A052 | POST | `/api/v1/admin/inventory/adjustments` | Change stock | inventory.update | New |
| API-A053 | GET | `/api/v1/admin/inventory/movements` | Stock movements | inventory.read | New |
| API-A054 | GET | `/api/v1/admin/transfers` | List transfers | warehouses.read | New |
| API-A055 | GET | `/api/v1/admin/transfers/{id}` | Get transfer | warehouses.read | New |
| API-A056 | POST | `/api/v1/admin/transfers` | Create transfer | warehouses.transfer | New |
| API-A057 | POST | `/api/v1/admin/transfers/{id}/dispatch` | Dispatch transfer | warehouses.transfer | New |
| API-A058 | POST | `/api/v1/admin/transfers/{id}/receive` | Receive transfer | warehouses.transfer | New |
| API-A059 | POST | `/api/v1/admin/transfers/{id}/cancel` | Cancel transfer | warehouses.transfer | New |
| API-A060 | GET | `/api/v1/admin/dealer-stock` | Dealer stock | dealer_stock.read | New |
| API-A061 | PUT | `/api/v1/admin/dealer-stock/{dealershipId}/{productId}` | Adjust dealer stock | dealer_stock.update | New |

### Admin purchasing
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-A156 | GET | `/api/v1/admin/suppliers` | List suppliers | suppliers.read | New |
| API-A157 | GET | `/api/v1/admin/suppliers/{id}` | Get supplier | suppliers.read | New |
| API-A158 | POST | `/api/v1/admin/suppliers` | Create supplier | suppliers.create | New |
| API-A159 | PATCH | `/api/v1/admin/suppliers/{id}` | Update supplier | suppliers.update | New |
| API-A160 | DELETE | `/api/v1/admin/suppliers/{id}` | Delete supplier | suppliers.delete | New |
| API-A161 | GET | `/api/v1/admin/materials` | List materials | materials.read | New |
| API-A162 | GET | `/api/v1/admin/materials/{id}` | Get material | materials.read | New |
| API-A163 | POST | `/api/v1/admin/materials` | Create material | materials.create | New |
| API-A164 | PATCH | `/api/v1/admin/materials/{id}` | Update material | materials.update | New |
| API-A165 | DELETE | `/api/v1/admin/materials/{id}` | Delete material | materials.delete | New |
| API-A166 | GET | `/api/v1/admin/material-inventory` | Material stock overview | material_inventory.read | New |
| API-A167 | POST | `/api/v1/admin/material-inventory/adjustments` | Change material stock | material_inventory.update | New |
| API-A168 | GET | `/api/v1/admin/material-inventory/movements` | Material stock movements | material_inventory.read | New |
| API-A169 | GET | `/api/v1/admin/purchase-orders` | List purchase orders | purchase_orders.read | New |
| API-A170 | GET | `/api/v1/admin/purchase-orders/{id}` | Get purchase order | purchase_orders.read | New |
| API-A171 | POST | `/api/v1/admin/purchase-orders` | Create purchase order | purchase_orders.create | New |
| API-A172 | PATCH | `/api/v1/admin/purchase-orders/{id}` | Update purchase order | purchase_orders.update | New |
| API-A173 | POST | `/api/v1/admin/purchase-orders/{id}/send` | Mark purchase order sent | purchase_orders.update | New |
| API-A174 | POST | `/api/v1/admin/purchase-orders/{id}/receipts` | Receive goods | purchase_orders.update | New |
| API-A175 | POST | `/api/v1/admin/purchase-orders/{id}/cancel` | Cancel purchase order | purchase_orders.update | New |
| API-A176 | POST | `/api/v1/admin/purchase-orders/{id}/payment` | Set purchase payment status | purchase_orders.approve | New |

### Admin offers and content
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-A062 | GET | `/api/v1/admin/offers` | List offers | offers.read | New |
| API-A063 | GET | `/api/v1/admin/offers/{id}` | Get offer | offers.read | New |
| API-A064 | POST | `/api/v1/admin/offers` | Create offer | offers.create | New |
| API-A065 | PATCH | `/api/v1/admin/offers/{id}` | Update offer | offers.update | New |
| API-A066 | DELETE | `/api/v1/admin/offers/{id}` | Delete offer | offers.delete | New |
| API-A067 | GET | `/api/v1/admin/coupons` | List coupons | offers.read | New |
| API-A068 | GET | `/api/v1/admin/coupons/{id}` | Get coupon | offers.read | New |
| API-A069 | POST | `/api/v1/admin/coupons` | Create coupon | offers.create | New |
| API-A070 | PATCH | `/api/v1/admin/coupons/{id}` | Update coupon | offers.update | New |
| API-A071 | DELETE | `/api/v1/admin/coupons/{id}` | Delete coupon | offers.delete | New |
| API-A072 | GET | `/api/v1/admin/banners` | List banners | banners.read | New |
| API-A073 | GET | `/api/v1/admin/banners/{id}` | Get banner | banners.read | New |
| API-A074 | POST | `/api/v1/admin/banners` | Create banner | banners.create | New |
| API-A075 | PATCH | `/api/v1/admin/banners/{id}` | Update banner | banners.update | New |
| API-A076 | DELETE | `/api/v1/admin/banners/{id}` | Delete banner | banners.delete | New |
| API-A077 | GET | `/api/v1/admin/pages` | List pages | pages.read | New |
| API-A078 | PUT | `/api/v1/admin/pages/{slug}` | Save page | pages.update | New |
| API-A079 | GET | `/api/v1/admin/settings` | Get settings | settings.read | New |
| API-A080 | PATCH | `/api/v1/admin/settings` | Update settings | settings.update | New |
| API-A081 | GET | `/api/v1/admin/reviews` | List reviews | reviews.read | New |
| API-A082 | POST | `/api/v1/admin/reviews/{id}/moderation` | Moderate review | reviews.approve | New |
| API-A083 | GET | `/api/v1/admin/campaigns` | List messages | notifications.read | New |
| API-A084 | POST | `/api/v1/admin/campaigns` | Send message | notifications.create | New |

### Admin orders and fulfilment
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-A085 | GET | `/api/v1/admin/orders` | List orders | orders.read | New |
| API-A086 | GET | `/api/v1/admin/orders/{id}` | Order detail | orders.read | New |
| API-A087 | POST | `/api/v1/admin/orders/{id}/confirm` | Confirm order | orders.update | New |
| API-A088 | POST | `/api/v1/admin/orders/{id}/status-override` | Override status | orders.override | New |
| API-A089 | POST | `/api/v1/admin/orders/{id}/cancellations` | Cancel items (admin) | orders.delete | New |
| API-A090 | GET | `/api/v1/admin/orders/{id}/sources` | Source options | orders.read | New |
| API-A091 | POST | `/api/v1/admin/orders/{id}/fulfilments` | Assign source | orders.update | New |
| API-A092 | PATCH | `/api/v1/admin/fulfilments/{id}` | Set dealer amount | dealer_payments.update | New |
| API-A093 | POST | `/api/v1/admin/fulfilments/{id}/cancel` | Cancel assignment | orders.update | New |

### Admin shipping
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-A094 | GET | `/api/v1/admin/fulfilments/{id}/couriers` | Courier options | shipments.read | New |
| API-A095 | POST | `/api/v1/admin/fulfilments/{id}/shipments` | Create shipment | shipments.create | New |
| API-A096 | GET | `/api/v1/admin/shipments` | List shipments | shipments.read | New |
| API-A097 | GET | `/api/v1/admin/shipments/{id}` | Shipment detail | shipments.read | New |
| API-A098 | POST | `/api/v1/admin/shipments/{id}/cancel` | Cancel shipment | shipments.update | New |
| API-A099 | POST | `/api/v1/admin/shipments/{id}/sync` | Sync tracking | shipments.update | New |
| API-A100 | POST | `/api/v1/admin/shipments/{id}/status` | Manual shipment status | orders.override | New |
| API-A101 | POST | `/api/v1/admin/shipments/{id}/rto-decision` | RTO decision | shipments.update | New |
| API-A102 | POST | `/api/v1/admin/shipments/{id}/cod-received` | Mark COD received | payments.update | New |
| API-A179 | POST | `/api/v1/admin/shipments/{id}/loss-report` | Report lost or damaged parcel | shipments.update | New |
| API-A180 | POST | `/api/v1/admin/shipments/{id}/loss-resolution` | Resolve lost or damaged parcel | shipments.approve | New |

### Admin returns, payments and invoices
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-A103 | GET | `/api/v1/admin/returns` | List returns | returns.read | New |
| API-A104 | GET | `/api/v1/admin/returns/{id}` | Return detail | returns.read | New |
| API-A105 | POST | `/api/v1/admin/returns/{id}/approve` | Approve return | returns.approve | New |
| API-A106 | POST | `/api/v1/admin/returns/{id}/reject` | Reject return | returns.approve | New |
| API-A107 | POST | `/api/v1/admin/returns/{id}/receive` | Receive and inspect | returns.update | New |
| API-A108 | POST | `/api/v1/admin/returns/{id}/switch-to-refund` | Switch to refund | returns.approve | New |
| API-A109 | POST | `/api/v1/admin/returns/{id}/replacement` | Create replacement | returns.update | New |
| API-A110 | GET | `/api/v1/admin/payments` | Transactions | payments.read | New |
| API-A111 | GET | `/api/v1/admin/payments/reconciliation` | Reconciliation | payments.read | New |
| API-A112 | POST | `/api/v1/admin/payments/{id}/sync` | Re-check payment | payments.update | New |
| API-A113 | GET | `/api/v1/admin/refunds` | List refunds | refunds.read | New |
| API-A114 | GET | `/api/v1/admin/refunds/{id}/payee` | View payee details | super_admin | New |
| API-A115 | POST | `/api/v1/admin/refunds/{id}/approve` | Approve refund | super_admin | New |
| API-A116 | POST | `/api/v1/admin/refunds/{id}/complete` | Complete manual refund | super_admin | New |
| API-A117 | GET | `/api/v1/admin/invoices` | List invoices | invoices.read | New |
| API-A118 | GET | `/api/v1/admin/invoices/{id}/download` | Download invoice | invoices.read | New |
| API-A181 | POST | `/api/v1/admin/returns/{id}/send-back` | Record send-back of rejected item | returns.update | New |
| API-A182 | POST | `/api/v1/admin/returns/{id}/pickup-status` | Update manual pickup | returns.update | New |
| API-A183 | POST | `/api/v1/admin/returns/{id}/shipping-reimbursement` | Record return shipping reimbursement | returns.update | New |

### Admin customers and partners
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-A119 | GET | `/api/v1/admin/customers` | List customers | customers.read | New |
| API-A120 | GET | `/api/v1/admin/customers/{id}` | Customer detail | customers.read | New |
| API-A121 | PATCH | `/api/v1/admin/customers/{id}/status` | Block or unblock | customers.update | New |
| API-A122 | GET | `/api/v1/admin/partners` | List partners | partners.read | New |
| API-A123 | GET | `/api/v1/admin/partners/{id}` | Partner detail | partners.read | New |
| API-A124 | POST | `/api/v1/admin/partners` | Onboard partner | partners.create | New |
| API-A125 | PATCH | `/api/v1/admin/partners/{id}` | Update partner | partners.update | New |
| API-A126 | POST | `/api/v1/admin/partners/{id}/approve` | Approve partner | partners.approve | New |
| API-A127 | POST | `/api/v1/admin/partners/{id}/reject` | Reject partner | partners.approve | New |
| API-A128 | PATCH | `/api/v1/admin/partners/{id}/status` | Deactivate or reactivate | partners.update | New |
| API-A129 | POST | `/api/v1/admin/partners/{id}/temporary-password` | Issue temporary password | partners.update | New |
| API-A130 | POST | `/api/v1/admin/partners/{id}/pickup-location` | Register dealer pickup | partners.update | New |

### Admin settlements
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-A131 | GET | `/api/v1/admin/commissions` | Commission entries | commission.read | New |
| API-A132 | GET | `/api/v1/admin/dealer-payables` | Dealer payables | dealer_payments.read | New |
| API-A133 | POST | `/api/v1/admin/dealer-payables/adjustments` | Adjust dealer balance | dealer_payments.update | New |
| API-A134 | GET | `/api/v1/admin/payouts` | List payouts | commission.read | New |
| API-A135 | GET | `/api/v1/admin/payouts/{id}` | Payout detail | commission.read | New |
| API-A136 | POST | `/api/v1/admin/payouts` | Prepare payouts | commission.update | New |
| API-A137 | POST | `/api/v1/admin/payouts/{id}/paid` | Mark payout paid | commission.approve | New |
| API-A138 | POST | `/api/v1/admin/payouts/{id}/cancel` | Cancel draft payout | commission.update | New |
| API-A139 | POST | `/api/v1/admin/payouts/{id}/statement` | Generate statement | commission.update | New |
| API-A140 | GET | `/api/v1/admin/dealer-invoices` | Dealer invoices | dealer_payments.read | New |
| API-A141 | POST | `/api/v1/admin/dealer-invoices/{id}/decision` | Verify or reject invoice | dealer_payments.approve | New |

### Admin reports
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-A142 | GET | `/api/v1/admin/reports/sales` | Overall sales | reports.read | New |
| API-A143 | GET | `/api/v1/admin/reports/sales-by-product` | Product sales | reports.read | New |
| API-A144 | GET | `/api/v1/admin/reports/sales-by-category` | Category sales | reports.read | New |
| API-A145 | GET | `/api/v1/admin/reports/sales-by-customer` | Customer sales | reports.read | New |
| API-A146 | GET | `/api/v1/admin/reports/sales-by-dealer` | Dealer sales (referral and fulfilment) | reports.read | New |
| API-A147 | GET | `/api/v1/admin/reports/orders` | Order report | reports.read | New |
| API-A148 | GET | `/api/v1/admin/reports/payments` | Payment report | reports.read | New |
| API-A149 | GET | `/api/v1/admin/reports/inventory` | Inventory report | reports.read | New |
| API-A150 | GET | `/api/v1/admin/reports/stock-movements` | Stock movement report | reports.read | New |
| API-A151 | GET | `/api/v1/admin/reports/shipments` | Shipment report | reports.read | New |
| API-A152 | GET | `/api/v1/admin/reports/revenue` | Revenue summary | reports.read | New |
| API-A153 | GET | `/api/v1/admin/reports/commission` | Commission report | reports.read | New |
| API-A154 | GET | `/api/v1/admin/reports/returns-refunds` | Return and refund report | reports.read | New |
| API-A155 | GET | `/api/v1/admin/reports/dealer-payments` | Dealer payment report | reports.read | New |
| API-A177 | GET | `/api/v1/admin/reports/purchases` | Purchase report | reports.read | New |
| API-A178 | GET | `/api/v1/admin/reports/material-stock` | Material stock report | reports.read | New |

### Partner auth and profile
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-P001 | POST | `/api/v1/partner/auth/register` | Partner registration | public | New |
| API-P002 | POST | `/api/v1/partner/auth/login` | Partner login | public | Existing |
| API-P003 | POST | `/api/v1/partner/auth/refresh` | Refresh | public | Existing |
| API-P004 | POST | `/api/v1/partner/auth/forgot-password` | Forgot password | public | Existing |
| API-P005 | POST | `/api/v1/partner/auth/reset-password` | Reset password | public | Existing |
| API-P006 | GET | `/api/v1/partner/auth/me` | Own account | dealer, mechanic | Existing |
| API-P007 | PUT | `/api/v1/partner/auth/password` | Change password | dealer, mechanic | Existing |
| API-P008 | GET | `/api/v1/partner/auth/sessions` | Sessions | dealer, mechanic | Existing |
| API-P009 | DELETE | `/api/v1/partner/auth/sessions/{sessionId}` | Revoke session | dealer, mechanic | Existing |
| API-P010 | POST | `/api/v1/partner/auth/sessions/revoke-others` | Revoke others | dealer, mechanic | Existing |
| API-P011 | POST | `/api/v1/partner/auth/logout` | Logout | dealer, mechanic | Existing |
| API-P012 | GET | `/api/v1/partner/dealerships/{dealerCode}` | Dealership | dealer | Existing |
| API-P013 | PATCH | `/api/v1/partner/dealerships/{dealerCode}` | Update dealership | dealer | Existing |
| API-P014 | GET | `/api/v1/partner/payout-account` | Payout account | dealer, mechanic | New |
| API-P015 | PUT | `/api/v1/partner/payout-account` | Save payout account | dealer, mechanic | Existing |
| API-P016 | GET | `/api/v1/partner/sales-targets` | Sales targets | dealer, mechanic | Existing |
| API-P017 | PUT | `/api/v1/partner/sales-targets/{period}` | Set sales target | dealer | Existing |

### Partner referral and commission
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-P018 | GET | `/api/v1/partner/dashboard` | Partner dashboard | dealer, mechanic | New |
| API-P019 | GET | `/api/v1/partner/referrals` | Referred customers | dealer, mechanic | New |
| API-P020 | GET | `/api/v1/partner/commissions` | My commission | dealer, mechanic | New |
| API-P021 | GET | `/api/v1/partner/payouts` | My payouts | dealer, mechanic | New |
| API-P022 | GET | `/api/v1/partner/payouts/{id}/statement` | Download statement | dealer, mechanic | New |

### Partner dealer operations
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-P023 | GET | `/api/v1/partner/assignments` | My assignments | dealer | New |
| API-P024 | GET | `/api/v1/partner/assignments/{id}` | Assignment detail | dealer | New |
| API-P025 | POST | `/api/v1/partner/assignments/{id}/accept` | Accept | dealer | New |
| API-P026 | POST | `/api/v1/partner/assignments/{id}/reject` | Reject | dealer | New |
| API-P027 | POST | `/api/v1/partner/assignments/{id}/packed` | Mark packed | dealer | New |
| API-P028 | GET | `/api/v1/partner/assignments/{id}/label` | Shipping label | dealer | New |
| API-P029 | GET | `/api/v1/partner/stock` | My stock | dealer | New |
| API-P030 | PUT | `/api/v1/partner/stock` | Update stock | dealer | New |
| API-P031 | GET | `/api/v1/partner/payables` | My fulfilment amounts | dealer | New |
| API-P032 | POST | `/api/v1/partner/uploads` | Upload invoice file | dealer | New |
| API-P033 | GET | `/api/v1/partner/invoices` | My invoices | dealer | New |
| API-P034 | POST | `/api/v1/partner/invoices` | Submit invoice | dealer | New |

### Webhooks
| ID | Method | URL | Name | Access | Origin |
|---|---|---|---|---|---|
| API-W001 | POST | `/api/v1/webhooks/razorpay` | Razorpay webhook | webhook | New |
| API-W002 | POST | `/api/v1/webhooks/courier` | Courier webhook | webhook | New |

## 3. Existing APIs and path changes (approved, BR-API-01)
| New path | Current path |
|---|---|
| POST `/api/v1/admin/auth/login` | POST /api/v1/auth/admin/login and /auth/dashboard/login |
| POST `/api/v1/admin/auth/logout` | POST /api/v1/auth/logout |
| GET `/api/v1/admin/auth/me` | GET /api/v1/auth/me |
| PUT `/api/v1/admin/auth/me` | PUT /api/v1/auth/me |
| GET `/api/v1/admin/auth/sessions` | GET /api/v1/auth/sessions |
| POST `/api/v1/admin/auth/sessions/revoke-others` | POST /api/v1/auth/sessions/revoke-others |
| POST `/api/v1/partner/auth/login` | POST /api/v1/auth/login |
| POST `/api/v1/partner/auth/refresh` | POST /api/v1/auth/refresh |
| POST `/api/v1/partner/auth/forgot-password` | POST /api/v1/auth/forgot-password |
| POST `/api/v1/partner/auth/reset-password` | POST /api/v1/auth/reset-password |
| GET `/api/v1/partner/auth/me` | GET /api/v1/auth/me |
| PUT `/api/v1/partner/auth/password` | PUT /api/v1/auth/password |
| GET `/api/v1/partner/auth/sessions` | GET /api/v1/auth/sessions |
| DELETE `/api/v1/partner/auth/sessions/{sessionId}` | DELETE /api/v1/auth/sessions/{id} |
| POST `/api/v1/partner/auth/sessions/revoke-others` | POST /api/v1/auth/sessions/revoke-others |
| POST `/api/v1/partner/auth/logout` | POST /api/v1/auth/logout |
| GET `/api/v1/partner/dealerships/{dealerCode}` | GET /api/v1/dealerships/{dealerCode} |
| PATCH `/api/v1/partner/dealerships/{dealerCode}` | PATCH /api/v1/dealerships/{dealerCode} |
| PUT `/api/v1/partner/payout-account` | extends /api/v1/settlement-accounts/{id} |
| GET `/api/v1/partner/sales-targets` | GET /api/v1/sales-targets |
| PUT `/api/v1/partner/sales-targets/{period}` | PUT /api/v1/sales-targets/{period} |

Paths marked "same path" in the contracts do not move. Moving a path requires the existing web client to change at the same time.

## 4. Classification
- **Confirmed requirements:** business rules in document 03, including BR-API-01 to BR-API-05
- **Proposed technical decisions:** the endpoint list and names (design approved at P5-01)
- **Pending requirements:** OQ-02, OQ-03 and document 22; some answers may add endpoints
- **Identified risks:** existing APIs not verified field by field
- **Future enhancements:** document 03, section 5


---

<!-- Source: 17-api-security-architecture.md -->

# 17. API Security Architecture

Status: **Phase 5 approved by the owner (P5-01). Independent review pending. Not finalized.**
Date: 2026-12-03

Companion documents: 15-api-inventory.md, 16-api-contracts.md (section A holds the common request and response behaviour), 14-database-security-strategy.md.

No implementation code is part of this phase. Findings about the current code come from reading it; nothing was run or tested.

## 1. Confirmed requirements
- HTTPS only
- Customer login by mobile OTP only; login compulsory; mobile number not editable
- OTP valid 5 minutes with resend and attempt limits; SMS sending must follow TRAI DLT rules
- Partners use passwords; self-registration needs admin approval; no OTP verification
- Staff access by role and permission; only Super Admin is fixed; only Super Admin approves refunds
- Audit logs for money, stock and status changes
- Bank and UPI details encrypted
- Order, invoice and payment records are never deleted
- Separate admin and partner sign-in paths; customer access 15 minutes with 30 day refresh, partner access 30 minutes with refresh, admin 8 hours (BR-API-01, 02)
- Dealers see the full delivery address only after accepting; dealer payout needs a verified dealer invoice (BR-API-04, 05)

## 2. Proposed technical decisions

### 2.1 Identity separation
| | Customer | Partner | Admin and staff |
|---|---|---|---|
| Namespace | `/api/v1/customer` | `/api/v1/partner` | `/api/v1/admin` |
| Credential | OTP | Email or phone and password | Email and password |
| Session store | customer_sessions | user_sessions (existing) | sessions (existing) |
| Signing secret | Own | Own | Own |

Each token carries its audience and session id. Every request checks signature, expiry, audience, that the session is not revoked and that the account is still active.

### 2.2 Token lifetime and renewal
| Token | Lifetime | Renewal and revocation |
|---|---|---|
| Customer access | 15 minutes | Refresh |
| Customer refresh | 30 days sliding | Rotated on each use; reuse revokes the session |
| Partner access | 30 minutes (BR-API-02; the example configuration has 8 hours) | Refresh |
| Partner refresh | 1 day, or 30 days with remember-me (example configuration) | Rotated; revoked on password change or deactivation |
| Admin | 8 hours (current code) | Log in again; revocable |

The Android app keeps tokens in Keystore-backed encrypted storage. The web clients currently manage their own tokens; moving refresh tokens to secure HTTP-only cookies is a future enhancement that needs CSRF protection when done.

### 2.3 OTP protection
- 6 digits from a secure random source; stored only as a keyed hash
- Resend after 30 seconds; at most 3 sends per 10 minutes and 10 per day per mobile; 20 per hour per IP
- 5 wrong attempts invalidate the OTP; a new OTP invalidates the previous one
- A daily total SMS ceiling with an alert, against SMS flooding cost
- No fixed test OTP in production; the OTP never appears in logs or responses

### 2.4 Passwords
Minimum 8 characters, hashed with bcrypt. Lockout after repeated failures for partner login as well as admin login. Temporary passwords must be changed at first login.

### 2.5 Authorization
1. Authentication, then permission or role, then record ownership, then state check.
2. Customer and partner queries take the owner id from the token, never from the request.
3. A record belonging to someone else answers `NOT_FOUND`.
4. A new endpoint is denied unless it declares its access rule.
5. Refund approval, refund completion and full payee details are Super Admin only.
6. Dealers see customer delivery details only for their own accepted assignments. Mechanics see masked referral details only.

New permission codes needed by the contracts follow the existing admin `module.action` form. The final list is reconciled with the seeded permissions at implementation (document 08).

### 2.6 Input and output protection
- Schema validation of path, query and body; unknown body fields rejected, which blocks setting protected fields such as price, status or owner
- All amounts, discounts, tax and shipping calculated on the server
- Parameterised queries or Prisma only; sort and filter names from an allow list
- Page content and review text sanitised; web clients escape output
- JSON body limit 1 MB (current code allows 10 MB); files only through upload endpoints
- Responses contain only listed fields; dealer amounts, cost data and secrets are never sent to customers
- Report exports guard cells against spreadsheet formula injection

### 2.7 Files
Type checked from content; 5 MB limit; random names; images re-encoded; SVG rejected; dealer invoices, return photos, invoices and statements stay private and are served by links that expire in 5 minutes.

### 2.8 Rate limiting
Limits per endpoint class are listed in each contract. In summary:

| Class | Limit (proposed starting values) |
|---|---|
| OTP and registration | 3 per 10 minutes and 10 per day per mobile; 20 per hour per IP |
| Login, password, payee | 10 per 15 minutes per account and IP |
| Read | 120 per minute per user or IP |
| Write | 60 per minute per user |
| Upload | 20 per hour per user |
| Reports | 20 per 10 minutes per user |
| Webhooks | Outside user limits; verification and body size limit |

Responses with 429 carry `Retry-After`. With more than one server instance the counters need a shared store.

### 2.9 Transport and browser rules
- TLS 1.2 or later; HTTP redirected or refused; HSTS
- CORS allow list of the two web applications in every deployed environment
- The proxy setting must be configured so that the real client IP is used for limits and logs
- Security headers kept (Helmet)

### 2.10 Webhooks
1. Read the raw body and verify the provider signature or token before parsing into business data.
2. Reject on failure; do not reveal why.
3. Store the event key; a duplicate is acknowledged and ignored.
4. Check order id, amount and currency against our records.
5. Apply with the order locked; never move a state backwards.
6. Acknowledge quickly; slow work goes to a background job.
7. Reconciliation jobs catch events that never arrived.

The exact signature and header mechanisms of Razorpay and Shiprocket must be confirmed in their current documentation.

### 2.11 Money and stock safety
- Idempotency keys on actions that create money or stock effects (marked in the contracts)
- Row locks on stock, coupon use, refund totals and payout preparation
- Total refunds never exceed the amount paid
- Provider calls are never made inside an open database transaction

### 2.12 Logging, audit and monitoring
- Request id on every request; structured logs
- Never logged: tokens, OTPs, passwords, bank or UPI details, signatures, full authentication bodies
- Audit log: actor, action, record, old and new values, IP, time, for money, stock, status, permission, setting changes, exports and payee views
- Alerts: repeated login or OTP failures, webhook signature failures, failed refunds, payment mismatch, job backlog, SMS volume
- Error responses never include stack traces, SQL or provider secrets

### 2.13 Network failure and retry
| Situation | Behaviour |
|---|---|
| App loses the response to place order | Retry with the same idempotency key returns the same order |
| Payment done but app closed | Webhook completes the order; app reads status on return |
| Payment after auto cancellation | Late payment refund is created |
| Shiprocket down at checkout | Fallback shipping charge |
| Shiprocket down at shipment creation | `PROVIDER_DOWN`; admin retries; no partial shipment |
| Provider succeeded but local save failed | Reconciliation by our reference |
| SMS or push provider down | OTP returns `PROVIDER_DOWN`; push is retried by a job |

### 2.14 Compatibility
Additive changes within `/api/v1`; a minimum app version setting forces old apps to update; enum values may grow.

## 3. Changes required in the current code (for the implementation phase, with approval)
| Finding (from code reading) | Effect | Proposed change |
|---|---|---|
| Portal auth router is mounted first on `/api/v1/auth` | Admin and staff calls to `/me`, `/sessions` and `/logout` are likely rejected (RSK-06) | Separate `/admin/auth` and `/partner/auth`; update both web clients together |
| Admin and partner tokens share a signing secret | Weak separation | Separate secrets and audience check |
| One global limit by IP on all `/api/v1` (default 100 per 15 minutes) | Mobile users behind a shared carrier IP and provider webhooks can be blocked | Limits by class as in 2.8; webhooks excluded |
| Allowed CORS headers are only Content-Type, Authorization, X-Requested-With | Web calls with `Idempotency-Key` or `X-Request-Id` would be blocked | Extend the list |
| Any origin is accepted outside production mode | A wrongly configured server is open | Allow list wherever deployed |
| JSON parser runs for all routes with a 10 MB limit | Raw body for webhook signatures is lost; large payloads accepted | Raw body on webhook routes; lower limit |
| Health endpoint returns database name and error text | Information leak | Return status only |
| Two response helpers and two validation status codes | Inconsistent clients | One envelope (document 16, A.3) |
| No lockout seen in partner login | Password guessing | Add lockout |

## 4. Pending requirements
| Item | Needed from |
|---|---|
| OQ-02 SMS OTP provider and DLT registration | Owner |
| OQ-03 CA confirmation on invoicing and tax | Owner and CA |
| Email service for partner password reset | Owner |
| Hosting platform, domain, certificate, key custody | Owner |
| Confirmation of rate limit values after load expectations are known | Owner |

## 5. Identified risks
- Partner phone and email are not verified, so false registrations rely on admin approval
- SMS flooding can create cost even with limits
- One OTP factor: whoever controls the mobile number controls the account, including after a number is reassigned
- A Super Admin account is a single high value target; two-factor login is not in the first release
- Super Admin only refund approval can delay refunds when that person is unavailable
- Provider behaviour assumed here is not yet verified against provider documentation

## 6. Future enhancements
Two-factor login for admin; HTTP-only cookie sessions for web; app integrity check on Android; certificate pinning; web application firewall; automated dependency and security scanning.


---

<!-- Source: 16-api-contracts.md (common architecture and classification) -->

# 16. API Contracts

Status: **Phase 5 approved by the owner (P5-01). Independent review pending. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

No controllers, routes or other code are part of this phase.

## How to read
Common behaviour (envelope, tokens, pagination, errors, retries) is in section A and applies to every API. Example values are illustrations only. Request bodies shown for `PATCH` list possible fields; send only what changes.

## A. Common API architecture

### A.1 Versioning and compatibility
Base path `/api/v1`. Within a version only additive changes: new optional fields and new endpoints. Clients ignore unknown fields and unknown status values gracefully. A breaking change needs `/api/v2` and an overlap period; old app versions are retired with the minimum version setting.

### A.2 Authentication tokens
| Audience | Access token | Refresh |
|---|---|---|
| Customer | Signed, 15 minutes (BR-API-02) | Opaque, rotating, 30 days sliding |
| Partner | Existing portal access token, 30 minutes (BR-API-02) | Existing refresh token with remember-me |
| Admin and staff | Existing session token (8 hours in current code) | None; log in again |
| Registration | 15 minutes, registration only | None |

Each audience has its own token type and signing secret. A token of one audience is rejected by the others.

### A.3 Response envelope
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {}, "meta": null}
```
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```
The two helpers in the current code differ; this shape unifies them. The admin client already reads `statusCode`, `message` and an `errors` list. Validation errors use 422 (the current admin validator returns 400).

### A.4 Pagination, search, filter, sort
`PAGE` in a contract means `page` (default 1) and `limit` (default 20, maximum 100). Response `meta`: `{"page":1,"limit":20,"total":134,"totalPages":7}`. Search text is trimmed and limited to 100 characters. Only listed filter and sort values are accepted. Sorting always has a stable tie-break on id.

### A.5 Formats and validation
JSON with camelCase names; times in ISO 8601 UTC; money as numbers with two decimals in INR (the gateway amount is in paise); unknown body fields are rejected; all validation runs on the server.

### A.6 File uploads
Upload first, receive a `fileKey`, then reference it. Type is checked from content, size is limited, names are random, unused uploads are purged after 24 hours, private files are served by short-lived links.

### A.7 Idempotency and duplicate requests
Where a contract requires `Idempotency-Key`, the server stores the key with a hash of the request. A repeat returns the stored response; the same key with a different body returns `DUPLICATE_REQUEST`. Keys last 24 hours.

### A.8 Network failure and retries
Reads may be retried with backoff. Writes are retried only with the same idempotency key. After a timeout during payment the app reads the order before trying again. Provider calls are retried by background jobs with backoff and a maximum attempt count.

### A.9 Payment webhook verification
Verify the signature on the raw body, check amount and order id, record the event key, process once, acknowledge quickly. Reconciliation catches missed events.

### A.10 Logging
Each request has an id, returned in `X-Request-Id`. Log method, path, status, duration and actor id. Never log tokens, OTPs, passwords, bank details or full request bodies of authentication APIs.

### A.11 Error catalogue
| Code | HTTP | Message |
|---|---|---|
| VALIDATION_FAILED | 422 | Validation failed |
| UNAUTHENTICATED | 401 | Authentication is required or has expired |
| FORBIDDEN | 403 | You do not have permission for this action |
| NOT_FOUND | 404 | Record not found |
| RATE_LIMITED | 429 | Too many requests. Try again later |
| INTERNAL_ERROR | 500 | Something went wrong |
| OTP_INVALID | 400 | The OTP is incorrect |
| OTP_EXPIRED | 400 | The OTP has expired |
| OTP_LIMIT | 429 | OTP limit reached |
| PROVIDER_DOWN | 503 | An external service is unavailable. Try again |
| ACCOUNT_BLOCKED | 403 | This account is blocked |
| REFERRAL_INVALID | 422 | Referral code is not valid |
| ALREADY_EXISTS | 409 | A record with these values already exists |
| SESSION_EXPIRED | 401 | Session or token is no longer valid |
| FIELD_NOT_EDITABLE | 422 | This field cannot be changed |
| OPEN_ORDERS | 409 | Open orders, returns or refunds exist |
| LIMIT_REACHED | 409 | Limit reached |
| NOT_DELIVERED | 409 | The item has not been delivered |
| OUT_OF_STOCK | 409 | Not enough stock |
| CART_EMPTY | 409 | The cart is empty |
| COUPON_INVALID | 422 | Coupon cannot be applied |
| NOT_SERVICEABLE | 422 | Delivery is not available for this pincode |
| QUOTE_CHANGED | 409 | Prices or charges changed. Review again |
| COD_DISABLED | 422 | Cash on delivery is not available |
| INVALID_STATE | 409 | Not allowed in the current status |
| SIGNATURE_INVALID | 400 | Signature verification failed |
| PAYMENT_LATE | 409 | Order was cancelled. The payment will be refunded |
| NOT_CANCELLABLE | 409 | These items can no longer be cancelled |
| NOT_READY | 409 | Document is not ready yet |
| FILE_INVALID | 422 | File type or size is not allowed |
| NOT_RETURNABLE | 409 | Return is not allowed for this item |
| CREDENTIALS_INVALID | 401 | Incorrect credentials |
| LOCKED | 429 | Temporarily locked after failed attempts |
| IN_USE | 409 | Record is in use |
| VERSION_CONFLICT | 409 | Record was changed by someone else |
| INSUFFICIENT_STOCK | 409 | Not enough stock for this change |
| REFUND_EXCEEDS | 409 | Refund exceeds the amount paid |
| INVOICE_REQUIRED | 409 | A verified dealer invoice is required |
| AMOUNT_MISMATCH | 422 | Amounts do not match |
| EXPORT_TOO_LARGE | 422 | Narrow the filters before exporting |
| NOT_APPROVED | 403 | Account is waiting for approval |
| DUPLICATE_REQUEST | 409 | This idempotency key was used with a different request |

## C. Confirmed, proposed, pending, risks, future
- **Confirmed:** business rules in document 03, including BR-API-01 to BR-API-05
- **Proposed:** field names, status values and limits in this document (approved as design at P5-01, to be verified at implementation)
- **Pending:** OQ-02 SMS provider; OQ-03 CA tax rules (including credit notes for reduced refunds and GST on purchases); email service for partner password reset
- **Risks:** provider request and response formats must be checked against current Razorpay, Shiprocket and Firebase documentation; contracts marked existing were summarised from routes and validators and need field-level verification
- **Future:** bulk product import, partner push notifications, customer support tickets
