import test from 'node:test';
import assert from 'node:assert/strict';
import { customerErrorMiddleware, isDbBusyError } from '../src/middlewares/customerHttp.js';

function fakeRes() {
  return {
    headersSent: false, statusCode: 200, headers: {}, body: null,
    set(k, v) { this.headers[k] = v; return this; },
    status(c) { this.statusCode = c; return this; },
    json(b) { this.body = b; return this; },
  };
}

test('isDbBusyError detects Prisma pool / transaction busy errors', () => {
  assert.equal(isDbBusyError({ code: 'P2024', message: 'Timed out fetching a new connection from the connection pool' }), true);
  assert.equal(isDbBusyError({ code: 'P2028', message: 'Transaction API error: Unable to start a transaction in the given time.' }), true);
  assert.equal(isDbBusyError({ code: 'P2034', message: 'Transaction failed due to a write conflict or a deadlock' }), true);
  assert.equal(isDbBusyError({ message: 'Transaction API error: Unable to start a transaction in the given time.' }), true);
  assert.equal(isDbBusyError({ code: 'P2002', message: 'Unique constraint failed' }), false);
  assert.equal(isDbBusyError(new Error('boom')), false);
  assert.equal(isDbBusyError(null), false);
});

test('busy database answers 503 SERVICE_BUSY with Retry-After instead of 500', () => {
  const res = fakeRes();
  const warn = console.warn;
  console.warn = () => {};
  try {
    customerErrorMiddleware({ code: 'P2028', message: 'Transaction API error: Unable to start a transaction in the given time.' }, { requestId: 'r1', method: 'POST', path: '/orders' }, res, () => {});
  } finally {
    console.warn = warn;
  }
  assert.equal(res.statusCode, 503);
  assert.equal(res.body.code, 'SERVICE_BUSY');
  assert.equal(res.headers['Retry-After'], '3');
});

test('other unknown errors still answer 500 INTERNAL_ERROR', () => {
  const res = fakeRes();
  const err = console.error;
  console.error = () => {};
  try {
    customerErrorMiddleware(new Error('boom'), { requestId: 'r2', method: 'GET', path: '/x' }, res, () => {});
  } finally {
    console.error = err;
  }
  assert.equal(res.statusCode, 500);
  assert.equal(res.body.code, 'INTERNAL_ERROR');
});
