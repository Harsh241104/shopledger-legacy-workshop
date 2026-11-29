var test = require('node:test');
var assert = require('node:assert/strict');

var dates = require('../lib/dates');
var inventory = require('../lib/inventory');
var ledger = require('../lib/ledger');
var orders = require('../lib/orders');

test('Ticket 2: the last sellable unit can be ordered', function () {
  var products = [{ id: 1, name: 'Last Unit', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });

  inventory.reserve(products, [{ id: 1, qty: 1 }]);
  assert.equal(products[0].stock, 0);
});

test('Ticket 2: cancelling an order restores stock using its item id', function () {
  var db = {
    nextOrderId: 10,
    products: [{ id: 1, name: 'Last Unit', stock: 0, reserved: 0 }],
    orders: [],
    customers: [],
    settlements: []
  };

  var order = orders.add(db, {
    items: [{ id: 1, name: 'Last Unit', price: 10, qty: 1 }],
    total: 10
  });

  var result = orders.cancel(db, order.id, 'test cancellation');

  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.equal(db.products[0].stock, 1);
});

test('Ticket 3: order dates sort newest first across day, month, and year boundaries', function () {
  var db = {
    orders: [
      { id: 1004, date: '30/01/2022', customer: 'January' },
      { id: 1001, date: '28/12/2021', customer: 'December' },
      { id: 1008, date: '15/03/2022', customer: 'March' }
    ]
  };

  assert.deepEqual(orders.list(db).map(function (order) { return order.id; }), [1008, 1004, 1001]);
});

test('Ticket 3: date filters include the requested inclusive range', function () {
  var db = {
    orders: [
      { id: 1004, date: '30/01/2022' },
      { id: 1001, date: '28/12/2021' },
      { id: 1008, date: '15/03/2022' }
    ]
  };

  var filtered = orders.list(db, { from: '2022-01-01', to: '2022-02-28' });

  assert.deepEqual(filtered.map(function (order) { return order.id; }), [1004]);
  assert.equal(dates.toSortableDateKey('15/03/2022'), '2022-03-15');
});

test('Ticket 3: settlement amounts remain numeric and update Khata balance correctly', function () {
  var db = {
    nextSettlementId: 505,
    customers: [{
      id: 1,
      name: 'Meera Joshi',
      openingBalance: 450,
      totalBilled: 1982.01,
      totalSettled: 1200,
      balance: 1232.01
    }],
    settlements: []
  };

  var result = ledger.recordSettlement(db, 1, '500', 'upi', 'test settlement');

  assert.equal(result.ok, true);
  assert.equal(result.settlement.amount, 500);
  assert.equal(typeof db.customers[0].totalSettled, 'number');
  assert.equal(db.customers[0].totalSettled, 1700);
  assert.equal(db.customers[0].balance, 732.01);
});
