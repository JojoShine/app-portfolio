import test from 'node:test';
import assert from 'node:assert/strict';
import {
  booking,
  expireOrders,
  initial,
  places,
  routes,
  scheduleClash,
  search,
  setVisit,
  total,
} from '../src/modules/haian-tour/model.js';

test('乐游海安可从关键词找到景点、手作体验、好礼和关联文章', () => {
  assert.ok(search('韩公馆').includes('han'));
  for (const id of ['lesson', 'scarf', 'readstudy']) assert.ok(search(' 扎染 ').includes(id));
  for (const route of Object.values(routes)) assert.ok(route.every(id => places[id]));
});

test('票价和套票按数量结算，快递按订单加一次运费', () => {
  assert.equal(total(booking('park', { qty: 2 })), 80);
  assert.equal(total(booking('lesson', { qty: 2 })), 196);
  assert.equal(total(booking('event')), 0);
  assert.equal(total(booking('sauce', { qty: 2 })), 76);
  assert.equal(total(booking('sauce', { qty: 2, mail: true })), 82);
});

test('支付期限仅影响尚未支付的订单', () => {
  const unpaid = booking('park', { expires: 100 });
  const paid = { ...unpaid, status: '待使用' };
  assert.deepEqual(expireOrders([unpaid, paid], 99), [unpaid, paid]);
  assert.deepEqual(
    expireOrders([unpaid, paid], 100).map(o => o.status),
    ['已超时', '待使用'],
  );
});

test('行程按时间排序，保留 90 分钟间隔，改时间不会重复添加地点', () => {
  const rows = initial().trip.days[0];
  assert.equal(scheduleClash(rows, 'cafe', '14:30')[0], 'lesson');
  assert.equal(scheduleClash(rows, 'cafe', '10:30'), undefined);
  assert.equal(scheduleClash(rows, 'cake', '09:15'), undefined);
  const edited = setVisit(setVisit(rows, 'cafe', '11:00'), 'cafe', '08:00');
  assert.deepEqual(edited[0], ['cafe', '08:00']);
  assert.equal(edited.length, rows.length + 1);
});
