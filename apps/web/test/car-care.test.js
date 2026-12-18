import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import postcss from 'postcss';
import {
  available,
  conflict,
  createOrder,
  draft,
  initial,
  minutes,
  total,
  slots,
  stores,
} from '../src/modules/car-care/model.js';

const car = initial().cars[0];
const other = { ...car, plate: '苏F·12345' };

test('首页门店大图在各屏幕尺寸下均按原图比例展示', () => {
  const css = readFileSync(new URL('../src/modules/car-care/style.css', import.meta.url), 'utf8');
  const heights = [];
  postcss.parse(css).walkRules(/\.featured img/, (rule) => {
    rule.walkDecls('height', (decl) => heights.push(decl.value));
  });
  assert.deepEqual(heights, ['auto']);
});

test('洗车加项、保养配件及按条安装使用同一报价', () => {
  const wash = { ...draft(car), add: [0, 1] };
  assert.equal(total(wash), 59);
  assert.equal(minutes(wash), 50);
  assert.equal(total({ ...wash, extraPaid: true }), 69);
  assert.equal(total(draft(car, 1, 1)), 368);
  assert.equal(total(draft(car, 1, 0, 1)), 598);
  assert.equal(total(draft(car, 3)), 1058);
  assert.equal(total(draft(car, 3, 0, 2)), 0);
});
test('预约校验区分同车冲突、同工位占用和过期释放', () => {
  const d = { ...draft(car), add: [0] };
  const o = createOrder(d, [], 100);
  const overlap = { ...d, time: d.time + 30 };
  assert.equal(conflict([o], overlap, 101), '车辆预约时间冲突');
  assert.equal(conflict([o], { ...overlap, car: other }, 101), '该时段已满');
  assert.equal(conflict([o], { ...overlap, shop: 1, car: other }, 101), '');
  assert.equal(conflict([o], { ...overlap, time: d.time + 60 }, 101), '');
  assert.equal(conflict([o], overlap, o.until), '');
  assert.equal(conflict([o], o, 101), '');
  assert.equal(conflict([], { ...d, time: slots(d)[0] }), '该时段已满');
  assert.equal(conflict([], { ...d, shop: stores.find((x) => !x.open).id }), '门店已休息');
});
test('轮胎库存按门店、型号和规格占用，改约不重复扣减', () => {
  const d = draft(car, 3);
  const o = createOrder(d, [], 100);
  assert.equal(available([o], d, 200), 2);
  assert.equal(available([o], o, 200), 4);
  assert.equal(available([o], { ...d, item: 1 }, 200), 4);
  assert.equal(available([o], { ...d, car: { ...other, spec: '205/55 R16' } }, 200), 4);
  assert.equal(conflict([o], { ...d, day: 1, wheels: [0, 1, 2] }, 200), '当前库存不足');
  assert.equal(available([o], d, o.until), 4);
  assert.equal(available([{ ...o, status: '已取消' }], d, 200), 4);
});
test('免排队门店可直接签到，排队中不能重复取号，过号释放', () => {
  const d = { ...draft(car), queue: true };
  const o = createOrder(d, []);
  assert.equal(o.step, 2);
  assert.equal(createOrder({ ...d, shop: 1 }, []).step, 0);
  assert.equal(conflict([o], d), '该车辆已有排队记录');
  assert.equal(conflict([{ ...o, step: 3 }], d), '');
});
