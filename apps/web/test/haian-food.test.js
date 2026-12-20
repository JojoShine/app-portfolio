import test from 'node:test';
import assert from 'node:assert/strict';
import { all, amount, canUse, changeOrder, deadline, expires, filtered, fresh, initial, search } from '../src/modules/haian-food/model.js';

const now = Date.now();
const pending = { id: 'HA12345678', shop: 'mao', qty: 3, created: now, status: '待付款' };
const paid = changeOrder(pending, '待使用', now + 100);

test('海安美食按街区和餐食搜索，筛选单人、三公里、20 元以内的团购', () => {
  assert.deepEqual(search('中大街 米线'), ['mao']);
  assert.deepEqual(search('不存在的店'), []);
  assert.deepEqual(filtered(['fish', 'bread', 'tu'], [0, 0, 0, [0, 1]]), ['tu']);
  assert.deepEqual(filtered(all, [1, 2, 1, [0]]).sort(), ['cake', 'coffee', 'fen', 'he', 'mao']);
});

test('按分计算金额，取消或超过十五分钟后不能再付款', () => {
  assert.equal(amount(pending), '50.40');
  assert.equal(changeOrder(pending, '待使用', deadline(pending)).status, '支付超时');
  const cancelled = changeOrder(pending, '已取消', now);
  assert.equal(changeOrder(cancelled, '待使用', now), cancelled);
});

test('核销限本店一次，评价仅在核销后开放', () => {
  assert.equal(canUse(paid, 'tu', now + 101), '此券不适用于本店');
  assert.equal(canUse(paid, 'mao', now + 101), '');
  assert.equal(changeOrder(paid, '已完成', now + 101), paid);
  const used = changeOrder(paid, '待评价', now + 102);
  assert.equal(canUse(used, 'mao', now + 103), '此券已核销');
  assert.equal(changeOrder(used, '退款中', now + 104), used);
  const done = changeOrder(used, '已完成', now + 105);
  assert.equal(done.reviewed, now + 105);
  assert.equal(changeOrder(done, '待评价', now + 106), done);
  const after = changeOrder(used, '售后中', now + 104);
  assert.equal(changeOrder(after, '售后已解决', now + 110).resolved, now + 110);
});

test('退款与过期自动退款都阻止核销，退款异常可以继续处理', () => {
  assert.equal(fresh(paid, expires(paid) - 1).status, '待使用');
  assert.equal(fresh(paid, expires(paid)).status, '过期退款中');
  assert.equal(canUse(paid, 'mao', expires(paid)), '退款中，暂停核销');
  const refund = changeOrder(paid, '退款中', now + 110);
  assert.equal(changeOrder(refund, '待评价', now + 120), refund);
  const failed = changeOrder(refund, '退款异常', now + 130);
  assert.equal(canUse(failed, 'mao', now + 135), '退款中，暂停核销');
  assert.equal(changeOrder(failed, '已退款', now + 140).refunded, now + 140);
  assert.equal(changeOrder(paid, '已退款', expires(paid) + 1).status, '已退款');
  const { orders } = initial(now);
  assert.equal(new Set(orders.map(o => o.id)).size, orders.length);
});
