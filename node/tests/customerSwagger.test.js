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
const { default: router } = await import('../src/routes/customerRoutes.js');
const { customerOpenApi } = await import('../src/docs/customerOpenApi.js');

let server;
let root;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  root = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

describe('customer Swagger', () => {
  it('describes exactly the routes of the customer router', () => {
    const routes = router.stack
      .filter((layer) => layer.route)
      .flatMap((layer) => Object.keys(layer.route.methods).map((m) => `${m} ${layer.route.path.replace(/:(\w+)/g, '{$1}')}`));
    const documented = Object.entries(customerOpenApi.paths).flatMap(([path, item]) => Object.keys(item).map((m) => `${m} ${path}`));
    assert.deepEqual(documented.sort(), routes.sort());
  });

  it('takes request fields from the validators', () => {
    const add = customerOpenApi.paths['/addresses'].post.requestBody.content['application/json'].schema;
    assert.ok(add.required.includes('pincode'));
    assert.ok(add.properties.state.enum.includes('Tamil Nadu'));
  });

  it('serves the page and the JSON outside production', async () => {
    const page = await fetch(`${root}/api/docs/`);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /swagger-ui/);
    const json = await (await fetch(`${root}/api/docs.json`)).json();
    assert.equal(json.openapi, '3.1.0');
  });
});
