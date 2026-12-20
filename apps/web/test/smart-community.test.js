import test from 'node:test';
import assert from 'node:assert/strict';
import { acceptsPlateKey, plateCode, validPlate } from '../src/modules/smart-community/plate.js';
import { initial, currentHome, updateHome, visitorStatus, homeServices, houseFields } from '../src/modules/smart-community/state.js';

test('发布页忽略旧版示例草稿，保留用户编辑过的草稿及其他本机数据', () => {
  assert.equal(currentHome(initial).data.draft, null);
  const sample = {
    text: '有几盆薄荷长得很旺，想分给喜欢养花的邻居，南门自取。',
    images: ['pot', 'mint'],
    topic: '邻里分享',
    visibility: '本小区居民',
    place: '云栖花园 · 南门',
    allow: true,
  };
  const old = updateHome(initial, { draft: sample, liked: ['keys'] });
  assert.equal(currentHome(old).data.draft, null);
  assert.deepEqual(currentHome(old).data.liked, ['keys']);
  for (const change of [{ text: '自留草稿' }, { images: [] }, { place: '' }, { allow: false }, { visibility: '仅自己' }, { topic: '闲置交易' }]) {
    const draft = { ...sample, ...change };
    assert.deepEqual(currentHome(updateHome(old, { draft })).data.draft, draft);
  }
});

test('切换小区和重新认证房号时，账单、通行记录和成员按房屋隔离', () => {
  const start = currentHome(initial);
  assert.equal(start.building, '3栋1单元');
  assert.equal(start.data.paid, false);
  const paid = updateHome(initial, { paid: true, history: [{ gate: '北门' }] });
  const switched = updateHome(paid, {}, { estate: '湖畔雅苑' });
  assert.deepEqual(currentHome(switched).data.history, []);
  assert.equal(currentHome(switched).building, '6栋2单元');
  const otherRoom = updateHome(switched, {}, {
    estate: initial.estate,
    homes: { ...initial.homes, 云栖花园: '3栋1单元803室' },
  });
  assert.deepEqual(currentHome(otherRoom).data.members, []);
  const restored = updateHome(otherRoom, {}, { homes: initial.homes });
  assert.deepEqual(currentHome(restored), currentHome(paid));
  assert.deepEqual(currentHome(initial), start);
});

test('物业消息未读数随阅读、报修及切换小区更新', () => {
  assert.deepEqual(currentHome(initial).unread, [0, 1]);
  const read = updateHome(initial, { read: [0, 1] });
  assert.deepEqual(currentHome(read).unread, []);
  const other = updateHome(read, {}, { estate: '湖畔雅苑' });
  assert.deepEqual(currentHome(other).unread, [1]);
  const repaired = updateHome(other, { repairs: [{ id: '2' }] });
  assert.deepEqual(currentHome(repaired).unread, [0, 1]);
});

test('访客示意码在截止时刻过期，撤销后不能恢复为待使用', () => {
  const visit = { date: '2026-12-19', end: '18:00' };
  const end = new Date(2026, 11, 19, 18).getTime();
  assert.equal(visitorStatus(visit, end - 1), '待使用');
  assert.equal(visitorStatus(visit, end), '已过期');
  assert.equal(visitorStatus({ ...visit, revoked: true }, end - 1), '已撤销');
});

test('燃油与新能源车牌按位置校验省份、字母及后续号码', () => {
  assert.equal(acceptsPlateKey(0, '苏'), true);
  assert.equal(acceptsPlateKey(1, '1'), false);
  assert.equal(acceptsPlateKey(2, '1'), true);
  for (const plate of ['苏A6K826', '京BD12345', '粤A12345F']) assert.ok(validPlate(plate));
  for (const plate of ['苏A1234', '苏A1234567', 'XA12345', '京1A2345', '苏A1234I', '苏A12O34']) {
    assert.equal(validPlate(plate), false);
  }
});

test('车牌粘贴和重复登记检查忽略分隔符、空格和字母大小写', () => {
  assert.equal(plateCode(' 苏a·6k826 '), plateCode('苏A6K826'));
  assert.equal(plateCode('浙b-d12345'), '浙BD12345');
});

test('首页优先显示常用服务，去重补齐八格并保留全部服务入口', () => {
  assert.deepEqual(homeServices(initial.favorites), ['invite', 'bills', 'repair', 'cars', 'house', 'parcel', 'contact', 'services']);
  const selected = ['parcel', 'contact', 'events', 'invite'];
  const result = homeServices(selected);
  assert.deepEqual(result.slice(0, 4), selected);
  assert.equal(result.length, 8);
  assert.equal(new Set(result).size, 8);
  assert.equal(result.at(-1), 'services');
  assert.deepEqual(homeServices(['services', 'sale']).slice(0, 2), ['sale', 'invite']);
});

test('认证切换到已绑定房屋时回填该房屋信息，未绑定的小区不带出之前的房号和身份', () => {
  const state = { ...initial, roles: { 湖畔雅苑: '家属' } };
  assert.deepEqual(houseFields(state, '湖畔雅苑'), { building: '6栋2单元', room: '501', role: '家属' });
  assert.deepEqual(houseFields(state, '花语庭'), { building: '', room: '', role: '业主' });
});
