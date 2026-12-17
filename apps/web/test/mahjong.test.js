import test from 'node:test';
import assert from 'node:assert/strict';
import { availability, HOUR, DAY, midnight, clock, slots, free, status, interval, remaining } from '../src/modules/mahjong/time.js';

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

test('包间时间轴区分过去、空闲和已订，午后按半小时展示，跨日延续占用', () => {
  const day = midnight(Date.parse('2026-12-17T12:00:00+08:00'));
  const now = day + 13.25 * HOUR;
  const busy = [{ roomId: 11, start: day + 23 * HOUR, end: day + 25 * HOUR }];
  const today = availability(day, now, busy, 11);
  assert.deepEqual(today.labels, ['12:00', '15:00', '18:00', '21:00', '24:00']);
  assert.deepEqual(today.segments.slice(0, 3), ['past', 'past', 'free']);
  assert.deepEqual(today.segments.slice(-3), ['free', 'busy', 'busy']);
  assert.deepEqual(availability(day + DAY, now, busy, 11).segments.slice(0, 2), ['busy', 'free']);
  assert.equal(availability(day + DAY, now, busy, 12).segments.every(s => s === 'free'), true);
});
