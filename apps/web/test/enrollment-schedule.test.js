import test from 'node:test';
import assert from 'node:assert/strict';
import { groupSchedule, scheduleDate, scheduleStatus } from '../src/modules/enrollment/domain/schedule.js';

const urban = { stage: 'primary', category: 'urban', startsAt: '2026-08-01T00:30:00Z', endsAt: '2026-12-31T10:00:00Z' };

test('同一学段的相同时段只显示一次，学校按城区、非城区、民办排列', () => {
  const windows = [
    { ...urban, category: 'private', startsAt: '2026-08-01T08:30:00+08:00' },
    { ...urban, category: 'non_urban' }, urban,
    { ...urban, stage: 'middle', endsAt: '2026-11-01T00:00:00Z' },
  ];
  const groups = groupSchedule(windows, 'primary');
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].categories.map((item) => item.id), ['urban', 'non_urban', 'private']);
  assert.deepEqual(groupSchedule(windows, 'kindergarten'), []);
});

test('开始或截止时间不同则分组，并按时间先后排列', () => {
  const groups = groupSchedule([
    urban,
    { ...urban, category: 'non_urban', endsAt: '2026-12-31T09:59:00Z' },
    { ...urban, category: 'private', startsAt: '2026-07-31T00:30:00Z' },
  ], 'primary');
  assert.deepEqual(groups.map((group) => group.categories[0].id), ['private', 'non_urban', 'urban']);
});

test('按北京时间显示跨年日期和零点分钟，状态包含报名起止瞬间', () => {
  assert.deepEqual(scheduleDate(Date.parse('2026-12-31T16:05:00Z')), { year: '2027', month: '1', day: '1', time: '00:05' });
  const [group] = groupSchedule([urban], 'primary');
  assert.equal(scheduleStatus(group, Date.parse(urban.startsAt) - 1), '未开始');
  assert.equal(scheduleStatus(group, Date.parse(urban.startsAt)), '报名中');
  assert.equal(scheduleStatus(group, Date.parse(urban.endsAt)), '报名中');
  assert.equal(scheduleStatus(group, Date.parse(urban.endsAt) + 1), '已结束');
});
