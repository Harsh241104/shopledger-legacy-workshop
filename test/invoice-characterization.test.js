var test = require('node:test');
var assert = require('node:assert/strict');

var config = require('../config');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function makeOrder(overrides) {
  return Object.assign({
    id: 9001,
    date: '2026-11-29',
    customer: 'Test Customer',
    paymentMode: 'cash',
    status: 'completed',
    coupon: '',
    items: [
      {
        id: 1,
        sku: 'GRN-TEST',
        name: 'Test Rice',
        hsn: '1006',
        price: 1000,
        qty: 1
      }
    ],
    total: 1050
  }, overrides || {});
}

test('invoice computes line, GST, CGST, SGST, and total for a default-rate item', function () {
  var order = makeOrder({
    items: [{ name: 'Test Item', sku: 'TEST-001', hsn: '9999', price: 100, qty: 2 }],
    total: 236
  });

  var figures = invoice.computeInvoiceFigures(order);

  assert.deepEqual(figures, {
    subtotal: 200,
    discount: 0,
    tax: 36,
    cgst: 18,
    sgst: 18,
    total: 236,
    rows: [{
      name: 'Test Item',
      sku: 'TEST-001',
      hsn: '9999',
      qty: 2,
      price: 100,
      gstPercent: 18,
      line: 200,
      lineTax: 36
    }]
  });
});

test('invoice splits GST into CGST and SGST with the remainder in SGST', function () {
  var order = makeOrder({
    items: [{ name: 'Odd Tax Item', sku: 'TEST-002', hsn: '9999', price: 1, qty: 1 }],
    total: 1.18
  });

  var figures = invoice.computeInvoiceFigures(order);

  assert.equal(figures.tax, 0.18);
  assert.equal(figures.cgst, 0.09);
  assert.equal(figures.sgst, 0.09);
});

test('invoice render includes customer, line items, totals, and a print action', function () {
  var html = invoice.render(makeOrder());

  assert.match(html, /Billed To:<\/strong><br>Test Customer/);
  assert.match(html, /Test Rice/);
  assert.match(html, /Invoice Total/);
  assert.match(html, /window\.print\(\)/);
});

test('invoice uses the configured HSN slab and matches the order ledger', function () {
  var order = makeOrder();
  var figures = invoice.computeInvoiceFigures(order);
  var billed = pricing.computeTotals(order.items, '');

  assert.equal(config.tax.hsnSlabs['1006'], 5);
  assert.equal(billed.tax, 50);
  assert.equal(billed.total, 1050);
  assert.equal(figures.rows[0].gstPercent, 5);
  assert.equal(figures.tax, billed.tax);
  assert.equal(figures.total, billed.total);
});

test('invoice uses the same coupon and post-discount GST breakdown as the order ledger', function () {
  var order = makeOrder({
    items: [{ name: 'Discount Item', sku: 'TEST-003', hsn: '9999', price: 600, qty: 1 }],
    coupon: 'SAVE10',
    total: 637.2
  });

  var figures = invoice.computeInvoiceFigures(order);
  var billed = pricing.computeTotals(order.items, order.coupon);

  assert.equal(figures.discount, billed.discount);
  assert.equal(billed.discount, 60);
  assert.equal(figures.tax, billed.tax);
  assert.equal(billed.tax, 97.2);
  assert.equal(figures.total, billed.total);
});

test('invoice render does not warn when its total matches the recorded order total', function () {
  var html = invoice.render(makeOrder());

  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
});
