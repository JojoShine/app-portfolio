const { test } = require('node:test');
const assert = require('node:assert/strict');
const { create, change, total } = require('../src/modules/home-service/orders');
const { ValidationError, ConflictError } = require('../src/common/utils/error');

const now = Date.parse('2026-12-15T09:00:00+08:00');
const minute = 60000;
const input = {
  serviceId: 0, workerId: 0, minutes: 120, startsAt: now + 330 * minute,
  quantity: 1, coupon: 1, address: { title: '示例小区', area: '海安市', name: '林女士', phone: '138****0621' },
};

test('上门预约按服务端套餐计算价格、用券和时长', () => {
  const order = create({ ...input, price: 1, discount: 99 }, now);
  assert.equal(total({ ...order, extra: 0 }), 89);
  assert.equal(+order.endsAt, input.startsAt + 120 * minute);
  const multiple = create({ ...input, minutes: 180, quantity: 2, coupon: 3 }, now);
  assert.equal(total({ ...multiple, extra: 0 }), 268);
  assert.equal(+multiple.endsAt, input.startsAt + 360 * minute);
  assert.throws(() => create({ ...input, coupon: 4 }, now), ValidationError);
  assert.equal(create({ ...input, coupon: 4, code: 'CLDJ5' }, now).discount, 5);
});

test('拒绝不兼容人员、非法时间、越界数量、错误优惠券及明文手机号', () => {
  for (const bad of [{ workerId: 1 }, { minutes: 1 }, { startsAt: now }, { startsAt: now + 31 * minute },
    { startsAt: now + 630 * minute }, { startsAt: now + 14 * 1440 * minute }, { startsAt: {} },
    { quantity: 0 }, { quantity: 4 }, { quantity: 1.5 }, { coupon: 2, quantity: 2 }, { coupon: 3 },
    { address: { ...input.address, phone: '13800000621' } }]) {
    assert.throws(() => create({ ...input, ...bad }, now), ValidationError);
  }
});

test('未付款超时以 15 分钟和上门时间较早者为准，禁止重复付款和越级操作', () => {
  const row = create(input, now);
  const pay = { payment: '微信支付' };
  assert.equal(+row.expiresAt, now + 15 * minute);
  assert.equal(+create(input, input.startsAt - minute).expiresAt, input.startsAt);
  assert.throws(() => change(row, 'pay', pay, +row.expiresAt), ConflictError);
  assert.throws(() => change(row, 'start', {}, now), ConflictError);
  assert.equal(change(row, 'cancel', {}, now).status, 'cancelled');
  Object.assign(row, change(row, 'pay', pay, now));
  assert.throws(() => change(row, 'pay', pay, now), ConflictError);
});

test('加时核对原结束时间，完成后只允许一次评价并限制退款金额', () => {
  const row = { ...create(input, now), extra: 0 };
  const act = (action, data = {}) => Object.assign(row, change(row, action, data, now));
  act('pay', { payment: '支付宝' });
  act('depart');
  act('start');
  const end = +row.endsAt;
  act('extend', { end });
  assert.equal(total(row), 114);
  assert.throws(() => act('extend', { end }), ConflictError);
  assert.throws(() => act('cancel'), ConflictError);
  act('finish');
  act('review', { rating: 5, tags: ['操作专业'], files: [] });
  assert.throws(() => act('review'), ConflictError);
  const request = { type: '申请退款', reason: '其他', content: '核对加时费用', phone: input.address.phone, files: [] };
  assert.throws(() => act('claim', { ...request, cents: 11401 }), ValidationError);
  act('claim', { ...request, cents: 2500 });
  assert.equal(row.claim.cents, 2500);
  assert.throws(() => act('claim', { ...request, cents: 2500 }), ConflictError);
});
