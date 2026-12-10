import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { STATES, addressSchema } from '../src/validators/customerValidator.js';
import { createProductSchema, stockAdjustSchema } from '../src/validators/productValidator.js';
import { customerOrdersQuerySchema, adminOrderTransitionSchema, trackOrderQuerySchema } from '../src/validators/orderInvoiceValidator.js';
import { createCouponSchema } from '../src/validators/cartWishlistCouponValidator.js';
import { createBannerSchema } from '../src/validators/bannerValidator.js';
import { permissionsForRole } from '../src/utils/portalPermissions.js';

const ALL_PERMISSIONS = [
  'dashboard:read',
  'customers:read',
  'customers:write',
  'customers:export',
  'orders:read',
  'orders:write',
  'orders:status',
  'orders:export',
  'products:read',
  'products:write',
  'referrals:read',
  'referrals:write',
  'reports:read',
  'reports:export',
  'settings:read',
  'settings:write',
  'payouts:approve',
  'notifications:logs',
];

const DEALER_ALLOWED = new Set([
  'dashboard:read',
  'customers:read',
  'customers:write',
  'customers:export',
  'orders:read',
  'orders:write',
  'orders:status',
  'orders:export',
  'products:read',
  'referrals:read',
  'referrals:write',
  'reports:read',
  'reports:export',
  'settings:read',
  'settings:write',
]);

const MECHANIC_ALLOWED = new Set([
  'dashboard:read',
  'orders:read',
  'products:read',
  'referrals:read',
  'settings:read',
  'settings:write',
]);

describe('Indian States Enum Contract Coverage (36 States/UTs)', () => {
  const sampleAddr = {
    fullName: 'Kisan Agro Buyer',
    phone: '+919800000001',
    pincode: '641006',
    addressLine: '44 Mill Rd',
    area: 'Ukkadam',
    cityDistrict: 'Coimbatore',
    addressType: 'HOME',
  };

  for (const state of STATES) {
    it(`accepts shipping state "${state}"`, () => {
      const parsed = addressSchema.safeParse({ ...sampleAddr, state });
      assert.equal(parsed.success, true);
    });
  }
});

describe('Portal Role-to-Permission Matrix (54 Pairwise Checks)', () => {
  for (const perm of ALL_PERMISSIONS) {
    it(`super_admin grants "${perm}"`, () => {
      assert.equal(permissionsForRole('super_admin').includes(perm), true);
    });
  }

  for (const perm of ALL_PERMISSIONS) {
    const expected = DEALER_ALLOWED.has(perm);
    it(`dealer ${expected ? 'grants' : 'denies'} "${perm}"`, () => {
      assert.equal(permissionsForRole('dealer').includes(perm), expected);
    });
  }

  for (const perm of ALL_PERMISSIONS) {
    const expected = MECHANIC_ALLOWED.has(perm);
    it(`mechanic ${expected ? 'grants' : 'denies'} "${perm}"`, () => {
      assert.equal(permissionsForRole('mechanic').includes(perm), expected);
    });
  }
});

describe('Product, Order, Coupon & Banner Boundary Fuzzing Suite', () => {
  const baseProd = {
    categoryId: 1,
    sku: 'VA-900',
    name: 'Rotary Case',
    mrp: 1000,
    sellingPrice: 800,
  };

  for (const [label, overrides] of [
    ['negative stockQty', { stockQty: -1 }],
    ['stockQty > 999999', { stockQty: 1000000 }],
    ['gstRate > 100', { gstRate: 101 }],
    ['gstRate < 0', { gstRate: -0.5 }],
    ['weightKg <= 0', { weightKg: 0 }],
    ['returnWindowDays > 90', { returnWindowDays: 91 }],
    ['negative wholesalePrice', { wholesalePrice: -1 }],
    ['negative costPrice', { costPrice: -10 }],
    ['single char SKU', { sku: 'X' }],
    ['empty product name', { name: ' ' }],
    ['zero MRP', { mrp: 0 }],
    ['zero categoryId', { categoryId: 0 }],
  ]) {
    it(`createProductSchema rejects ${label}`, () => {
      assert.equal(createProductSchema.safeParse({ ...baseProd, ...overrides }).success, false);
    });
  }

  for (const validDelta of [1, -1, 100, -100, 100000, -100000]) {
    it(`stockAdjustSchema accepts boundary integer delta ${validDelta}`, () => {
      assert.equal(stockAdjustSchema.safeParse({ delta: validDelta, reason: 'Inventory cycle audit' }).success, true);
    });
  }

  for (const status of ['PAYMENT_PENDING', 'PLACED', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED']) {
    it(`customerOrdersQuerySchema filters by status ${status}`, () => {
      assert.equal(customerOrdersQuerySchema.safeParse({ status }).success, true);
    });
  }

  for (const badStatus of ['PLACED', 'PAYMENT_PENDING', 'RETURNED', 'REFUNDED']) {
    it(`adminOrderTransitionSchema rejects non-transition target status ${badStatus}`, () => {
      assert.equal(adminOrderTransitionSchema.safeParse({ status: badStatus }).success, false);
    });
  }

  it('trackOrderQuerySchema rejects short orderNumber or short contact', () => {
    assert.equal(trackOrderQuerySchema.safeParse({ orderNumber: '123', contact: '9800000001' }).success, false);
    assert.equal(trackOrderQuerySchema.safeParse({ orderNumber: 'ORD-1001', contact: '123' }).success, false);
  });

  for (const badAudience of ['DEALER_ONLY', 'ADMIN', '']) {
    it(`createCouponSchema rejects unknown audience "${badAudience}"`, () => {
      assert.equal(
        createCouponSchema.safeParse({
          code: 'VELS20',
          title: 'Test',
          discountType: 'FLAT',
          discountValue: 50,
          audience: badAudience,
          startsAt: '2026-12-01T00:00:00.000Z',
          endsAt: '2026-12-31T23:59:59.000Z',
        }).success,
        false
      );
    });
  }

  it('createBannerSchema rejects placement outside allowed enum', () => {
    assert.equal(
      createBannerSchema.safeParse({
        title: 'Bad Placement',
        placement: 'SIDEBAR',
        imageUrl: 'https://cdn.velsagro.com/banner.png',
      }).success,
      false
    );
  });
});
