import test from 'node:test';
import assert from 'node:assert/strict';
import { topics, sections, searchTopics } from '../src/modules/first-aid/handbook.js';
import { sourcesFor, mainland } from '../src/modules/first-aid/sources.js';

test('成人急救手册的目录、步骤、关联条目和出处均完整', () => {
  assert.equal(topics.length, 36);
  const ids = new Set(topics.map(({ id }) => id));
  assert.equal(ids.size, topics.length);
  sections.forEach((_, i) => assert.equal(topics.filter((t) => t.section === i).length, 6));
  for (const topic of topics) {
    assert.ok(topic.key && topic.hint && topic.warning && topic.steps.length >= 3, topic.id);
    assert.ok(topic.steps.every(([label, text]) => label && text));
    if (topic.related) assert.ok(ids.has(topic.related));
    const refs = sourcesFor(topic);
    assert.ok(refs.some((item) => item !== mainland));
    for (const { url, title } of refs) {
      assert.ok(title && new URL(url).protocol === 'https:');
    }
    assert.ok(searchTopics(topic.title).includes(topic), topic.title);
  }
});

test('按别名查找，保留已核对的关键数值和适用条件', () => {
  const get = (name) => searchTopics(name)[0];
  assert.equal(get('cPr').page, 159);
  assert.match(get('cpr').steps.flat().join(''), /5–6 厘米/);
  assert.equal(get('aed').id, 'aed');
  assert.equal(get('热水').key, '20 分钟');
  assert.equal(get('猫抓伤怎么办？').key, '至少 15 分钟');
  assert.match(get('低血糖').hint, /清醒能吞咽/);
  assert.match(get('噎住').warning, /孕晚期/);
  assert.equal(get('脑梗').id, 'stroke');
  assert.deepEqual(searchTopics('  '), []);
});
