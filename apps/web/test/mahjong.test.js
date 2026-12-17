import test from 'node:test';
import assert from 'node:assert/strict';
import { availability, blockedReason, bookedPeriods, HOUR, DAY, midnight, clock, slots, free, status, interval, remaining } from '../src/modules/mahjong/time.js';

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

test('预订页按包间和日期列出尚未结束的占用，包含影响夜间预订的次日时段', () => {
  const day = midnight(Date.parse('2026-12-17T12:00:00+08:00'));
  const now = day + 13 * HOUR;
  const order = (start, end, roomId = 11) => ({ roomId, start: day + start * HOUR, end: day + end * HOUR });
  const busy = [order(23, 25), order(10, 13), order(12.5, 14.5), order(16, 19, 12), order(26, 28), order(29, 31)];
  assert.deepEqual(bookedPeriods(busy, 11, day, now), ['12:30–14:30', '23:00–次日 01:00', '次日 02:00–04:00']);
  assert.deepEqual(bookedPeriods(busy, 11, day + DAY, now), ['00:00–01:00', '02:00–04:00', '05:00–07:00']);
  assert.deepEqual(bookedPeriods(busy, 13, day, now), []);
  assert.deepEqual(bookedPeriods([order(29, 31)], 11, day, day + 23.5 * HOUR), ['次日 05:00–07:00']);
});

test('开始时间区分已订、空档不足和恰好可订，较长时长单独判断', () => {
  const busy = [{ roomId: 11, start: 23 * HOUR, end: 25 * HOUR }];
  assert.equal(blockedReason(busy, 11, 21 * HOUR), '');
  assert.equal(free(busy, 11, 21 * HOUR, 3), false);
  assert.equal(blockedReason(busy, 11, 22 * HOUR), '不足2小时');
  assert.equal(blockedReason(busy, 11, 23 * HOUR), '已预订');
  assert.equal(blockedReason(busy, 11, 24.5 * HOUR), '已预订');
  assert.equal(blockedReason(busy, 11, 25 * HOUR), '');
  assert.equal(blockedReason(busy, 12, 23 * HOUR), '');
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
