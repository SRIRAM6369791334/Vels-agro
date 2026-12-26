import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadFitment } from '../src/services/machineFitment.js';

test('Finder counts, filters and details agree on exact fits and matrix overrides', async () => {
  const products = [
    { id: 1n, subcategoryId: 9n, compatibleModels: 'Acme A1, Acme A10, ACME A10' },
    { id: 2n, subcategoryId: 10n, compatibleModels: 'Acme A1' },
    { id: 3n, subcategoryId: 9n, compatibleModels: null },
  ];
  const db = {
    product: { findMany: async () => products },
    machineModel: { findMany: async () => [] },
    compatibilityModel: {
      findMany: async ({ where, select }) => {
        assert.equal(where.brand.isActive, true);
        assert.equal(select.rules.where.status, 'compatible');
        assert.equal(select.rules.where.subcategory.category.isActive, true);
        return [{ id: 7n, brand: { name: 'Acme' }, name: 'A1', modelCode: 'AC-1',
          rules: [{ subcategoryId: 9n }] }];
      },
    },
  };
  const finder = await loadFitment(db);
  const list = await finder.list();
  assert.deepEqual(list.map(m => [m.id, m.productCount]), [['matrix:7', 2], ['acme-a10', 1]]);
  assert.deepEqual(finder.fields(products[1]).compatibleModelIds, []);
  assert.deepEqual(finder.fields(products[2]).compatibleModelIds, ['matrix:7']);
  assert.deepEqual(await finder.productFilter('matrix:7'), { subcategoryId: { in: [9n] } });
  assert.deepEqual(await finder.productFilter('Acme A1'), await finder.productFilter('matrix:7'));
  assert.deepEqual(await finder.productFilter('acme-a10'), { id: { in: [1n] } });
  assert.deepEqual(await finder.productFilter('matrix:99'), { subcategoryId: { in: [] } });
});
