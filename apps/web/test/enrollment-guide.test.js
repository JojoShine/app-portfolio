import test from 'node:test';
import assert from 'node:assert/strict';
import { guideSteps, operationGuides } from '../src/modules/enrollment/domain/guide.js';
import { mockApiAdapter } from '../src/modules/enrollment/mocks/mockApi.js';

const titles = ['选择报名类别和学校', '阅读并确认政策', '授权查询共享数据', '分组填写信息和上传材料', '预览并提交', '在我的报名查看审核结果'];

test('标题版指南补齐六幅插画、说明和实际操作名称', () => {
  const steps = guideSteps(titles);
  assert.deepEqual(steps.map(({ art }) => art), ['school', 'policy', 'consent', 'materials', 'submit', 'result']);
  for (const [i, text] of ['阅读招生政策', '同意并继续', '保存并匹配信息', '上传', '确认提交报名', '我的报名'].entries()) {
    assert.ok(steps[i].description.includes(text));
  }
  assert.match(steps[4].description, /不能自行撤回/);
});

test('保留服务端顺序、说明和提示，额外步骤不套用无关插画', () => {
  const custom = { title: '核实学籍', description: '请先核对学籍信息。', tip: '仅本学段需要' };
  const updated = { title: titles[4], description: '提交前核实。', tip: '注意截止时间' };
  const steps = guideSteps([custom, updated, titles[0]]);
  assert.deepEqual(steps[0], custom);
  assert.equal(steps[1].art, 'submit');
  assert.equal(steps[1].description, updated.description);
  assert.equal(steps[1].tip, updated.tip);
  assert.equal(steps[2].art, 'school');
  assert.deepEqual(guideSteps(), []);
});

test('三个学段的图文版指南保留各自的说明', async () => {
  for (const stage of ['kindergarten', 'primary', 'middle']) {
    const response = await mockApiAdapter({ url: '/enrollment/guides', params: { stage } });
    const items = response.data.data[0].content.steps;
    const steps = guideSteps(items);
    assert.deepEqual(steps.map(({ art }) => art), guideSteps(titles).map(({ art }) => art));
    assert.equal(steps[0].description, items[0].description);
    assert.equal(steps[0].tip, items[0].tip);
  }
});

test('操作指南合并相同学段，保留不同学段的真实说明', () => {
  const data = ['primary', 'middle', 'kindergarten'].map((stage) => ({ stage, content: { steps: [...titles] } }));
  const common = operationGuides(data);
  assert.equal(common.length, 1);
  assert.equal(common[0].steps.length, 6);
  data[1].content.steps[3] = { title: titles[3], description: '请补充学籍信息。' };
  const distinct = operationGuides(data);
  assert.equal(distinct.find((guide) => guide.stage === 'middle').steps[3].description, '请补充学籍信息。');
  assert.equal(distinct.find((guide) => guide.stage === 'primary').steps[3].art, 'materials');
  assert.deepEqual(operationGuides([]), []);
});
