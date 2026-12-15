import test from 'node:test';
import assert from 'node:assert/strict';
import { HOUR, DAY, midnight, clock, slots, free, status, interval, remaining } from '../src/modules/mahjong/time.js';

test('北京时间跨日、倒计时和五日内整点选择', () => {
  const now = Date.parse('2026-12-15T23:15:00+08:00');
  const day = midnight(now);
  assert.equal(clock(day), '00:00');
  assert.equal(interval(now, now + 2 * HOUR, now), '今天 23:15 - 次日 01:15');
  assert.deepEqual(slots(day, now), ['now']);
  assert.equal(slots(day + DAY, now).length, 24);
  assert.equal(remaining(4 * HOUR - 300000), '03:55:00');
});

test('跨时段冲突和首尾相接，订单状态按时间转换', () => {
  const order = { roomId: 11, start: 4 * HOUR, end: 6 * HOUR };
  assert.equal(free([order], 11, 0, 4), true);
  assert.equal(free([order], 11, 0, 6), false);
  assert.equal(free([order], 12, 0, 6), true);
  assert.equal(status(order, order.start - 1), '待使用');
  assert.equal(status(order, order.start), '使用中');
  assert.equal(status(order, order.end), '已完成');
  assert.equal(status({ ...order, cancelledAt: '2026-01-01' }, order.start), '已取消');
});
