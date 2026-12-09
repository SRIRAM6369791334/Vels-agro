import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, describe, it } from 'node:test';

Object.assign(process.env, {
  NODE_ENV: 'test',
  DB_HOST: '127.0.0.1',
  DB_USER: 'nobody',
  DB_PASSWORD: '',
  DB_NAME: 'no_such_db',
  DB_PORT: '1',
  DATABASE_URL: 'mysql://nobody@127.0.0.1:1/no_such_db',
  CLIENT_URL: 'http://localhost:5173',
  FRONTEND_URL: 'http://localhost:5173',
  JWT_SECRET: 'test-admin-secret',
  JWT_EXPIRES_IN: '15m',
  JWT_ACCESS_TTL: '15m',
  JWT_REFRESH_SECRET: 'test-refresh-secret',
  SETTLEMENT_ENCRYPTION_KEY: 'test-settlement-key',
  SUPERADMIN_DEFAULT_EMAIL: 'superadmin@test.local',
  SUPERADMIN_DEFAULT_PASSWORD: 'Password@123',
  SWAGGER_ENABLED: '',
});

const { default: app } = await import('../src/app.js');
const { appOpenApi } = await import('../src/docs/appOpenApi.js');

let server;
let root;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  root = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

describe('E-Commerce App Swagger', () => {
  it('includes Customer App & Public Banner routes and excludes internal Admin/Portal routes', () => {
    assert.equal(appOpenApi.openapi, '3.1.0');
    const paths = Object.keys(appOpenApi.paths);

    for (const expected of [
      '/api/v1/customer/auth/register',
      '/api/v1/customer/auth/otp/request',
      '/api/v1/customer/auth/otp/verify',
      '/api/v1/customer/me',
      '/api/v1/customer/addresses',
      '/api/v1/banners',
      '/api/v1/banners/{id}/image',
      '/api/v1/brands',
      '/api/v1/brands/{slugOrId}/categories',
      '/api/v1/brands/{id}/image',
      '/api/v1/categories',
      '/api/v1/categories/{slugOrId}/subcategories',
      '/api/v1/categories/{id}/image',
      '/api/v1/categories/subcategories/{id}/image',
      '/api/v1/products',
      '/api/v1/products/{slugOrId}',
      '/api/v1/products/images/{imageId}',
      '/api/v1/storefront/home',
      '/api/v1/storefront/guest-session',
      '/api/v1/customer/cart',
      '/api/v1/customer/cart/items',
      '/api/v1/customer/cart/items/{id}',
      '/api/v1/customer/cart/validate-coupon',
      '/api/v1/customer/wishlist',
      '/api/v1/customer/wishlist/items',
      '/api/v1/customer/wishlist/items/{productId}',
      '/api/v1/customer/coupons',
      '/api/v1/coupons',
      '/api/v1/coupons/validate',
      '/api/v1/customer/checkout/quote',
      '/api/v1/customer/orders',
      '/api/v1/customer/orders/{id}/payment',
      '/api/v1/customer/orders/{id}/verify-payment',
      '/api/v1/customer/orders/{id}',
      '/api/v1/customer/orders/{id}/cancel',
      '/api/v1/customer/orders/{id}/invoice',
      '/api/v1/customer/orders/{id}/invoice/html',
      '/api/v1/orders/track',
    ]) {
      assert.ok(paths.includes(expected), `Missing e-commerce app path: ${expected}`);
    }

    for (const path of paths) {
      assert.ok(!path.startsWith('/api/v1/admin/'), `Admin path leaked into app Swagger: ${path}`);
      assert.ok(!path.startsWith('/api/v1/auth/'), `Portal auth path leaked into app Swagger: ${path}`);
      assert.ok(!path.startsWith('/api/v1/dealerships'), `Portal settings leaked into app Swagger: ${path}`);
    }
  });

  it('serves Swagger UI, OTP channel switcher script, and app-only OpenAPI JSON', async () => {
    const uiRes = await fetch(`${root}/api/docs/`);
    assert.equal(uiRes.status, 200);
    assert.match(uiRes.headers.get('content-security-policy') || '', /img-src[^;]*blob:/);
    const uiHtml = await uiRes.text();
    assert.match(uiHtml, /swagger-ui/);
    assert.match(uiHtml, /otp-switcher\.js/);

    const switcherRes = await fetch(`${root}/api/docs/otp-switcher.js`);
    assert.equal(switcherRes.status, 200);
    assert.match(switcherRes.headers.get('content-type') || '', /javascript/);
    const switcherJs = await switcherRes.text();
    assert.match(switcherJs, /Email OTP \(SMTP\)/);
    assert.match(switcherJs, /Phone OTP \(SMS\)/);

    const jsonRes = await fetch(`${root}/api/docs.json`);
    assert.equal(jsonRes.status, 200);
    const json = await jsonRes.json();
    assert.equal(json.info.title, 'Vels Agro E-Commerce App API');
    assert.ok(json.paths['/api/v1/banners']);
    assert.ok(json.paths['/api/v1/brands']);
    assert.ok(json.paths['/api/v1/categories']);
    assert.ok(json.paths['/api/v1/products']);
    assert.ok(json.paths['/api/v1/storefront/home']);
    assert.ok(json.paths['/api/v1/customer/cart']);
    assert.ok(json.paths['/api/v1/coupons']);
    assert.ok(json.paths['/api/v1/orders/track']);
    assert.ok(json.paths['/api/v1/customer/orders']);
    assert.equal(json.paths['/api/v1/admin/banners'], undefined);
    assert.equal(json.paths['/api/v1/admin/brands'], undefined);
    assert.equal(json.paths['/api/v1/admin/categories'], undefined);
    assert.equal(json.paths['/api/v1/admin/products'], undefined);
    assert.equal(json.paths['/api/v1/admin/coupons'], undefined);
    assert.equal(json.paths['/api/v1/admin/orders'], undefined);
    assert.equal(json.paths['/api/v1/admin/invoices'], undefined);
  });

  it('allows same-origin Swagger requests and rejects disallowed CORS origins with 403', async () => {
    const sameOriginRes = await fetch(`${root}/api/v1/customer/me`, {
      headers: { Origin: root },
    });
    assert.equal(sameOriginRes.status, 401);
    assert.equal((await sameOriginRes.json()).code, 'UNAUTHENTICATED');

    const prevRenderUrl = process.env.RENDER_EXTERNAL_URL;
    process.env.RENDER_EXTERNAL_URL = 'https://vels-agro.onrender.com';
    try {
      const renderSwaggerRes = await fetch(`${root}/api/v1/customer/me`, {
        headers: { Origin: 'https://vels-agro.onrender.com' },
      });
      assert.equal(renderSwaggerRes.status, 401);
      assert.equal((await renderSwaggerRes.json()).code, 'UNAUTHENTICATED');
    } finally {
      if (prevRenderUrl === undefined) {
        delete process.env.RENDER_EXTERNAL_URL;
      } else {
        process.env.RENDER_EXTERNAL_URL = prevRenderUrl;
      }
    }

    const blockedRes = await fetch(`${root}/api/v1/customer/me`, {
      headers: { Origin: 'https://evil.example.com' },
    });
    assert.equal(blockedRes.status, 403);
    assert.equal((await blockedRes.json()).code, 'CORS_BLOCKED');
  });
});
