import test from 'node:test';
import assert from 'node:assert/strict';
import {
  initial,
  createOrder,
  eligible,
  unavailable,
  remainingFields,
  expire,
  catalog,
  items,
  coupons,
} from '../src/modules/sports/model.js';

test('运动目录、订单、社群和惠券均可追溯到具体项目', () => {
  for (const x of Object.values(catalog).flat()) assert.equal(items[x.id], x);
  for (const c of catalog.c) assert.equal(items[c.game].sport, c.sport);
  for (const q of coupons) assert.ok(items[q.target]);
  for (const o of initial().orders) assert.ok(items[o.item]);
});
test('场地按日期、场号与连续小时校验，重复提交或中间夹已订时段会失败', () => {
  const state = initial();
  const slot = { item: 'v0', day: 18, hour: 19, duration: 2, field: 3 };
  assert.throws(() => createOrder(state, slot), /已被预订/);
  assert.throws(() => createOrder(state, { ...slot, hour: 17, duration: 4 }), /已被预订/);
  assert.throws(() => createOrder(state, { ...slot, hour: 21 }), /有效时段/);
  assert.equal(unavailable(state.orders, 'v1', 18, 19, 3), false);
  assert.equal(unavailable(state.orders, 'v0', 18, 19, 4), false);
  const draft = { ...slot, hour: 20, field: 2 };
  const order = createOrder(state, draft);
  assert.equal(order.total, 120);
  state.orders.push(order);
  assert.throws(() => createOrder(state, draft), /已被预订/);
  order.status = '售后';
  assert.equal(createOrder(state, draft).total, 120);
});
test('场次预览与选场余量一致，满场后取消可恢复', () => {
  const state = initial();
  const draft = { item: 'v0', day: 18, hour: 19, duration: 1, field: 4 };
  const left = () => remainingFields(state.orders, draft.item, draft.day, draft.hour);
  assert.equal(left(), 1);
  const order = createOrder(state, draft);
  state.orders.push(order);
  assert.equal(left(), 0);
  order.status = '售后';
  assert.equal(left(), 1);
});
test('惠券限定项目和门槛，抵扣后锁定，取消后返还', () => {
  const state = initial(),
    draft = { item: 'v0', hour: 20, duration: 2, day: 18, field: 2 };
  assert.throws(() => createOrder(state, draft, 'q0'), /不可用/);
  state.claimed.push('q0');
  assert.throws(() => createOrder(state, { ...draft, duration: 1 }, 'q0'), /不可用/);
  const o = createOrder(state, draft, 'q0');
  assert.equal(o.total, 105);
  state.orders.push(o);
  assert.deepEqual(eligible(state, 'v0', 120), []);
  o.status = '售后';
  assert.equal(eligible(state, 'v0', 120)[0].id, 'q0');
});
test('重复报名、重复预约私教与 AA 付款超时', () => {
  const state = initial();
  assert.throws(() => createOrder(state, { item: 't0', day: 19, hour: 10, duration: 1 }), /已被预订/);
  assert.throws(() => createOrder(state, { item: 'e0', group: '错误分组' }), /组别/);
  const o = createOrder(state, { item: 'g2' });
  state.orders.push({ ...o, status: '待付款', expires: 500 });
  assert.throws(() => createOrder(expire(state, 499), { item: 'g2' }), /重复/);
  assert.equal(createOrder(expire(state, 500), { item: 'g2' }).total, 48);
});

test('网球 16 点可订，游泳按场次购票、限量、抵扣并校验重复购票', () => {
  const state = initial();
  const slot = { item: 'v1', day: 18, hour: 16, field: 1, duration: 1 };
  assert.equal(createOrder(state, slot).total, 48);
  assert.throws(() => createOrder(state, { ...slot, item: 'v2' }), /有效时段/);
  const swim = { item: 'v3', day: 18, hour: 8, duration: 1 };
  assert.equal(createOrder(state, swim).total, 28);
  for (const invalid of [{ duration: 2 }, { field: 1 }, { hour: 17 }, { quantity: 0 }, { quantity: 5 }]) {
    assert.throws(() => createOrder(state, { ...swim, ...invalid }), /有效/);
  }
  const ticket = createOrder(state, { ...swim, quantity: 2 }, 'q1');
  assert.equal(ticket.total, 46);
  state.orders.push(ticket);
  assert.equal(remainingFields(state.orders, 'v3', 18, 8), 0);
  assert.throws(() => createOrder(state, swim), /已被预订/);
  assert.equal(createOrder(state, { ...swim, hour: 13 }).total, 28);
});
