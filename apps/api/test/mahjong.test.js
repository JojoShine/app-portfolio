const { test } = require('node:test');
const assert = require('node:assert/strict');
const { reservation, change } = require('../src/modules/mahjong/booking');

const now = Date.parse('2026-12-15T22:30:00+08:00');
const hour = 3600000;
const input = { roomId: 11, hours: 4, startsAt: 'now' };
const order = reservation(input, now);

test('包间按服务端价格跨夜计时，拒绝非法时段与房型', () => {
  assert.equal(reservation({ ...input, rate: 1 }, now).rate, 28);
  assert.equal(order.endsAt.getTime(), now + 4 * hour);
  for (const patch of [{ hours: -1 }, { roomId: 1 }, { startsAt: now - 1 }, { startsAt: now + 1 },
    { startsAt: Date.parse('2026-12-20T00:00:00+08:00') }]) {
    assert.throws(() => reservation({ ...input, ...patch }, now));
  }
});

test('只有有效时段内允许开门，提前至少 30 分钟才能取消', () => {
  assert.ok(change(order, 'open', {}, now).openedAt);
  for (const t of [now - 1, now + 4 * hour]) assert.throws(() => change(order, 'open', {}, t));
  const cancelled = change(order, 'cancel', {}, now - hour / 2);
  assert.throws(() => change(order, 'cancel', {}, now - hour / 2 + 1));
  assert.throws(() => change({ ...order, ...cancelled }, 'open', {}, now));
});

test('同一续时请求不能重复扣时，累计时长有限制', () => {
  const request = { endsAt: order.endsAt.toISOString(), hours: 2 };
  const updated = { ...order, ...change(order, 'extend', request, now) };
  assert.equal(updated.endsAt.getTime(), now + 6 * hour);
  assert.throws(() => change(updated, 'extend', request, now));
  assert.throws(() => change({ ...order, startsAt: new Date(now - 20 * hour) }, 'extend', request, now));
});

test('仅已领取的新人券可抵扣，客户端不能修改优惠金额', () => {
  const request = { ...input, discount: 100, useWelcomeCoupon: true };
  assert.equal(reservation({ ...input, discount: 100 }, now).discount, 0);
  assert.throws(() => reservation(request, now), /先领取/);
  assert.throws(() => reservation({ ...request, useWelcomeCoupon: 'true' }, now, true), /是否使用/);
  assert.equal(reservation(request, now, true).discount, 20);
  assert.equal(reservation({ ...request, useWelcomeCoupon: false }, now, true).discount, 0);
});
