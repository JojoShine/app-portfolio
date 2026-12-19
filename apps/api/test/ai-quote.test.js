const test = require('node:test');
const assert = require('node:assert/strict');
const { snapshot, parseProposal } = require('../src/modules/ai-quote/domain');

const lines = [
  { name: '界面设计', cents: 500000, quantity: 1, detail: '首页' },
  { name: '前端开发', cents: 700000, quantity: 1, detail: '联调' },
  { name: '后台开发', cents: 600000, quantity: 1, detail: '管理' },
];
const data = { name: '测试官网', client: '测试客户', lines, days: 30, validity: 15, scope: '产品展示', exclude: '', issuer: '', terms: '' };

test('报价只存对外字段，按含税分值重算总额，不采信客户端合计', () => {
  const result = snapshot({ ...data, total: 1, messages: ['内部记录'], token: 'internal' });
  assert.deepEqual(result, { ...data, total: 1800000 });
  assert.equal(snapshot({ ...data, lines: [{ ...lines[0], quantity: 3, cents: 101 }] }).total, 303);
});

test('拒绝负数、非整数、上限外金额、无效数量和重名服务', () => {
  for (const patch of [{ cents: -1 }, { cents: 1.5 }, { cents: 1e12 }, { quantity: 0 }, { quantity: 1.5 }, { name: '前端开发' }]) {
    assert.throws(() => snapshot({ ...data, lines: [{ ...lines[0], ...patch }, lines[1]] }), { name: 'ValidationError' });
  }
});

test('改价提案与澄清互斥，不允许模型引入服务、重复调价或修改原表', () => {
  const adjustment = { name: '前端开发', cents: 600000 };
  const proposal = { question: '', changes: [adjustment] };
  assert.equal(parseProposal(proposal, lines).changes[0].cents, 600000);
  assert.equal(lines[1].cents, 700000);
  const question = '前端还是后台？';
  assert.deepEqual(parseProposal({ question, changes: [] }, lines), { question, changes: [] });
  for (const bad of [{ ...proposal, question }, { changes: [adjustment,adjustment], question:'' },
    { changes:[{ name:'新服务', cents:1 }], question:'' }, { changes:[{ ...adjustment,cents:-1 }], question:'' }]) {
    assert.throws(() => parseProposal(bad, lines), { name: 'ValidationError' });
  }
});

test('交付周期支持原文、待确认和旧版天数，待答问题不进入快照', () => {
  const pending = snapshot({ ...data, days:0, question:'是否需要支付？', options:['微信支付'], messages:['不要支付'] });
  assert.equal(pending.days, 0);
  assert.equal(pending.question, undefined);
  assert.ok(!JSON.stringify(pending).includes('支付'));
  for (const delivery of ['3 周','20 个工作日','明年 3 月底前']) {
    assert.equal(snapshot({ ...data, days:0, delivery }).delivery, delivery);
  }
  assert.throws(() => snapshot({ ...data, days:-1 }));
  assert.throws(() => snapshot({ ...data, delivery:'期'.repeat(41) }));
});

test('只接受已确认范围里的功能说明，按半人日核价并保留模块', () => {
  const { parseBreakdown } = require('../src/modules/ai-quote/domain');
  const item = { module:'预约管理', name:'取消预约', detail:'提前24小时取消', halfDays:3 };
  const scope = '顾客可提前24小时取消预约';
  const lines = parseBreakdown({ items:[item] }, scope, 120000);
  assert.equal(lines[0].cents, 180000);
  assert.equal(snapshot({ ...data, scope, lines }).lines[0].module, '预约管理');
  for (const patch of [{ detail:'未确认的支付' },{ halfDays:0 },{ halfDays:1.2 },{ module:'' }]) {
    assert.throws(() => parseBreakdown({ items:[{ ...item, ...patch }] }, scope, 120000));
  }
  assert.throws(() => parseBreakdown({ items:[item,item] }, scope, 120000));
});

test('采购硬件缺少的单价留空，客户快照保留设备单位并剔除内部估算', () => {
  const result = parseProposal({ name:'收银', client:'', features:[], exclude:'', question:'', options:[],
    hardware:[{ name:'扫码枪', quantity:2, unit:'把', yuan:null }] });
  assert.deepEqual(result.hardware,[{name:'扫码枪',quantity:'2',unit:'把',yuan:''}]);
  const device = { kind:'hardware', unit:'把', name:'扫码枪', quantity:2, cents:26000, detail:'', halfDays:3 };
  const saved = snapshot({ ...data, scope:'', lines:[device], plan:{participation:50}, hardware:result.hardware });
  assert.equal(saved.total,52000);
  assert.equal(saved.lines[0].unit,'把');
  assert.equal(saved.lines[0].module,'固定硬件');
  assert.ok(!saved.plan && !saved.hardware && !saved.lines[0].halfDays);
  assert.throws(() => snapshot({ ...data, lines:[{ ...device, unit:'' }] }));
});

test('空软件范围独立复核，混合询价保留设备，纯采购不添加功能', async t => {
  const env = require('../src/config/env');
  const original = env.AI_QUOTE_DEEPSEEK_API_KEY;
  t.after(() => { env.AI_QUOTE_DEEPSEEK_API_KEY = original; });
  env.AI_QUOTE_DEEPSEEK_API_KEY = 'offline-test';
  const { analyze } = require('../src/modules/ai-quote/deepseek');
  const hardware = [{ name:'扫码枪', unit:'把', quantity:'2', yuan:'260' }];
  const first = { name:'门店', client:'', exclude:'', features:[], hardware, question:'', options:[] };
  const features = ['顾客预约洗车', '门店核销预约'];
  const replies = [first, { features }, first, { features:[] }, { ...first, features }];
  t.mock.method(global, 'fetch', async () => Response.json({
    choices:[{ finish_reason:'stop', message:{ content:JSON.stringify(replies.shift()) } }],
  }));
  const mixed = await analyze({ text:'顾客预约洗车，门店核销预约。采购2把扫码枪，每把260元。' });
  assert.equal(mixed.scope, features.join('\n'));
  assert.deepEqual(mixed.hardware, hardware);
  assert.equal((await analyze({ text:'只采购扫码枪' })).scope, '');
  assert.equal((await analyze({ text:'洗车预约和扫码枪' })).scope, mixed.scope);
  assert.equal(replies.length, 0);
});
