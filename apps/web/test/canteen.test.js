import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, fees, quote, full, slots, sets, title, outside, discount } from '../src/modules/canteen/model.js';

test('配餐需要一荤两素，堂食、自提和配送独立计费', () => {
  const state = initial();
  assert.equal(full(state.draft), false);
  const meal = { ...state.draft, items: ['pork', 'greens', 'egg'] };
  assert.equal(full(meal), true);
  assert.equal(full({ ...meal, items: [null, 'greens', 'egg'] }), false);
  assert.deepEqual([0, 1, 2].map(mode => quote(state, { ...meal, mode }).total), [15, 16, 19]);
  assert.deepEqual(fees({ ...meal, set: 1, items: sets[1].items, qty: 2, mode: 2, soup: 2, extra: 1 }),
    { food: 41, pack: 2, delivery: 3, gross: 46 });
});

test('助老优惠按用餐人和餐次校验，支付前重算，退款完成后释放', () => {
  const state = initial();
  const draft = { ...state.draft, person: 1, mode: 2 };
  const order = { ...quote(state, draft), id: 'one', status: '待支付' };
  assert.equal(order.total, 14);
  state.orders.push(order);
  assert.equal(discount(state, draft), 5);
  order.status = '配送中';
  assert.equal(quote(state, draft).total, 19);
  assert.equal(discount(state, { ...draft, day: 1 }), 5);
  assert.equal(discount(state, { ...draft, meal: 1 }), 5);
  assert.equal(discount(state, { ...draft, person: 0 }), 0);
  order.status = '退款中';
  assert.equal(discount(state, draft), 0);
  order.status = '已退款';
  assert.equal(discount(state, draft), 5);
  state.people[1].authorized = false;
  assert.equal(discount(state, draft), 0);
});

test('预约时间按餐次和用餐方式更新', () => {
  assert.equal(slots({ meal: 0, mode: 0 })[3], '11:30');
  assert.equal(slots({ meal: 1, mode: 2 })[2], '17:40 – 18:00');
});

test('切换食堂重新判断配送范围，不能用重复素菜凑齐餐盘', () => {
  const state = initial();
  assert.equal(outside(0, state.addresses[2]), true);
  assert.equal(outside(1, state.addresses[2]), false);
  assert.equal(outside(0, state.addresses[0]), false);
  assert.equal(full({ items: ['pork', 'greens', 'greens'] }), false);
});

test('固定套餐沿用原菜单，旧订单仍按原价计算', () => {
  const { draft } = initial();
  assert.deepEqual(sets.map(({ title, price }) => [title, price]), [
    ['红烧肉套餐', 16], ['清蒸鱼套餐', 18], ['宫保鸡丁饭', 15],
  ]);
  const previous = { ...draft, set: 3, qty: 2 };
  assert.equal(title(previous), '番茄牛腩');
  assert.equal(fees(previous).food, 38);
  sets.forEach(({ items, price }, set) => {
    const meal = { ...draft, set, items, qty: 2, soup: 1, extra: 2 };
    assert.equal(full(meal), true);
    assert.equal(fees(meal).food, price * 2 + 4);
  });
});
