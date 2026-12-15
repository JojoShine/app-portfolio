const { test } = require('node:test');
const assert = require('node:assert/strict');
const { schedule, claim, simulate } = require('../src/modules/city-coupon/campaign');
const { ValidationError, ConflictError } = require('../src/common/utils/error');

const start = Date.parse('2026-12-31T10:00:00+08:00');
const hour = 3600000;
test('按北京时间切换场次、跨月失效，不能抢未来场或补领已结束场次', () => {
  const body = { kind: 0, batch: start };
  const current = claim(body, start);
  assert.equal(current.day.toISOString().slice(0, 10), '2026-12-31');
  assert.equal(current.expiresAt.toISOString(), '2026-12-31T16:00:00.000Z');
  assert.equal(schedule(start + 10 * hour).active, start + 10 * hour);
  assert.equal(schedule(start + 14 * hour).active, undefined);
  for (const t of [start - 1, start + 5 * hour, start + 24 * hour]) assert.throws(() => claim(body, t), ConflictError);
  for (const kind of [null, '0', -1, 9]) assert.throws(() => claim({ ...body, kind }, start), ValidationError);
});

test('模拟核销核对商户、分单位门槛、券状态和月末边界', () => {
  const ticket = claim({ kind: 1, batch: start }, start);
  const input = { shop: 1, amount: 10000 };
  assert.equal(simulate(ticket, input, start).amount, 10000);
  for (const invalid of [{ shop: 0 }, { shop: 99 }, { amount: 9999 }, { amount: 10000.5 }, { amount: '15000' }])
    assert.throws(() => simulate(ticket, { ...input, ...invalid }, start), ValidationError);
  assert.throws(() => simulate(ticket, input, +ticket.expiresAt), ConflictError);
  assert.throws(() => simulate({ ...ticket, usedAt: new Date() }, input, start), ConflictError);
});
