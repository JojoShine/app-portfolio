import test from 'node:test';
import assert from 'node:assert/strict';
import {
  initial,
  addressesOf,
  addressPatch,
  pickupPoint,
  draftFor,
  kinds,
  conflict,
  nights,
  total,
  petFor,
  shift,
  endTime,
  optionsFor,
  selectProviders,
} from '../src/modules/pet-service/model.js';

function booking(kind) {
  const state = initial();
  return draftFor(kind, kinds[kind].providers[0], petFor(kind, state), state.address);
}

test('五类服务带入自己的项目、宠物和计费单位', () => {
  const drafts = Object.keys(kinds).map(booking);
  assert.deepEqual(drafts.map(total), [128, 39, 136, 35, 46]);
  assert.equal(booking('walk').pet.species, '狗');
  assert.equal(total({ ...booking('feed'), minutes: 60 }), 78);
  assert.equal(total({ ...booking('ride'), round: true }), 92);
  assert.equal(endTime(booking('groom')), '11:30');
  const dog = booking('walk').pet;
  assert.ok(optionsFor('groom', dog, 1).every((o) => !o.store.includes('猫咪')));
});

test('服务方和宠物都不能重复占用时段，改约排除自身，取消会释放时段', () => {
  const draft = booking('groom');
  const old = { ...draft, status: '待服务', id: 'original' };
  assert.match(conflict({ ...draft, pet: booking('walk').pet }, [old]), /已被预约/);
  assert.match(conflict({ ...booking('feed'), time: '10:30' }, [old]), /已有预约/);
  assert.equal(conflict({ ...booking('feed'), time: '11:30' }, [old]), '');
  assert.equal(conflict(draft, [{ ...old, status: '售后' }]), '');
  assert.equal(conflict(old, [old]), '');
  assert.ok(conflict({ ...draft, day: shift(-1) }, []));
});

test('寄养跨月计价，接送起终点与时段校验', () => {
  const stay = { ...booking('board'), day: '2032-02-28', end: '2032-03-01' };
  assert.equal(nights(stay), 2);
  assert.equal(total(stay), 136);
  assert.ok(conflict({ ...stay, end: stay.day }, [], 0));
  assert.ok(conflict({ ...booking('feed'), day: '2032-02-29' }, [{ ...stay, status: '进行中', id: '1' }], 0));
  const ride = booking('ride');
  assert.ok(conflict({ ...ride, fields: { 出发地点: '门口', 送达地点: '门口' } }, []));
  assert.ok(
    conflict({ ...booking('feed'), time: '10:00' }, [{ ...ride, id: '2', status: '待服务', round: true }]),
  );
});

test('服务排序按实际距离、评分和价格切换，综合推荐保留原始次序', () => {
  const options = [...kinds.groom.providers].reverse();
  const ids = (sort) => selectProviders(options, sort, {}, 128).map((p) => p.id);
  assert.deepEqual(ids('near'), ['12', '13', '14']);
  assert.deepEqual(ids('rating'), ['12', '14', '13']);
  assert.deepEqual(ids('cheap'), ['13', '12', '14']);
  assert.deepEqual(ids('premium'), ['14', '12', '13']);
  assert.deepEqual(ids('recommended'), ['14', '13', '12']);
});

test('距离、评分、推荐价可组合筛选，包含边界并支持空结果和清空', () => {
  const all = kinds.groom.providers;
  const results = (filters) => selectProviders(all, 'cheap', filters, 128).map((p) => p.id);
  assert.deepEqual(results({ radius: 1200 }), ['13', '12']);
  assert.deepEqual(results({ topRated: true, budget: true }), ['12']);
  assert.deepEqual(results({ radius: 500, topRated: true }), []);
  assert.deepEqual(results({}), ['13', '12', '14']);
});

test('旧地址保留原文，切换默认地址时联系人和地区一起移动', () => {
  const legacy = { ...initial(), otherAddresses: ['老街 2 号'] };
  const previous = addressesOf(legacy);
  assert.deepEqual(previous.map((entry) => entry.street), [legacy.address, '老街 2 号']);
  const record = {
    region: '江苏省南通市海安市',
    township: '示例街道',
    street: '示例小区',
    room: '3 栋 101',
    name: '示例',
    phone: '13800000000',
    tag: '家',
  };
  const state = { ...legacy, ...addressPatch([record, ...previous]) };
  assert.equal(state.address, '江苏省南通市海安市 示例街道 示例小区 3 栋 101');
  assert.deepEqual(state.otherAddresses, [legacy.address, '老街 2 号']);
  assert.equal(pickupPoint(state), state.address);
  assert.equal(addressesOf(state)[0].tag, '家');
  for (const [kind, field] of [['feed', '服务地址'], ['walk', '交接地点'], ['ride', '出发地点']]) {
    const draft = draftFor(kind, kinds[kind].providers[0], petFor(kind, state), state.address, {}, record);
    assert.equal(draft.fields[field], state.address);
    assert.equal(draft.fields.联系电话, '138 **** 0000');
    assert.equal(draft.fields[kind === 'ride' ? '送宠人' : '联系人'], record.name);
  }
  assert.equal(pickupPoint(addressPatch(previous)), pickupPoint(legacy));
});
