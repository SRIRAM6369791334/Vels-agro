import test from 'node:test';
import assert from 'node:assert/strict';
import { inventoryHistory } from '../src/core/api/inventoryHistory.ts';

test('overlapping views share pages, retry only the failed cursor and reload after completion', async () => {
  const urls = [];
  const fetch = async url => {
    urls.push(url);
    if (urls.length === 2) throw {statusCode:500};
    return {data:{items:[urls.length], next:urls.length === 1 ? '25' : null}};
  };
  const read = () => inventoryHistory('a', fetch);
  assert.deepEqual(await Promise.all([read(),read()]), [[1,3],[1,3]]);
  assert.equal(urls[1], '/admin/stock-movements?before=25');
  assert.equal(urls[1], urls[2]);
  assert.deepEqual(await read(), [4]);
});
test('sessions stay separate and access failures surface immediately', async () => {
  let calls = 0;
  const denied = async () => {calls++; throw {statusCode:403}};
  await Promise.all(['a','b'].map(key => assert.rejects(inventoryHistory(key, denied), {statusCode:403})));
  assert.equal(calls,2);
});
test('repeated cursor cannot loop or return partial history', async () => {
  await assert.rejects(inventoryHistory('a',async()=>({data:{items:[],next:'1'}})),/Repeated/);
});
