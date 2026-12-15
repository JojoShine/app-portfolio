import test from 'node:test';
import assert from 'node:assert/strict';
import {findTopic, parseAnswer, questionsFor, topics} from '../src/modules/policy-match/utils/advisor.js';

test('顾问按主题识别个人和企业政策，未知问题不猜测', () => {
  for (const [subject, prompts] of Object.entries(topics)) {
    for (const [id, , prompt] of prompts) assert.deepEqual(findTopic(prompt, subject), {subject, id});
  }
  assert.equal(findTopic('研发补助', 'personal').subject, 'company');
  assert.equal(findTopic('刚毕业想租房', 'personal').id, 'housing');
  assert.equal(findTopic('查一下天气', 'personal'), null);
});

test('只询问政策实际涉及的字段，复用已有选项', () => {
  const fields = questionsFor({subjectType:'personal', rules:[
    {field:'age'}, {field:'education'}, {field:'graduationYear'}, {field:'age'},
  ]});
  assert.deepEqual(fields.map(f => f.key), ['education', 'graduationYear', 'age']);
  assert.equal(parseAnswer(fields[0], '我是本科'), '本科');
  assert.equal(parseAnswer(fields[0], '不是本科'), undefined);
  assert.equal(parseAnswer(fields[0], '本科还是硕士'), undefined);
  assert.equal(parseAnswer(fields[0], '暂不确定'), null);
  assert.equal(parseAnswer(fields[1], '2024年毕业'), 2024);
  assert.equal(parseAnswer(fields[1], '24'), undefined);
  assert.equal(parseAnswer(fields[2], '我今年28岁'), 28);
  for (const input of ['-1','28.5','123岁','年龄不详','28年','']) {
    assert.equal(parseAnswer(fields[2], input), undefined);
  }
});

test('企业研发比例、资质多选和未持有资质分别处理', () => {
  const [ratio, qualifications] = questionsFor({subjectType:'company', rules:[
    {field:'rdRatio'}, {field:'qualifications'},
  ]});
  assert.equal(parseAnswer(ratio,'3.5%'), 3.5);
  assert.equal(parseAnswer(ratio,'101%'), undefined);
  assert.deepEqual(parseAnswer(qualifications,'高新技术企业、科技型中小企业'), ['高新技术企业','科技型中小企业']);
  assert.deepEqual(parseAnswer(qualifications,'没有'), []);
});
