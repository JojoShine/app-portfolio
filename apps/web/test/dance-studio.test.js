import test from 'node:test';
import assert from 'node:assert/strict';
import {
  init,
  today,
  add,
  group,
  reserve,
  transition,
  balance,
  restore,
  plans,
  orderCard,
  title,
  expiry,
  occupied,
  amount,
} from '../src/modules/dance-studio/model.js';

test('预约团课仅扣一次，重复操作和取消不会多退次数', () => {
  const request = { ...group(today, 0), person: '小满' };
  const data = reserve(init, request);
  const { id, person } = data.records[0];
  assert.equal(person, '小满');
  assert.equal(balance(data), 5);
  assert.match(reserve(data, request), /已预约/);
  const cancelled = transition(data, id, '取消');
  assert.equal(balance(cancelled), 6);
  assert.equal(transition(cancelled, id, '取消'), cancelled);
  assert.equal(transition(cancelled, id, '签到'), cancelled);
  assert.equal(balance(reserve(cancelled, request)), 5);
});

test('退出候补不计次，已结束、暂停、过期卡与次数不足不能预约', () => {
  const data = reserve(init, group(today, 1));
  assert.equal(data.records[0].status, '候补中');
  assert.equal(balance(data), 6);
  assert.equal(balance(transition(data, data.records[0].id, '取消')), 6);
  assert.match(reserve(init, group(today, 2)), /暂停/);
  assert.match(reserve(init, group(today, 3)), /结束/);
  assert.match(reserve(init, group(add(today, 10), 0)), /有效期/);
  let used = init;
  for (const d of [0, 1, 2, 4, 5, 6]) used = reserve(used, group(add(today, d), 0), d);
  assert.match(reserve(used, group(add(today, 7), 0)), /不足/);
});

test('私教先确认再支付，签到后保留时段且无法取消', () => {
  const request = { kind: 'private', coach: 0, room: 1, date: add(today, 1), hour: 14 };
  const data = reserve(init, request);
  const { id } = data.records[0];
  assert.equal(transition(data, id, '支付'), data);
  assert.equal(transition(transition(data, id, '取消'), id, '确认').records[0].status, '已取消');
  const confirmed = transition(data, id, '确认');
  assert.equal(confirmed.records[0].status, '待支付');
  const paid = transition(confirmed, id, '支付');
  assert.equal(paid.records[0].status, '已预约');
  const done = transition(paid, id, '签到');
  assert.equal(done.records[0].checkTime, '13:52');
  assert.equal(transition(done, id, '取消'), done);
  assert.equal(occupied(done, request), true);
  assert.equal(balance(done), balance(init));
});

test('场地按小时计价，跨时段冲突按教室区分，取消后释放', () => {
  const request = { kind: 'rent', room: 0, date: add(today, 2), hour: 13, hours: 2 };
  assert.equal(amount(request), 240);
  const data = reserve(init, request);
  const { id } = data.records[0];
  const paid = transition(data, id, '支付');
  assert.equal(paid.records[0].status, '待使用');
  assert.match(reserve(paid, { ...request, hour: 12 }), /已被预约/);
  assert.equal(occupied(paid, { ...request, room: 1 }), false);
  assert.equal(occupied(transition(paid, id, '取消'), request), false);
});

test('租赁、私教与团课共用场地和教练，取消后恢复空闲', () => {
  const date = add(today, 1);
  const request = { kind: 'private', coach: 0, room: 1, date, hour: 14 };
  const rental = { kind: 'rent', room: 1, date, hour: 13, hours: 2 };
  const pending = reserve(init, request);
  assert.match(reserve(pending, rental), /已被预约/);
  assert.match(reserve(reserve(init, rental), request), /已被预约/);
  assert.equal(occupied(transition(pending, pending.records[0].id, '取消'), rental), false);
  assert.equal(occupied(init, { ...request, hour: 19 }), true);
  assert.equal(occupied(init, { ...rental, room: 0, hour: 18, hours: 1 }), true);
  assert.equal(occupied(init, { ...rental, room: 0, hour: 17, hours: 1 }), false);
  assert.match(reserve(init, { ...rental, hour: 11 }), /不可用/);
});

test('五种卡共享次数与期限配置，改名不影响四种组合的预约、候补和取消', () => {
  assert.equal(Object.keys(plans).length, 5);
  for (const uses of [1, null]) {
    for (const validDays of [2, null]) {
      const card = { id: 'test', name: uses === 1 ? '畅跳卡' : '月次卡', start: today, uses, validDays };
      const data = { ...init, cards: [card], records: [] };
      assert.equal(expiry(card), validDays === null ? null : add(today, 1));
      const request = { ...group(add(today, 1), 0), cardId: card.id };
      const wait = reserve(data, group(today, 1));
      assert.equal(wait.records[0].cardId, card.id);
      assert.equal(wait.records[0].charged, false);
      assert.equal(balance(wait), uses);
      const booked = reserve(data, request);
      assert.equal(booked.records[0].status, '已预约');
      assert.equal(booked.messages[0].title, '团课预约成功');
      assert.equal(booked.records[0].charged, uses !== null);
      assert.equal(balance(booked), uses === null ? null : 0);
      if (uses !== null) assert.match(reserve(booked, group(today, 1)), /不足/);
      const cancelled = transition(booked, booked.records[0].id, '取消');
      assert.equal(balance(cancelled), uses);
      const later = reserve(cancelled, group(add(today, 400), 0));
      if (validDays !== null) assert.match(later, /有效期/);
      else assert.equal(later.records[0].status, '已预约');
    }
  }
});

test('相同卡名分开扣次和返还，失效、未生效、空卡、错卡均不可用', () => {
  const card = { ...plans.monthly, id: 'a', start: today, uses: 1 };
  const other = { ...card, id: 'b', uses: 3 };
  const data = { ...init, cards: [card, other], records: [] };
  const req = { ...group(today, 0), cardId: 'b' };
  const booked = reserve(data, req);
  assert.equal(balance(booked, 'a'), 1);
  assert.equal(balance(booked, 'b'), 2);
  assert.equal(balance(transition(booked, booked.records[0].id, '取消'), 'b'), 3);
  assert.match(reserve(data, { ...req, cardId: 'unknown' }), /请选择/);
  assert.match(reserve({ ...data, cards: [] }, req), /请选择/);
  for (const [change, error] of [
    [{ start: add(today, 1) }, /未生效/],
    [{ start: add(today, -30), uses: null }, /过期/],
    [{ uses: 0, validDays: null }, /不足/],
  ]) {
    assert.match(reserve({ ...data, cards: [card, { ...other, ...change }] }, req), error);
  }
});

test('专项卡按课程范围匹配，不能通过改名或候补绕过', () => {
  const card = { ...plans.dedicated, name: '年次卡', start: today, id: 'test' };
  const data = { ...init, cards: [card] };
  assert.match(reserve(data, group(today, 0)), /不适用/);
  assert.equal(reserve(data, group(today, 1)).records[0].status, '候补中');
  assert.match(reserve({ ...data, cards: [{ ...card, courseIds: [0] }] }, group(today, 1)), /不适用/);
});

test('旧账本迁移保留已占用次数，取消只返还原卡', () => {
  const old = { ...init, cards: undefined, records: init.records.map((r) => ({ ...r, cardId: undefined })) };
  const data = restore(old);
  assert.equal(balance(data), 6);
  assert.equal(balance(transition(data, data.records[0].id, '取消')), 7);
  assert.equal(restore(data), data);
});

test('各卡种按订单权益开卡，支付前不发卡，重复支付不重复发卡', () => {
  for (const [key, plan] of Object.entries(plans)) {
    const pending = orderCard(init, key);
    const order = pending.records[0];
    assert.equal(order.status, '待支付');
    assert.equal(title(order), plan.name);
    assert.equal(amount(order), plan.price);
    assert.equal(pending.cards.length, init.cards.length);
    const paid = transition(pending, order.id, '支付');
    assert.equal(paid.records[0].status, '已支付');
    assert.equal(paid.cards.length, init.cards.length + 1);
    const card = paid.cards[0];
    assert.equal(paid.records[0].cardId, card.id);
    assert.equal(balance(paid, card.id), plan.uses);
    assert.equal(card.start, today);
    assert.equal(expiry(card), plan.validDays === null ? null : add(today, plan.validDays - 1));
    assert.deepEqual(card.courseIds, plan.courseIds);
    assert.equal(transition(paid, order.id, '支付'), paid);
    assert.equal(transition(paid, order.id, '取消'), paid);
  }
});

test('购卡取消后不能支付，重复购买同名卡的余额与原卡独立', () => {
  assert.match(orderCard(init, 'missing'), /请选择/);
  const pending = orderCard(init, 'monthly', 123);
  const cancelled = transition(pending, pending.records[0].id, '取消');
  assert.equal(cancelled.records[0].status, '已取消');
  assert.equal(transition(cancelled, cancelled.records[0].id, '支付'), cancelled);
  assert.deepEqual(cancelled.cards, init.cards);
  const retry = orderCard(cancelled, 'monthly', 456);
  const paid = transition(retry, retry.records[0].id, '支付');
  const cardId = paid.cards[0].id;
  const booked = reserve(paid, { ...group(today, 0), cardId });
  assert.equal(balance(booked, cardId), plans.monthly.uses - 1);
  assert.equal(balance(booked, init.cards[0].id), balance(init));
});
