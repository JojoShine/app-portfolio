import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addMonths,
  blank,
  calendarMonth,
  findHomes,
  futureSlot,
  savePayment,
  schedule,
} from '../src/modules/rental/data.js';

const draft = { home: 1, start: '2027-01-01', months: 12 };

test('租房日历以周一为第一列，跨月和闰日排布正确', () => {
  const { dates, column } = calendarMonth('2028-02-01');
  assert.equal(column, 2);
  assert.equal(dates.length, 29);
  assert.equal(dates.at(-1), '2028-02-29');
  assert.equal(calendarMonth('2026-11-01').column, 7);
  assert.equal(calendarMonth('2026-12-01').dates.at(-1), '2026-12-31');
});

test('上门和验房只允许选择尚未开始的时段', () => {
  const current = '2026-12-16 10:00';
  assert.equal(futureSlot('2026-12-16', '09:00 – 11:00', current), false);
  assert.equal(futureSlot('2026-12-16', '10:00', current), false);
  assert.equal(futureSlot('2026-12-16', '14:00 – 16:00', current), true);
  assert.equal(futureSlot('2026-12-17', '09:00', current), true);
  assert.equal(futureSlot('2026-12-17', '', current), false);
});

test('租房筛选同时匹配区域、出租方式、预算、户型和特色', () => {
  const filter = { ...blank, q: '海安街道', type: '整租', price: '2500–4000', layout: '两室', tags: ['有阳台'] };
  assert.deepEqual(
    findHomes(filter).map((h) => h.id),
    [1]
  );
  assert.equal(findHomes({ ...filter, price: '自定义', max: '3799' }).length, 0);
});

test('申请前可查看费用，按季付租且仅首期收取押金', () => {
  const bills = schedule(draft);
  assert.deepEqual(
    bills.map((b) => b.total),
    [15200, 11400, 11400, 11400]
  );
  assert.ok(bills.every((b) => !b.payment));
  assert.equal(bills[3].end, '2027-12-31');
  assert.equal(addMonths('2023-11-30', 3), '2024-02-29');
});

test('签署后按期付款，不能重复付款或超过合同期限', () => {
  const c = { ...draft, stage: 'waiting', payments: [], months: 6 };
  assert.equal(savePayment(c, 0, '微信支付'), null);
  const signed = { ...c, stage: 'signed' };
  assert.equal(savePayment(signed, 1, '微信支付'), null);
  const paid = savePayment(signed, 0, '支付宝');
  assert.equal(schedule(paid)[0].payment.method, '支付宝');
  assert.equal(savePayment(paid, 0, '支付宝'), null);
  const complete = savePayment(paid, 1, '微信支付');
  assert.equal(savePayment(complete, 2, '微信支付'), null);
});
