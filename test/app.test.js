const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { listProducts, createOrder } = require('../src/store');
const { createServer } = require('../src/server');

const customer = { name: 'Ali', phone: '0300 1234567', address: 'Karachi' };
let server;
let base;

before(async () => {
  server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://localhost:${server.address().port}`;
});
after(() => server.close());

test('filters products by type', () => {
  const sleeves = listProducts({ type: 'sleeve' });
  assert.ok(sleeves.length > 0);
  assert.ok(sleeves.every((p) => p.type === 'sleeve'));
});

test('search is case-insensitive', () => {
  assert.equal(listProducts({ search: 'BRIEFCASE' })[0].name, 'Executive Briefcase');
});

test('order total is calculated on the server', () => {
  const order = createOrder({ ...customer, items: [{ id: 1, qty: 2, price: 1 }] });
  assert.equal(order.total, 9000);
});

test('rejects bad orders', () => {
  assert.throws(() => createOrder({ ...customer, items: [] }), /Cart is empty/);
  assert.throws(() => createOrder({ ...customer, items: [{ id: 99, qty: 1 }] }), /Unknown product/);
  assert.throws(() => createOrder({ ...customer, items: [{ id: 1, qty: 0 }] }), /Quantity/);
  assert.throws(() => createOrder({ ...customer, phone: 'abc', items: [{ id: 1, qty: 1 }] }), /phone/);
});

test('GET /health, / and /api/products work', async () => {
  assert.equal((await fetch(`${base}/health`)).status, 200);
  assert.match(await (await fetch(base)).text(), /Laptop Bags/);
  assert.equal((await (await fetch(`${base}/api/products`)).json()).length, 6);
  assert.equal((await fetch(`${base}/nope`)).status, 404);
});

test('POST /api/orders returns 201 or 400', async () => {
  const post = (body) => fetch(`${base}/api/orders`, { method: 'POST', body });
  assert.equal((await post(JSON.stringify({ ...customer, items: [{ id: 3, qty: 1 }] }))).status, 201);
  assert.equal((await post('not json')).status, 400);
});
