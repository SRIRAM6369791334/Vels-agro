import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { isValidHttpsUrl, optionalHttpsUrl } from '../src/validators/urlHelper.js';
import { loginSchema as adminLoginSchema, updateProfileSchema as adminProfileSchema } from '../src/validators/authValidator.js';
import { bannerIdParamSchema, createBannerSchema, updateBannerSchema } from '../src/validators/bannerValidator.js';
import { BRAND_TIERS, brandIdParamSchema, createBrandSchema, updateBrandSchema } from '../src/validators/brandValidator.js';
import {
  categoryIdParamSchema,
  subcategoryIdParamSchema,
  createCategorySchema,
  updateCategorySchema,
  createSubcategorySchema,
  updateSubcategorySchema,
} from '../src/validators/categoryValidator.js';
import {
  productIdParamSchema,
  productImageParamSchema,
  createProductSchema,
  updateProductSchema,
  stockAdjustSchema,
  addProductImageSchema,
  reorderProductImagesSchema,
} from '../src/validators/productValidator.js';
import {
  cartItemIdParamSchema,
  wishlistProductIdParamSchema,
  couponIdParamSchema,
  addCartItemSchema,
  updateCartItemSchema,
  addWishlistItemSchema,
  validateCouponSchema,
  createCouponSchema,
  updateCouponSchema,
} from '../src/validators/cartWishlistCouponValidator.js';
import {
  STATES,
  otpRequestSchema,
  otpVerifySchema,
  referralParamSchema,
  registerSchema,
  refreshSchema as customerRefreshSchema,
  logoutSchema as customerLogoutSchema,
  profileUpdateSchema,
  deletionSchema,
  deviceSchema,
  addressSchema,
  idParamSchema as customerIdParamSchema,
} from '../src/validators/customerValidator.js';
import {
  orderIdParamSchema,
  invoiceIdParamSchema,
  checkoutQuoteSchema,
  placeOrderSchema,
  verifyPaymentSchema,
  cancelOrderSchema,
  trackOrderQuerySchema,
  customerOrdersQuerySchema,
  adminOrderTransitionSchema,
  adminOrderPaymentUpdateSchema,
} from '../src/validators/orderInvoiceValidator.js';
import {
  createDashboardUserSchema,
  updateDashboardUserSchema,
  resetPasswordSchema as dashResetPasswordSchema,
  statusSchema as dashStatusSchema,
  idParamSchema as dashIdParamSchema,
} from '../src/validators/dashboardUserValidator.js';
import { createRoleSchema, updateRoleSchema, idParamSchema as roleIdParamSchema } from '../src/validators/roleValidator.js';
import {
  loginSchema as portalLoginSchema,
  refreshSchema as portalRefreshSchema,
  changePasswordSchema as portalChangePasswordSchema,
  forgotPasswordSchema as portalForgotPasswordSchema,
  resetPasswordSchema as portalResetPasswordSchema,
  sessionIdParamSchema as portalSessionIdParamSchema,
} from '../src/validators/portalAuthValidator.js';
import {
  dealershipCodeParamSchema,
  dealershipUpdateSchema,
  settlementIdParamSchema,
  settlementUpdateSchema,
  salesTargetPeriodParamSchema,
  salesTargetUpdateSchema,
} from '../src/validators/portalSettingsValidator.js';

describe('urlHelper validator suite', () => {
  const validUrls = [
    'https://velsagro.com/banner.png',
    'https://cdn.example.co.in:8443/path/to/img.webp?v=1&w=512#top',
    'https://sub.domain.vels-agro.onrender.com/assets/logo.jpg',
  ];
  for (const url of validUrls) {
    it(`accepts valid https URL: ${url}`, () => {
      assert.equal(isValidHttpsUrl(url), true);
      assert.equal(optionalHttpsUrl().parse(url), url);
    });
  }

  const unsafeUrls = [
    'http://velsagro.com/banner.png',
    'javascript:alert(1)',
    'data:image/png;base64,AAAA',
    'file:///etc/passwd',
    'ftp://files.velsagro.com/img.png',
    '//evil.com/banner.png',
    '/relative/path/banner.png',
    'not a url',
    '',
  ];
  for (const url of unsafeUrls) {
    it(`isValidHttpsUrl rejects unsafe URL: ${url || '(empty)'}`, () => {
      assert.equal(isValidHttpsUrl(url), false);
    });
  }

  it('optionalHttpsUrl preserves undefined and converts blank/null to null', () => {
    const s = optionalHttpsUrl();
    assert.equal(s.parse(undefined), undefined);
    assert.equal(s.parse(null), null);
    assert.equal(s.parse('   '), null);
  });

  it('optionalHttpsUrl rejects relative /brand path and exceeds maxLen', () => {
    const s = optionalHttpsUrl(40, 'Banner Image URL');
    assert.equal(s.safeParse('/brand/cat_tractor.jpg').success, false);
    assert.equal(s.safeParse('https://example.com/' + 'a'.repeat(30)).success, false);
  });
});

describe('authValidator suite (Admin Auth)', () => {
  it('accepts valid admin login and trims email', () => {
    const res = adminLoginSchema.parse({ email: ' admin@velsagro.com ', password: 'Secret@123' });
    assert.equal(res.email, 'admin@velsagro.com');
  });

  for (const bad of [
    { email: 'bad-email', password: 'Secret@123' },
    { email: 'admin@velsagro.com', password: '' },
    { email: 'admin@velsagro.com', password: 'x'.repeat(129) },
    { email: 'admin@velsagro.com', password: 'ok', extraRole: 'admin' },
  ]) {
    it(`rejects invalid admin login payload (${JSON.stringify(bad)})`, () => {
      assert.equal(adminLoginSchema.safeParse(bad).success, false);
    });
  }

  it('accepts partial admin profile update and rejects extra keys via strict()', () => {
    assert.equal(adminProfileSchema.safeParse({ first_name: 'Sri', phone: '+919800000001' }).success, true);
    assert.equal(adminProfileSchema.safeParse({ first_name: '' }).success, false);
    assert.equal(adminProfileSchema.safeParse({ role_id: 1 }).success, false);
  });
});

describe('bannerValidator suite', () => {
  for (const placement of ['HOME', 'PROMO', 'MOBILE_CAROUSEL', 'CATEGORY_HEADER']) {
    it(`accepts banner placement ${placement}`, () => {
      const parsed = createBannerSchema.parse({
        title: 'Monsoon Spares Sale',
        placement,
        imageDataUrl: 'data:image/png;base64,iVBORw0KGgo=',
      });
      assert.equal(parsed.placement, placement);
      assert.equal(parsed.linkType, 'NONE');
      assert.equal(parsed.isActive, true);
    });
  }

  for (const linkType of ['NONE', 'DISCOUNT', 'COUPON', 'OFFER', 'CATEGORY', 'PRODUCT', 'DEALER', 'CUSTOM']) {
    it(`accepts banner linkType ${linkType}`, () => {
      assert.equal(
        createBannerSchema.safeParse({
          title: 'Hero Promo',
          linkType,
          imageUrl: 'https://cdn.velsagro.com/hero.png',
        }).success,
        true
      );
    });
  }

  it('rejects banner with neither imageDataUrl nor imageUrl', () => {
    const res = createBannerSchema.safeParse({ title: 'No image banner' });
    assert.equal(res.success, false);
  });

  for (const bad of [
    { title: '', imageUrl: 'https://cdn.velsagro.com/a.png' },
    { title: 'Bad URL', imageUrl: 'http://cdn.velsagro.com/a.png' },
    { title: 'Neg sort', imageUrl: 'https://cdn.velsagro.com/a.png', sortOrder: -1 },
    { title: 'Overflow sort', imageUrl: 'https://cdn.velsagro.com/a.png', sortOrder: 10000 },
    { title: 'Strict extra', imageUrl: 'https://cdn.velsagro.com/a.png', hacker: true },
  ]) {
    it(`rejects invalid createBanner payload (${bad.title || 'empty'})`, () => {
      assert.equal(createBannerSchema.safeParse(bad).success, false);
    });
  }

  for (const badId of ['0', '-5', 'abc', '1'.repeat(19)]) {
    it(`rejects invalid bannerIdParam: ${badId}`, () => {
      assert.equal(bannerIdParamSchema.safeParse({ id: badId }).success, false);
    });
  }

  it('accepts valid partial updateBanner payload and normalizes empty optional strings to null', () => {
    const parsed = updateBannerSchema.parse({ subtitle: '   ', isActive: false });
    assert.equal(parsed.subtitle, null);
    assert.equal(parsed.isActive, false);
  });
});

describe('brandValidator suite', () => {
  for (const tier of BRAND_TIERS) {
    it(`normalizes lowercase tier "${tier.toLowerCase()}" -> "${tier}"`, () => {
      const parsed = createBrandSchema.parse({ name: 'Vels Agro', tier: tier.toLowerCase() });
      assert.equal(parsed.tier, tier);
    });
  }

  for (const slug of ['vels-agro', 'kubota-2026', 'a', 'vst-shakti-90hp']) {
    it(`accepts valid brand slug "${slug}"`, () => {
      assert.equal(createBrandSchema.safeParse({ name: 'Vels', slug }).success, true);
    });
  }

  for (const badSlug of ['Vels Agro', 'vels_agro', '-leading', 'trailing-', 'double--dash', 'has space']) {
    it(`rejects invalid brand slug "${badSlug}"`, () => {
      assert.equal(createBrandSchema.safeParse({ name: 'Vels', slug: badSlug }).success, false);
    });
  }

  it('lowercases mixed-case brand slug upperCase to uppercase', () => {
    assert.equal(createBrandSchema.parse({ name: 'Vels', slug: 'upperCase' }).slug, 'uppercase');
  });

  it('transforms empty optional code/origin/description to null and blank slug to undefined', () => {
    const parsed = updateBrandSchema.parse({ code: '  ', origin: '', slug: '', description: '' });
    assert.equal(parsed.code, null);
    assert.equal(parsed.origin, null);
    assert.equal(parsed.description, null);
    assert.equal(parsed.slug, undefined);
  });

  it('rejects empty updateBrandSchema payload and invalid brandIdParam', () => {
    assert.equal(updateBrandSchema.safeParse({}).success, false);
    assert.equal(brandIdParamSchema.safeParse({ id: '0' }).success, false);
    assert.equal(brandIdParamSchema.safeParse({ id: '12' }).success, true);
  });
});

describe('categoryValidator suite', () => {
  it('accepts valid category creation with hex color and numeric brandId string', () => {
    const parsed = createCategorySchema.parse({
      brandId: '5',
      name: 'Planting Claws',
      accentColor: '#009140',
      sortOrder: '3',
    });
    assert.equal(parsed.brandId, 5);
    assert.equal(parsed.sortOrder, 3);
    assert.equal(parsed.isFeatured, false);
    assert.equal(parsed.isActive, true);
  });

  for (const badHex of ['#12', '#12345', '#GGGGGG', 'green', '009140']) {
    it(`rejects invalid accentColor "${badHex}"`, () => {
      assert.equal(createCategorySchema.safeParse({ name: 'Test Cat', accentColor: badHex }).success, false);
    });
  }

  it('accepts 3-digit hex color #0a0 and rejects 1-char name', () => {
    assert.equal(createCategorySchema.safeParse({ name: 'Ab', accentColor: '#0a0' }).success, true);
    assert.equal(createCategorySchema.safeParse({ name: 'A' }).success, false);
  });

  it('validates createSubcategorySchema and updateSubcategorySchema constraints', () => {
    assert.equal(createSubcategorySchema.safeParse({ name: 'Missing parent' }).success, false);
    assert.equal(createSubcategorySchema.safeParse({ categoryId: 0, name: 'Zero parent' }).success, false);
    assert.equal(
      createSubcategorySchema.safeParse({
        categoryId: '2',
        name: 'RH Assy Claws',
        implementType: '6-Row Transplanter',
        minHPRange: '12-25 HP',
      }).success,
      true
    );
    assert.equal(updateCategorySchema.safeParse({}).success, false);
    assert.equal(updateSubcategorySchema.safeParse({}).success, false);
    assert.equal(categoryIdParamSchema.safeParse({ id: '9' }).success, true);
    assert.equal(subcategoryIdParamSchema.safeParse({ id: 'abc' }).success, false);
  });
});

describe('productValidator suite', () => {
  const validProduct = {
    brandId: 1,
    categoryId: 2,
    subcategoryId: '',
    sku: ' va-clw-001 ',
    name: 'Vels Titanium RH Claw',
    mrp: 1500,
    sellingPrice: 1180,
    gstRate: 12,
    stockQty: 50,
    weightKg: 0.45,
  };

  it('normalizes SKU to uppercase, coerces blank subcategoryId to null, and defaults dimensions', () => {
    const parsed = createProductSchema.parse(validProduct);
    assert.equal(parsed.sku, 'VA-CLW-001');
    assert.equal(parsed.subcategoryId, null);
    assert.equal(parsed.lengthCm, 10);
    assert.equal(parsed.isReturnable, true);
  });

  it('rejects sellingPrice > mrp on both create and update schemas', () => {
    assert.equal(createProductSchema.safeParse({ ...validProduct, mrp: 1000, sellingPrice: 1200 }).success, false);
    assert.equal(updateProductSchema.safeParse({ mrp: 500, sellingPrice: 600 }).success, false);
  });

  it('supports specifications as array or key-value object up to 30 entries and rejects 31', () => {
    assert.equal(
      createProductSchema.safeParse({
        ...validProduct,
        specifications: [{ label: 'Alloy', value: 'Boron Steel' }],
      }).success,
      true
    );
    assert.equal(
      createProductSchema.safeParse({
        ...validProduct,
        specifications: { Material: 'Steel', WeightKg: 0.42, RustProof: true },
      }).success,
      true
    );
    const tooMany = Array.from({ length: 31 }, (_, i) => ({ label: `L${i}`, value: `V${i}` }));
    assert.equal(createProductSchema.safeParse({ ...validProduct, specifications: tooMany }).success, false);
  });

  it('limits images array to 8 items and validates gallery add/reorder schemas', () => {
    const eightImgs = Array.from({ length: 8 }, (_, i) => ({
      imageUrl: `https://cdn.velsagro.com/p${i}.png`,
      sortOrder: i,
    }));
    assert.equal(createProductSchema.safeParse({ ...validProduct, images: eightImgs }).success, true);
    assert.equal(
      createProductSchema.safeParse({ ...validProduct, images: [...eightImgs, eightImgs[0]] }).success,
      false
    );
    assert.equal(addProductImageSchema.safeParse({}).success, false);
    assert.equal(reorderProductImagesSchema.safeParse({ imageIds: [] }).success, false);
    assert.equal(reorderProductImagesSchema.safeParse({ imageIds: [3, 1, 2] }).success, true);
  });

  for (const badDelta of [0, 100001, -100001, 1.5]) {
    it(`stockAdjustSchema rejects invalid delta: ${badDelta}`, () => {
      assert.equal(stockAdjustSchema.safeParse({ delta: badDelta, reason: 'Stock inward' }).success, false);
    });
  }

  it('stockAdjustSchema rejects short reason (<3 chars) and accepts valid +10/-5 adjustment', () => {
    assert.equal(stockAdjustSchema.safeParse({ delta: 5, reason: 'ab' }).success, false);
    assert.equal(stockAdjustSchema.safeParse({ delta: -5, reason: 'Damaged unit' }).success, true);
    assert.equal(productIdParamSchema.safeParse({ id: '15' }).success, true);
    assert.equal(productImageParamSchema.safeParse({ id: '15', imageId: '0' }).success, false);
  });
});

describe('cartWishlistCouponValidator suite', () => {
  it('validates cart item add/update quantities and rejects unknown keys via strictObject', () => {
    assert.equal(addCartItemSchema.parse({ productId: '4', quantity: 2 }).productId, 4);
    assert.equal(addCartItemSchema.safeParse({ productId: 4, quantity: 0 }).success, false);
    assert.equal(addCartItemSchema.safeParse({ productId: 4, quantity: 100 }).success, false);
    assert.equal(addCartItemSchema.safeParse({ productId: 4, unitPrice: 1 }).success, false);
    assert.equal(updateCartItemSchema.safeParse({ quantity: 0 }).success, true);
    assert.equal(updateCartItemSchema.safeParse({ quantity: -1 }).success, false);
    assert.equal(addWishlistItemSchema.safeParse({ productId: 7 }).success, true);
  });

  it('transforms cart/wishlist/coupon param IDs to BigInt', () => {
    assert.equal(cartItemIdParamSchema.parse({ id: '99' }).id, 99n);
    assert.equal(wishlistProductIdParamSchema.parse({ productId: '12' }).productId, 12n);
    assert.equal(couponIdParamSchema.parse({ id: '5' }).id, 5n);
  });

  it('uppercases coupon validation code and enforces PERCENT <= 100 and date ordering on createCouponSchema', () => {
    assert.equal(validateCouponSchema.parse({ code: ' vels10 ' }).code, 'VELS10');
    const validCoupon = {
      code: 'kharif_15',
      title: 'Kharif 15% Off',
      discountType: 'PERCENT',
      discountValue: 15,
      startsAt: '2026-12-01T00:00:00.000Z',
      endsAt: '2026-12-31T23:59:59.000Z',
    };
    assert.equal(createCouponSchema.parse(validCoupon).code, 'KHARIF_15');
    assert.equal(createCouponSchema.safeParse({ ...validCoupon, discountValue: 101 }).success, false);
    assert.equal(
      createCouponSchema.safeParse({ ...validCoupon, endsAt: '2026-11-30T00:00:00.000Z' }).success,
      false
    );
    assert.equal(createCouponSchema.safeParse({ ...validCoupon, code: 'BAD CODE!' }).success, false);
    assert.equal(updateCouponSchema.safeParse({}).success, false);
    assert.equal(updateCouponSchema.safeParse({ isActive: false }).success, true);
  });
});

describe('customerValidator suite (Auth, Profile, Addresses)', () => {
  it('contains all 36 Indian states and union territories', () => {
    assert.equal(STATES.length, 36);
    assert.equal(STATES.includes('Tamil Nadu'), true);
    assert.equal(STATES.includes('Puducherry'), true);
  });

  for (const mob of ['9800000001', '+919800000001', '6000000000', '7123456789']) {
    it(`otpRequestSchema normalizes SMS mobile "${mob}" -> +91...`, () => {
      const parsed = otpRequestSchema.parse({ channel: 'sms', mobile: mob });
      assert.equal(parsed.mobile?.startsWith('+91'), true);
      assert.equal(parsed.mobile?.length, 13);
    });
  }

  for (const badMob of ['1234567890', '5999999999', '98000', '+19800000001', '98000000012']) {
    it(`otpRequestSchema rejects non-Indian/invalid mobile "${badMob}"`, () => {
      assert.equal(otpRequestSchema.safeParse({ channel: 'sms', mobile: badMob }).success, false);
    });
  }

  it('enforces channel cross-validation across otpRequestSchema, otpVerifySchema, and registerSchema', () => {
    assert.equal(otpRequestSchema.safeParse({ channel: 'email' }).success, false);
    assert.equal(otpRequestSchema.safeParse({ channel: 'sms' }).success, false);
    assert.equal(otpRequestSchema.safeParse({ email: 'ravi@example.com' }).success, true);
    assert.equal(otpVerifySchema.safeParse({ channel: 'email', email: 'RAVI@EXAMPLE.COM', otp: '1234' }).success, true);
    assert.equal(otpVerifySchema.safeParse({ channel: 'sms', mobile: '9800000001', otp: '123' }).success, false);
    assert.equal(
      registerSchema.safeParse({
        fullName: 'Ravi Kumar',
        channel: 'email',
        email: 'ravi@example.com',
        acceptedTerms: false,
      }).success,
      false
    );
    assert.equal(
      registerSchema.safeParse({
        fullName: 'Ravi Kumar',
        channel: 'email',
        email: 'ravi@example.com',
        acceptedTerms: true,
      }).success,
      true
    );
  });

  it('validates customer addressSchema pincode, phone, state, and addressType', () => {
    const baseAddr = {
      fullName: 'Farmer Mani',
      phone: '9876543210',
      pincode: '641006',
      addressLine: '12 Pollachi Main Rd',
      area: 'Kinathukadavu',
      cityDistrict: 'Coimbatore',
      state: 'Tamil Nadu',
    };
    for (const addressType of ['HOME', 'FARM', 'SHOP', 'WORK']) {
      assert.equal(addressSchema.safeParse({ ...baseAddr, addressType }).success, true);
    }
    assert.equal(addressSchema.safeParse({ ...baseAddr, pincode: '64100' }).success, false);
    assert.equal(addressSchema.safeParse({ ...baseAddr, state: 'California' }).success, false);
    assert.equal(addressSchema.safeParse({ ...baseAddr, addressType: 'OFFICE' }).success, false);
  });

  it('validates refresh, logout, profileUpdate, deletion, device, referral, and BigInt id params', () => {
    assert.equal(customerRefreshSchema.safeParse({ refreshToken: 'short' }).success, false);
    assert.equal(customerRefreshSchema.safeParse({ refreshToken: 'a'.repeat(32) }).success, true);
    assert.equal(customerLogoutSchema.safeParse({}).success, true);
    assert.equal(profileUpdateSchema.safeParse({}).success, false);
    assert.equal(deletionSchema.safeParse({ otp: '1234' }).success, true);
    assert.equal(deviceSchema.safeParse({ pushToken: 'fcm-token-123' }).success, true);
    assert.equal(referralParamSchema.parse({ code: 'vels10' }).code, 'VELS10');
    assert.equal(customerIdParamSchema.parse({ id: '42' }).id, 42n);
  });
});

describe('orderInvoiceValidator suite', () => {
  it('validates checkoutQuoteSchema & placeOrderSchema defaults and uppercases couponCode', () => {
    const q = checkoutQuoteSchema.parse({ addressId: '7', couponCode: ' vels10 ' });
    assert.equal(q.addressId, 7);
    assert.equal(q.couponCode, 'VELS10');
    assert.equal(q.paymentMethod, 'ONLINE');
    assert.equal(placeOrderSchema.safeParse({ addressId: 7, paymentMethod: 'BITCOIN' }).success, false);
  });

  it('verifyPaymentSchema supports both canonical gateway* and razorpay_* payload shapes', () => {
    const canonical = verifyPaymentSchema.parse({
      gatewayOrderId: 'order_1234',
      gatewayPaymentId: 'pay_5678',
      signature: 'abcd1234',
    });
    assert.equal(canonical.gatewayMethod, 'upi');

    const rzp = verifyPaymentSchema.parse({
      razorpay_order_id: 'order_rzp1',
      razorpay_payment_id: 'pay_rzp1',
      razorpay_signature: 'sig_rzp1',
      gatewayMethod: 'card',
    });
    assert.equal(rzp.gatewayOrderId, 'order_rzp1');
    assert.equal(rzp.gatewayPaymentId, 'pay_rzp1');
    assert.equal(rzp.gatewayMethod, 'card');
    assert.equal(verifyPaymentSchema.safeParse({ gatewayOrderId: 'order_1' }).success, false);
  });

  it('validates cancel, track query, pagination max 50, admin transitions, and payment updates', () => {
    assert.equal(cancelOrderSchema.safeParse({ reason: 'ok' }).success, false);
    assert.equal(cancelOrderSchema.safeParse({ reason: 'Changed machine model' }).success, true);
    assert.equal(trackOrderQuerySchema.parse({ orderNumber: 'ord-1001', contact: '9800000001' }).orderNumber, 'ORD-1001');
    assert.equal(customerOrdersQuerySchema.safeParse({ page: 1, limit: 51 }).success, false);
    for (const status of ['CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED']) {
      assert.equal(adminOrderTransitionSchema.safeParse({ status }).success, true);
    }
    assert.equal(
      adminOrderTransitionSchema.safeParse({ status: 'SHIPPED', trackingUrl: 'http://track.me/1' }).success,
      false
    );
    for (const payStatus of ['PAID', 'COD_COLLECTED', 'FAILED', 'REFUNDED']) {
      assert.equal(adminOrderPaymentUpdateSchema.safeParse({ status: payStatus }).success, true);
    }
    assert.equal(orderIdParamSchema.parse({ id: '100' }).id, 100n);
    assert.equal(invoiceIdParamSchema.parse({ id: '200' }).id, 200n);
  });
});

describe('dashboardUserValidator & roleValidator suites', () => {
  it('validates dashboard user creation and blocks strict mass-assignment fields', () => {
    const valid = {
      email: 'staff@velsagro.com',
      password: 'Password@123',
      first_name: 'Karthik',
      role_id: 2,
    };
    assert.equal(createDashboardUserSchema.safeParse(valid).success, true);
    assert.equal(createDashboardUserSchema.safeParse({ ...valid, password: 'short' }).success, false);
    assert.equal(createDashboardUserSchema.safeParse({ ...valid, is_super_admin: true }).success, false);
    assert.equal(updateDashboardUserSchema.safeParse({ role_id: -1 }).success, false);
    assert.equal(dashResetPasswordSchema.safeParse({ new_password: 'NewPassword123' }).success, true);
    assert.equal(dashStatusSchema.safeParse({ is_active: 'true' }).success, false);
    assert.equal(dashStatusSchema.safeParse({ is_active: true }).success, true);
    assert.equal(dashIdParamSchema.safeParse({ id: '0' }).success, false);
  });

  it('validates role create/update schemas and max 200 permission_ids cap', () => {
    assert.equal(createRoleSchema.safeParse({ name: 'Warehouse Manager', permission_ids: [1, 2, 3] }).success, true);
    assert.equal(
      createRoleSchema.safeParse({ name: 'Huge Role', permission_ids: Array.from({ length: 201 }, (_, i) => i + 1) }).success,
      false
    );
    assert.equal(updateRoleSchema.safeParse({ name: '' }).success, false);
    assert.equal(roleIdParamSchema.safeParse({ id: '4' }).success, true);
  });
});

describe('portalAuthValidator & portalSettingsValidator suites', () => {
  it('validates portal login XOR, password match checks, and sessionIdParamSchema', () => {
    assert.equal(portalLoginSchema.safeParse({ password: 'abc' }).success, false);
    assert.equal(portalLoginSchema.safeParse({ phone: '9800000001', password: 'abc' }).success, true);
    assert.equal(portalRefreshSchema.safeParse({ refreshToken: '' }).success, false);
    assert.equal(
      portalChangePasswordSchema.safeParse({
        currentPassword: 'old',
        newPassword: 'newpassword1',
        confirmPassword: 'mismatchpassword',
      }).success,
      false
    );
    assert.equal(portalForgotPasswordSchema.safeParse({}).success, false);
    assert.equal(
      portalResetPasswordSchema.safeParse({
        token: 'tok123',
        newPassword: 'password123',
        confirmPassword: 'password123',
      }).success,
      true
    );
    assert.equal(portalSessionIdParamSchema.safeParse({ id: '' }).success, false);
  });

  it('validates dealership, settlement, and YYYY-MM salesTarget period schemas', () => {
    assert.equal(dealershipCodeParamSchema.safeParse({ dealerCode: 'VELS-01' }).success, true);
    assert.equal(dealershipUpdateSchema.safeParse({}).success, false);
    assert.equal(dealershipUpdateSchema.safeParse({ hubEmail: 'bad-email' }).success, false);
    assert.equal(settlementIdParamSchema.parse({ id: '3' }).id, 3);
    assert.equal(settlementUpdateSchema.safeParse({}).success, false);
    assert.equal(settlementUpdateSchema.safeParse({ minThreshold: -10 }).success, false);
    for (const validPeriod of ['2026-01', '2026-12', '2030-06']) {
      assert.equal(salesTargetPeriodParamSchema.safeParse({ period: validPeriod }).success, true);
    }
    for (const badPeriod of ['2026-00', '2026-13', '26-12', '2026/12']) {
      assert.equal(salesTargetPeriodParamSchema.safeParse({ period: badPeriod }).success, false);
    }
    assert.equal(salesTargetUpdateSchema.safeParse({ targetAmount: 0 }).success, false);
    assert.equal(salesTargetUpdateSchema.safeParse({ targetAmount: 250000 }).success, true);
  });
});
