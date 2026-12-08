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
const { fullOpenApi } = await import('../src/docs/fullOpenApi.js');

let server;
let root;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  root = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

describe('Full Vels Agro Swagger', () => {
  it('documents core Admin, Banner, Portal, Health, and Customer endpoints', () => {
    assert.equal(fullOpenApi.openapi, '3.1.0');
    const paths = Object.keys(fullOpenApi.paths);
    for (const expected of [
      '/health',
      '/api/health',
      '/api/v1/admin/auth/login',
      '/api/v1/admin/banners',
      '/api/v1/admin/banners/{id}',
      '/api/v1/banners',
      '/api/v1/banners/{id}/image',
      '/api/v1/admin/roles',
      '/api/v1/admin/dashboard-users',
      '/api/v1/admin/audit-logs',
      '/api/v1/auth/login',
      '/api/v1/dealerships/{dealerCode}',
      '/api/v1/customer/auth/otp/request',
    ]) {
      assert.ok(paths.includes(expected), `Missing OpenAPI path: ${expected}`);
    }
  });

  it('serves Swagger UI, full OpenAPI JSON, and customer OpenAPI JSON', async () => {
    const uiRes = await fetch(`${root}/api/docs/`);
    assert.equal(uiRes.status, 200);
    assert.match(await uiRes.text(), /swagger-ui/);

    const fullRes = await fetch(`${root}/api/docs.json`);
    assert.equal(fullRes.status, 200);
    const fullJson = await fullRes.json();
    assert.equal(fullJson.info.title, 'Vels Agro Enterprise API');
    assert.ok(fullJson.paths['/api/v1/admin/banners']);

    const custRes = await fetch(`${root}/api/docs/customer.json`);
    assert.equal(custRes.status, 200);
    const custJson = await custRes.json();
    assert.equal(custJson.info.title, 'Customer App API');
  });
});
