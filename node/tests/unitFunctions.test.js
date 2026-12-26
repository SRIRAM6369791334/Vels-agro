import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { describe, it } from 'node:test';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'unit-test-jwt-secret-123456';
process.env.PORTAL_JWT_SECRET = 'unit-test-portal-access-secret';
process.env.PORTAL_JWT_REFRESH_SECRET = 'unit-test-portal-refresh-secret';
process.env.CUSTOMER_JWT_ACCESS_SECRET = 'unit-test-customer-access-secret';
process.env.CUSTOMER_JWT_REFRESH_SECRET = 'unit-test-customer-refresh-secret';
process.env.SETTLEMENT_ENCRYPTION_KEY = 'unit-test-settlement-enc-key';
process.env.RAZORPAY_SECRET = 'unit-test-rzp-secret';
process.env.RAZORPAY_WEBHOOK_SECRET = 'unit-test-rzp-webhook-secret';
process.env.BCRYPT_ROUNDS = '4';

const { encryptSecret, decryptSecret } = await import('../src/utils/portalCrypto.js');
const { hashPassword, comparePassword } = await import('../src/utils/portalPassword.js');
const {
  signAccessToken: signPortalJwt,
  verifyAccessToken: verifyPortalJwt,
  generateRefreshToken,
  hashRefreshToken,
  hashResetToken,
} = await import('../src/utils/portalJwt.js');
const { permissionsForRole } = await import('../src/utils/portalPermissions.js');
const {
  PortalError,
  portalUnauthorized,
  portalForbidden,
  portalNotFound,
  portalConflict,
  portalValidationFailed,
} = await import('../src/utils/portalErrors.js');
const {
  signAccessToken: signCustomerJwt,
  verifyAccessToken: verifyCustomerJwt,
  newRefreshToken,
  sha256,
} = await import('../src/utils/customerTokens.js');
const { ApiError, ok, fail } = await import('../src/utils/customerResponse.js');
const { BANNER_LINK_TYPES, BANNER_PLACEMENTS, resolveBannerDeepLink } = await import('../src/utils/bannerDeepLink.js');
const { parseImageDimensions, validateBannerDataUrl } = await import('../src/utils/bannerImage.js');
const { validateCategoryDataUrl } = await import('../src/utils/categoryImage.js');
const { computeShipping, serializeInvoice, serializeOrder, renderGstInvoiceHtml } = await import('../src/services/orderService.js');
const { getRazorpayConfig, verifyCheckoutSignature, verifyWebhookSignature } = await import('../src/services/razorpayService.js');
const { serializeBrand } = await import('../src/controllers/brandController.js');
const { getPublicProductDetail } = await import('../src/controllers/productController.js');
const { listMachineModels, clearMachineCache } = await import('../src/services/appCatalogService.js');
const { setPrismaClient } = await import('../src/config/prismaClient.js');
const { PUBLIC_ALLOWLIST, normalizeApiPath, isPublicAllowlisted } = await import('../src/middlewares/globalAuthGate.js');
const { sendSuccess, sendError } = await import('../src/utils/response.js');

function makePngBuffer(width, height) {
  const buf = Buffer.alloc(32, 0);
  buf.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  buf.writeUInt32BE(width, 16);
  buf.writeUInt32BE(height, 20);
  return buf;
}

function makeJpegBuffer(width, height) {
  const buf = Buffer.alloc(20, 0);
  buf[0] = 0xff;
  buf[1] = 0xd8;
  buf[2] = 0xff;
  buf[3] = 0xc0; // SOF0
  buf.writeUInt16BE(11, 4);
  buf[6] = 8;
  buf.writeUInt16BE(height, 7);
  buf.writeUInt16BE(width, 9);
  return buf;
}

function makeWebpVp8xBuffer(width, height) {
  const buf = Buffer.alloc(32, 0);
  buf.write('RIFF', 0, 'ascii');
  buf.write('WEBP', 8, 'ascii');
  buf.write('VP8X', 12, 'ascii');
  const wMinus1 = width - 1;
  const hMinus1 = height - 1;
  buf[24] = wMinus1 & 0xff;
  buf[25] = (wMinus1 >> 8) & 0xff;
  buf[26] = (wMinus1 >> 16) & 0xff;
  buf[27] = hMinus1 & 0xff;
  buf[28] = (hMinus1 >> 8) & 0xff;
  buf[29] = (hMinus1 >> 16) & 0xff;
  return buf;
}

function makeWebpVp8lBuffer(width, height) {
  const buf = Buffer.alloc(32, 0);
  buf.write('RIFF', 0, 'ascii');
  buf.write('WEBP', 8, 'ascii');
  buf.write('VP8L', 12, 'ascii');
  buf[20] = 0x2f;
  const bits = ((width - 1) & 0x3fff) | (((height - 1) & 0x3fff) << 14);
  buf.writeUInt32LE(bits >>> 0, 21);
  return buf;
}

function makeWebpVp8Buffer(width, height) {
  const buf = Buffer.alloc(32, 0);
  buf.write('RIFF', 0, 'ascii');
  buf.write('WEBP', 8, 'ascii');
  buf.write('VP8 ', 12, 'ascii');
  buf[23] = 0x9d;
  buf[24] = 0x01;
  buf[25] = 0x2a;
  buf.writeUInt16LE(width & 0x3fff, 26);
  buf.writeUInt16LE(height & 0x3fff, 28);
  return buf;
}

function mockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: null,
    set(k, v) {
      this.headers[k] = v;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

describe('portalCrypto unit tests', () => {
  it('encrypts and decrypts settlement account numbers cleanly', () => {
    const cipher = encryptSecret('33445566778899');
    assert.equal(cipher.startsWith('v1:'), true);
    assert.notEqual(cipher, '33445566778899');
    assert.equal(decryptSecret(cipher), '33445566778899');
  });

  it('uses fresh random IV per encryption call', () => {
    const a = encryptSecret('same-account');
    const b = encryptSecret('same-account');
    assert.notEqual(a, b);
    assert.equal(decryptSecret(a), 'same-account');
    assert.equal(decryptSecret(b), 'same-account');
  });

  for (const empty of [null, undefined, '']) {
    it(`passes through empty value: ${String(empty)}`, () => {
      assert.equal(encryptSecret(empty), empty);
      assert.equal(decryptSecret(empty), empty);
    });
  }

  it('passes through legacy plaintext without v1: prefix', () => {
    assert.equal(decryptSecret('legacy-plain-1234'), 'legacy-plain-1234');
  });

  it('throws on tampered AES-GCM auth tag or ciphertext', () => {
    const parts = encryptSecret('secret-acct').split(':');
    parts[3] = 'AAAA' + parts[3].slice(4);
    assert.throws(() => decryptSecret(parts.join(':')));
  });
});

describe('portalPassword & portalJwt & customerTokens unit tests', () => {
  it('hashes and compares bcrypt passwords accurately', async () => {
    const hash = await hashPassword('VelsAgro@2026');
    assert.equal(hash.startsWith('$2'), true);
    assert.equal(await comparePassword('VelsAgro@2026', hash), true);
    assert.equal(await comparePassword('WrongPass@2026', hash), false);
  });

  it('signs and verifies portal access token with subject, role, and sessionId', () => {
    const tok = signPortalJwt({ id: 77, role: 'dealer' }, 'sess-uuid-1');
    const decoded = verifyPortalJwt(tok);
    assert.equal(decoded.sub, '77');
    assert.equal(decoded.role, 'dealer');
    assert.equal(decoded.sessionId, 'sess-uuid-1');
    assert.equal(decoded.tokenType, 'portal-access');
  });

  it('rejects customer JWT passed into portal verifyAccessToken', () => {
    const custTok = signCustomerJwt('101', 'sess-101');
    assert.throws(() => verifyPortalJwt(custTok));
  });

  it('generates 96-hex refresh tokens and deterministic SHA-256 hashes', () => {
    const t1 = generateRefreshToken();
    const t2 = generateRefreshToken();
    assert.equal(t1.length, 96);
    assert.notEqual(t1, t2);
    assert.equal(hashRefreshToken(t1), hashResetToken(t1));
    assert.equal(hashRefreshToken(t1).length, 64);
  });

  it('signs and verifies customer access tokens and generates refresh/sha256', () => {
    const tok = signCustomerJwt('501', 'sess-99');
    const verified = verifyCustomerJwt(tok);
    assert.equal(verified.sub, '501');
    assert.equal(verified.sessionId, 'sess-99');
    assert.equal(verified.aud, 'vels-customer-app');
    assert.equal(newRefreshToken().length >= 40, true);
    assert.equal(sha256('abc'), sha256('abc'));
  });
});

describe('portalPermissions & portalErrors unit tests', () => {
  it('returns 18 full permissions for super_admin', () => {
    const perms = permissionsForRole('super_admin');
    assert.equal(perms.length, 18);
    assert.equal(perms.includes('payouts:approve'), true);
    assert.equal(perms.includes('products:write'), true);
  });

  it('grants dealer customer/order/settings permissions without payouts:approve or products:write', () => {
    const perms = permissionsForRole('dealer');
    assert.equal(perms.includes('orders:status'), true);
    assert.equal(perms.includes('payouts:approve'), false);
    assert.equal(perms.includes('products:write'), false);
  });

  it('restricts mechanic role strictly and returns [] for unknown role', () => {
    const perms = permissionsForRole('mechanic');
    assert.equal(perms.includes('dashboard:read'), true);
    assert.equal(perms.includes('orders:write'), false);
    assert.deepEqual(permissionsForRole('guest'), []);
  });

  it('constructs expected PortalError HTTP status codes', () => {
    assert.equal(new PortalError(418, 'Teapot').statusCode, 418);
    assert.equal(portalUnauthorized().statusCode, 401);
    assert.equal(portalForbidden().statusCode, 403);
    assert.equal(portalNotFound().statusCode, 404);
    assert.equal(portalConflict().statusCode, 409);
    const val = portalValidationFailed([{ field: 'gstin', message: 'Invalid' }]);
    assert.equal(val.statusCode, 422);
    assert.equal(val.errors.length, 1);
  });
});

describe('response & customerResponse helper tests', () => {
  it('sendSuccess formats standard API envelope with optional meta', () => {
    const res = mockRes();
    sendSuccess(res, 201, 'Created', { id: 1 }, { total: 1 });
    assert.equal(res.statusCode, 201);
    assert.deepEqual(res.body, {
      success: true,
      statusCode: 201,
      message: 'Created',
      data: { id: 1 },
      meta: { total: 1 },
    });
  });

  it('sendError omits error when null and includes when supplied', () => {
    const r1 = mockRes();
    sendError(r1, 404, 'Not found');
    assert.equal('error' in r1.body, false);
    const r2 = mockRes();
    sendError(r2, 422, 'Bad', [{ field: 'sku', message: 'Required' }]);
    assert.equal(r2.body.error.length, 1);
  });

  it('customerResponse ok() and fail() serialize ApiError with Retry-After cleanly', () => {
    const rOk = mockRes();
    ok(rOk, { hello: 'world' }, 201);
    assert.equal(rOk.statusCode, 201);
    assert.equal(rOk.body.success, true);

    const err = new ApiError('ALREADY_EXISTS', [{ field: 'email', message: 'Dup' }], 30);
    const rFail = mockRes();
    fail(rFail, err);
    assert.equal(rFail.statusCode, 409);
    assert.equal(rFail.body.code, 'ALREADY_EXISTS');
    assert.equal(rFail.headers['Retry-After'], '30');
  });
});

describe('bannerDeepLink, bannerImage & categoryImage tests', () => {
  it('exports expected placements and link types', () => {
    assert.equal(BANNER_PLACEMENTS.includes('HOME'), true);
    assert.equal(BANNER_LINK_TYPES.includes('PRODUCT'), true);
  });

  for (const [linkType, segment] of [
    ['DISCOUNT', 'discounts'],
    ['COUPON', 'coupons'],
    ['OFFER', 'offers'],
    ['CATEGORY', 'categories'],
    ['PRODUCT', 'products'],
    ['DEALER', 'dealers'],
  ]) {
    it(`builds canonical velsagro://${segment}/ deep link for ${linkType}`, () => {
      const res = resolveBannerDeepLink({ linkType, linkTargetId: 'SPV-6MD' });
      assert.equal(res.ok, true);
      assert.equal(res.deepLink, `velsagro://${segment}/SPV-6MD`);
    });
  }

  it('allows safe CUSTOM links and blocks unsafe XSS schemes', () => {
    assert.equal(resolveBannerDeepLink({ linkType: 'CUSTOM', deepLink: 'https://velsagro.com/promo' }).ok, true);
    assert.equal(resolveBannerDeepLink({ linkType: 'CUSTOM', deepLink: '/offers/seasonal' }).ok, true);
    assert.equal(resolveBannerDeepLink({ linkType: 'CUSTOM', deepLink: 'javascript:alert(1)' }).ok, false);
    assert.equal(resolveBannerDeepLink({ linkType: 'CUSTOM', deepLink: '//evil.com' }).ok, false);
    assert.equal(resolveBannerDeepLink({ linkType: 'PRODUCT', linkTargetId: '' }).ok, false);
    assert.equal(resolveBannerDeepLink({ linkType: 'NONE' }).deepLink, null);
  });

  it('parses PNG, JPEG SOF0, WEBP VP8X, WEBP VP8L, and WEBP VP8 dimensions', () => {
    assert.deepEqual(parseImageDimensions(makePngBuffer(512, 512), 'image/png'), { width: 512, height: 512 });
    assert.deepEqual(parseImageDimensions(makeJpegBuffer(1200, 400), 'image/jpeg'), { width: 1200, height: 400 });
    assert.deepEqual(parseImageDimensions(makeWebpVp8xBuffer(800, 800), 'image/webp'), { width: 800, height: 800 });
    assert.deepEqual(parseImageDimensions(makeWebpVp8lBuffer(512, 512), 'image/webp'), { width: 512, height: 512 });
    assert.deepEqual(parseImageDimensions(makeWebpVp8Buffer(300, 300), 'image/webp'), { width: 300, height: 300 });
  });

  it('validates banner exact 1200x400 and category 1:1 200..2048 boundary dimensions', () => {
    const okBanner = `data:image/png;base64,${makePngBuffer(1200, 400).toString('base64')}`;
    assert.equal(validateBannerDataUrl(okBanner).ok, true);
    const badBanner = `data:image/jpeg;base64,${makeJpegBuffer(1200, 401).toString('base64')}`;
    assert.equal(validateBannerDataUrl(badBanner).ok, false);

    assert.equal(
      validateCategoryDataUrl(`data:image/png;base64,${makePngBuffer(200, 200).toString('base64')}`).ok,
      true
    );
    assert.equal(
      validateCategoryDataUrl(`data:image/png;base64,${makePngBuffer(199, 199).toString('base64')}`).ok,
      false
    );
    assert.equal(
      validateCategoryDataUrl(`data:image/png;base64,${makePngBuffer(2048, 2048).toString('base64')}`).ok,
      true
    );
    assert.equal(
      validateCategoryDataUrl(`data:image/png;base64,${makePngBuffer(2049, 2049).toString('base64')}`).ok,
      false
    );
    assert.equal(
      validateCategoryDataUrl(`data:image/png;base64,${makePngBuffer(512, 510).toString('base64')}`).ok,
      false
    );
  });
});

describe('orderService & razorpayService unit tests', () => {
  it('computeShipping gives free shipping at >=2000 and charges extra per kg above 2kg', () => {
    assert.deepEqual(computeShipping(2000, 10, 'Maharashtra'), {
      shippingCharge: 0,
      shippingRateSource: 'FREE_THRESHOLD',
    });
    assert.deepEqual(computeShipping(1000, 1.5, 'Tamil Nadu'), {
      shippingCharge: 60,
      shippingRateSource: 'STANDARD',
    });
    assert.deepEqual(computeShipping(1000, 1.5, 'Puducherry'), {
      shippingCharge: 60,
      shippingRateSource: 'STANDARD',
    });
    assert.deepEqual(computeShipping(1000, 4.2, 'Karnataka'), {
      shippingCharge: 165, // 90 base + ceil(2.2)=3 * 25
      shippingRateSource: 'STANDARD',
    });
  });

  it('serializeInvoice & serializeOrder convert BigInt and Decimal-like numbers cleanly', () => {
    assert.equal(serializeInvoice(null), null);
    const inv = serializeInvoice({
      id: 9n,
      invoiceNumber: 'INV/26-27/000009',
      documentType: 'TAX_INVOICE',
      orderId: 55n,
      sellerName: 'Vels Agro',
      sellerGstin: '33AAACV1234F1Z5',
      supplyState: 'Tamil Nadu',
      placeOfSupply: 'Tamil Nadu',
      billingSnapshot: { fullName: 'Ravi', addressLine: '12 Rd', cityDistrict: 'Salem', state: 'Tamil Nadu', pincode: '636001', phone: '+919800000001' },
      taxableAmount: '1000.00',
      cgstAmount: '60.00',
      sgstAmount: '60.00',
      igstAmount: '0.00',
      shippingAmount: '60.00',
      totalAmount: '1180.00',
      status: 'ISSUED',
      issuedAt: '2026-12-09T10:00:00.000Z',
      items: [
        {
          id: 1n,
          orderItemId: 2n,
          description: 'Titanium Claw',
          hsnCode: '84329090',
          quantity: 1,
          taxableAmount: '1000.00',
          gstRate: '12',
          taxAmount: '120.00',
          totalAmount: '1120.00',
        },
      ],
    });
    assert.equal(inv.id, 9);
    assert.equal(inv.totalAmount, 1180);

    const ord = serializeOrder({
      id: 55n,
      orderNumber: 'ORD-2612-ABCDEF',
      status: 'PLACED',
      paymentMethod: 'ONLINE',
      paymentStatus: 'PAID',
      shippingName: 'Ravi',
      shippingPhone: '+919800000001',
      shippingAddress: { addressLine: '12 Rd', cityDistrict: 'Salem', state: 'Tamil Nadu', pincode: '636001' },
      subtotal: 1000,
      discountTotal: 0,
      taxTotal: 120,
      shippingCharge: 60,
      grandTotal: 1180,
      totalWeightKg: 1,
      couponCode: null,
      items: [],
      payments: [{ id: 1n, status: 'PAID', amount: 1180, gateway: 'RAZORPAY', method: 'upi' }],
    });
    assert.equal(ord.id, 55);
    assert.equal(ord.payment.status, 'PAID');
  });

  it('renderGstInvoiceHtml renders CGST+SGST for intra-state and escapes HTML XSS in customer name', () => {
    const html = renderGstInvoiceHtml(
      {
        invoiceNumber: 'INV/26-27/000010',
        issuedAt: '2026-12-09T00:00:00.000Z',
        sellerName: 'Vels Agro',
        sellerGstin: '33AAACV1234F1Z5',
        supplyState: 'Tamil Nadu',
        placeOfSupply: 'Tamil Nadu',
        status: 'ISSUED',
        billingSnapshot: {
          name: '<script>alert(1)</script>',
          addressLine: 'Main St',
          cityDistrict: 'Coimbatore',
          state: 'Tamil Nadu',
          pincode: '641006',
          phone: '+919800000001',
        },
        taxableAmount: 1000,
        cgstAmount: 90,
        sgstAmount: 90,
        igstAmount: 0,
        shippingAmount: 0,
        totalAmount: 1180,
        items: [{ description: 'Claw', hsnCode: '84329090', quantity: 1, gstRate: 18, taxableAmount: 1000, taxAmount: 180, totalAmount: 1180 }],
      },
      'ORD-2612-XYZ'
    );
    assert.equal(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), true);
    assert.equal(html.includes('<script>alert(1)'), false);
    assert.equal(html.includes('CGST</td><td style="text-align:right">₹90.00'), true);
    assert.equal(html.includes('SGST</td><td style="text-align:right">₹90.00'), true);
    assert.equal(html.includes('IGST</td><td style="text-align:right">₹0.00'), true);
  });

  it('verifyCheckoutSignature & verifyWebhookSignature enforce exact HMAC-SHA256', () => {
    const cfg = getRazorpayConfig();
    assert.equal(typeof cfg.isConfigured, 'boolean');

    const sig = crypto.createHmac('sha256', process.env.RAZORPAY_SECRET).update('order_A|pay_B').digest('hex');
    assert.equal(verifyCheckoutSignature({ gatewayOrderId: 'order_A', gatewayPaymentId: 'pay_B', signature: sig }), true);
    assert.equal(verifyCheckoutSignature({ gatewayOrderId: 'order_A', gatewayPaymentId: 'pay_B', signature: '0'.repeat(64) }), false);

    const payload = Buffer.from(JSON.stringify({ event: 'payment.captured' }));
    const whSig = crypto.createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET).update(payload).digest('hex');
    assert.equal(verifyWebhookSignature(payload, whSig), true);
    assert.equal(verifyWebhookSignature(payload, ''), false);
    assert.equal(verifyWebhookSignature(Buffer.from('tampered'), whSig), false);
  });
});

describe('globalAuthGate helper unit tests', () => {
  it('normalizeApiPath strips trailing slash while keeping /api/v1 clean', () => {
    assert.equal(normalizeApiPath({ path: '/' }), '/api/v1');
    assert.equal(normalizeApiPath({ path: '/products/' }), '/api/v1/products');
    assert.equal(normalizeApiPath({ path: '/admin/orders' }), '/api/v1/admin/orders');
  });

  it(`verifies all ${PUBLIC_ALLOWLIST.length} allowlist rules match exact method only`, () => {
    for (const rule of PUBLIC_ALLOWLIST) {
      const samplePath = rule.pattern.source
        .replace(/^\^\\\//, '/')
        .replace(/\$$/, '')
        .replace(/\\\//g, '/')
        .replace(/\[\^\/\]\+/g, '123');
      const paths = samplePath.includes('(login|logout)')
        ? ['login', 'logout'].map(action => samplePath.replace('(login|logout)', action))
        : [samplePath];
      for (const path of paths) {
        assert.equal(isPublicAllowlisted(rule.method, path), true, `Expected ${rule.method} ${path} allowed`);
        // Image routes explicitly allow both GET and HEAD.
        for (const method of ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE']) {
          const allowed = method === rule.method ||
            (method === 'GET' || method === 'HEAD') && (path.endsWith('/image') || path.startsWith('/api/v1/products/images/'));
          assert.equal(isPublicAllowlisted(method, path), allowed, `${method} ${path}`);
        }
      }
    }
  });
});

describe('QA mobile bugfix regression tests', () => {
  it('serializeBrand trims long taglines cleanly on word boundary with ellipsis', () => {
    const longDesc = 'Official Vels OEM paddy transplanter spares, rotary planting arms, claws, drive shafts & push mechanisms.';
    const b = serializeBrand({ id: 1n, name: 'Vels', slug: 'vels', description: longDesc, sortOrder: 1, isActive: true });
    assert.equal(b.tagline.length <= 80, true);
    assert.equal(b.tagline.endsWith('…'), true);
    assert.equal(b.tagline.includes('drive…') || b.tagline.endsWith('claws…'), true);
  });

  it('listMachineModels defaults missing machine type to Paddy Transplanter and excludes part modelCode when compatibleModels exist', async () => {
    clearMachineCache();
    const fakePrisma = {
      compatibilityModel: { findMany: async () => [] },
      product: {
        findMany: async () => [
          { modelCode: 'ARM-BUSH-4PC', compatibleModels: 'Kubota SPV-6MD' },
          { modelCode: 'Yanmar VP6D', compatibleModels: null },
        ],
      },
      machineModel: { findMany: async () => [] },
    };
    const list = await listMachineModels(fakePrisma);
    assert.deepEqual(list.map((m) => m.name), ['Kubota SPV-6MD', 'Yanmar VP6D']);
    assert.equal(list.every((m) => m.type === 'Paddy Transplanter'), true);
    clearMachineCache();
  });

  it('getPublicProductDetail backfills related products from categoryId and active catalog up to 6', async () => {
    const main = {
      id: 1n, brandId: 1n, categoryId: 10n, subcategoryId: 100n,
      sku: 'VA-1', name: 'RH Claw', slug: 'rh-claw', mrp: 1450, sellingPrice: 1180, gstRate: 12,
      stockQty: 5, isActive: true, deletedAt: null, images: [],
      brand: { id: 1n, name: 'Vels', slug: 'vels' },
      category: { id: 10n, name: 'Planting Claws', slug: 'planting-claws' },
      subcategory: { id: 100n, name: 'RH Assy Claws', slug: 'rh-assy-claws' },
    };
    const sibling = { ...main, id: 2n, subcategoryId: 101n, sku: 'VA-2', name: 'LH Claw', slug: 'lh-claw' };
    const otherCat = { ...main, id: 3n, categoryId: 20n, subcategoryId: 200n, sku: 'VA-3', name: 'Arm Case', slug: 'arm-case' };
    const queries = [];
    setPrismaClient({
      compatibilityModel: { findMany: async () => [] },
      machineModel: { findMany: async () => [] },
      product: {
        findFirst: async () => main,
        findMany: async ({ where }) => {
          queries.push(where);
          if (where.subcategoryId === 100n) return [];
          if (where.categoryId === 10n) return [sibling];
          return [sibling, otherCat];
        },
      },
    });
    try {
      const res = mockRes();
      await getPublicProductDetail({ params: { slugOrId: '1' } }, res);
      assert.equal(res.statusCode, 200);
      assert.deepEqual(res.body.data.related.map((p) => p.id), [2, 3]);
      assert.equal(queries.length, 3);
    } finally {
      setPrismaClient(undefined);
    }
  });

  it('getAppConfig does not cache fallback nulls when dealership lookup fails', async () => {
    const { getAppConfig, resetAppConfigCache } = await import('../src/services/appConfigService.js');
    resetAppConfigCache();
    let calls = 0;
    const flakyPrisma = {
      dealership: {
        findFirst: async () => {
          calls += 1;
          if (calls === 1) throw new Error('transient DB timeout');
          return { tradeName: 'Vels Agro Hub', hubPhone: '+91 422 261 9000', hubEmail: 'dealership@velsagrohub.in' };
        },
      },
    };
    const first = await getAppConfig(flakyPrisma);
    assert.equal(first.support.phone, null);
    const second = await getAppConfig(flakyPrisma);
    assert.equal(calls, 2);
    assert.equal(second.support.phone, '+91 422 261 9000');
    assert.equal(second.support.email, 'dealership@velsagrohub.in');
    const third = await getAppConfig(flakyPrisma);
    assert.equal(calls, 2); // healthy result IS cached
    assert.equal(third.storeName, 'Vels Agro Hub');
    resetAppConfigCache();
  });
});
