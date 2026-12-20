import test from 'node:test';
import assert from 'node:assert/strict';
import {
  booking,
  expireOrders,
  initial,
  periods,
  scenicBanners,
  sights,
  tourClock,
  shops,
  shopDistance,
  shopGuides,
  shopsByTime,
  nearbyShops,
  shopsForPhase,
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

test('按海安时间推荐早上、中午和入夜的小店，凌晨沿用夜间场景', () => {
  assert.deepEqual(periods, ['早上', '中午', '入夜']);
  for (const [time, phase] of [['04:59', 2], ['05:00', 0], ['10:59', 0], ['11:00', 1], ['16:59', 1], ['17:00', 2]]) {
    assert.equal(tourClock(new Date('2026-12-20T' + time + ':00+08:00')).phase, phase);
  }
  const groups = periods.map((period, phase) => {
    const ids = shopsForPhase(phase);
    assert.equal(ids.length, 4);
    assert.deepEqual(shopsByTime(phase).slice(0, 4), ids);
    assert.deepEqual(shopsByTime(phase).sort(), [...shops].sort());
    assert.ok(ids.every(id => places[id][3] === period && search(period).includes(id)));
    return ids;
  });
  assert.equal(new Set(groups.flat()).size, 12);
  assert.deepEqual(groups.flat().sort(), [...shops].sort());
  assert.ok(groups[0].includes('cake') && groups[1].includes('cafe') && groups[2].includes('bbq'));
});

test('首页各时段独立轮播 3 到 5 个景点，每张图都能进入对应景点', () => {
  assert.equal(scenicBanners.length, periods.length);
  assert.deepEqual(scenicBanners.map(group => group[0].id), ['water', 'park', 'market']);
  for (const group of scenicBanners) {
    assert.ok(group.length >= 3 && group.length <= 5);
    assert.equal(new Set(group.map(item => item.id)).size, group.length);
    assert.equal(new Set(group.map(item => item.image)).size, group.length);
    assert.ok(group.every(({ id, image, tag }) => sights.includes(id) && places[id] && image && tag));
  }
});

test('时间图标在各时段沿弧线前进，跨过午夜继续向右，清晨回到起点', () => {
  const at = time => tourClock(new Date('2026-12-20T' + time + ':00+08:00')).position;
  const times = ['05:00', '08:00', '10:59', '11:00', '14:00', '16:59', '17:00', '23:59', '00:00', '04:59'];
  const positions = times.map(at);
  for (let i = 1; i < positions.length; i++) assert.ok(positions[i] > positions[i - 1]);
  assert.ok(at('14:01') > at('14:00'));
  assert.ok(at('04:59') - at('05:00') > 0.75);
  assert.equal(tourClock(new Date('2026-12-20T03:00:00Z')).phase, 1);
});

test('只对首页各时段的四家店按米数升序排列，不改变全部小店的推荐顺序', () => {
  assert.deepEqual(nearbyShops(0), ['noodle', 'cake', 'wonton', 'bao']);
  assert.deepEqual(nearbyShops(1), ['dumpling', 'cafe', 'fishball', 'pork']);
  assert.deepEqual(nearbyShops(2), ['bbq', 'oyster', 'lobster', 'yogurt']);
  assert.deepEqual(shopsByTime(0).slice(0, 4), ['cake', 'bao', 'wonton', 'noodle']);
  assert.deepEqual(shopsByTime(1).slice(0, 4), ['pork', 'fishball', 'dumpling', 'cafe']);
});

test('小店打卡的距离覆盖全部时段，近处显示米，远处显示公里', () => {
  for (const id of shops) assert.match(shopDistance(id), /^\d+(?:\.\d)? (米|公里)$/);
  assert.equal(shopDistance('wonton'), '850 米');
  assert.equal(shopDistance('fishball'), '1.2 公里');
  assert.equal(shopDistance('bbq'), '2 公里');
});

test('每家小店有三道带图片和风味说明的推荐，横幅和菜品不重复用图', () => {
  for (const id of shops) {
    const { cover, dishes } = shopGuides[id];
    assert.equal(dishes.length, 3, id);
    assert.equal(new Set([cover, ...dishes.map(([pic]) => pic)]).size, 4, id);
    assert.equal(new Set(dishes.map(([, name]) => name)).size, 3, id);
    assert.ok(dishes.every(([pic, name, note]) => pic && name && note), id);
  }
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
