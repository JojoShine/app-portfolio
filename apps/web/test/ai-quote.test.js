import test from 'node:test';
import assert from 'node:assert/strict';
import { price, total, changes, defaultSettings, available, groupLines, interviewData, newDraft, periodLabel, applyRates, teamCosts, hardwareLines, reprice } from '../src/modules/ai-quote/model.js';
import { workbook } from '../src/modules/ai-quote/export.js';

const items = [
  { module:'预约管理',name:'选择时段',detail:'客户选择医生可预约的时段',cents:500000,quantity:1 },
  { module:'到店服务',name:'现场核销',detail:'前台扫码核销',cents:700000,quantity:1 },
  { module:'预约管理',name:'取消预约',detail:'客户可提前一天取消',cents:600000,quantity:1 },
];

test('报价金额按分计算，修改与恢复均保留旧版本', () => {
  const first = items;
  const second = changes(first, [{ name:'现场核销', cents:price('6000.00') }]);
  assert.equal(total(first), 1800000);
  assert.equal(total(second), 1700000);
  assert.equal(total(changes(second, [{ name:'现场核销', cents:700000 }])), total(first));
  assert.equal(price('0.29'), 29);
  for (const value of ['1.234','1e5','-1','', '10000001']) assert.throws(() => price(value));
});

test('停用和过期链接均不可用', () => {
  const link = { expiresAt: new Date(Date.now()+60000).toISOString() };
  assert.ok(available(link));
  assert.ok(!available({ ...link, disabledAt: link.expiresAt }));
  assert.ok(!available({ expiresAt: new Date(0).toISOString() }));
});

test('带服务说明与不带说明均可生成真实 XLSX 工作簿', async () => {
  const quote = { ...defaultSettings, lines:items, project:'test-01', name:'企业官网', createdAt:'2026-12-19', version:1, days:30, scope:'中文官网' };
  for (const detail of [true,false]) {
    const blob = await workbook(quote, { detail, issuer:true });
    assert.deepEqual([...new Uint8Array(await blob.slice(0,4).arrayBuffer())], [80,75,3,4]);
  }
});

test('新报价没有预置费用，费率只覆盖已确认的同名功能', () => {
  const draft = newDraft();
  assert.deepEqual(draft.lines, []);
  assert.equal(periodLabel(draft),'待确认');
  assert.equal(periodLabel({ days:15 }),'15 天');
  assert.equal(periodLabel({ delivery:'三周内' }),'三周内');
  const actual = applyRates(items,[{name:'现场核销',cents:100000},{name:'未确认支付',cents:200000}]);
  assert.equal(actual.length,3);
  assert.equal(actual[1].cents,100000);
  assert.deepEqual(groupLines(actual).map(group => [group.name,group.subtotal,group.items.map(item => item.index)]),
    [['预约管理',1100000,[0,2]],['到店服务',100000,[1]]]);
});

test('追问保留已回答的上下文，不把快捷选项带入范围', () => {
  const state = { ...newDraft(), scope:'生鲜自提', question:'如何核销？', options:['二维码','手动输入'],
    messages:[{before:{question:'如何配送？'},text:'到店自提'}] };
  const req = interviewData(state, '还没定');
  assert.deepEqual(req.history,[{question:'如何配送？',answer:'到店自提'}]);
  assert.equal(req.scope,'生鲜自提');
  assert.equal(req.options,undefined);
});

const plan = { participation:'50', saving:'40', team:[
  { role:'开发', count:'2', yuan:'1000' }, { role:'测试', count:'1', yuan:'700' },
] };
const hardware = [
  { name:'小票打印机', quantity:'3', unit:'台', yuan:'580' },
  { name:'扫码枪', quantity:'2', unit:'把', yuan:'260' },
];

test('按人数加权，AI 只节省参与部分工时，采购与指定价格不受影响', () => {
  const devices = hardwareLines(hardware);
  const costs = teamCosts(plan);
  assert.deepEqual(costs,{ people:3, daily:270000, rate:90000, factor:0.8 });
  const software = [{ name:'扫码收款', halfDays:3, quantity:1 },{ name:'打印小票', halfDays:2, quantity:1 }];
  const priced = reprice([...software,...devices],costs);
  assert.equal(total(priced),406000);
  assert.equal(total(reprice(priced,teamCosts({ ...plan, participation:0 }))),451000);
  assert.equal(total(devices),226000);
  const fixed = applyRates(software,[{ name:'打印小票', cents:12345 }]);
  assert.equal(reprice(fixed,costs)[1].cents,12345);
  assert.equal(total(reprice(software,teamCosts({ ...plan, team:[...plan.team,...plan.team] }))),180000);
});

test('硬件数量、空单价、人员数量及参与度校验', () => {
  for (const patch of [{ yuan:'' },{ quantity:'2.5' },{ quantity:'0' },{ name:'' },{ unit:'' }]) {
    assert.throws(() => hardwareLines([{...hardware[0],...patch}]));
  }
  for (const patch of [{ team:[] },{ team:[{ ...plan.team[0], count:'0' }] },{ participation:101 },{ saving:-1 }]) {
    assert.throws(() => teamCosts({ ...plan,...patch }));
  }
  assert.equal(total(hardwareLines([{ ...hardware[0], yuan:'29.99' }])),8997);
});
